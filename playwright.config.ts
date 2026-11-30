import { defineConfig, devices } from "@playwright/test";
import { randomBytes, scryptSync } from "node:crypto";

/**
 * Tests end-to-end sur un build de production et une base dédiée (réinitialisée à chaque exécution).
 *   E2E_DATABASE_URL=postgresql://…/aipath_e2e npm run test:e2e
 */
export const E2E = {
  email: "e2e@aipath.test",
  password: "mot-de-passe-e2e-123",
  port: 3100,
  databaseUrl: process.env.E2E_DATABASE_URL ?? "postgresql://aipath:aipath@localhost:5432/aipath_e2e",
};

const salt = randomBytes(16);
const hash = ["scrypt", 16384, 8, 1, salt.toString("base64"), scryptSync(E2E.password, salt, 64, { N: 16384, r: 8, p: 1 }).toString("base64")].join(":");

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: [["list"]],
  globalSetup: "./tests/e2e/global-setup.ts",
  use: {
    baseURL: `http://localhost:${E2E.port}`,
    trace: "off",
    locale: "fr-FR",
    timezoneId: "Europe/Paris",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 900 } }, testIgnore: /mobile\.spec/ },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /mobile\.spec/ },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${E2E.port}`,
    url: `http://localhost:${E2E.port}/login`,
    timeout: 240_000,
    reuseExistingServer: false,
    env: {
      DATABASE_URL: E2E.databaseUrl,
      AUTH_EMAIL: E2E.email,
      AUTH_PASSWORD_HASH: hash,
      AUTH_SECRET: randomBytes(48).toString("base64url"),
      APP_TIMEZONE: "Europe/Paris",
    },
  },
});
