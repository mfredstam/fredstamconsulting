'use strict';

const { test, expect } = require('@playwright/test');

const pages = ['/', '/courses.html'];
// Visible alpha bounds within the logo's rendered 256×110 canvas.
const logoInsets = { left: 10, top: 10, right: 30, bottom: 9 };

test.describe('Responsive navbar brand', () => {
  for (const path of pages) {
    test(`${path} switches between compact and full logos at 360px`, async ({ page }) => {
      const fullLogo = page.locator('.site-logo-full');
      const compactIcon = page.locator('.site-logo-compact-icon');
      const compactText = page.locator('.logo-text');
      const header = page.locator('.site-header');

      await page.setViewportSize({ width: 320, height: 812 });
      await page.goto(path);
      await expect(fullLogo).toBeHidden();
      await expect(compactIcon).toBeVisible();
      await expect(compactText).toBeVisible();
      await expect(header).toHaveCSS('height', '64px');

      await page.setViewportSize({ width: 360, height: 812 });
      await expect(fullLogo).toBeVisible();
      await expect(fullLogo).toHaveAttribute('src', 'logo-navbar.svg');
      await expect(fullLogo).toHaveAttribute('alt', 'Fredstam Consulting');
      await expect(compactIcon).toBeHidden();
      await expect(compactText).toBeHidden();
      await expect(header).toHaveCSS('height', '128px');
      expect(await fullLogo.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);

      const headerBox = await header.boundingBox();
      const logoBox = await fullLogo.boundingBox();
      const hamburgerBox = await page.locator('#hamburger-btn').boundingBox();
      expect(logoBox.width).toBe(256);
      expect(Math.round(logoBox.height)).toBe(110);
      const visibleLeft = logoBox.x + logoInsets.left;
      const visibleTop = logoBox.y + logoInsets.top;
      const visibleRight = logoBox.x + logoBox.width - logoInsets.right;
      const visibleBottom = logoBox.y + Math.round(logoBox.height) - logoInsets.bottom;
      expect(visibleLeft - headerBox.x).toBeGreaterThanOrEqual(16);
      expect(visibleTop - headerBox.y).toBeGreaterThanOrEqual(16);
      expect(headerBox.y + headerBox.height - visibleBottom).toBeGreaterThanOrEqual(16);
      expect(hamburgerBox.x - visibleRight).toBeGreaterThanOrEqual(16);
    });
  }

  test('tablet navigation preserves logo clear space and a single-line CTA', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 812 });

    for (const path of pages) {
      await page.goto(path);
      const logoBox = await page.locator('.site-logo-full').boundingBox();
      const navBox = await page.locator('#site-nav').boundingBox();
      const visibleRight = logoBox.x + logoBox.width - logoInsets.right;
      expect(navBox.x - visibleRight).toBeGreaterThanOrEqual(16);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
    }

    await page.goto('/');
    const cta = page.locator('.nav-cta');
    await expect(cta).toHaveCSS('white-space', 'nowrap');
  });
});
