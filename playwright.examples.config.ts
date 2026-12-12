/**
 * Runs the Playwright feature demos in examples/. They exercise Playwright itself,
 * not the app under test, so the main suite leaves them out: npm run test:examples
 */
import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config';

export default defineConfig({
    ...base,
    testDir: './examples',
    projects: [{ name: 'examples', use: { ...devices['Desktop Chrome'], screen: undefined } }],
});
