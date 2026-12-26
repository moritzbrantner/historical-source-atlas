import { expect, test } from "bun:test";

import { examples } from "../../lib/examples";
import { edges, nodes, subjectCards, subjectPage } from "../../lib/atlas";
import { findNamed } from "../../lib/find";
import { type Edge, chain, neighbourhood } from "../../lib/graph";
import { links, relations, subjects } from "../../lib/records";

const edge = (from: string, to: string, strength: Edge["strength"] = "documented"): Edge => ({
  from,
  to,
  says: "",
  back: "",
  strength,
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

test("a chain never takes a longer way to avoid a busy record", () => {
  const list = [
    ...["1", "2", "3", "4", "5", "6"].map((id) => edge("hub", id)),
    edge("a", "hub"),
    edge("hub", "z"),
    edge("a", "b"),
    edge("b", "c"),
    edge("c", "z"),
  ];
  expect(route(list, "a", "z")).toEqual(["hub", "z"]);
});

test("a chain takes a tradition only where nothing firmer is as short", () => {
  const told = [edge("a", "told", "tradition"), edge("told", "z")];
  expect(route([...told, edge("a", "known"), edge("known", "z")], "a", "z")).toEqual([
    "known",
    "z",
  ]);
  const longer = [edge("a", "b"), edge("b", "c"), edge("c", "z")];
  expect(route([...told, ...longer], "a", "z")).toEqual(["told", "z"]);
});

test("chains use every relation, and links that are more than a comparison", () => {
  const proven = links.filter(({ strength }) => strength !== "thematic");
  expect(edges).toHaveLength(relations.length + proven.length);
  expect(edges.filter(({ strength }) => strength === "thematic")).toEqual([]);
  expect(edges.find(({ from, to }) => from === "darius-i" && to === "persians")).toMatchObject({
    says: "Ruled",
    back: "Ruled by",
  });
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

test("a name is found in full first, then by its start, then by another name", () => {
  const records = [
    { id: "1", label: "Ur-Nammu" },
    { id: "2", label: "Ur" },
    { id: "3", label: "Khufu", also: ["Cheops"] },
  ];
  expect(findNamed(records, " ur ")?.id).toBe("2");
  expect(findNamed(records, "ur-")?.id).toBe("1");
  expect(findNamed(records, "nammu")?.id).toBe("1");
  expect(findNamed(records, "cheo")?.id).toBe("3");
  expect(findNamed(records, "zzz")).toBeUndefined();
  expect(findNamed(records, " ")).toBeUndefined();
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
