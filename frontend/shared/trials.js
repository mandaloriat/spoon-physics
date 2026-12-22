// Only the selected, bounded input crosses from a quick experiment to its full bench.
export const trials = {
  airfoil: {
    param: 'alpha',
    min: -4,
    max: 8,
    step: 0.1,
    start: 4,
    unit: '°',
    result: 'N/m',
    digits: 0,
    examples: [-4, -2, 0, 4],
  },
  truss: {
    param: 'height',
    min: 1,
    max: 6,
    step: 0.5,
    start: 3,
    unit: 'm',
    result: 'mm',
    digits: 2,
    examples: [2, 3, 4, 5],
  },
  heatsink: {
    param: 'fins',
    min: 1,
    max: 20,
    step: 1,
    start: 6,
    unit: '',
    result: '°C',
    digits: 1,
    examples: [6, 10, 16, 11],
  },
  sensor: {
    param: 'gap',
    min: 60,
    max: 180,
    step: 10,
    start: 90,
    unit: 'µm',
    result: 'pF',
    digits: 2,
    examples: [60, 90, 120, 180],
  },
};

export function trialValue(
  name,
  raw = new URLSearchParams(location.search).get(trials[name].param),
) {
  const { min, max, step } = trials[name];
  if (!raw || !/^-?\d{1,3}(\.\d)?$/.test(raw)) return null;
  const n = Number(raw);
  if (n < min || n > max || (Math.round(n * 10) - min * 10) % Math.round(step * 10) !== 0)
    return null;
  return n;
}
