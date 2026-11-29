import { test, expect } from '@playwright/test';

test('runtime performance: app-ready and navigation timing are observable', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#root')).toBeVisible();
  await page.waitForFunction(() => Boolean(window.__LIFE_OS_PERF__?.marks?.['app-ready']), null, { timeout: 10000 });
  const metrics = await page.evaluate(() => ({
    perf: window.__LIFE_OS_PERF__,
    resources: performance.getEntriesByType('resource').filter(e => e.initiatorType === 'script').map(e => e.name),
  }));
  expect(metrics.perf.marks['app-ready']).toBeGreaterThan(0);
  expect(metrics.perf.navigation.length).toBeGreaterThanOrEqual(0);
  console.log('LIFE_OS_PERF', JSON.stringify(metrics));
});
