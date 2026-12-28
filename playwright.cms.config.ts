import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: /.*\.e2e\.ts$/,
  timeout: 120_000,
  use: {
    baseURL: "http://127.0.0.1:3001",
    launchOptions: {
      executablePath: process.env.CHROMIUM || undefined,
    },
  },
});
