import {
  type Assertion,
  type ClaimSubjectRef,
  type EvidenceItemRef,
  type HistoricalRef,
  certainty,
  createAtlasEvidenceModel,
  digitalRef,
  documentaryRef,
  evidenceRef,
  historicalRef,
  knownProvenance,
  projectHistoricalEntityDetail,
  projectMapPlaceClaims,
  projectSearchDocuments,
  projectSourceDetail,
  projectTimelineClaims,
  temporalQualification,
} from "../domain";
import type { Annotation, DigitalAsset, HistoricalEntity, HistoricalKind } from "../domain";
import { type Edge, type Node, type Step, neighbourhood } from "./graph";
import {
  type LinkRecord,
  type LinkStrength,
  type Point,
  type RelationRecord,
  type RelationStrength,
  type SourceRecord,
  type SubjectKind,
  type SubjectRecord,
  links,
  relations,
  sources,
  subjects,
} from "./records";
import { t } from "./text";

/**
 * Turns the checked records into the evidence model. Every date, find place, link and
 * scholarly position becomes an assertion that names the evidence it rests on; the pages
 * read the model's projections.
 */

const strengthCertainty = {
  documented: "certain",
  "scholarly-inference": "probable",
  thematic: "possible",
  tradition: "possible",
} as const satisfies Record<LinkStrength | RelationStrength, string>;

const subjectKind = {
  person: "person",
  people: "group",
  place: "place",
  building: "object",
  event: "event",
} as const satisfies Record<SubjectKind, HistoricalKind>;

export const relationId = ({ from, type, to }: RelationRecord) => `${from}--${type}--${to}`;

const sourceRef = (id: string) => documentaryRef("source", id);

export function buildModel(
  sources: readonly SourceRecord[],
  links: readonly LinkRecord[],
  subjects: readonly SubjectRecord[] = [],
  relations: readonly RelationRecord[] = [],
) {
  const entities = new Map(
    subjects.map(({ id, kind, label, summary }) => [
      id,
      { ref: historicalRef(subjectKind[kind], id), label, summary },
    ]),
  );
  /** A record by its address. An unknown one becomes a source, which the model then refuses. */
  const recordRef = (id: string) => entities.get(id)?.ref ?? sourceRef(id);

  const assets = new Map<string, DigitalAsset>();
  const places = new Map<string, HistoricalEntity & { ref: HistoricalRef<"place"> }>();
  const points = new Map<string, Point>();
  const annotations: Annotation[] = [];
  const assertions: Assertion[] = [];

  /** Evidence read on a web page: the page is the asset, what it says is the annotation. */
  function pageSays(id: string, url: string, content: string): EvidenceItemRef {
    if (!assets.has(url)) {
      assets.set(url, { ref: digitalRef("asset", url), assetKind: "other", sourceUrl: url });
    }
    const ref = evidenceRef("annotation", id);
    annotations.push({ ref, target: digitalRef("asset", url), annotationKind: "note", content });
    return ref;
  }

  function sourceShows(id: string, source: string, content: string): EvidenceItemRef {
    const ref = evidenceRef("annotation", id);
    annotations.push({ ref, target: sourceRef(source), annotationKind: "note", content });
    return ref;
  }

  function assert(
    id: string,
    subject: ClaimSubjectRef,
    evidence: EvidenceItemRef,
    claim: Pick<Assertion, "predicate" | "object" | "validDuring" | "certainty">,
    note?: string,
  ) {
    assertions.push({
      ref: evidenceRef("assertion", id),
      subject,
      provenance: knownProvenance([{ evidence, stance: "supports" }], note),
      ...claim,
    });
  }

  for (const source of sources) {
    const subject = sourceRef(source.id);
    assert(
      `made:${source.id}`,
      subject,
      sourceShows(`made:${source.id}`, source.id, source.dateBasis),
      {
        predicate: "made",
        object: { kind: "literal", value: { kind: "string", value: source.dateLabel } },
        validDuring: temporalQualification({
          startYear: source.startYear,
          endYear: source.endYear,
          precision: source.startYear === source.endYear ? "year" : "range",
          label: source.dateLabel,
        }),
      },
    );

    const { found } = source;
    const placeId = `${found.label} (${found.lat}, ${found.lon})`;
    const place = historicalRef("place", placeId);
    if (!places.has(placeId)) places.set(placeId, { ref: place, label: found.label });
    points.set(placeId, { lat: found.lat, lon: found.lon });
    assert(
      `found:${source.id}`,
      subject,
      sourceShows(`found:${source.id}`, source.id, source.foundHow || found.label),
      {
        predicate: "found at",
        object: { kind: "reference", ref: place },
        certainty: certainty(found.certainty, found.note),
      },
    );

    source.dispute?.positions.forEach((position, index) => {
      const id = `position:${source.id}:${index}`;
      assert(id, subject, pageSays(id, position.url, position.heldBy), {
        predicate: source.dispute!.question,
        object: { kind: "literal", value: { kind: "string", value: position.claim } },
      });
    });
  }

  for (const link of links) {
    assert(
      link.id,
      sourceRef(link.from),
      pageSays(link.id, link.url, link.evidence),
      {
        predicate: link.type,
        object: { kind: "reference", ref: sourceRef(link.to) },
        certainty: certainty(strengthCertainty[link.strength], link.topic),
      },
      link.explanation,
    );
  }

  for (const { id, dispute } of subjects) {
    dispute?.positions.forEach((position, index) => {
      const claim = `position:${id}:${index}`;
      assert(claim, recordRef(id), pageSays(claim, position.url, position.heldBy), {
        predicate: dispute.question,
        object: { kind: "literal", value: { kind: "string", value: position.claim } },
      });
    });
  }

  for (const relation of relations) {
    const id = relationId(relation);
    const { startYear, endYear } = relation;
    assert(
      id,
      recordRef(relation.from),
      pageSays(id, relation.url, relation.evidence),
      {
        predicate: relation.type,
        object: { kind: "reference", ref: recordRef(relation.to) },
        certainty: certainty(strengthCertainty[relation.strength]),
        ...((startYear !== null || endYear !== null) && {
          validDuring: temporalQualification({
            ...(startYear !== null && { startYear }),
            ...(endYear !== null && { endYear }),
            precision: startYear === endYear ? "year" : "range",
          }),
        }),
      },
      relation.explanation,
    );
  }

  const model = createAtlasEvidenceModel({
    documentary: sources.map((source) => ({
      ref: sourceRef(source.id),
      label: source.label,
      sourceKind: source.kind,
      summary: source.summary,
    })),
    historical: [...places.values(), ...entities.values()],
    digital: [...assets.values()],
    annotations,
    assertions,
  });
  return { model, points };
}

export const atlas = buildModel(sources, links, subjects, relations);

export const sourceById = new Map(sources.map((source) => [source.id, source]));
export const subjectById = new Map(subjects.map((subject) => [subject.id, subject]));
const linkById = new Map(links.map((link) => [link.id, link]));
const relationById = new Map(relations.map((relation) => [relationId(relation), relation]));

/** Everything with a page of its own, by its address. */
export const nodes: ReadonlyMap<string, Node> = new Map(
  [
    ...sources.map(({ id, label }) => ({ id, label, kind: "source" as const })),
    ...subjects.map(({ id, label, kind, also }) => ({ id, label, kind, also })),
  ].map((node) => [node.id, node]),
);

/** Relations and links between sources alike. Mere comparisons prove no contact and stay out. */
export const edges: readonly Edge[] = [
  ...relations.map(({ from, to, type, strength, explanation, url }) => {
    const [says, back] = t.relations.types[type];
    return { from, to, says, back, strength, explanation, url };
  }),
  ...links
    .filter(({ strength }) => strength !== "thematic")
    .map(({ from, to, type, strength, explanation, url }) => {
      const says = t.link.types[type];
      return { from, to, says, back: says, strength, explanation, url };
    }),
];

const relationsIn = (detail: {
  outgoingAssertions: readonly Assertion[];
  incomingAssertions: readonly Assertion[];
}) =>
  [...detail.outgoingAssertions, ...detail.incomingAssertions].flatMap(
    ({ ref }) => relationById.get(ref.id) ?? [],
  );

/** What lists, arcs and maps need to know about a record. */
export type Card = {
  id: string;
  label: string;
  kind: string;
  dateLabel: string;
  /** Null where the record gives no year. */
  startYear: number | null;
  endYear: number | null;
  found: Point & { label: string };
  /** Lower-case text of the record and its claims. */
  text: string;
};

export type SourceCard = Card & { startYear: number; endYear: number };

/** Every source in order of age, joined from the timeline, map and search projections. */
export function sourceCards(): SourceCard[] {
  const { model, points } = atlas;
  // Relations have places and years of their own; a card shows where the object was found.
  const places = new Map(
    projectMapPlaceClaims(model)
      .filter(({ assertion }) => assertion.id.startsWith("found:"))
      .map((claim) => [claim.subject.id, claim]),
  );
  const labels = new Map(model.historical.map((entity) => [entity.ref.id, entity.label]));
  const documents = new Map(
    projectSearchDocuments(model).map((document) => [document.ref.id, document]),
  );
  return projectTimelineClaims(model)
    .filter(({ assertion }) => assertion.id.startsWith("made:"))
    .map(({ subject, temporal }) => {
      const source = model.documentary.find((record) => record.ref.id === subject.id)!;
      const place = places.get(subject.id)!.place.id;
      return {
        id: subject.id,
        label: source.label!,
        kind: "sourceKind" in source ? source.sourceKind : "other",
        dateLabel: temporal.label!,
        startYear: temporal.startYear!,
        endYear: temporal.endYear!,
        found: { ...points.get(place)!, label: labels.get(place)! },
        text: documents.get(subject.id)!.searchableText,
      };
    })
    .sort((a, b) => a.startYear - b.startYear || a.endYear - b.endYear || (a.id < b.id ? -1 : 1));
}

/** A source with the links that point to or from it, as the source-detail projection finds them. */
export function sourcePage(
  id: string,
): { source: SourceRecord; links: LinkRecord[]; relations: RelationRecord[] } | null {
  const detail = projectSourceDetail(atlas.model, sourceRef(id));
  if (!detail) return null;
  const found = [...detail.outgoingAssertions, ...detail.incomingAssertions].flatMap(
    ({ ref }) => linkById.get(ref.id) ?? [],
  );
  return {
    source: sourceById.get(id)!,
    links: links.filter((link) => found.includes(link)),
    relations: relationsIn(detail),
  };
}

/** Every person, people, place, building and event in order of its first year. */
export function subjectCards(): Card[] {
  const documents = new Map(
    projectSearchDocuments(atlas.model).map((document) => [document.ref.id, document]),
  );
  return subjects
    .map(({ id, label, also, kind, dateLabel, startYear, endYear, point }) => ({
      id,
      label,
      kind,
      dateLabel,
      startYear,
      endYear,
      found: { lat: point.lat, lon: point.lon, label: point.label },
      text: `${also.join(" ").toLowerCase()} ${documents.get(id)!.searchableText}`,
    }))
    .sort((a, b) => {
      const [first, second] = [a, b].map(
        ({ startYear, endYear }) => startYear ?? endYear ?? Infinity,
      );
      return first! < second! ? -1 : first! > second! ? 1 : a.id < b.id ? -1 : 1;
    });
}

/** A person, people, place, building or event with everything that is joined to it. */
export function subjectPage(
  id: string,
): { subject: SubjectRecord; relations: RelationRecord[] } | null {
  const subject = subjectById.get(id);
  if (!subject) return null;
  const detail = projectHistoricalEntityDetail(
    atlas.model,
    historicalRef(subjectKind[subject.kind], id),
  )!;
  return { subject, relations: relationsIn(detail) };
}

const around = neighbourhood(edges);

/** What the diagram of one record needs: itself, its neighbours and their names. */
export function aroundRecord(id: string) {
  const steps: Pick<Step, "next">[] = (around.get(id) ?? []).map(({ next }) => ({ next }));
  return {
    center: nodes.get(id)!,
    steps,
    nodes: Object.fromEntries(steps.map(({ next }) => [next, nodes.get(next)!])),
  };
}

export type MapPoint = Point & { id: string; label: string };

/** The point of a record first, then the places, buildings, events and sources joined to it. */
export function pointsAround(id: string): MapPoint[] {
  const neighbours = new Set((around.get(id) ?? []).map(({ next }) => next));
  return [id, ...neighbours].flatMap((next) => {
    const subject = subjectById.get(next);
    // Persons and peoples moved about, so only the one in question is put on its map.
    if (next !== id && (subject?.kind === "person" || subject?.kind === "people")) return [];
    const point = subject?.point ?? sourceById.get(next)!.found;
    return [{ id: next, label: nodes.get(next)!.label, lat: point.lat, lon: point.lon }];
  });
}
