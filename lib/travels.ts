import type { SourceRecord } from "./records";
import { t } from "./text";

export type Stop = {
  year: number | null;
  place: string;
  what: string;
  lon: number;
  lat: number;
  url?: string;
};

/** Degrees within which two points are the same place on these maps. */
const sameSpot = 0.5;

/**
 * The find place among the later stops, in order of time. An undated find comes first,
 * unless a stop at the same place already covers it.
 */
export function travels({
  found,
  foundYear,
  foundHow,
  journey,
}: Pick<SourceRecord, "found" | "foundYear" | "foundHow" | "journey">): Stop[] {
  const find: Stop = {
    year: foundYear,
    place: found.label,
    what: foundHow || t.source.findPlace,
    lon: found.lon,
    lat: found.lat,
  };
  const told = journey.some(
    (stop) =>
      (foundYear === null || stop.year === foundYear) &&
      Math.hypot(stop.lat - found.lat, stop.lon - found.lon) < sameSpot,
  );
  if (told) return journey;
  const later =
    foundYear === null ? 0 : journey.findIndex(({ year }) => year === null || year >= foundYear);
  return journey.toSpliced(later < 0 ? journey.length : later, 0, find as (typeof journey)[number]);
}
