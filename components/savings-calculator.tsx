"use client";
import { useState } from "react";
import { estimateSolar } from "@/lib/savings";

const money = new Intl.NumberFormat("en-IN", {style: "currency", currency:"INR", maximumFractionDigits:0});
const inputs = [
  {key:"bill",label:"Monthly electricity bill (₹)", min:0, max:100000000, initial:""},
  {key:"tariff",label:"Electricity tariff (₹ per kWh)", min:0.1, max:100, initial:"8"},
  {key:"usage",label:"Monthly electricity use (kWh)", min:0, max:10000000, initial:"500"},
  {key:"area",label:"Usable rooftop area (m²)", min:0, max:100000, initial:""},
  {key:"capacity",label:"Proposed system size (kW)", min:0, max:100000, initial:"3"},
  {key:"cost",label:"Estimated installation cost (₹)", min:0, max:1000000000, initial:""},
  {key:"yieldPerKw",label:"Annual yield (kWh per kW)", min:1, max:3000, initial:"1450"},
  {key:"areaPerKw",label:"Usable area per kW (m²)", min:1, max:100, initial:"8"},
  {key:"selfUse",label:"Generation used on site (%)", min:0, max:100, initial:"100"},
] as const;
export function Calculator() {
  const [values, setValues] = useState<Record<string,string>>(() => Object.fromEntries(inputs.map(input=>[input.key,input.initial])));
  const numbers = Object.fromEntries(inputs.map(({key})=>[key,Number(values[key])])) as Parameters<typeof estimateSolar>[0];
  const valid = inputs.every(({key,min,max})=>numbers[key]>=min && numbers[key]<=max) && Boolean(numbers.usage || numbers.bill);
  const estimate = valid ? estimateSolar(numbers) : null;
  const format = (value:number) => new Intl.NumberFormat("en-IN",{maximumFractionDigits:1}).format(value);
  const fields = (items:typeof inputs[number][]) => items.map(({key,label,min,max}) => <label key={key}>{label}<input type="number" step="any" min={min} max={max} value={values[key]} onChange={event=>setValues(previous=>({...previous,[key]:event.target.value}))}/></label>);
  return <div className="calculator">
    <h3>Solar savings estimate</h3>
    <div className="fields">{fields(inputs.slice(0,6))}</div>
    <div className="estimate" aria-live="polite">{estimate ? <><strong>{money.format(estimate.annualSavings)}</strong><span>estimated annual savings</span><dl className="estimate-details">
      <div><dt>Indicative capacity</dt><dd>{format(estimate.capacity)} kW</dd></div>
      <div><dt>Monthly generation</dt><dd>{format(estimate.monthlyGeneration)} kWh</dd></div>
      <div><dt>Monthly savings</dt><dd>{money.format(estimate.monthlySavings)}</dd></div>
      {estimate.payback !== null && <div><dt>Simple payback</dt><dd>{format(estimate.payback)} years</dd></div>}
    </dl></> : <span>Enter a valid tariff and monthly consumption or bill.</span>}</div>
    <details><summary>Calculation and assumptions</summary><div className="fields">{fields(inputs.slice(6))}</div><p>The starting yield is an illustrative input. Entered consumption takes precedence over bill divided by tariff. Available roof area limits capacity. Savings credit only the selected share used on site, capped at monthly consumption. Simple payback divides cost by annual savings. Export credits, subsidy, financing, degradation and maintenance are excluded.</p></details>
    <a href="#request" className="text-link">Get a site-specific quotation</a>
  </div>;
}


