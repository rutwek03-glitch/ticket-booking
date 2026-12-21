import { describe, expect, it } from 'vitest';
import { allSeatIds, getPriceForRow, getPriceForSeat, seatId, totalPrice } from './seatHelpers';

const tiers = { 'A-C': 300, 'D-F': 200, 'G-H': 150 };

describe('seatId', () => {
  it('builds labels from row and column indexes', () => {
    expect(seatId(0, 0)).toBe('A1');
    expect(seatId(2, 11)).toBe('C12');
  });
});

describe('allSeatIds', () => {
  it('lists every seat in row order', () => {
    expect(allSeatIds(2, 3)).toEqual(['A1', 'A2', 'A3', 'B1', 'B2', 'B3']);
  });
});

describe('getPriceForRow', () => {
  it('returns the price of the tier that contains the row', () => {
    expect(getPriceForRow(tiers, 'A')).toBe(300);
    expect(getPriceForRow(tiers, 'C')).toBe(300);
    expect(getPriceForRow(tiers, 'D')).toBe(200);
    expect(getPriceForRow(tiers, 'H')).toBe(150);
  });

  it('returns 0 for a row outside every tier', () => {
    expect(getPriceForRow(tiers, 'Z')).toBe(0);
  });
});

describe('getPriceForSeat and totalPrice', () => {
  it('reads the row letter from the seat id', () => {
    expect(getPriceForSeat(tiers, 'B5')).toBe(300);
  });

  it('adds up the price of every selected seat', () => {
    expect(totalPrice(['A1', 'D2', 'G3'], tiers)).toBe(650);
    expect(totalPrice([], tiers)).toBe(0);
  });
});