import canonData from "../data/canon.json";
import centuriesData from "../data/centuries.json";
import linksData from "../data/links.json";
import papyriData from "../data/papyri.json";
import relationsData from "../data/relations.json";
import scrollsData from "../data/scrolls.json";
import sourcesData from "../data/sources.json";
import subjectsData from "../data/subjects.json";
import tellingsData from "../data/tellings.json";
import threadsData from "../data/threads.json";
import variantsData from "../data/variants.json";
import worksData from "../data/works.json";
import type { CertaintyLevel } from "../domain/qualification";
import type { DocumentarySourceKind } from "../domain/records";
import type { relationRules } from "./relations";

export type Point = { lat: number; lon: number };

export type SourceRecord = {
  id: string;
  label: string;
  kind: DocumentarySourceKind;
  startYear: number;
  endYear: number;
  dateLabel: string;
  dateBasis: string;
  textDateNote: string;
  found: Point & { label: string; certainty: CertaintyLevel; note: string };
  foundYear: number | null;
  foundHow: string;
  held: (Point & { label: string; shelfmark: string })[];
  languages: string[];
  scripts: string[];
  material: string;
  survivedBy: string;
  summary: string;
  surprise: string;
  journey: (Point & { year: number | null; place: string; what: string; url: string })[];
  quote: { text: string; locator: string; translator: string; url: string } | null;
  dispute: {
    question: string;
    positions: { claim: string; heldBy: string; url: string }[];
  } | null;
  imageUrl: string | null;
  citations: { title: string; publisher: string; url: string; supports: string }[];
};

export type LinkType =
  | "contradicts"
  | "same-event"
  | "same-person"
  | "same-text"
  | "transmission"
  | "deciphered-with"
  | "same-method"
  | "same-findspot"
  | "corroborates"
  | "same-genre"
  | "same-way-of-survival"
  | "same-journey";

export type LinkStrength = "documented" | "scholarly-inference" | "thematic";

export type LinkRecord = {
  id: string;
  from: string;
  to: string;
  type: LinkType;
  topic: string;
  explanation: string;
  strength: LinkStrength;
  /** What the cited page says, in our words or quoted. */
  evidence: string;
  url: string;
};

export const subjectKinds = ["person", "people", "place", "building", "event"] as const;
export type SubjectKind = (typeof subjectKinds)[number];

/** Someone or something the sources speak of: a person, a people, a place, a building, an event. */
export type SubjectRecord = {
  id: string;
  kind: SubjectKind;
  label: string;
  also: string[];
  /** Null where nothing is known, and at the end of what still stands or is still lived in. */
  startYear: number | null;
  endYear: number | null;
  dateLabel: string;
  dateBasis: string;
  point: Point & { label: string; certainty: CertaintyLevel };
  summary: string;
  surprise: string;
  dispute: SourceRecord["dispute"];
  citations: SourceRecord["citations"];
};

/** Read from left to right: `from` built `to`. `lib/relations.ts` says which kinds each may join. */
export type RelationType = keyof typeof relationRules;
/** A tradition is told by later or religious texts and is not shown independently. */
export type RelationStrength = "documented" | "scholarly-inference" | "tradition";
export type RelationRecord = {
  from: string;
  type: RelationType;
  to: string;
  explanation: string;
  strength: RelationStrength;
  startYear: number | null;
  endYear: number | null;
  evidence: string;
  url: string;
};

export type Thread = { id: string; label: string; links: string[] };

export type Telling = {
  id: string;
  label: string;
  versions: { name: string; source: string | null; text: string; url: string }[];
  common: string;
  apart: string;
};

type Witness = {
  name: string;
  startYear: number | null;
  endYear: number | null;
  extent?: string | null;
};
export type WorkRecord = {
  id: string;
  work: string;
  author: string | null;
  composedStart: number | null;
  composedEnd: number | null;
  composedBasis: string;
  earliestWitness: Witness | null;
  earliestNearCompleteWitness: Witness | null;
  witnessCount: number | null;
  countBasis: string;
  countAsOf: number | string | null;
  howSurvived: string;
  note: string;
  caution: string | null;
  urls: string[];
};

export type DateOpinion = { source: string; start: number; end: number; approximated?: boolean };
/** Book, chapter, first and last verse. The book is an index into `books`. */
export type Passage = [book: number, chapter: number, first: number, last: number];
export type Papyrus = {
  id: string;
  label: string;
  start: number;
  end: number;
  opinions: DateOpinion[];
  passages: Passage[];
  found: string | null;
  held: string | null;
  url: string;
  note: string | null;
};
export type Papyri = {
  retrieved: string;
  books: { name: string; verses: number[] }[];
  papyri: Papyrus[];
};

export type Century = {
  century: number;
  papyri: number;
  majuscules: number;
  minuscules: number;
  lectionaries: number;
  total: number;
};

export type Scroll = {
  name: string;
  place: string;
  dateText: string | null;
  language: string | null;
  url: string;
};
export type ScrollBook = { book: string; section: string; scrolls: Scroll[] };

export type VariantWitness = {
  name: string;
  dateFrom: number | null;
  dateTo: number | null;
  dateText: string;
  type: string;
  note?: string;
};
export type Reading = {
  label: string;
  text: string | null;
  original: string | null;
  witnesses: VariantWitness[];
  witnessNote?: string;
};
export type Agreement = "near-unanimous" | "broad" | "contested" | "divided";
export type VariantRecord = {
  id: string;
  reference: string;
  title: string;
  about: string;
  readings: Reading[];
  majorityView: string;
  explanation: string;
  dissent: string | null;
  agreement: Agreement;
  note: string | null;
  url: string;
  moreUrls: string[];
};

export type CanonStatus = "included" | "disputed" | "excluded" | "not mentioned" | "lost";
export type CanonList = {
  list: string;
  kind: string;
  dateText: string;
  place: string;
  note: string;
  url: string;
  status: Record<string, CanonStatus | null>;
  statusDetail?: Record<string, string>;
};
export type Canon = {
  statusValues: Record<string, string>;
  booksNT: string[];
  booksOther: string[];
  booksOT: string[];
  lists: CanonList[];
};

// JSON imports widen every literal to string; `test/unit/data.test.ts` checks the values.
export const sources = sourcesData as unknown as SourceRecord[];
export const links = linksData as LinkRecord[];
export const subjects = subjectsData as unknown as SubjectRecord[];
export const relations = relationsData as unknown as RelationRecord[];
export const threads: Thread[] = threadsData;
export const tellings: Telling[] = tellingsData;
export const works = worksData as unknown as WorkRecord[];
export const papyri = papyriData as unknown as Papyri;
export const centuries: { source: { title: string; url: string }; centuries: Century[] } =
  centuriesData;
export const scrolls: {
  books: ScrollBook[];
  outside: { book: string; manuscripts: number | null; url: string }[];
} = scrollsData;
export const variants = variantsData as unknown as VariantRecord[];
export const canon = canonData as unknown as Canon;
