import type { WorkRecord } from "./records";
import { between, middle } from "./years";

export const copyKinds = ["scrap", "complete"] as const;
export type CopyKind = (typeof copyKinds)[number];
export type GapSort = "gap" | "age";
export type GapRow = { work: WorkRecord; written: number; copy: number; gap: number };

const shortTitles = new Set([
  "Poems",
  "Histories",
  "Surviving treatises",
  "Dialogues",
  "Elements",
  "Seven surviving tragedies",
  "Natural History",
  "Roman History",
]);

/** Titles that say nothing on their own get their author. */
export const workName = ({ author, work }: WorkRecord) =>
  author && shortTitles.has(work) ? `${author}, ${work}` : work;

/** Works with a date of writing and this kind of copy, plus those left out. */
export function gapRows(works: readonly WorkRecord[], kind: CopyKind, sort: GapSort) {
  const rows: GapRow[] = [];
  const leftOut: WorkRecord[] = [];
  for (const work of works) {
    const witness = kind === "scrap" ? work.earliestWitness : work.earliestNearCompleteWitness;
    if (work.composedStart === null || witness?.startYear == null) {
      leftOut.push(work);
      continue;
    }
    const written = middle(work.composedStart, work.composedEnd);
    const copy = middle(witness.startYear, witness.endYear);
    rows.push({ work, written, copy, gap: between(written, copy) });
  }
  rows.sort((a, b) => (sort === "gap" ? a.gap - b.gap : a.written - b.written));
  return { rows, leftOut };
}
