import type { Agreement, LinkStrength, LinkType } from "../lib/records";
import type { WitnessGroup } from "../lib/variants";
import type { DatingSchool } from "../lib/papyri";

/** All interface text. To add a language, copy this file and select it in `lib/text.ts`. */
export const en = {
  site: "Historical Source Atlas",
  description:
    "Ancient tablets, scrolls, inscriptions and manuscripts, the links between them, and the evidence each link rests on.",
  nav: {
    web: "Web of links",
    sources: "Sources",
    infographics: "Infographics",
    method: "Method",
    main: "Main",
    skip: "Skip to content",
    code: "Code and data on GitHub",
    footer:
      "Every date, link and quotation names the page it was checked against. If you find a mistake, please report it.",
    report: "Report a mistake",
  },
  notFound: {
    title: "There is no page here",
    body: "The address may be old or mistyped.",
    moved: "This page has moved.",
    home: "Go to the web of links",
    newAddress: "Go to its new address",
  },
  web: {
    title: (sources: number, links: number) =>
      `${sources} ancient sources and the ${links} links between them`,
    lead: "Each arc joins two sources that share an event, a person, a text or a fate. Pick a thread, or a source, and read what the link rests on.",
    threads: "Threads",
    view: "View",
    byAge: "In order of age",
    onMap: "On the map",
    documentedOnly: "Documented links only",
    find: "Find a source",
    findPlaceholder: "Rosetta Stone",
    legend: ["they disagree", "shared event, person, text or history", "similar in kind"],
    arcLabel: "Arc diagram of the sources in order of age, with their links",
    mapLabel: "Map of the places where the sources were found, with their links",
    offMap:
      "The Dresden Codex, from Mexico, lies off this map. Dots that would cover each other stand a little apart.",
    threadHint: "Select a source name for its dates, disputes and travels.",
    openSource: "Open its page",
    noLinks: "No link here passed the filter.",
    count: (count: number) => `${count} ${count === 1 ? "link" : "links"}`,
    foundAt: (label: string, place: string) => `${label}, found at ${place}`,
  },
  link: {
    types: {
      contradicts: "They disagree",
      "same-event": "Same event",
      "same-person": "Same person",
      "same-text": "Same text",
      transmission: "Part of one tradition",
      "deciphered-with": "Used to read the other",
      "same-method": "Read by the same method",
      "same-findspot": "Same find place",
      corroborates: "They support each other",
      "same-genre": "Same kind of text",
      "same-way-of-survival": "Survived the same way",
      "same-journey": "Same route",
    } satisfies Record<LinkType, string>,
    strengths: {
      documented: "Documented",
      "scholarly-inference": "Inferred by scholars",
      thematic: "A comparison only",
    } satisfies Record<LinkStrength, string>,
    evidence: "What the cited page says",
    and: "and",
  },
  sources: {
    title: "The sources, oldest first",
    lead: "Each bar shows when the object itself was made. The text on it can be much older.",
    search: "Search",
    searchPlaceholder: "Babylon, papyrus, Cyrus",
    kind: "Kind",
    allKinds: "All kinds",
    kinds: {
      manuscript: "Manuscripts",
      inscription: "Inscriptions",
      artifact: "Objects",
      archive: "Archives",
      collection: "Collections",
      other: "Other",
    } as Record<string, string>,
    timeline: "Timeline",
    map: "Map",
    results: (count: number, total: number) =>
      count === total ? `${total} sources` : `${count} of ${total} sources`,
    none: "No source matches. Try a shorter word.",
    mapLabel: "Map of the places where these sources were found",
  },
  source: {
    date: "Date",
    basis: "Known from",
    textDate: "Text and object",
    found: "Found",
    foundHow: "How it was found",
    held: "Now in",
    languages: "Written in",
    material: "Material",
    survived: "Survived because",
    see: "See it",
    travels: "Its travels",
    travelsMap: "Map of its travels",
    findPlace: "Find place",
    unknownYear: "?",
    translation: (name: string) => `Translation: ${name}.`,
    links: (count: number) =>
      count === 1 ? "1 link to another source" : `${count} links to other sources`,
    showInWeb: "Show it in the web of links",
    citations: "Sources used",
    older: "Older",
    younger: "Younger",
    neighbours: "Next in age",
  },
  infographics: {
    title: "Seven questions the sources can answer",
    lead: "Each page starts from checked data and lets you change the assumptions.",
    all: "All infographics",
    data: "Where the numbers come from",
    pages: {
      "rival-tellings": {
        title: "The same event, told by rivals",
        lead: "Agreement between enemies is strong evidence. Where they part, each side usually parts in its own favour.",
        teaser: "Six events, each told by people who had reason to disagree.",
      },
      "first-copies": {
        title: "How long is the silence before the first copy?",
        lead: "Popular charts often mix two different gaps: the first scrap, and the first copy that is nearly complete. Switch between them and watch the order change.",
        teaser: "The gap between writing and first copy for works from Gilgamesh to Beowulf.",
      },
      papyri: {
        title: "How much of the New Testament could you read on papyrus?",
        lead: "Each cell is a chapter. It fills as papyri come to cover its verses. A papyrus counts only once its whole date range has passed. Those dates rest on handwriting, so change whose dates you trust.",
        teaser: "138 papyri, a year slider, and four opinions about their dates.",
      },
      "medieval-pile": {
        title: "Most of the famous 5,700 manuscripts are medieval",
        lead: "The total is real, but it hides when the copies were made. Move the line to see how many Greek New Testament manuscripts date from before it.",
        teaser: "Greek New Testament manuscripts, century by century.",
      },
      "desert-scrolls": {
        title: "Psalms was copied most, Esther is missing",
        lead: "One square is one manuscript of a biblical book from the Judaean Desert. There are 223 manuscripts; five hold two books and appear twice. Select a square to see which scroll it is.",
        teaser: "Every biblical scroll from the Judaean Desert, book by book.",
      },
      variants: {
        title: "Where the copies disagree",
        lead: "Fifteen well-known places. Each bar is a witness at its date. Switch off a kind of witness to see how much each reading depends on it. Age alone does not settle a reading: a late copy can keep an old text.",
        teaser: "Fifteen disputed passages and the witnesses for each reading.",
      },
      canon: {
        title: "Which books were in? Thirteen lists and codices",
        lead: "Most of the New Testament was never in question. The arguments kept returning to the same few books at the edges. A codex shows which books were bound together, which is not the same as a ruling. The Ethiopian canon is much later than the rest.",
        teaser: "What early lists and codices include, dispute or leave out.",
      },
    },
  },
  tellings: {
    event: "Event",
    common: "Common ground",
    apart: "Where they part",
  },
  gap: {
    copy: "Gap",
    scrap: "First scrap",
    complete: "First nearly complete copy",
    sort: "Sort by",
    byGap: "shortest gap",
    byAge: "age of the work",
    legend: ["written", "first scrap", "nearly complete copy"],
    years: "years",
    under: "under 25",
    ad1: "AD 1",
    leftOut: (count: number, total: number, names: string) =>
      `${count} of ${total} works are left out here: ${names}. Either the date of writing or this kind of copy is unknown.`,
    rough: "Years run between the midpoints of date ranges, so read them as rough.",
    disputed: "* The first copy or its date is disputed; select the row for the reason.",
    hint: "Select a work to see its earliest copies and what its count includes.",
    copies: "Copies",
    caution: "Caution",
    written: "Written",
    notKnown: "not known",
    noComplete: "none known, or no firm date",
    credits:
      "The dates and counts come from the pages named under each work. Counts for different works use different rules, so compare them with care.",
  },
  papyri: {
    year: "Year",
    play: "Play",
    pause: "Pause",
    datesFrom: "Dates from",
    schools: {
      register: "the official register",
      "orsini-clarysse": "Orsini and Clarysse, 2012",
      earliest: "the earliest proposal for each",
      latest: "the latest proposal for each",
    } satisfies Record<DatingSchool, string>,
    verses: "of verses, at least in part",
    chapters: (total: number) => `of ${total} chapters touched`,
    papyri: (total: number) => `of ${total} papyri`,
    underOne: "under 1%",
    strips: (total: number) => `All ${total} papyri, by date range`,
    cell: (name: string, seen: number, total: number, year: number) =>
      `${name}: ${seen} of ${total} verses by ${year}`,
    about: (year: number) => `about ${year}`,
    range: (start: number, end: number) => `${start} to ${end}`,
    hint: "Select a book, a chapter or a date bar to see the papyri behind it. A cell can be full although the verses survive only as broken lines.",
    found: "Found",
    held: "Now in",
    unknown: "unknown",
    record: "Register entry",
    more: (count: number) => `and ${count} more passages`,
    dates: "Dates proposed",
    approximated: "end year approximated here",
    later: "later than the line",
    none: "No known papyrus has any of it. Later parchment copies do.",
    credits:
      "Contents, dates and holders come from the official register of the Institute for New Testament Textual Research in Münster, read page by page. Other dates come from Orsini and Clarysse, Jaros, Nongbri, Wikipedia and Trismegistos. The register gives verse ranges, so small gaps inside a page are not always visible. Chapter lengths follow the SBL Greek New Testament.",
    registerLink: "The register",
  },
  pile: {
    upTo: "Up to century",
    ordinal: (n: number) => {
      const teen = n % 100 > 10 && n % 100 < 14;
      return `${n}${teen ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;
    },
    upToFigure: (total: string, century: string) => `of ${total} up to the ${century} century`,
    share: "of the pile",
    papyri: "of these are papyri",
    bar: (
      century: string,
      c: {
        total: number;
        papyri: number;
        majuscules: number;
        minuscules: number;
        lectionaries: number;
      },
    ) =>
      `${century} century: ${c.total} in all. ${c.papyri} papyri, ${c.majuscules} capital-letter books, ${c.minuscules} small-letter books, ${c.lectionaries} church reading books`,
    axis: "Centuries along the bottom. Most of these are partial copies.",
    credits:
      "Counts by Peter Gurry, 2015, from the official register; no newer table by century was found. Copies dated 2nd or 3rd century count as 3rd, and the matching 17th and 18th century bars may be a slip in the source. The registering institute’s own total was about 5,700 in 2023, and one scholar estimates 5,100 to 5,300.",
    creditLink: "Peter Gurry’s table",
  },
  scrolls: {
    legend: ["Qumran Cave 4", "other Qumran caves", "other desert sites"],
    none: "no copy found",
    undated: "undated",
    copied: (date: string) => `Copied ${date}.`,
    noDate: "No date given.",
    record: "Translation and photo links",
    outside: (names: string) =>
      `${names} had more copies than most biblical books, though most churches and Judaism later left them out.`,
    outsideLink: "Count from Wikipedia",
    credits:
      "The scroll counts come from a translator’s website and were not checked against the official editions.",
    creditLink: "Biblical Dead Sea Scrolls",
  },
  variants: {
    passage: "Passage",
    groups: {
      originals: "Copies in the original language",
      translations: "Translations",
      writers: "Writers who quote it",
    } satisfies Record<WitnessGroup, string>,
    kinds: "Kinds of witness",
    oldest: "Oldest dated witness",
    oldestLeft: "Oldest witness left",
    noneLeft: "No dated witness left with this filter.",
    noneListed: "No dated witness listed.",
    scholars: "What scholars say",
    dissent: "Another view",
    summary: "Our summary of the debate",
    agreement: {
      "near-unanimous": "nearly all agree",
      broad: "broad agreement",
      contested: "contested",
      divided: "scholars are divided",
    } satisfies Record<Agreement, string>,
    credits: "Each passage names the pages its witnesses were taken from.",
  },
  canon: {
    books: "Books",
    views: {
      edge: "Where lists differ",
      nt: "All New Testament books",
      ot: "Old Testament edges",
    },
    legend: {
      included: "included",
      disputed: "disputed",
      excluded: "outside the canon",
      "not mentioned": "not mentioned",
      lost: "pages lost",
      unclear: "unclear",
    },
    book: "Book",
    cell: (book: string, list: string, status: string) => `${book} in ${list}: ${status}`,
    placeUnknown: "Place unknown.",
    hint: "Select a list or a square for details. Some codices are damaged, so a missing book may only mean missing pages.",
    credits: "Each list names the page it was read from.",
  },
  method: {
    title: "How this was checked, and what it cannot show",
    notes: [
      [
        "What was checked",
        "A second reviewer opened the cited pages and tried to refute the links, quotations and main facts. Seven links were dropped and others were weakened. Both rounds were done by AI agents, not by historians. “A comparison only” means the similarity is ours and proves no contact.",
      ],
      [
        "How sources were chosen",
        "Picked one by one, not sampled, starting from the twelve in the first version of this atlas and favouring sources that connect. Egypt, the Near East and Europe are over-represented. The pattern shows this selection, not history as a whole.",
      ],
      [
        "What copies can prove",
        "Many early copies help scholars recover what an author wrote. They do not show that it is true. Counts for different works also use different rules, so compare them with care.",
      ],
      [
        "How firm the dates are",
        "Most manuscripts are dated by handwriting, which rarely narrows a date to less than 50 years. Nongbri’s late dates for P52, P66 and P75 have no fixed end, so the end years used here are ours. Where scholars disagree, the pages let you switch between them.",
      ],
      [
        "Where counts are thin",
        "The scroll counts come from a translator’s website and were not checked against the official editions. Some counts of copies rest on a single secondary list.",
      ],
      [
        "Data credits",
        "Papyri: the register of the Institute for New Testament Textual Research, Wikipedia (CC BY-SA 4.0), papyri.info and Trismegistos (CC BY 3.0). Places: Pleiades (CC BY). Coastlines: Natural Earth. No museum photographs are copied here; sources link to their holders.",
      ],
    ] as const,
    review: "What the review changed",
    reviewBody:
      "The review log lists every link that was dropped or weakened, with the reason. A second file lists 26 mistakes in the first version of this atlas that this one corrects.",
    reviewLog: "Review log",
    corrections: "Corrections",
  },
  theme: { label: "Theme", light: "Light", dark: "Dark" },
};
