import { createContext, useContext, useMemo, useReducer } from 'react';
import { MAX_SEATS } from '../utils/seatHelpers';

const BookingContext = createContext(null);

const initialState = { eventId: null, selected: [], booked: [] };

function reducer(state, action) {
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

export function BookingProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useBooking = () => {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used inside BookingProvider');
  return ctx;
};