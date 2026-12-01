export type SavingsInputs = {
  bill: number;
  tariff: number;
  usage: number;
  area: number;
  capacity: number;
  yieldPerKw: number;
  areaPerKw: number;
  selfUse: number;
  cost: number;
};

export function estimateSolar(input: SavingsInputs) {
  const usage = input.usage || input.bill / input.tariff;
  const roofCapacity = input.area ? input.area / input.areaPerKw : Infinity;
  const requested = input.capacity || (input.area ? roofCapacity : usage * 12 / input.yieldPerKw);
  const capacity = Math.floor(Math.min(requested, roofCapacity) * 10) / 10;
  const monthlyGeneration = capacity * input.yieldPerKw / 12;
  const monthlySavings = Math.min(usage, monthlyGeneration * input.selfUse / 100) * input.tariff;
  const annualSavings = monthlySavings * 12;
  return {capacity, monthlyGeneration, monthlySavings, annualSavings, payback: input.cost && annualSavings ? input.cost / annualSavings : null};
}

