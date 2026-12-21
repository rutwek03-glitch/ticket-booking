import { describe, expect, it } from 'vitest';
import { bookingReducer, initialState } from './bookingReducer';

const base = { eventId: '1', selected: [], booked: ['A1'] };

describe('bookingReducer', () => {
  it('selects and deselects a seat', () => {
    const selected = bookingReducer(base, { type: 'TOGGLE_SEAT', seat: 'B2' });
    expect(selected.selected).toEqual(['B2']);
    const cleared = bookingReducer(selected, { type: 'TOGGLE_SEAT', seat: 'B2' });
    expect(cleared.selected).toEqual([]);
  });

  it('ignores a booked seat', () => {
    const next = bookingReducer(base, { type: 'TOGGLE_SEAT', seat: 'A1' });
    expect(next.selected).toEqual([]);
  });

  it('does not allow more than 6 seats', () => {
    const full = { ...base, selected: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'] };
    const next = bookingReducer(full, { type: 'TOGGLE_SEAT', seat: 'C1' });
    expect(next.selected).toHaveLength(6);
  });

  it('removes seats from the selection when they become booked (conflict)', () => {
    const state = { ...base, selected: ['B2', 'B3'] };
    const next = bookingReducer(state, { type: 'ADD_BOOKED', seat: 'B2' });
    expect(next.booked).toContain('B2');
    expect(next.selected).toEqual(['B3']);

    const synced = bookingReducer(state, { type: 'SET_BOOKED', seats: ['A1', 'B3'] });
    expect(synced.selected).toEqual(['B2']);
  });

  it('keeps the selection for the same event and clears it for a different one', () => {
    const state = { ...base, selected: ['B2'] };
    expect(bookingReducer(state, { type: 'INIT_EVENT', eventId: '1' })).toBe(state);
    const other = bookingReducer(state, { type: 'INIT_EVENT', eventId: '2' });
    expect(other).toEqual({ eventId: '2', selected: [], booked: [] });
  });

  it('resets to the initial state', () => {
    expect(bookingReducer({ ...base, selected: ['B2'] }, { type: 'RESET' })).toEqual(initialState);
  });
});