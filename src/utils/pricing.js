import { rowLabel } from './seatHelpers';

// rows = number of rows, prices = [front, middle, back]
export function buildPriceTiers(rows, prices) {
  const a = Math.ceil(rows / 3);
  const b = Math.ceil((2 * rows) / 3);
  const ranges = [
    [0, a - 1],
    [a, b - 1],
    [b, rows - 1],
  ];

  const tiers = {};
  ranges.forEach(([start, end], i) => {
    if (end < start) return;
    tiers[`${rowLabel(start)}-${rowLabel(end)}`] = Number(prices[i]);
  });
  return tiers;
}