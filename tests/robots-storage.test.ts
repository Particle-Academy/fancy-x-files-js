import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { RobotsPolicy } from "../src/index.js";

it("stores shared rule blocks once while keeping every access decision", () => {
  const fixture = JSON.parse(readFileSync(new URL("./fixtures/robots-blocks.json", import.meta.url), "utf8"));
  const policy = RobotsPolicy.parse(fixture.text);
  for (const [agent, path, allowed] of fixture.cases) expect(policy.allowed(path, agent)).toBe(allowed);
  let records = 0;
  const seen = new Set<object>();
  const walk = (value: unknown): void => {
    if (typeof value !== "object" || value === null || seen.has(value)) return;
    seen.add(value);
    if ("type" in value && "pattern" in value) { records++; return; }
    for (const child of value instanceof Map ? value.values() : Object.values(value)) walk(child);
  };
  walk(policy);
  expect(records).toBe(fixture.storedRules);
});
