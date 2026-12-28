import { defineConfig, devices } from "@playwright/test";

const API_PORT = 4100;
const WEB_PORT = 3100;
// The WebKit (Safari) engine does not launch on every Windows machine, so it is opt-in.
const useWebkit = Boolean(process.env.E2E_WEBKIT);
const appleDevice = (name: string) => ({ ...devices[name], ...(useWebkit ? {} : { defaultBrowserType: "chromium" as const }) });

export default defineConfig({
  testDir: "./e2e",
  workers: 2,
  timeout: 60000,
  use: { baseURL: `http://localhost:${WEB_PORT}`, trace: "retain-on-failure" },
  projects: [
    { name: "iphone", use: appleDevice("iPhone 13") },
    { name: "android", use: { ...devices["Pixel 7"] } },
    { name: "ipad", use: appleDevice("iPad (gen 7)") },
    { name: "desktop-chrome", use: { ...devices["Desktop Chrome"] } },
    ...(useWebkit ? [{ name: "desktop-safari", use: { ...devices["Desktop Safari"] } }] : []),
  ],
  webServer: [
    {
      command: "node src/server.js",
      cwd: "../backend",
      url: `http://localhost:${API_PORT}/api/v1/health`,
      // An empty key keeps the tests offline and repeatable.
      env: { PORT: String(API_PORT), SQLITE_STORAGE: ":memory:", DATABASE_URL: "", GEMINI_API_KEY: "", CORS_ORIGINS: `http://localhost:${WEB_PORT}` },
    },
    {
      command: `npm run build && npm run start -- -p ${WEB_PORT}`,
      url: `http://localhost:${WEB_PORT}`,
      env: { NEXT_PUBLIC_API_URL: `http://localhost:${API_PORT}/api/v1` },
      timeout: 180000,
    },
  ],
});
