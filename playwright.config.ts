import { defineConfig, devices } from '@playwright/test';

// Die Gegenprobe prüft die Tests, nicht den Browser. Ein Browser genügt dafür.
const OHNE_GEGENPROBE = /defekte\.spec\.ts/;

/**
 * Konfiguration: eine Stelle für Basis-URL, Browser, Wiederholungen und Berichte.
 * Doku: https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,          // ein vergessenes test.only bricht die CI ab
  workers: process.env.CI ? 2 : 4,       // schont die öffentliche Demo-Seite
  retries: process.env.CI ? 1 : 0,       // in der CI einmal wiederholen, lokal nie
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://www.saucedemo.com',
    testIdAttribute: 'data-test',        // saucedemo markiert Elemente mit data-test="..."
    actionTimeout: 5_000,                // ein fehlendes Element soll schnell auffallen
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: OHNE_GEGENPROBE },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: OHNE_GEGENPROBE },
  ],
});
