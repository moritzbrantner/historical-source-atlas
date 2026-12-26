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
  projectMapPlaceClaims,
  projectSearchDocuments,
  projectSourceDetail,
  projectTimelineClaims,
  temporalQualification,
} from "../domain";
import type { Annotation, DigitalAsset, HistoricalEntity } from "../domain";
import {
  type LinkRecord,
  type LinkStrength,
  type Point,
  type SourceRecord,
  links,
  sources,
} from "./records";

/**
 * Turns the checked records into the evidence model. Every date, find place, link and
 * scholarly position becomes an assertion that names the evidence it rests on; the pages
 * read the model's projections.
 */

const strengthCertainty = {
  documented: "certain",
  "scholarly-inference": "probable",
  thematic: "possible",
} as const satisfies Record<LinkStrength, string>;

const sourceRef = (id: string) => documentaryRef("source", id);

export function buildModel(sources: readonly SourceRecord[], links: readonly LinkRecord[]) {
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

  const model = createAtlasEvidenceModel({
    documentary: sources.map((source) => ({
      ref: sourceRef(source.id),
      label: source.label,
      sourceKind: source.kind,
      summary: source.summary,
    })),
    historical: [...places.values()],
    digital: [...assets.values()],
    annotations,
    assertions,
  });
  return { model, points };
}

export const atlas = buildModel(sources, links);

export const sourceById = new Map(sources.map((source) => [source.id, source]));
const linkById = new Map(links.map((link) => [link.id, link]));

/** What lists, arcs and maps need to know about a source. */
export type SourceCard = {
  id: string;
  label: string;
  kind: string;
  dateLabel: string;
  startYear: number;
  endYear: number;
  found: Point & { label: string };
  /** Lower-case text of the record and its claims. */
  text: string;
};

/** Every source in order of age, joined from the timeline, map and search projections. */
export function sourceCards(): SourceCard[] {
  const { model, points } = atlas;
  const places = new Map(projectMapPlaceClaims(model).map((claim) => [claim.subject.id, claim]));
  const labels = new Map(model.historical.map((entity) => [entity.ref.id, entity.label]));
  const documents = new Map(
    projectSearchDocuments(model).map((document) => [document.ref.id, document]),
  );
  return projectTimelineClaims(model)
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
export function sourcePage(id: string): { source: SourceRecord; links: LinkRecord[] } | null {
  const detail = projectSourceDetail(atlas.model, sourceRef(id));
  if (!detail) return null;
  const found = [...detail.outgoingAssertions, ...detail.incomingAssertions].flatMap(
    ({ ref }) => linkById.get(ref.id) ?? [],
  );
  return { source: sourceById.get(id)!, links: links.filter((link) => found.includes(link)) };
}
