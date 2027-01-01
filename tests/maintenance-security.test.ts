import {readFileSync} from "node:fs";
import {expect,it,vi} from "vitest";
import {AgentsTxt,HumansTxt,LlmsTxt,RobotsTxt,SecurityTxt,Sitemap,RobotsPolicy} from "../src/index.js";

it("does not use a backtracking regular expression for access decisions",()=>{
  const policy=RobotsPolicy.parse("User-agent: *\nDisallow: /a*b$\n");
  const original=RegExp.prototype.test;
  const trap=vi.spyOn(RegExp.prototype,"test").mockImplementation(function(this:RegExp,text:string){
    if(this.source==="^/a.*b$")throw new Error("backtracking pattern used");
    return original.call(this,text);
  });
  let blocked=false;
  try {blocked=policy.disallowed("/aaab");}finally{trap.mockRestore();}
  expect(blocked).toBe(true);
});

it("already handles numeric agent names",()=>{
  const policy=RobotsPolicy.parse("User-agent: 123\nDisallow: /\n");
  expect(policy.allowed("/x","SomeBot")).toBe(true);
  expect(policy.allowed("/x","SomeBot/123")).toBe(false);
});

const builders={AgentsTxt,HumansTxt,LlmsTxt,RobotsTxt,SecurityTxt,Sitemap};
const cases=JSON.parse(readFileSync(new URL("./fixtures/security-values.json",import.meta.url),"utf8")) as Array<{id:string;class:keyof typeof builders;config:object;render:string}>;
it.each(cases)("keeps generated values on one line: $id",row=>{
  expect(builders[row.class].fromArray(row.config).render()).toBe(row.render);
});
