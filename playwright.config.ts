import { defineConfig, devices } from "@playwright/test";

const port = process.env.PORT ?? "4173";
const url = `http://localhost:${port}/historical-source-atlas/`;

export default defineConfig({
  testDir: "test/browser",
  timeout: 20_000,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: url, actionTimeout: 5_000 },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "bun run preview",
    env: { PORT: port },
    url,
    reuseExistingServer: false,
  },
});
