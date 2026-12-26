/** Whatever has a page of its own and can be joined to something else. */
export type RecordKind = "source" | "person" | "people" | "place" | "building" | "event";

type Kinds = readonly RecordKind[];
const anySubject: Kinds = ["person", "people", "place", "building", "event"];
const someone: Kinds = ["person", "people"];
const somewhere: Kinds = ["place", "building"];

/** What may stand on the left and on the right of each relation. */
export const relationRules = {
  names: [["source"], anySubject],
  depicts: [["source"], anySubject],
  "tells-of": [["source"], ["event"]],
  "made-by": [["source"], someone],
  "holds-work-of": [["source"], ["person"]],
  "made-for": [["source"], someone],
  "owned-by": [["source"], someone],
  "made-in": [["source"], somewhere],
  "found-in": [["source"], somewhere],
  "kept-in": [["source"], somewhere],
  "found-by": [["source"], ["person"]],
  "read-by": [["source"], ["person"]],
  "belonged-to": [["person"], ["people"]],
  ruled: [["person"], ["people", "place"]],
  "lived-in": [someone, somewhere],
  "buried-in": [["person"], somewhere],
  built: [someone, somewhere],
  destroyed: [["person", "people", "event"], somewhere],
  conquered: [someone, ["people", "place"]],
  "took-part-in": [someone, ["event"]],
  "happened-at": [["event"], somewhere],
  "led-to": [["event"], ["event"]],
  "lies-in": [somewhere, ["place"]],
  "family-of": [["person"], ["person"]],
  taught: [["person"], ["person"]],
  met: [["person"], ["person"]],
  fought: [someone, someone],
  persecuted: [someone, someone],
  influenced: [someone, someone],
  "gave-rise-to": [["people"], ["people"]],
  "wrote-about": [["person"], anySubject],
  explored: [["person"], somewhere],
  "worshipped-at": [someone, somewhere],
} as const satisfies Record<string, readonly [Kinds, Kinds]>;

/** These read the same in both directions. */
export const symmetric: ReadonlySet<string> = new Set(["family-of", "met", "fought"]);
