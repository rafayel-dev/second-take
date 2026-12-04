import fs from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const systemChromePath =
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const hasSystemChrome = fs.existsSync(systemChromePath);
const port = Number(process.env.PLAYWRIGHT_PORT || 3005);

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: "on-first-retry",
    ...(hasSystemChrome ? { channel: "chrome" } : {}),
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run start -- -p ${port} -H 127.0.0.1`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 120000,
  },
});
