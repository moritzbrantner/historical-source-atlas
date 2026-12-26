import { type SnapshotFrom, setup } from "xstate";

/**
 * What a visitor can do and what they must then see, written by hand. It imports
 * nothing from the site, so a wrong page cannot make its own expectation wrong.
 */

type Query = Record<string, string>;
/** `buttons` maps a query value to the button that sets it. The first one is the default. */
type Parameter = Record<string, { button: string; shows?: string }>;
type Screen = { heading: string; parameters?: Record<string, Parameter> };

const view: Parameter = {
  "": { button: "In order of age" },
  map: { button: "On the map" },
};

export const screens: Record<string, Screen> = {
  "/": {
    heading: "104 ancient sources and the 185 links between them",
    parameters: {
      thread: {
        "": { button: "Rivals disagree", shows: "Rivals disagree: 4 links" },
        halley: { button: "Halley’s Comet", shows: "Halley’s Comet: 3 links" },
      },
      view,
    },
  },
  "/sources/": {
    heading: "The sources, oldest first",
    parameters: { view: { "": { button: "Timeline" }, map: { button: "Map" } } },
  },
  "/sources/rosetta-stone/": { heading: "Rosetta Stone" },
  "/people-and-places/": {
    heading: "People, places, buildings and events",
    parameters: { view: { "": { button: "Timeline" }, map: { button: "Map" } } },
  },
  "/people-and-places/babylon/": { heading: "Babylon" },
  "/connections/": { heading: "How is one thing connected to another?" },
  "/method/": { heading: "How this was checked, and what it cannot show" },
  "/infographics/": { heading: "Seven questions the sources can answer" },
  "/infographics/rival-tellings/": {
    heading: "The same event, told by rivals",
    parameters: {
      event: {
        "": { button: "Jerusalem, 701 BC", shows: "Sennacherib’s prism" },
        "mesha-revolt": { button: "Mesha’s revolt, 9th century BC", shows: "Mesha’s own stone" },
      },
    },
  },
  "/infographics/first-copies/": {
    heading: "How long is the silence before the first copy?",
    parameters: {
      copy: {
        "": { button: "First scrap" },
        complete: { button: "First nearly complete copy" },
      },
    },
  },
  "/infographics/canon/": {
    heading: "Which books were in? Thirteen lists and codices",
    parameters: {
      books: {
        "": { button: "Where lists differ" },
        nt: { button: "All New Testament books" },
        ot: { button: "Old Testament edges" },
      },
    },
  },
};

export type Event =
  | { type: "OPEN"; link: string; from?: string; to: string }
  | { type: "PICK"; button: string; path: string; parameter: string; value: string }
  | { type: "BACK" | "FORWARD" | "RELOAD" };

export const events: Event[] = [
  { type: "OPEN", link: "Web of links", to: "/" },
  { type: "OPEN", link: "Sources", to: "/sources/" },
  { type: "OPEN", link: "People and places", to: "/people-and-places/" },
  { type: "OPEN", link: "Connections", to: "/connections/" },
  { type: "OPEN", link: "Infographics", to: "/infographics/" },
  { type: "OPEN", link: "Method", to: "/method/" },
  { type: "OPEN", link: "Rosetta Stone", from: "/sources/", to: "/sources/rosetta-stone/" },
  {
    type: "OPEN",
    link: "Babylon",
    from: "/people-and-places/",
    to: "/people-and-places/babylon/",
  },
  ...["rival-tellings", "first-copies", "canon"].map((slug) => ({
    type: "OPEN" as const,
    link: screens[`/infographics/${slug}/`]!.heading,
    from: "/infographics/",
    to: `/infographics/${slug}/`,
  })),
  ...Object.entries(screens).flatMap(([path, { parameters = {} }]) =>
    Object.entries(parameters).flatMap(([parameter, values]) =>
      Object.entries(values).map(([value, { button }]) => ({
        type: "PICK" as const,
        button,
        path,
        parameter,
        value,
      })),
    ),
  ),
  { type: "BACK" },
  { type: "FORWARD" },
  { type: "RELOAD" },
];

/** Longest history the model follows. Four reach a choice on the deepest pages. */
const depth = 4;

type Place = { path: string; query: Query };
type Context = { history: Place[]; at: number };
const here = ({ history, at }: Context) => history[at]!;

/** An address with its parameters in a fixed order. */
export function address({ path, query }: Place) {
  const search = new URLSearchParams(
    Object.entries(query).toSorted(([a], [b]) => (a < b ? -1 : 1)),
  );
  return search.size ? `${path}?${search}` : path;
}

function next(context: Context, event: Event): Place {
  const place = here(context);
  if (event.type === "OPEN") return { path: event.to, query: {} };
  if (event.type !== "PICK") return place;
  const { [event.parameter]: _, ...others } = place.query;
  return {
    path: place.path,
    query: event.value ? { ...others, [event.parameter]: event.value } : others,
  };
}

const site = setup({ types: { context: {} as Context, events: {} as Event } });

const visit = {
  guard: ({ context, event }: { context: Context; event: Event }) => {
    const { path, query } = here(context);
    if (event.type === "OPEN" && event.from && event.from !== path) return false;
    // The map has no source names to click.
    if (
      event.type === "OPEN" &&
      ["/sources/", "/people-and-places/"].includes(event.from ?? "") &&
      query.view === "map"
    )
      return false;
    if (event.type === "PICK" && event.path !== path) return false;
    return address(next(context, event)) === address(here(context)) || context.at + 1 < depth;
  },
  actions: site.assign(({ context, event }) => {
    const place = next(context, event);
    if (address(place) === address(here(context))) return context;
    const history = [...context.history.slice(0, context.at + 1), place];
    return { history, at: history.length - 1 };
  }),
};

export const machine = site.createMachine({
  context: { history: [{ path: "/", query: {} }], at: 0 },
  on: {
    OPEN: visit,
    PICK: visit,
    BACK: {
      guard: ({ context }) => context.at > 0,
      actions: site.assign(({ context }) => ({ at: context.at - 1 })),
    },
    FORWARD: {
      guard: ({ context }) => context.at + 1 < context.history.length,
      actions: site.assign(({ context }) => ({ at: context.at + 1 })),
    },
    // An action, although nothing changes: XState calls a bare event impossible.
    RELOAD: { actions: site.assign({}) },
  },
});

export type State = SnapshotFrom<typeof machine>;
export const addressOf = (state: State) => address(here(state.context));

/** The heading, the pressed buttons and the texts a visitor must see. */
export function expected(state: State) {
  const { path, query } = here(state.context);
  const { heading, parameters = {} } = screens[path]!;
  const chosen = Object.entries(parameters).map(([name, values]) => values[query[name] ?? ""]!);
  return {
    heading,
    pressed: chosen.map(({ button }) => button),
    shows: chosen.flatMap(({ shows }) => shows ?? []),
  };
}
