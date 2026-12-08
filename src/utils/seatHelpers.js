export const MAX_SEATS = 6;

export const rowLabel = (index) => String.fromCharCode(65 + index);
export const seatId = (rowIndex, colIndex) => `${rowLabel(rowIndex)}${colIndex + 1}`;

export function allSeatIds(rows, cols) {
  const ids = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) ids.push(seatId(r, c));
  }
  return ids;
}

// priceTiers looks like { "A-C": 300, "D-F": 200 }
export function getPriceForRow(priceTiers, rowLetter) {
  for (const [range, price] of Object.entries(priceTiers)) {
    const [start, end = start] = range.split('-');
    if (rowLetter >= start && rowLetter <= end) return price;
  }
  return 0;
}

export const getPriceForSeat = (priceTiers, id) => getPriceForRow(priceTiers, id.charAt(0));

export function totalPrice(selected, priceTiers) {
  return selected.reduce((sum, id) => sum + getPriceForSeat(priceTiers, id), 0);
}