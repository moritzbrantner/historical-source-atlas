# Historical Source Atlas

Ancient and medieval sources, the persons, peoples, places, buildings and events they speak of, what joins them all, and the page each claim rests on.

**[Open the atlas](https://moritzbrantner.github.io/historical-source-atlas/)**

| Address                    | What it shows                                                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                        | The web of links, in order of age or on a map                                                                                                          |
| `/sources/`                | Every source on a timeline or a map, with search                                                                                                       |
| `/sources/<id>/`           | One source: dates, travels, disputes, links and the pages it was checked against                                                                       |
| `/people-and-places/`      | Every person, people, place, building and event the sources speak of                                                                                   |
| `/people-and-places/<id>/` | One of them, with everything it is joined to and the page behind each claim                                                                            |
| `/connections/`            | The shortest proven chain between any two records                                                                                                      |
| `/infographics/`           | Seven interactive pages: rival tellings, first copies, papyri by year, manuscripts by century, Dead Sea Scrolls by book, textual variants, canon lists |
| `/method/`                 | How the data was checked and what it cannot show                                                                                                       |

What a visitor picks is kept in the address, so every view can be shared.

## Work on it

Use the latest stable [Bun](https://bun.sh).

```sh
bun install
bun run dev            # http://localhost:3000/historical-source-atlas
bun run check          # format, lint, types, unit tests, build
bun run test:browser   # visitor journeys, on the build that `check` made
```

## Change the data

The records are plain files in `data/`. `lib/records.ts` describes their fields, and `bun run test` checks them.

- A new source goes into `sources.json`, a new link between two sources into `links.json`.
- A person, people, place, building or event goes into `subjects.json`. What joins it to a source or to another subject goes into `relations.json`; `lib/relations.ts` lists the types.
- Each needs the address of a page that supports it.
- The interface text is in `text/en.ts`.

`docs/research/` holds the review of the links and the list of mistakes in the first version of the atlas.

## Where the data comes from

- Papyri: the register of the [Institute for New Testament Textual Research](https://ntvmr.uni-muenster.de/liste) in Münster; other dates and find places from papyri.info and Trismegistos (CC BY 3.0) and Wikipedia (CC BY-SA 4.0).
- Places: [Pleiades](https://pleiades.stoa.org) (CC BY). Coastlines: Natural Earth.
- Everything else names its page beside it. No museum photographs are copied here.
