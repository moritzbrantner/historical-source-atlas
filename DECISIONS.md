# Decisions

DEC-0001 to DEC-0003, DEC-0005 and DEC-0006 were about the application template and ended with DEC-0007. They are in the git history.

## DEC-0004: Historical model v2 is source/evidence-first with first-class assertions

- **Date:** 2026-09-04
- **Status:** accepted; the parts about v1 ended with DEC-0007

### Context

The v1 atlas model uses one broad entity vocabulary for documentary objects, textual structures, historical entities, catalog records, and digital assets. It also places historically contestable values such as dates, locations, and participation directly on entities even when those values depend on particular evidence.

### Decision

Introduce a v2 domain model alongside v1 with these separate conceptual areas:

- documentary sources and source parts;
- textual works, witnesses, editions, translations, and text units;
- historical entities such as people, groups, places, events, polities, and historical objects;
- evidence, provenance, observations, and first-class assertions;
- digital assets and derived processing artifacts.

Assertions carry subject, predicate, object or value, optional temporal qualification, optional certainty, provenance, and evidence references. Conflicting assertions remain valid data and are not collapsed by the domain kernel.

The primary dependency direction is:

`source -> observation/annotation -> assertion + provenance -> historical graph -> deterministic projection`

A fully symmetric general knowledge graph may be explored later, but it is explicitly outside the v2 interface until concrete use-cases justify it.

### Consequences

- Historical uncertainty and disagreement can be represented without mutating canonical entity properties.
- Map, timeline, search, source-detail, entity-detail, and evidence-review surfaces become deterministic projections rather than independent interpretations of storage rows.
- v1 remains operational during migration and is translated through explicit compatibility adapters.
- The v2 public interface stays narrow instead of becoming a speculative RDF/OWL-style graph API.

## DEC-0007: Rebuild as a small static site

- **Date:** 2026-12-26
- **Status:** accepted by the owner

### Context

The atlas grew inside a general application template with accounts, administration, chat, email, a database, showcase pages and Storybook. About a quarter of the code was the atlas. The published site had no server, so most of the rest never ran there, and it also published the template's demo pages. The twelve records of the first version contained 26 mistakes, and some of its evidence texts were made up as samples.

### Decision

- One Next.js static export with `@moritzbrantner/ui`, like the owner's other project sites.
- The records are checked files in `data/`. No accounts, saved collections, tags or database.
- The evidence-first model of DEC-0004 stays, as `domain/`. The first model and its adapters go.
- The site opens on the web of links. Every source and every infographic has its own address.
- English only for now, with the interface text in one file so that languages can be added.

### Consequences

- Records are changed by pull request, and tests check them.
- The old addresses of the start page and the twelve sources lead to the new ones. Other old addresses are gone.
- Q-0001 (the inherited showcase) is settled: it is gone.

## DEC-0008: The papyri follow the official register

- **Date:** 2026-12-26
- **Status:** accepted

### Context

The verses on each papyrus first came from a private list that states no licence. The register of the Institute for New Testament Textual Research in Münster gives the same facts page by page and is newer. The two agree on all but a few verses.

### Decision

Contents, dates and holders come from the register, read through its public interface on 2026-12-26. These exceptions are noted on the papyrus itself or checked by a test:

- P105: the register lists no verses, so they come from Wikipedia.
- P99: a word list, so its verses are not counted.
- P56: one image is listed as Mark 6:3-14, which no other list has. It is left out.
- P69 and P75: Luke 22:43-44 is inside a listed range, but both are known to lack it. It is left out. So is Matthew 21:44 in P104, where it is disputed.
- Verses that the SBL Greek New Testament leaves out, such as John 7:53-8:11, are not counted.

### Consequences

- The register states no licence for this data that we could find. The site credits it and uses 138 of about 5,700 entries.

## DEC-0009: Subjects and relations beside sources and links

- **Date:** 2026-12-26
- **Status:** accepted by the owner

### Context

The atlas only had pages for sources. The owner wants the persons, peoples, places, buildings and events around them as well, joined to the sources and to each other.

### Decision

- `data/subjects.json` holds the five kinds, `data/relations.json` what joins them. Links between two sources stay in `data/links.json`.
- The types of relation are a fixed list with the kinds each may join, so a mistake such as a building that "ruled" a person fails the tests.
- Every relation has its own evidence, page and strength. Religious and later traditions are kept, and marked as traditions.
- In the evidence model of DEC-0004, subjects are historical entities and relations are assertions.

### Consequences

- Every subject has a page with everything joined to it, and a chain can be found between most records. A few have no proven connection to the rest yet.
- Subjects are added region by region. What is missing says nothing about its importance.
