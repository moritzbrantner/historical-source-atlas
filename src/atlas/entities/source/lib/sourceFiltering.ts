import type { TimelineMode } from '../model/sourceTimeline';
import type { HistoricalSource, SourceKind } from '../model/sourceTypes';
import { getTimelineYear } from './sourceFormatting';

export type RelationshipScopeMode = 'referenced' | 'referencing';

export type SourceRelationshipFilter = {
  depth: number;
  enabled: boolean;
};

export type SourceKindFilter = {
  all: boolean;
  referenced: SourceRelationshipFilter;
  referencing: SourceRelationshipFilter;
};

export type SourceKindFilters = Record<SourceKind, SourceKindFilter>;

export type YearRange = {
  max: number;
  min: number;
};

export type SourceFilters = {
  query: string;
  selectedSourceId: string | null;
  sourceKinds: SourceKindFilters;
  timelineRanges: Record<TimelineMode, YearRange>;
};

export function filterSources(
  sources: HistoricalSource[],
  filters: SourceFilters,
) {
  const normalizedQuery = filters.query.trim().toLowerCase();
  const reachableSourceIds = getReachableSourceIdsByKind(
    sources,
    filters.sourceKinds,
    filters.selectedSourceId,
  );

  return sources.filter((source) => {
    const matchesKind = reachableSourceIds.has(source.id);
    const matchesTimeline = (['discovery', 'source'] as const).every((mode) =>
      isYearInRange(
        getTimelineYear(source, mode),
        filters.timelineRanges[mode],
      ),
    );
    const matchesQuery =
      normalizedQuery.length === 0 ||
      getSearchableSourceValues(source).some((value) =>
        value.toLowerCase().includes(normalizedQuery),
      );

    return matchesKind && matchesTimeline && matchesQuery;
  });
}

export function sortSourcesByTimeline(
  sources: HistoricalSource[],
  mode: TimelineMode,
) {
  return [...sources].sort(
    (a, b) =>
      getTimelineYear(a, mode) - getTimelineYear(b, mode) ||
      a.label.localeCompare(b.label),
  );
}

function getReachableSourceIdsByKind(
  sources: HistoricalSource[],
  filters: SourceKindFilters,
  selectedSourceId: string | null,
) {
  const sourceIds = new Set<string>();
  const reachableByFilter = new Map<string, Set<string>>();
  // Only relationship filters need the graph; the default filters do not.
  let relationGraph: SourceRelationGraph | null = null;

  sources.forEach((source) => {
    const filter = filters[source.properties.kind];

    if (filter.all) {
      sourceIds.add(source.id);
      return;
    }

    if (!selectedSourceId) {
      return;
    }

    relationGraph ??= createSourceRelationGraph(sources);

    if (
      sourceMatchesRelationshipFilter(
        source.id,
        relationGraph,
        selectedSourceId,
        filter,
        reachableByFilter,
      )
    ) {
      sourceIds.add(source.id);
    }
  });

  return sourceIds;
}

function sourceMatchesRelationshipFilter(
  sourceId: string,
  relationGraph: SourceRelationGraph,
  selectedSourceId: string,
  filter: SourceKindFilter,
  reachableByFilter: Map<string, Set<string>>,
) {
  return (['referenced', 'referencing'] as const).some((mode) => {
    const relationshipFilter = filter[mode];

    if (!relationshipFilter.enabled) {
      return false;
    }

    const reachableFilterKey = `${mode}:${relationshipFilter.depth}`;
    const reachableIds =
      reachableByFilter.get(reachableFilterKey) ??
      getReachableSourceIds(
        relationGraph,
        selectedSourceId,
        mode,
        relationshipFilter.depth,
      );
    reachableByFilter.set(reachableFilterKey, reachableIds);

    return reachableIds.has(sourceId);
  });
}

type SourceRelationGraph = {
  incoming: Map<string, Set<string>>;
  outgoing: Map<string, Set<string>>;
};

function createSourceRelationGraph(
  sources: HistoricalSource[],
): SourceRelationGraph {
  const graph: SourceRelationGraph = {
    incoming: new Map(sources.map((source) => [source.id, new Set<string>()])),
    outgoing: new Map(sources.map((source) => [source.id, new Set<string>()])),
  };

  const normalizedSources = sources.map((source) => ({
    id: source.id,
    label: normalizeRelationshipValue(source.label),
    referencedIn: source.properties.referencedIn.map((relationship) =>
      normalizeRelationshipValue(relationship.label),
    ),
    references: source.properties.references.map((relationship) =>
      normalizeRelationshipValue(relationship.label),
    ),
  }));

  normalizedSources.forEach((source) => {
    normalizedSources.forEach((candidate) => {
      if (source.id === candidate.id) {
        return;
      }

      if (
        source.references.some((label) =>
          relationshipLabelsMatch(label, candidate.label),
        )
      ) {
        graph.outgoing.get(source.id)?.add(candidate.id);
        graph.incoming.get(candidate.id)?.add(source.id);
      }

      if (
        source.referencedIn.some((label) =>
          relationshipLabelsMatch(label, candidate.label),
        )
      ) {
        graph.outgoing.get(candidate.id)?.add(source.id);
        graph.incoming.get(source.id)?.add(candidate.id);
      }
    });
  });

  return graph;
}

function relationshipLabelsMatch(
  normalizedRelationship: string,
  normalizedSourceLabel: string,
) {
  // Every string includes the empty one, so an empty label must match nothing.
  if (!normalizedRelationship || !normalizedSourceLabel) {
    return false;
  }

  return (
    normalizedRelationship.includes(normalizedSourceLabel) ||
    normalizedSourceLabel.includes(normalizedRelationship)
  );
}

function getReachableSourceIds(
  relationGraph: SourceRelationGraph,
  selectedSourceId: string,
  mode: RelationshipScopeMode,
  depth: number,
) {
  const adjacency =
    mode === 'referenced' ? relationGraph.outgoing : relationGraph.incoming;
  const visited = new Set<string>();
  let frontier = new Set([selectedSourceId]);

  for (
    let currentDepth = 0;
    currentDepth < Math.max(1, depth);
    currentDepth += 1
  ) {
    const nextFrontier = new Set<string>();

    frontier.forEach((sourceId) => {
      adjacency.get(sourceId)?.forEach((relatedSourceId) => {
        if (
          visited.has(relatedSourceId) ||
          relatedSourceId === selectedSourceId
        ) {
          return;
        }

        visited.add(relatedSourceId);
        nextFrontier.add(relatedSourceId);
      });
    });

    frontier = nextFrontier;
  }

  return visited;
}

function isYearInRange(year: number, range: YearRange) {
  return year >= range.min && year <= range.max;
}

function normalizeRelationshipValue(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getSearchableSourceValues(source: HistoricalSource) {
  return [
    source.label,
    source.properties.discovered,
    source.properties.location,
    source.properties.period,
    source.properties.region,
    source.properties.summary,
    ...source.properties.references.flatMap((entry) => [
      entry.label,
      entry.note,
      entry.relation,
    ]),
    ...source.properties.referencedIn.flatMap((entry) => [
      entry.label,
      entry.note,
      entry.relation,
    ]),
  ];
}
