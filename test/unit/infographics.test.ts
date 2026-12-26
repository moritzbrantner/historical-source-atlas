import { describe, expect, test } from "bun:test";

import { canonBooks, listName } from "../../lib/canon";
import { gapRows } from "../../lib/gap";
import { coverage, dating, passageNames } from "../../lib/papyri";
import { type Papyri, canon, papyri, variants, works } from "../../lib/records";
import { t } from "../../lib/text";
import { witnessGroup, witnessScale } from "../../lib/variants";
import { shortLabel } from "../../lib/web";
import { between, span, year, years } from "../../lib/years";

test("years read as people write them", () => {
  expect([year(-539), year(70), year(1066)]).toEqual(["539 BC", "AD 70", "1066"]);
  expect(years(-5, 5)).toBe("5 BC to AD 5");
  expect(years(100, 100)).toBe("AD 100");
  expect(between(-1, 1)).toBe(1);
  expect(between(-10, -4)).toBe(6);
});

describe("papyrus coverage", () => {
  const small: Papyri = {
    retrieved: "",
    books: [{ name: "Jude", verses: [10] }],
    papyri: [
      {
        id: "A",
        label: "",
        start: 200,
        end: 299,
        opinions: [
          { source: "Orsini and Clarysse 2012", start: 150, end: 200 },
          { source: "Late", start: 300, end: 400 },
        ],
        passages: [
          [0, 1, 1, 3],
          [0, 1, 3, 4],
        ],
        found: null,
        held: null,
        url: "",
        note: null,
      },
    ],
  };
  const papyrus = small.papyri[0]!;

  test("a papyrus counts once its whole range has passed", () => {
    expect(coverage(small, 298, "register")).toMatchObject({ papyri: 0, chapters: 0, share: 0 });
    // Verse 3 is in both passages and counts once.
    expect(coverage(small, 299, "register")).toMatchObject({ papyri: 1, chapters: 1, share: 0.4 });
  });

  test("each school picks its date", () => {
    expect(dating(papyrus, "register").end).toBe(299);
    expect(dating(papyrus, "orsini-clarysse").end).toBe(200);
    expect(dating(papyrus, "earliest").end).toBe(200);
    expect(dating(papyrus, "latest").end).toBe(400);
    expect(dating({ ...papyrus, opinions: [] }, "orsini-clarysse").end).toBe(299);
  });

  test("the four opinions disagree widely about the year 200 and little about 400", () => {
    const at = (year: number) =>
      (["register", "orsini-clarysse", "earliest", "latest"] as const).map(
        (school) => Math.round(coverage(papyri, year, school).share * 1000) / 10,
      );
    expect(at(200)).toEqual([0.6, 2, 43.1, 0.2]);
    expect(Math.max(...at(400)) - Math.min(...at(400))).toBeLessThan(1);
  });

  test("passages read as references", () => {
    expect(passageNames(small, papyrus)).toEqual(["Jude 1:1–3", "Jude 1:3–4"]);
  });
});

test("every work is either in the gap chart or named as left out", () => {
  for (const kind of ["scrap", "complete"] as const) {
    const { rows, leftOut } = gapRows(works, kind, "gap");
    expect(rows.length + leftOut.length).toBe(works.length);
    expect(rows.map(({ gap }) => gap)).toEqual(
      rows.map(({ gap }) => gap).toSorted((a, b) => a - b),
    );
  }
  const written = gapRows(works, "scrap", "age").rows.map((row) => row.written);
  expect(written).toEqual(written.toSorted((a, b) => a - b));
});

test("witnesses fall into three groups and inside their scale", () => {
  const all = variants.flatMap(({ readings }) => readings.flatMap(({ witnesses }) => witnesses));
  expect(new Set(all.map(witnessGroup))).toEqual(new Set(["originals", "translations", "writers"]));
  for (const { readings } of variants) {
    const witnesses = readings.flatMap(({ witnesses }) => witnesses);
    const { at, ticks } = witnessScale(witnesses);
    expect(ticks.length).toBeGreaterThan(1);
    for (const { dateFrom, dateTo } of witnesses) {
      if (dateFrom === null) continue;
      expect(at(dateFrom)).toBeGreaterThanOrEqual(0);
      expect(at(dateTo ?? dateFrom)).toBeLessThanOrEqual(100);
    }
  }
});

test("the canon chart first shows the books that lists differ on", () => {
  const edge = canonBooks(canon, "edge");
  expect(edge).toContain("Revelation");
  expect(edge).not.toContain("Romans");
  expect(canonBooks(canon, "nt")).toHaveLength(27);
  expect(listName("Athanasius, Festal Letter 39")).toBe("Athanasius");
  expect(listName("Eusebius, Church History 3.25")).toBe("Eusebius");
});

test("chart labels stay short", () => {
  expect(shortLabel("The Cyrus Cylinder (British Museum)")).toBe("Cyrus Cylinder");
  expect(shortLabel("A name that is far too long to stand beside a dot").length).toBeLessThan(28);
});

test("ordinals", () => {
  expect([2, 3, 4, 11, 12, 13, 18].map(t.pile.ordinal)).toEqual([
    "2nd",
    "3rd",
    "4th",
    "11th",
    "12th",
    "13th",
    "18th",
  ]);
});

test("a span says which end is not known", () => {
  expect(span(-5, 10)).toBe("5 BC to AD 10");
  expect(span(-5, null)).toBe("from 5 BC");
  expect(span(null, 10)).toBe("until AD 10");
  expect(span(null, null)).toBe("");
});
