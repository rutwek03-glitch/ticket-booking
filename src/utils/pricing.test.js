import { describe, expect, it } from 'vitest';
import { buildPriceTiers } from './pricing';

describe('buildPriceTiers', () => {
  it('splits 8 rows into front, middle and back tiers', () => {
    expect(buildPriceTiers(8, [300, 200, 100])).toEqual({
      'A-C': 300,
      'D-F': 200,
      'G-H': 100,
    });
  });

  it('splits 10 rows', () => {
    expect(buildPriceTiers(10, ['500', '300', '200'])).toEqual({
      'A-D': 500,
      'E-G': 300,
      'H-J': 200,
    });
  });
});