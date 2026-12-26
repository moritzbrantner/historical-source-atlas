/** Years are whole numbers without a zero; negative years are BC. */
export function year(value: number): string {
  if (value < 0) return `${-value} BC`;
  return value < 1000 ? `AD ${value}` : `${value}`;
}

export function years(start: number, end: number): string {
  return start === end ? year(start) : `${year(start)} to ${year(end)}`;
}

/** Like `years`, where either end may be unknown or still to come. */
export function span(start: number | null, end: number | null): string {
  if (start !== null && end !== null) return years(start, end);
  if (start !== null) return `from ${year(start)}`;
  return end === null ? "" : `until ${year(end)}`;
}

export const middle = (start: number, end: number | null | undefined) =>
  (start + (end ?? start)) / 2;

/** Years between two dates. There is no year zero, so crossing it takes one off. */
export const between = (from: number, to: number) => to - from - (from < 0 && to > 0 ? 1 : 0);
