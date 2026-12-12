import { expect, test } from '@playwright/test';
import { gotoApp, signInForTests } from './auth';

test.beforeEach(async ({ page }) => {
  await signInForTests(page);
});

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

  await gotoApp(page);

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

  // 4a. "List" opens the full-page apartments list (mobile cards); Back returns to the map
  await dock.getByRole('button', { name: 'List (406)' }).click();
  const listPage = page.getByTestId('apartments-page');
  await expect(listPage.locator('ul [data-row]').first()).toBeVisible();
  await page.goBack();
  await expect(listPage).toHaveCount(0);

  // 4b. Open mobile bottom-sheet explorer, select an apartment -> details sheet opens
  await dock.getByRole('button', { name: 'Filters', exact: true }).click();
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

  // Switch to Walk mode via bottom quick dock -> virtual touch joystick & zoom controls appear!
  await page.getByRole('button', { name: 'Walk' }).first().click();
  await expect(page.getByRole('application', { name: 'Walk mode movement joystick' })).toBeVisible();
  const walkZoom = page.getByRole('group', { name: 'Walk mode zoom controls' });
  await expect(walkZoom.getByText('70°')).toBeVisible();
  await walkZoom.getByRole('button', { name: 'Zoom out' }).click();
  await expect(walkZoom.getByText('76°')).toBeVisible();

  // Switch to Top-Down via bottom quick dock -> joystick & zoom controls disappear
  await page.getByRole('button', { name: 'Top-Down' }).first().click();
  await expect(page.getByRole('application', { name: 'Walk mode movement joystick' })).toBeHidden();
  await expect(walkZoom).toBeHidden();

  // Open mobile sidebar drawer and verify Direct sun hours in single-apartment mode
  await page.getByLabel('Toggle controls sidebar').click();
  const sidebar = page.getByLabel('Apartment controls');
  await expect(sidebar.getByText('Direct sun ·')).toBeVisible({ timeout: 5000 });
  await page.getByLabel('Toggle controls sidebar').click();

  // Open Entire Floor 3D right from mobile Apartment Header and verify all apartments on the floor
  await page.getByRole('button', { name: /Entire Floor/ }).click();
  await expect(page.getByText(/Entire Floor \(\d+ apts\):/)).toBeVisible();

  expect(errors).toEqual([]);
});
