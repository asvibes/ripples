export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function monthKey(index) {
  return `2026-${String(index + 1).padStart(2, "0")}`;
}

export function monthRange(index) {
  const start = new Date(Date.UTC(2026, index, 1));
  const end = new Date(Date.UTC(2026, index + 1, 0, 23, 59, 59, 999));
  return { start, end };
}