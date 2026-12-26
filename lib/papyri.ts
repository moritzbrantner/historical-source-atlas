import type { DateOpinion, Papyri, Papyrus } from "./records";

export const datingSchools = ["register", "orsini-clarysse", "earliest", "latest"] as const;
export type DatingSchool = (typeof datingSchools)[number];

export type Dating = Pick<DateOpinion, "start" | "end" | "approximated"> & {
  /** Null for the register itself. */
  source: string | null;
};

export const datings = (papyrus: Papyrus): Dating[] => [
  { source: null, start: papyrus.start, end: papyrus.end },
  ...papyrus.opinions,
];

/** The date a school gives a papyrus. Schools that skip it fall back to the register. */
export function dating(papyrus: Papyrus, school: DatingSchool): Dating {
  const all = datings(papyrus);
  const byEnd = all.toSorted((a, b) => a.end - b.end || a.start - b.start);
  if (school === "earliest") return byEnd[0]!;
  if (school === "latest") return byEnd.at(-1)!;
  const named = all.find(({ source }) => source?.startsWith("Orsini"));
  return (school === "orsini-clarysse" && named) || all[0]!;
}

/** Verses readable on papyri whose whole date range has passed by `year`. */
export function coverage({ books, papyri }: Papyri, year: number, school: DatingSchool) {
  const seen = books.map((book) => book.verses.map(() => new Set<number>()));
  let counted = 0;
  for (const papyrus of papyri) {
    if (dating(papyrus, school).end > year) continue;
    counted++;
    for (const [book, chapter, first, last] of papyrus.passages) {
      for (let verse = first; verse <= last; verse++) seen[book]![chapter - 1]!.add(verse);
    }
  }
  const cells = seen.map((chapters) => chapters.map((verses) => verses.size));
  const all = cells.flat();
  const total = books.flatMap((book) => book.verses).reduce((sum, verses) => sum + verses, 0);
  return {
    cells,
    papyri: counted,
    chapters: all.filter((verses) => verses > 0).length,
    share: all.reduce((sum, verses) => sum + verses, 0) / total,
  };
}

export function passageNames({ books }: Pick<Papyri, "books">, papyrus: Papyrus): string[] {
  return papyrus.passages.map(
    ([book, chapter, first, last]) =>
      `${books[book]!.name} ${chapter}:${first}${last === first ? "" : `–${last}`}`,
  );
}
