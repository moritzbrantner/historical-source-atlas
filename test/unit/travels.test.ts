import { expect, test } from "bun:test";

import { sources } from "../../lib/records";
import { travels } from "../../lib/travels";

test("the travels of every source run forwards in time", () => {
  for (const source of sources) {
    const dated = travels(source).flatMap(({ year }) => year ?? []);
    expect(dated).toEqual(dated.toSorted((a, b) => a - b));
  }
});

test("the find is told once", () => {
  const found = { lat: 1, lon: 1, label: "Here", certainty: "certain" as const, note: "" };
  const stop = (year: number, lat: number) => ({ year, lat, lon: 1, place: "", what: "", url: "" });
  const years = (foundYear: number | null, ...stops: ReturnType<typeof stop>[]) =>
    travels({ found, foundYear, foundHow: "Dug up", journey: stops }).map(({ year }) => year);
  expect(years(1900, stop(1000, 1), stop(1950, 9))).toEqual([1000, 1900, 1950]);
  expect(years(1900, stop(1900, 1), stop(1950, 9))).toEqual([1900, 1950]);
  expect(years(1900, stop(1900, 9))).toEqual([1900, 1900]);
  expect(years(null, stop(500, 1), stop(1900, 9))).toEqual([500, 1900]);
  expect(years(null, stop(1900, 9))).toEqual([null, 1900]);
});
