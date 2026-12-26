import type { Canon } from "./records";

export const canonViews = ["edge", "nt", "ot"] as const;
export type CanonView = (typeof canonViews)[number];

/** The edge view keeps the New Testament books that at least one list doubts or leaves out. */
export function canonBooks({ booksNT, booksOther, booksOT, lists }: Canon, view: CanonView) {
  if (view === "nt") return booksNT;
  if (view === "ot") return booksOT;
  const doubted = booksNT.filter((book) =>
    lists.some(({ status }) =>
      ["disputed", "excluded", "not mentioned"].includes(status[book] ?? ""),
    ),
  );
  return [...doubted, ...booksOther];
}

/** Column heading: the list's name without its reference. */
export const listName = (name: string) =>
  name
    .replace(/^Rome 382 \/ /, "")
    .replace(/, (Church History|Festal Letter) [\d.]+$| \(81 books\)$/, "");
