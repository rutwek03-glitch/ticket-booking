import { memo } from 'react';

const COLORS = {
  available: { background: '#fff', color: '#222', border: '1px solid #888' },
  selected: { background: '#1a7f37', color: '#fff', border: '1px solid #1a7f37' },
  booked: { background: '#ddd', color: '#777', border: '1px solid #bbb', cursor: 'not-allowed' },
};

const SYMBOL = { available: '', selected: '✓', booked: '✕' };

function Seat({ id, row, col, status, price, focusable, onToggle, onKeyDown, onFocusSeat }) {
  const label = `Row ${id.charAt(0)}, seat ${col + 1}, ${status}, ₹${price}`;

  return (
    <button
      type="button"
      data-seat={id}
      aria-label={label}
      aria-pressed={status === 'selected'}
      aria-disabled={status === 'booked'}
      tabIndex={focusable ? 0 : -1}
      onClick={() => onToggle(id)}
      onKeyDown={(e) => onKeyDown(e, row, col)}
      onFocus={() => onFocusSeat(row, col)}
      style={{
        width: 34,
        height: 34,
        borderRadius: 6,
        fontSize: 12,
        cursor: 'pointer',
        ...COLORS[status],
      }}
    >
      {SYMBOL[status] || col + 1}
    </button>
  );
}

export default memo(Seat);