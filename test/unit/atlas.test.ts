import { expect, test } from "bun:test";

import { atlas, buildModel, sourceCards, sourcePage, subjectCards } from "../../lib/atlas";
import { links, relations, sources, subjects } from "../../lib/records";
import { projectMapPlaceClaims, projectTimelineClaims } from "../../domain";

test("every source is dated and placed once", () => {
  const claims = (kind: string, all: readonly { assertion: { id: string } }[]) =>
    all.filter(({ assertion }) => assertion.id.startsWith(kind));
  expect(claims("made:", projectTimelineClaims(atlas.model))).toHaveLength(sources.length);
  expect(claims("found:", projectMapPlaceClaims(atlas.model))).toHaveLength(sources.length);
  const cards = sourceCards();
  expect(cards).toHaveLength(sources.length);
  expect(cards.map(({ startYear }) => startYear)).toEqual(
    cards.map(({ startYear }) => startYear).toSorted((a, b) => a - b),
  );
  for (const source of sources) {
    const card = cards.find(({ id }) => id === source.id)!;
    expect(card.found).toEqual({
      lat: source.found.lat,
      lon: source.found.lon,
      label: source.found.label,
    });
  }
});

test("a source page has the links in both directions and no others", () => {
  for (const { id } of sources) {
    const page = sourcePage(id)!;
    const joined = ({ from, to }: { from: string; to: string }) => from === id || to === id;
    expect(page.links).toEqual(links.filter(joined));
    expect(new Set(page.relations)).toEqual(new Set(relations.filter(joined)));
  }
  expect(sourcePage("no-such-source")).toBeNull();
});

test("no claim lacks its evidence", () => {
  for (const { provenance } of atlas.model.assertions) expect(provenance.status).toBe("known");
});

test("positions in a dispute stay side by side", () => {
  const source = sources.find(({ dispute }) => dispute)!;
  const claims = atlas.model.assertions.filter(
    ({ subject, predicate }) => subject.id === source.id && predicate === source.dispute!.question,
  );
  expect(claims).toHaveLength(source.dispute!.positions.length);
});

test("a link to a source that does not exist is refused", () => {
  expect(() => buildModel(sources, [{ ...links[0]!, to: "nowhere" }])).toThrow(/missing/);
});

test("search finds a source through its claims", () => {
  const find = (word: string) => sourceCards().filter(({ text }) => text.includes(word));
  expect(find("rosetta stone").map(({ id }) => id)).toContain("philae-obelisk");
});

test("subjects are listed by their first year and found by their other names", () => {
  const cards = subjectCards();
  const starts = cards.map(({ startYear, endYear }) => startYear ?? endYear ?? Infinity);
  expect(starts).toEqual(starts.toSorted((a, b) => a - b));
  for (const { id, also } of subjects) {
    const { text } = cards.find((card) => card.id === id)!;
    for (const name of also) expect(text).toContain(name.toLowerCase());
  }
});
