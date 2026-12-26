# Agent instructions

A Next.js static export about historical sources. There is no server, database or account. Read `CONTEXT.md` for the words used here and `DECISIONS.md` for what has been decided.

## Where things are

- `data/`: the checked records. Edit them by hand or by a script you do not commit.
- `domain/`: the evidence model and its projections. It imports nothing from the rest of the site.
- `lib/atlas.ts`: turns the records into the model and reads the projections for the pages.
- `lib/`: the calculations behind each infographic, without React.
- `components/`, `app/`: the pages. `app/globals.css` holds the look and the chart colours.
- `text/en.ts`: all interface text.
- `test/journeys/model.ts`: what a visitor can do, written by hand as an XState machine. Playwright plays it.

## Rules

- A historical claim needs a page that supports it, and that page must have been opened. Never fill a gap with a guess, and never invent a quotation.
- Where scholars disagree, keep every position. Do not pick one in the data or the model.
- Years are whole numbers, never 0, and negative for BC.
- State what a number counts and where it stops being reliable, on the page that shows it.
- New interface text goes into `text/en.ts`.
- What a visitor picks goes into the address through `lib/query.tsx`. Choices add a history entry; sliders and typing replace it.
- The chart colours were checked for contrast and colour blindness on both themes. Check them again when you change one.
- `@moritzbrantner/ui` is pinned to a commit of its `dist/ui` branch. Take a newer one from `git ls-remote https://github.com/moritzbrantner/ui refs/heads/dist/ui`.

## Checks

`bun run check`, then `bun run test:browser`. CI runs both and deploys `main` to GitHub Pages.
