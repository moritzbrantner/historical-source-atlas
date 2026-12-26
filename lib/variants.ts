import type { VariantWitness } from "./records";

export const witnessGroups = ["originals", "translations", "writers"] as const;
export type WitnessGroup = (typeof witnessGroups)[number];

export function witnessGroup({ type }: Pick<VariantWitness, "type">): WitnessGroup {
  if (type === "translation") return "translations";
  return type.endsWith("writer") ? "writers" : "originals";
}

/** The scale of a passage's chart: whole centuries around its dated witnesses. */
export function witnessScale(witnesses: readonly VariantWitness[]) {
  const dated = witnesses.filter((witness) => witness.dateFrom !== null);
  const first = Math.min(...dated.map((witness) => witness.dateFrom!));
  const last = Math.max(...dated.map((witness) => witness.dateTo ?? witness.dateFrom!));
  const start = Math.floor((first - 30) / 100) * 100;
  const end = Math.ceil((last + 30) / 100) * 100;
  const step = [100, 200, 250, 500, 1000].find((size) => (end - start) / size <= 5) ?? 1000;
  const ticks: number[] = [];
  for (let tick = Math.ceil(start / step) * step; tick <= end; tick += step) ticks.push(tick);
  return { at: (year: number) => ((year - start) / (end - start)) * 100, ticks };
}
