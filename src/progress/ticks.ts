const NICE_STEPS = [1, 2, 5, 10];
const INTERVALS = 3;

export function getTicks(values: number[]): number[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const step = findStep((max - min) / INTERVALS);
  const isFlat = min === max;
  const first = Math.max(0, Math.floor(min / step) * step - (isFlat ? step : 0));
  const last = Math.ceil(max / step) * step + (isFlat ? step : 0);

  return Array.from({ length: (last - first) / step + 1 }, (_, index) => first + index * step);
}

function findStep(rough: number): number {
  const power = 10 ** Math.floor(Math.log10(Math.max(rough, 1)));

  return (NICE_STEPS.find(step => step * power >= rough) ?? 10) * power;
}
