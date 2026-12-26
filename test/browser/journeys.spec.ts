import { type Page, expect, test } from "@playwright/test";
import { transition } from "xstate";

import { type Event, type State, addressOf, expected, machine } from "../journeys/model";
import { name, planJourneys, start } from "../journeys/plan";

const { journeys } = planJourneys();

async function act(page: Page, event: Event) {
  switch (event.type) {
    case "OPEN": {
      const region = event.from ? page.getByRole("main") : page.getByRole("banner");
      return region.getByRole("link", { name: event.link, exact: true }).click();
    }
    case "PICK":
      return page.getByRole("button", { name: event.button, exact: true }).click();
    case "BACK":
      return page.goBack();
    case "FORWARD":
      return page.goForward();
    case "RELOAD":
      return page.reload();
  }
}

async function expectState(page: Page, state: State) {
  const { heading, pressed, shows } = expected(state);
  await expect(page).toHaveURL((url) => {
    url.searchParams.sort();
    return url.pathname + url.search === `/historical-source-atlas${addressOf(state)}`;
  });
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText(heading);
  if (pressed.length) {
    await expect(main.locator('.choice [aria-pressed="true"]')).toHaveText(pressed);
  }
  for (const text of shows) {
    await expect(main.getByRole("heading", { name: text, exact: true })).toBeVisible();
  }
}

test.describe.configure({ mode: "parallel" });

for (const [index, journey] of journeys.entries()) {
  test(`journey ${index + 1} of ${journeys.length}`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    await page.goto("./");
    let state: State = start;
    await expectState(page, state);
    for (const event of journey) {
      state = transition(machine, state, event)[0];
      await test.step(name(event), async () => {
        await act(page, event);
        await expectState(page, state);
      });
    }
    expect(problems).toEqual([]);
  });
}
