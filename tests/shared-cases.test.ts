import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  AgentsTxt,
  HumansTxt,
  LlmsTxt,
  RobotsPolicy,
  RobotsTxt,
  SecurityTxt,
  Sitemap,
} from "../src/index.js";

/*
 * tests/fixtures/shared-cases.json is the same file in the PHP, Node and Python
 * packages. Change all three copies together, and this hash in each suite.
 */
const SHA256 = "8659d6e161cf55c87348245e91510d0d0277fde5b974125a1724b774b737faf3";

// A Windows checkout may have CRLF line endings; the content is what counts.
const text = readFileSync(new URL("./fixtures/shared-cases.json", import.meta.url), "utf8")
  .split("\r\n")
  .join("\n");

type Parts = Array<[string, number]>;
const cases = JSON.parse(text) as {
  matching: Array<{ id: string; robots: string; asks: Array<[string, string, boolean]> }>;
  hostile: Array<{ id: string; pattern: Parts; path: Parts; matches: boolean }>;
  injection: Array<{ id: string; class: keyof typeof builders; config: object; render: string }>;
  default_group: Array<{
    id: string;
    config: object;
    render: string;
    issues: string[];
    asks: Array<[string, string, boolean]>;
  }>;
  protect: Array<{
    id: string;
    protect: string[];
    allow: string[];
    kept: string[];
    blocked: string[];
    open: string[];
  }>;
};

const builders = { AgentsTxt, HumansTxt, LlmsTxt, RobotsTxt, SecurityTxt, Sitemap };
const repeated = (parts: Parts) => parts.map(([part, times]) => part.repeat(times)).join("");
const allowLines = (robots: RobotsTxt) =>
  robots
    .render()
    .split("\n")
    .filter((line) => line.startsWith("Allow: "))
    .map((line) => line.slice("Allow: ".length));

describe("cases shared with the PHP and Python packages", () => {
  it("has the same file as they do", () => {
    expect(createHash("sha256").update(text).digest("hex")).toBe(SHA256);
  });

  it.each(cases.matching)("matching: $id", ({ robots, asks }) => {
    const policy = RobotsPolicy.parse(robots);
    for (const [path, agent, allowed] of asks) {
      expect(policy.allowed(path, agent), JSON.stringify([path, agent])).toBe(allowed);
    }
  });

  it.each(cases.hostile)("hostile rule answered at once: $id", ({ pattern, path, matches }) => {
    const policy = RobotsPolicy.parse(`User-agent: *\nDisallow: ${repeated(pattern)}\n`);
    const target = repeated(path);
    const started = performance.now();
    expect(policy.disallowed(target)).toBe(matches);
    expect(performance.now() - started).toBeLessThan(2000);
  });

  it.each(cases.injection)("a single-line value stays on its line: $id", (item) => {
    expect(builders[item.class].fromArray(item.config).render()).toBe(item.render);
  });

  it.each(cases.protect)("protect(): $id", (item) => {
    const allowedFirst = RobotsTxt.make().userAgent("*").allow(...item.allow).protect(...item.protect);
    const protectedFirst = RobotsTxt.make().protect(...item.protect).userAgent("*").allow(...item.allow);
    for (const robots of [allowedFirst, protectedFirst]) {
      expect(allowLines(robots)).toEqual(item.kept);
      expect(robots.validate()).toEqual([]);
      for (const path of item.blocked) expect(robots.policy().allowed(path), path).toBe(false);
      for (const path of item.open) expect(robots.policy().allowed(path), path).toBe(true);
    }
  });
});

describe("protect() covers crawlers that no group names", () => {
  it.each(cases.default_group)("$id", ({ config, render, issues, asks }) => {
    const robots = RobotsTxt.fromArray(config);
    expect(robots.render()).toBe(render);
    expect(robots.validate()).toEqual(issues);
    for (const [path, agent, allowed] of asks) {
      expect(robots.policy().allowed(path, agent), JSON.stringify([path, agent])).toBe(allowed);
    }
  });
});

describe("security.txt expires", () => {
  it.each(["garbage", "", "2099-13-45", new Date(Number.NaN)])("refuses %s", (when) => {
    expect(() => SecurityTxt.make().expires(when)).toThrow(RangeError);
    expect(() => SecurityTxt.fromArray({ contact: "mailto:a@example.com", expires: when })).toThrow(RangeError);
  });

  it("reports a date that became invalid after it was set", () => {
    const when = new Date("2099-01-01");
    const file = SecurityTxt.make().contact("mailto:a@example.com").expires(when);
    expect(file.validate()).toEqual([]);
    when.setTime(Number.NaN);
    expect(file.validate()).toEqual(["security.txt Expires is not a valid date"]);
  });
});
