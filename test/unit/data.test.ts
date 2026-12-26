import { describe, expect, test } from "bun:test";

import {
  canon,
  centuries,
  links,
  papyri,
  relations,
  scrolls,
  sources,
  subjectKinds,
  subjects,
  tellings,
  threads,
  variants,
  works,
} from "../../lib/records";
import { type RecordKind, relationRules, symmetric } from "../../lib/relations";
import { infographicSlugs } from "../../lib/site";
import { t } from "../../lib/text";

const ids = sources.map(({ id }) => id);
const unique = (values: readonly string[]) => expect(new Set(values).size).toBe(values.length);
const web = (url: string) => expect(new URL(url).protocol).toMatch(/^https?:$/);

/** Years are whole numbers, never zero, and ranges run forwards. */
function range(start: number | null, end: number | null) {
  for (const value of [start, end]) {
    if (value === null) continue;
    expect(Number.isInteger(value)).toBe(true);
    expect(value).not.toBe(0);
  }
  if (start !== null && end !== null) expect(start).toBeLessThanOrEqual(end);
}

/** Every address anywhere in a record. */
function addresses(value: unknown): string[] {
  if (typeof value === "string") return /^https?:/.test(value) ? [value] : [];
  if (value && typeof value === "object") return Object.values(value).flatMap(addresses);
  return [];
}

describe("sources", () => {
  test("have unique, readable addresses", () => {
    unique(ids);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  test.each(sources.map((source) => [source.id, source] as const))("%s is complete", (_, s) => {
    range(s.startYear, s.endYear);
    expect(["manuscript", "inscription", "artifact", "archive", "collection", "other"]).toContain(
      s.kind,
    );
    expect(["certain", "probable", "possible", "uncertain"]).toContain(s.found.certainty);
    for (const text of [s.label, s.dateLabel, s.dateBasis, s.summary, s.found.label]) {
      expect(text.trim()).not.toBe("");
    }
    for (const { lat, lon } of [s.found, ...s.held, ...s.journey]) {
      expect(Math.abs(lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(lon)).toBeLessThanOrEqual(180);
    }
    expect(s.citations.length).toBeGreaterThan(0);
    s.citations.forEach(({ url }) => web(url));
    if (s.imageUrl) web(s.imageUrl);
    if (s.quote) web(s.quote.url);
    if (s.dispute) {
      expect(s.dispute.positions.length).toBeGreaterThan(1);
      s.dispute.positions.forEach(({ url }) => web(url));
    }
    expect(t.sources.kinds[s.kind]).toBeDefined();
  });
});

describe("links", () => {
  test("join two different known sources, once per type", () => {
    unique(links.map(({ id }) => id));
    unique(links.map(({ from, to, type }) => [...[from, to].toSorted(), type].join(" ")));
    for (const link of links) {
      expect(ids).toContain(link.from);
      expect(ids).toContain(link.to);
      expect(link.from).not.toBe(link.to);
    }
  });

  test("say what they rest on", () => {
    for (const link of links) {
      web(link.url);
      expect(link.explanation.trim()).not.toBe("");
      expect(link.evidence.trim()).not.toBe("");
      expect(t.link.types[link.type]).toBeDefined();
      expect(t.link.strengths[link.strength]).toBeDefined();
    }
  });

  test("threads name known links", () => {
    unique(threads.map(({ id }) => id));
    const known = new Set(links.map(({ id }) => id));
    for (const thread of threads) {
      expect(thread.links.length).toBeGreaterThan(1);
      unique(thread.links);
      for (const id of thread.links) expect(known.has(id)).toBe(true);
    }
  });
});

describe("persons, peoples, places, buildings and events", () => {
  test("have addresses that no source has", () => {
    unique([...ids, ...subjects.map(({ id }) => id)]);
    for (const { id } of subjects) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  test("are complete and name their evidence", () => {
    for (const subject of subjects) {
      const { point, dispute, citations } = subject;
      expect(subjectKinds).toContain(subject.kind);
      range(subject.startYear, subject.endYear);
      for (const text of [subject.label, subject.dateLabel, subject.summary, point.label]) {
        expect(text.trim()).not.toBe("");
      }
      expect(Math.abs(point.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(point.lon)).toBeLessThanOrEqual(180);
      expect(["certain", "probable", "possible", "uncertain"]).toContain(point.certainty);
      expect(citations.length).toBeGreaterThan(0);
      citations.forEach(({ url }) => web(url));
      if (dispute) {
        expect(dispute.positions.length).toBeGreaterThan(1);
        dispute.positions.forEach(({ url }) => web(url));
      }
    }
  });

  test("are each joined to something", () => {
    const joined = new Set(relations.flatMap(({ from, to }) => [from, to]));
    expect(subjects.filter(({ id }) => !joined.has(id)).map(({ id }) => id)).toEqual([]);
  });
});

describe("relations", () => {
  const kinds = new Map<string, RecordKind>([
    ...ids.map((id) => [id, "source"] as const),
    ...subjects.map(({ id, kind }) => [id, kind] as const),
  ]);

  test("join two known records of the right kinds", () => {
    const wrong = relations.filter(({ from, type, to }) => {
      const [left, right]: readonly (readonly RecordKind[])[] = relationRules[type];
      return from === to || !left!.includes(kinds.get(from)!) || !right!.includes(kinds.get(to)!);
    });
    expect(wrong.map(({ from, type, to }) => `${from} ${type} ${to}`)).toEqual([]);
  });

  test("are told once", () => {
    unique(
      relations.map(({ from, type, to }) =>
        [...(symmetric.has(type) ? [from, to].toSorted() : [from, to]), type].join(" "),
      ),
    );
  });

  test("say what they rest on", () => {
    for (const relation of relations) {
      web(relation.url);
      range(relation.startYear, relation.endYear);
      expect(relation.explanation.trim()).not.toBe("");
      expect(relation.evidence.trim()).not.toBe("");
      expect(t.relations.strengths[relation.strength]).toBeDefined();
    }
  });
});

test("the method page is right about how much rests on Wikipedia", () => {
  const share = relations.filter(({ url }) => url.includes("wikipedia.org")).length;
  expect(share / relations.length).toBeGreaterThan(0.5);
});

test("rival tellings name known sources", () => {
  unique(tellings.map(({ id }) => id));
  for (const { versions } of tellings) {
    expect(versions.length).toBeGreaterThan(1);
    for (const { source, url } of versions) {
      if (source) expect(ids).toContain(source);
      web(url);
    }
  }
});

test("ancient works have dates that run forwards", () => {
  unique(works.map(({ id }) => id));
  for (const work of works) {
    range(work.composedStart, work.composedEnd);
    for (const witness of [work.earliestWitness, work.earliestNearCompleteWitness]) {
      if (witness) range(witness.startYear, witness.endYear);
    }
    expect(work.urls.length).toBeGreaterThan(0);
    work.urls.forEach(web);
  }
});

describe("papyri", () => {
  test("cover verses that exist, in order", () => {
    unique(papyri.papyri.map(({ id }) => id));
    expect(papyri.books).toHaveLength(27);
    for (const papyrus of papyri.papyri) {
      range(papyrus.start, papyrus.end);
      for (const { start, end } of papyrus.opinions) range(start, end);
      web(papyrus.url);
      const perChapter = new Map<string, number>();
      for (const [book, chapter, first, last] of papyrus.passages) {
        expect(papyri.books[book]!.verses[chapter - 1]).toBeGreaterThan(0);
        expect(first).toBeGreaterThan(0);
        expect(last).toBeGreaterThanOrEqual(first);
        const key = `${book}.${chapter}`;
        perChapter.set(key, (perChapter.get(key) ?? 0) + last - first + 1);
      }
      for (const [key, count] of perChapter) {
        const [book, chapter] = key.split(".").map(Number) as [number, number];
        expect(count).toBeLessThanOrEqual(papyri.books[book]!.verses[chapter - 1]!);
      }
    }
  });

  test("leave out passages that a papyrus is known to lack", () => {
    const has = (id: string, book: string, chapter: number, verse: number) =>
      papyri.papyri
        .find((papyrus) => papyrus.id === id)!
        .passages.some(
          ([b, c, first, last]) =>
            papyri.books[b]!.name === book && c === chapter && first <= verse && verse <= last,
        );
    expect(has("P75", "John", 8, 12)).toBe(true);
    expect(has("P75", "John", 8, 1)).toBe(false);
    expect(has("P75", "Luke", 22, 42)).toBe(true);
    expect(has("P75", "Luke", 22, 43)).toBe(false);
    expect(has("P69", "Luke", 22, 42)).toBe(true);
    expect(has("P69", "Luke", 22, 43)).toBe(false);
  });
});

test("the centuries add up", () => {
  for (const { papyri, majuscules, minuscules, lectionaries, total } of centuries.centuries) {
    expect(papyri + majuscules + minuscules + lectionaries).toBe(total);
  }
});

test("the page about the scrolls states the right numbers", () => {
  const names = scrolls.books.flatMap(({ scrolls }) => scrolls.map(({ name }) => name));
  expect(new Set(names).size).toBe(223);
  expect(names.length - new Set(names).size).toBe(5);
  const most = scrolls.books.toSorted((a, b) => b.scrolls.length - a.scrolls.length)[0]!;
  expect(most.book).toBe("Psalms");
  expect(
    scrolls.books.filter(({ scrolls }) => scrolls.length === 0).map(({ book }) => book),
  ).toEqual(["Esther"]);
});

test("the page about variants has fifteen passages with known debates", () => {
  unique(variants.map(({ id }) => id));
  expect(variants).toHaveLength(15);
  for (const { agreement, readings } of variants) {
    expect(t.variants.agreement[agreement]).toBeDefined();
    expect(readings.length).toBeGreaterThan(1);
    for (const { witnesses } of readings) {
      for (const { dateFrom, dateTo } of witnesses) range(dateFrom, dateTo);
    }
  }
});

test("thirteen canon lists give each book a known status", () => {
  expect(canon.lists).toHaveLength(13);
  for (const list of canon.lists) {
    for (const book of [...canon.booksNT, ...canon.booksOther, ...canon.booksOT]) {
      const status = list.status[book];
      expect(status === null || status! in t.canon.legend).toBe(true);
    }
  }
});

test("no working note of the research is shown to visitors", () => {
  const all = JSON.stringify([
    sources,
    subjects,
    relations,
    links,
    tellings,
    works,
    papyri,
    scrolls,
    variants,
    canon,
  ]);
  expect(all.match(/.{40}(?:pages? (?:I )?opened|not opened|\[\d+\]").{20}/)).toBeNull();
});

test("every address in the data is a web address", () => {
  const all = addresses([
    sources,
    subjects,
    relations,
    links,
    tellings,
    works,
    papyri,
    centuries,
    scrolls,
    variants,
    canon,
  ]);
  expect(all.length).toBeGreaterThan(1000);
  all.forEach(web);
});

test("every infographic has its text", () => {
  expect(Object.keys(t.infographics.pages)).toEqual([...infographicSlugs]);
});
