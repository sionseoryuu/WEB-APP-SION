import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function boot(page) {
  await page.goto('/');
  await expect(page).toHaveTitle(/LIFE OS/i);
  await expect(page.locator('#root')).toBeVisible();
  await page.waitForLoadState('networkidle');
}

test('desktop smoke: shell renders without console errors', async ({ page }) => {
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));
  await boot(page);
  expect(errors).toEqual([]);
});

test('desktop accessibility: no serious/critical axe violations on initial shell', async ({ page }) => {
  await boot(page);
  const results = await new AxeBuilder({ page }).analyze();
  const blocking = results.violations.filter(v => ['serious', 'critical'].includes(v.impact));
  expect(blocking, blocking.map(v => `${v.id}: ${v.help}`).join('\n')).toEqual([]);
});

test('mobile: viewport and safe-area shell remain usable', async ({ page }) => {
  await boot(page);
  await expect(page.locator('#root')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
  expect(overflow).toBe(false);
});
