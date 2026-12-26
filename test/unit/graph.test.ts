import { expect, test } from "bun:test";

import { examples } from "../../lib/examples";
import { edges, nodes, subjectCards, subjectPage } from "../../lib/atlas";
import { type Edge, chain, neighbourhood } from "../../lib/graph";
import { relations, subjects } from "../../lib/records";

const edge = (from: string, to: string): Edge => ({
  from,
  to,
  says: "",
  back: "",
  explanation: "",
  url: "",
});
const route = (list: Edge[], from: string, to: string) =>
  chain(neighbourhood(list), from, to)?.map(({ next }) => next);

test("a chain takes the shortest way, in either direction", () => {
  const list = [edge("a", "b"), edge("c", "b"), edge("c", "d"), edge("a", "x"), edge("x", "y")];
  expect(route(list, "a", "d")).toEqual(["b", "c", "d"]);
  expect(route(list, "d", "a")).toEqual(["c", "b", "a"]);
  expect(route(list, "a", "a")).toEqual([]);
});

test("a chain goes around a busy record if another way is as short", () => {
  const busy = ["1", "2", "3", "4", "5", "6"].map((id) => edge("hub", id));
  const list = [
    ...busy,
    edge("a", "hub"),
    edge("hub", "z"),
    edge("a", "quiet"),
    edge("quiet", "z"),
  ];
  expect(route(list, "a", "z")).toEqual(["quiet", "z"]);
});

test("without a connection there is no chain", () => {
  expect(route([edge("a", "b"), edge("c", "d")], "a", "d")).toBeUndefined();
});

test("the examples are joined", () => {
  const around = neighbourhood(edges);
  for (const [from, to] of examples) {
    expect(nodes.has(from) && nodes.has(to)).toBe(true);
    expect(chain(around, from, to)!.length).toBeGreaterThan(1);
  }
});

test("a page has every relation of its record and no others", () => {
  for (const { id } of subjects) {
    const expected = relations.filter(({ from, to }) => from === id || to === id);
    const found = subjectPage(id)!.relations;
    expect(new Set(found)).toEqual(new Set(expected));
    expect(found).toHaveLength(expected.length);
  }
  expect(subjectPage("no-such-record")).toBeNull();
});

test("the list has every record once", () => {
  expect(
    subjectCards()
      .map(({ id }) => id)
      .toSorted(),
  ).toEqual(subjects.map(({ id }) => id).toSorted());
});
