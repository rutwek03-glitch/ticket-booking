import { MAX_SEATS } from '../utils/seatHelpers';

export const initialState = { eventId: null, selected: [], booked: [] };

export function bookingReducer(state, action) {
  switch (action.type) {
    case 'INIT_EVENT':
      return state.eventId === action.eventId
        ? state
        : { eventId: action.eventId, selected: [], booked: [] };

    case 'SET_BOOKED':
      return {
        ...state,
        booked: action.seats,
        selected: state.selected.filter((s) => !action.seats.includes(s)),
      };

    case 'ADD_BOOKED':
      return {
        ...state,
        booked: [...state.booked, action.seat],
        selected: state.selected.filter((s) => s !== action.seat),
      };

    case 'TOGGLE_SEAT': {
      const { seat } = action;
      if (state.booked.includes(seat)) return state;
      if (state.selected.includes(seat)) {
        return { ...state, selected: state.selected.filter((s) => s !== seat) };
      }
      if (state.selected.length >= MAX_SEATS) return state;
      return { ...state, selected: [...state.selected, seat] };
    }

    case 'CLEAR_SELECTION':
      return { ...state, selected: [] };

    case 'RESET':
      return initialState;

    default:
      return state;
  }
}