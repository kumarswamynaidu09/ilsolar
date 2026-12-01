import test from "node:test";
import assert from "node:assert/strict";
import { estimateSolar } from "../lib/savings.ts";
import { csvCell, leadSearch } from "../lib/lead-tools.ts";

const base={bill:0,tariff:8,usage:500,area:0,capacity:3,yieldPerKw:1450,areaPerKw:8,selfUse:100,cost:0};
test("estimator respects roof area, self-use and the retail offset cap",()=>{
  assert.equal(estimateSolar(base).annualSavings,34800);
  const estimate=estimateSolar({...base,area:16,selfUse:50,cost:116000});
  assert.equal(estimate.capacity,2);
  assert.ok(Math.abs(estimate.annualSavings-11600)<1e-8);
  assert.ok(Math.abs(estimate.payback-10)<1e-8);
  assert.equal(estimateSolar({...base,usage:1}).monthlySavings,8);
});
test("estimator derives usage from a bill when consumption is blank",()=>{
  const estimate=estimateSolar({...base,bill:800,usage:0,capacity:0});
  assert.equal(estimate.capacity,.8);
  assert.equal(estimate.payback,null);
});
test("CSV neutralizes formulas and search excludes filter operators",()=>{
  assert.equal(csvCell(" =1+2"),"\"' =1+2\"");
  assert.equal(csvCell('a"b'), '"a""b"');
  assert.equal(leadSearch("Eluru,).*(%"),"Eluru.");
});

