import { defineConfig } from "@playwright/test";
export default defineConfig({
  use: {
    baseURL: "http://127.0.0.1:3000",
    launchOptions: { executablePath: process.env.CHROMIUM },
  },
  webServer: {
    command: "npm start -- -H 127.0.0.1",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: true,
  },
});
