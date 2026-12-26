import { canonBooks } from "../../lib/canon";
import { gapRows } from "../../lib/gap";
import { coverage } from "../../lib/papyri";
import { canon, centuries, papyri, scrolls, tellings, variants, works } from "../../lib/records";
import type { InfographicSlug } from "../../lib/site";
import { witnessGroup, witnessScale } from "../../lib/variants";

const W = 240;
const H = 120;
const colours = { originals: "c3", translations: "c2", writers: "c1" } as const;

/** A small picture of each infographic, drawn from its real data. */
const pictures: Record<InfographicSlug, () => React.ReactNode> = {
  "rival-tellings": () =>
    tellings.map(({ id, versions }, row) =>
      versions.map((version, i) => (
        <rect
          key={id + version.name}
          className={i === 0 ? "c1" : i === 1 ? "c3" : "c2"}
          x={i * 82}
          y={row * 20}
          width={Math.min(76, version.text.length / 2)}
          height={12}
        />
      )),
    ),
  "first-copies": () => {
    const { rows } = gapRows(works, "scrap", "gap");
    return rows.map(({ work, written, copy }, i) => {
      const x = (year: number) => ((year + 1850) / 3400) * W;
      return (
        <rect
          key={work.id}
          className="c1"
          x={x(written)}
          y={(i * H) / rows.length}
          width={Math.max(2, x(copy) - x(written))}
          height={2.4}
        />
      );
    });
  },
  papyri: () =>
    coverage(papyri, 300, "register")
      .cells.flatMap((chapters, book) =>
        chapters.map((seen, chapter) => ({
          book,
          chapter,
          share: seen / papyri.books[book]!.verses[chapter]!,
        })),
      )
      .map(({ book, chapter, share }) => (
        <rect
          key={`${book}.${chapter}`}
          className={share > 0 ? "c1" : "off"}
          opacity={share > 0 ? 0.35 + 0.65 * share : 1}
          x={chapter * 8.5}
          y={book * 4.45}
          width={7.5}
          height={3.6}
        />
      )),
  "medieval-pile": () => {
    const most = Math.max(...centuries.centuries.map(({ total }) => total));
    return centuries.centuries.map(({ century, total }, i) => (
      <rect
        key={century}
        className={century <= 4 ? "c1" : "off"}
        x={i * 14.2}
        y={H - Math.max(1.5, (total / most) * H)}
        width={12}
        height={Math.max(1.5, (total / most) * H)}
      />
    ));
  },
  "desert-scrolls": () =>
    scrolls.books.flatMap(({ book, scrolls }, row) =>
      scrolls.map(({ name, place }, i) => (
        <rect
          key={book + name}
          className={place.includes("Cave 4") ? "c3" : place.includes("Qumran") ? "c2" : "c1"}
          x={i * 6.4}
          y={row * 5}
          width={5.4}
          height={4}
        />
      )),
    ),
  variants: () => {
    const witnesses = variants[0]!.readings.flatMap(({ witnesses }) => witnesses);
    const { at } = witnessScale(witnesses);
    return witnesses
      .filter(({ dateFrom }) => dateFrom !== null)
      .map((witness, i, all) => (
        <rect
          key={i}
          className={colours[witnessGroup(witness)]}
          x={(at(witness.dateFrom!) / 100) * W}
          y={(i * H) / all.length}
          width={Math.max(
            4,
            ((at(witness.dateTo ?? witness.dateFrom!) - at(witness.dateFrom!)) / 100) * W,
          )}
          height={(H / all.length) * 0.7}
        />
      ));
  },
  canon: () => {
    const books = canonBooks(canon, "edge");
    return books.flatMap((book, row) =>
      canon.lists.map(({ list, status }, column) => (
        <rect
          key={book + list}
          className={
            status[book] === "included" ? "ink" : status[book] === "disputed" ? "c2" : "off"
          }
          x={column * 18.5}
          y={(row * H) / books.length}
          width={17}
          height={H / books.length - 1.5}
        />
      )),
    );
  },
};

export function Preview({ slug }: { slug: InfographicSlug }) {
  return (
    <svg className="preview" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {pictures[slug]()}
    </svg>
  );
}
