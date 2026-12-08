import { useCallback, useMemo, useRef, useState } from 'react';
import Seat from './Seat';
import { getPriceForRow, rowLabel, seatId } from '../utils/seatHelpers';

export default function SeatMap({ rows, cols, priceTiers, selected, booked, onToggle }) {
  const gridRef = useRef(null);
  const [focusPos, setFocusPos] = useState({ r: 0, c: 0 });

  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const bookedSet = useMemo(() => new Set(booked), [booked]);

  const handleFocusSeat = useCallback((r, c) => setFocusPos({ r, c }), []);

  const handleKeyDown = useCallback(
    (e, r, c) => {
      let nr = r;
      let nc = c;
      switch (e.key) {
        case 'ArrowRight': nc = Math.min(cols - 1, c + 1); break;
        case 'ArrowLeft': nc = Math.max(0, c - 1); break;
        case 'ArrowDown': nr = Math.min(rows - 1, r + 1); break;
        case 'ArrowUp': nr = Math.max(0, r - 1); break;
        case 'Home': nc = 0; break;
        case 'End': nc = cols - 1; break;
        default: return;
      }
      e.preventDefault();
      gridRef.current?.querySelector(`[data-seat="${seatId(nr, nc)}"]`)?.focus();
    },
    [rows, cols]
  );

  return (
    <div style={{ overflowX: 'auto' }}>
      <div
        aria-hidden="true"
        style={{
          textAlign: 'center',
          background: '#ddd',
          borderRadius: 4,
          padding: 4,
          margin: '0 auto 16px',
          maxWidth: 400,
        }}
      >
        SCREEN / STAGE
      </div>

      <div ref={gridRef} role="grid" aria-label="Seat map" style={{ display: 'inline-block' }}>
        {Array.from({ length: rows }, (_, r) => {
          const letter = rowLabel(r);
          const price = getPriceForRow(priceTiers, letter);
          return (
            <div key={letter} role="row" style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
              <span aria-hidden="true" style={{ width: 20, alignSelf: 'center', fontWeight: 'bold' }}>
                {letter}
              </span>
              {Array.from({ length: cols }, (_, c) => {
                const id = seatId(r, c);
                const status = bookedSet.has(id)
                  ? 'booked'
                  : selectedSet.has(id)
                  ? 'selected'
                  : 'available';
                return (
                  <div key={id} role="gridcell">
                    <Seat
                      id={id}
                      row={r}
                      col={c}
                      status={status}
                      price={price}
                      focusable={focusPos.r === r && focusPos.c === c}
                      onToggle={onToggle}
                      onKeyDown={handleKeyDown}
                      onFocusSeat={handleFocusSeat}
                    />
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <ul style={{ display: 'flex', gap: 16, listStyle: 'none', padding: 0, marginTop: 12 }}>
        <li>⬜ Available</li>
        <li>🟩 Selected ✓</li>
        <li>⬛ Booked ✕</li>
      </ul>
    </div>
  );
}