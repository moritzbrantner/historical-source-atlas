import { type Page, expect, test } from "@playwright/test";

const problems = new WeakMap<Page, string[]>();

test.beforeEach(({ page }) => {
  const found: string[] = [];
  problems.set(page, found);
  page.on("pageerror", (error) => found.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") found.push(message.text());
  });
});

async function expectSound(page: Page) {
  expect(problems.get(page)).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}
test.afterEach(({ page }) => expectSound(page));

test.describe.configure({ mode: "parallel" });

const figures = (page: Page) => page.getByRole("status").first();

test("a source in the chart shows its links, then its own page", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator(".arc-on")).toHaveCount(4);
  await page.getByRole("button", { name: "Rosetta Stone", exact: true }).click();
  await expect(page).toHaveURL(/\?source=rosetta-stone$/);
  await expect(page.getByRole("heading", { level: 2, name: "Rosetta Stone" })).toBeInViewport();
  const links = await page.locator(".arc-on").count();
  expect(links).toBeGreaterThan(2);
  await page.getByRole("link", { name: "Open its page" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Rosetta Stone" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: `${links} links to other sources` }),
  ).toBeVisible();
});

test("the chart works from the keyboard and the search box", async ({ page }) => {
  await page.goto("./?view=map");
  await page.getByRole("button", { name: "Mesha Stele (Moabite Stone)" }).press("Enter");
  await expect(page).toHaveURL(/source=mesha-stele/);
  await page.getByLabel("Find a source").fill("ashoka");
  await page.getByLabel("Find a source").press("Enter");
  await expect(page).toHaveURL(/source=(kandahar-bilingual|ashoka-edicts)/);
});

test("only documented links are left when asked", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("switch", { name: "Documented links only" }).click();
  await expect(page.getByRole("heading", { name: "Rivals disagree: 3 links" })).toBeVisible();
  await expect(page.locator(".arc-on")).toHaveCount(3);
});

test("sources can be searched by what is claimed about them", async ({ page }) => {
  await page.goto("sources/");
  await expect(page.getByRole("status")).toHaveText(/^\d+ sources$/);
  await page.getByRole("searchbox", { name: "Search" }).fill("halley");
  await expect(page.getByRole("status")).toHaveText(/^[2-9] of \d+ sources$/);
  await expect(page.getByRole("link", { name: "Bayeux Tapestry" })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search" }).fill("zzz");
  await expect(page.getByText("No source matches.")).toBeVisible();
  await page.getByRole("searchbox", { name: "Search" }).fill("");
  await page.getByLabel("Kind").selectOption("archive");
  await expect(page).toHaveURL(/\?kind=archive$/);
  await expect(page.getByRole("link", { name: "Amarna Letters" })).toBeVisible();
});

test("an entry leads through its diagram and its list to what it is joined to", async ({
  page,
}) => {
  await page.goto("people-and-places/?kind=person");
  await page.getByRole("searchbox", { name: "Search" }).fill("ashurbanipal");
  await page.getByRole("link", { name: "Ashurbanipal", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Ashurbanipal" })).toBeVisible();
  const diagram = page.getByRole("group", { name: "What is joined to Ashurbanipal" });
  await diagram.getByRole("link", { name: "Nineveh (place)" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Nineveh" })).toBeVisible();
  await expect(page).toHaveURL(/\/historical-source-atlas\/people-and-places\/nineveh\/$/);
  await page
    .getByText(/See the evidence$/)
    .first()
    .click();
  await expect(page.locator(".relations details[open] a")).toBeVisible();
});

test("a chain is found between two records and can be turned around", async ({ page }) => {
  await page.goto("connections/");
  const chain = page.getByRole("region", { name: /^From .+ to .+/ });
  await expect(chain.locator("h3").first()).toHaveText("Tutankhamun");
  await page.getByLabel("To", { exact: true }).fill("rosetta");
  await page.getByLabel("To", { exact: true }).press("Enter");
  await expect(page).toHaveURL(/from=tutankhamun&to=rosetta-stone$/);
  await expect(chain.locator("h3").last()).toHaveText("Rosetta Stone");
  const forth = await chain.locator("h3").allTextContents();
  await page.getByRole("button", { name: "Swap" }).click();
  await expect(chain.locator("h3").first()).toHaveText("Rosetta Stone");
  expect((await chain.locator("h3").allTextContents()).length).toBe(forth.length);
  await page.goto("connections/?from=constructor&to=__proto__");
  await expect(chain.locator("h3").first()).toHaveText("Tutankhamun");
});

test("a chain says how certain each step is", async ({ page }) => {
  await page.goto("connections/?from=herodotus&to=thucydides");
  await expect(page.locator(".joint").first()).toContainText(
    /(Documented|Inferred by scholars|Told by tradition)\./,
  );
});

test("a record is found by its other names, and a wrong name is refused", async ({ page }) => {
  await page.goto("connections/");
  const field = page.getByLabel("From", { exact: true });
  await field.fill("cheops");
  await field.press("Enter");
  await expect(page).toHaveURL(/from=khufu/);
  await expect(field).toHaveValue("Khufu");
  await field.fill("zzz");
  await field.press("Enter");
  await expect(page.getByText("No entry has this name.")).toBeVisible();
  await field.blur();
  await expect(field).toHaveValue("Khufu");
});

test("typing a name does not stop at a shorter one", async ({ page }) => {
  await page.goto("connections/");
  const field = page.getByLabel("To", { exact: true });
  await field.click();
  await field.pressSequentially("Uruk", { delay: 40 });
  await expect(page).not.toHaveURL(/to=/);
  await field.press("Enter");
  await expect(page).toHaveURL(/to=uruk$/);
});

test("the diagram keeps the keyboard focus nearby", async ({ page }) => {
  await page.goto("connections/");
  const diagram = page.getByRole("group", { name: "What is joined to Tutankhamun" });
  await diagram.getByRole("button", { name: /^Akhenaten/ }).press("Enter");
  await expect(page.getByRole("heading", { name: "What is joined to Akhenaten" })).toBeFocused();
});

test("a dot for several entries lists them", async ({ page }) => {
  await page.goto("people-and-places/?view=map&kind=building");
  await page.locator(".map .mark[role=button]").first().press("Enter");
  await expect(page).toHaveURL(/near=/);
  const list = page.getByRole("region", { name: /entries here$/ });
  // Each step comes closer, until there are few enough to name.
  for (let step = 0; step < 6 && !(await list.isVisible()); step++) {
    await page.locator(".map .mark[role=button]").first().press("Enter");
  }
  await expect(list).toBeVisible();
  expect(await list.getByRole("link").count()).toBeGreaterThan(1);
  await list.getByRole("link").first().click();
  await expect(page).toHaveURL(/\/people-and-places\/[a-z-]+\/$/);
});

test("a name on the closer map can be picked like its dot", async ({ page }) => {
  await page.goto("people-and-places/?view=map&near=byblos");
  await page.locator(".map .name", { hasText: "Jerusalem" }).click();
  await expect(page).toHaveURL(/near=byblos\+/);
});

test("the travels of a source can be followed", async ({ page }) => {
  await page.goto("sources/leningrad-codex/");
  const map = page.getByRole("img", { name: /Map of its travels/ });
  await expect(map).toHaveAccessibleName(/Fustat/);
  await page.getByRole("button", { name: /^1935/ }).click();
  await expect(map).toHaveAccessibleName(/Leipzig/);
});

test("the papyri fill up with the years and depend on whose dates count", async ({ page }) => {
  await page.goto("infographics/papyri/");
  await expect(figures(page)).toContainText("53%");
  await page.getByRole("slider", { name: "Year" }).press("Home");
  await expect(page).toHaveURL(/year=100/);
  await expect(figures(page)).toContainText("0%");
  await page.goto("infographics/papyri/?year=200");
  await expect(figures(page)).toContainText("under 1%");
  await page.getByLabel("Dates from").selectOption("earliest");
  await expect(figures(page)).toContainText("43%");
  await page.getByRole("button", { name: "John", exact: true }).click();
  await page.getByRole("region", { name: "John" }).getByRole("button", { name: "P52" }).click();
  await expect(page.getByRole("region", { name: "P52" })).toContainText("John 18:31–33");
  await expect(page.getByRole("region", { name: "P52" })).toContainText("125 to 175");
});

// The year moves on several times a second, so these two accept any year on the way.
test("playing moves the year until it is paused", async ({ page }) => {
  await page.goto("infographics/papyri/");
  await page.getByRole("button", { name: "Play" }).click();
  await expect(page).toHaveURL(/year=[3-7]\d\d$/);
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
});

test("playing again from the end starts over", async ({ page }) => {
  await page.goto("infographics/papyri/?year=800");
  await page.getByRole("button", { name: "Play" }).click();
  await expect(page).toHaveURL(/year=(1[2-9]|[2-6]\d)\d$/);
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
});

test("letters can be put into the middle of a search", async ({ page }) => {
  await page.goto("sources/");
  const search = page.getByRole("searchbox", { name: "Search" });
  await search.fill("bablon");
  await expect(page).toHaveURL(/q=bablon/);
  for (let i = 0; i < 3; i++) await search.press("ArrowLeft");
  await search.pressSequentially("yx", { delay: 80 });
  await expect(search).toHaveValue("babyxlon");
  await page.getByRole("banner").getByRole("link", { name: "Sources", exact: true }).click();
  await expect(search).toHaveValue("");
});

for (const path of ["./?view=map", "sources/?view=map", "people-and-places/?view=map"]) {
  test(`every dot on the map ${path} can be picked`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator(".map .mark").nth(12)).toBeAttached();
    const wrong = await page.locator(".map .mark").evaluateAll((marks) =>
      marks.flatMap((mark) => {
        mark.scrollIntoView({ block: "center", behavior: "instant" });
        const box = mark.querySelector("circle")!.getBoundingClientRect();
        const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        return hit?.closest(".mark") === mark ? [] : [mark.getAttribute("aria-label")];
      }),
    );
    expect(wrong).toEqual([]);
  });
}

test("the answer to a choice far down the chart comes into view", async ({ page }) => {
  await page.goto("infographics/desert-scrolls/");
  await page.locator(".scrolls button").last().click();
  await expect(page.locator(".note h2")).toBeInViewport();
  await page.goto("infographics/papyri/");
  await page.locator(".strips button").last().click();
  await expect(page.locator(".note h2")).toBeInViewport();
});

test("a work in the gap chart explains its copies", async ({ page }) => {
  await page.goto("infographics/first-copies/");
  await page.getByRole("button", { name: /^Herodotus, Histories/ }).click();
  const note = page.getByRole("region", { name: "Herodotus, Histories" });
  await expect(note).toContainText("Caution: The date of the earliest scrap is disputed");
  await page.getByLabel("Sort by").selectOption("age");
  await expect(page.locator("button.gap-row").first()).toContainText("Gilgamesh");
});

test("the century line counts the copies before it", async ({ page }) => {
  await page.goto("infographics/medieval-pile/");
  await expect(figures(page)).toContainText("102 of 5,677 up to the 4th century");
  await page.getByRole("button", { name: /^18th century/ }).click();
  await expect(figures(page)).toContainText("5,677 of 5,677 up to the 18th century");
});

test("each scroll names itself, also from the keyboard", async ({ page }) => {
  await page.goto("infographics/desert-scrolls/");
  const first = page.getByRole("button", { name: /^4Q1 Genesis-Exodus/ }).first();
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: /^4Q1 Genesis-Exodus/ })).toBeVisible();
  // It holds two books, so it lights up twice.
  await expect(page.locator('.scrolls [aria-pressed="true"]')).toHaveCount(2);
});

test("a reading loses its oldest witness when its kind is switched off", async ({ page }) => {
  await page.goto("infographics/variants/");
  const longer = page.getByRole("region", { name: "Longer ending, 16:9-20" });
  await expect(longer).toContainText("Oldest dated witness: Tatian");
  await page.getByRole("button", { name: "Writers who quote it" }).click();
  await expect(longer).toContainText("Oldest witness left: Vulgate");
  await expect(page).toHaveURL(/without=writers/);
  await page
    .getByLabel("Passage")
    .selectOption({ label: "John 7:53-8:11: The woman caught in adultery" });
  await expect(page.getByRole("region", { name: "Passage absent" })).toContainText("Papyrus 66");
});

test("a square in the canon chart says why", async ({ page }) => {
  await page.goto("infographics/canon/");
  await page.getByRole("button", { name: "Shepherd of Hermas in Muratorian fragment" }).click();
  await expect(page.getByText("Shepherd of Hermas: outside the canon.")).toBeVisible();
  await expect(page.getByText("May be read privately")).toBeVisible();
});

test("the canon chart can be walked with the arrow keys", async ({ page }) => {
  await page.goto("infographics/canon/");
  await page.locator(".matrix td button[tabindex='0']").focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(page.locator(".note h2")).toBeVisible();
  await expect(page).toHaveURL(/list=.*book=|book=.*list=/);
});

test("the theme is remembered", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("./");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("switch", { name: "Theme" }).click();
  await page.reload();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("a broken query shows the default", async ({ page }) => {
  await page.goto("./?thread=nope&source=nope&view=nope");
  await expect(page.getByRole("heading", { name: "Rivals disagree: 4 links" })).toBeVisible();
  await page.goto("infographics/papyri/?year=9999&dates=nope&show=Matthew%2099");
  await expect(figures(page)).toContainText("53%");
  await expect(page.getByText("Select a book, a chapter")).toBeVisible();
});

test("addresses of the first version still lead somewhere", async ({ page }) => {
  await page.goto("en/atlas/sources/rosetta-stone/");
  await expect(page).toHaveURL(/\/historical-source-atlas\/sources\/rosetta-stone\/$/);
  for (const path of ["de/atlas/", "fr/", "es/atlas/"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/historical-source-atlas\/$/);
  }
});

test("an unknown address says so", async ({ page }) => {
  await page.goto("nowhere/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("There is no page here");
  // The browser itself reports the missing page as an error.
  problems.get(page)!.length = 0;
});

test("every page is sound", async ({ page }) => {
  for (const path of [
    "infographics/",
    "infographics/rival-tellings/",
    "method/",
    "people-and-places/",
    "people-and-places/babylon/",
    "sources/?view=map",
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectSound(page);
  }
});

test("a page has its content before any script runs", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "Rivals disagree: 4 links" })).toBeVisible();
  await page.goto("infographics/variants/");
  await expect(page.getByRole("region", { name: "Ends at 16:8" })).toBeVisible();
  await context.close();
});
