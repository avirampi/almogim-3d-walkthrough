import { expect, test } from '@playwright/test';

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});

test('Mobile (390×844): unobstructed 3D site, Winner tools, Hebrew RTL, bottom sheets, quick camera dock, and Walk joystick', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  await page.goto('/');

  // 1. 3D canvas visible & mobile 4-button bottom dock shown (explorer sheet collapsed by default)
  const dock = page.getByRole('navigation', { name: 'Mobile quick actions' });
  await expect(page.locator('#canvas-container canvas')).toBeVisible();
  await expect(dock.getByRole('button', { name: 'List (406)' })).toBeVisible();
  await expect(dock.getByRole('button', { name: 'Filters', exact: true })).toBeVisible();
  await expect(dock.getByRole('button', { name: '★ (0)' })).toBeVisible();
  await expect(dock.getByRole('button', { name: 'Compare (0)' })).toBeVisible();

  // No horizontal overflow on mobile
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);

  // 2. Toggle Hebrew RTL on mobile and verify zero horizontal overflow in RTL too
  await page.getByLabel('Switch language').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const rtlOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(rtlOverflow).toBe(false);
  await page.getByLabel('Switch language').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

  // 3. Toggle compact Site Sunlight popover on mobile
  await page.getByLabel('Toggle site sunlight').click();
  await expect(page.getByLabel('Time of day').first()).toBeVisible();
  await page.getByLabel('Toggle site sunlight').click();

  // 4. Open mobile bottom-sheet apartment list, select an apartment -> details sheet opens
  await dock.getByRole('button', { name: 'List (406)' }).click();
  const explorer = page.getByRole('region', { name: 'Site and Units Explorer' });
  await expect(explorer.locator('[data-unit]').first()).toBeVisible();
  await explorer.locator('[data-unit]').first().click();

  const details = page.getByLabel('Selected apartment and building details');
  await expect(details).toBeVisible();
  await details.getByRole('button', { name: '★ Add to Wishlist' }).click();
  await details.getByRole('button', { name: '+ Compare' }).click();

  // 5. Open 3D apartment and use the mobile bottom camera dock (no need to open sidebar)
  await details.getByRole('button', { name: 'Open 3D apartment' }).click();
  await expect(page.getByRole('button', { name: /← Site/ })).toBeVisible();

  // Switch to Walk mode via bottom quick dock -> virtual touch joystick appears!
  await page.getByRole('button', { name: 'Walk' }).first().click();
  await expect(page.getByRole('application', { name: 'Walk mode movement joystick' })).toBeVisible();

  // Switch to Top-Down via bottom quick dock -> joystick disappears
  await page.getByRole('button', { name: 'Top-Down' }).first().click();
  await expect(page.getByRole('application', { name: 'Walk mode movement joystick' })).toBeHidden();

  // Open mobile sidebar drawer and verify Direct sun hours
  await page.getByLabel('Toggle controls sidebar').click();
  const sidebar = page.getByLabel('Apartment controls');
  await expect(sidebar.getByText('Direct sun ·')).toBeVisible({ timeout: 5000 });

  expect(errors).toEqual([]);
});
