import { expect, test } from '@playwright/test';

test('Desktop: Site explorer, Site Sun control, Compare drawer, and 3D Apartment walkthrough load with zero errors', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  await page.goto('/');

  // 1. Site Explorer loads with 406 units & WebGL canvas
  const explorer = page.getByRole('region', { name: 'Site and Units Explorer' });
  await expect(explorer.getByText('Shmurat Almogim · Haifa')).toBeVisible();
  await expect(explorer.getByText('406 of 406 apartments')).toBeVisible();
  await expect(page.locator('#canvas-container canvas')).toBeVisible();

  // 2. Site Sunlight simulator toggle works
  await explorer.getByTitle('Toggle 3D site sunlight simulator').click();
  await expect(explorer.getByLabel('Time of day')).toBeVisible();
  await explorer.getByRole('button', { name: '21 Jun' }).click();

  // 3. Filter apartments & shortlist 2 units for side-by-side comparison
  await explorer.getByRole('button', { name: '5', exact: true }).click();
  await explorer.locator('[data-unit]').first().click();
  await page.getByRole('button', { name: '+ Add to Compare' }).click();

  await explorer.locator('[data-unit]').nth(1).click();
  await page.getByRole('button', { name: '+ Add to Compare' }).click();

  await explorer.getByRole('button', { name: 'Compare (2)' }).click();
  await expect(page.getByRole('dialog', { name: 'Compare shortlisted apartments' })).toBeVisible();
  await expect(page.getByText('Apartment Comparison')).toBeVisible();

  // 4. Open 3D apartment directly from Compare drawer
  await page.getByRole('button', { name: '3D View' }).first().click();
  await expect(page.getByRole('button', { name: /← Site/ })).toBeVisible();
  const sidebar = page.getByLabel('Apartment controls');
  await expect(sidebar.getByText('Direct sun ·')).toBeVisible({ timeout: 5000 });

  // 5. Switch camera modes: Top-Down -> Walk -> Dollhouse -> Back to Site
  await sidebar.getByRole('button', { name: 'Top-Down' }).click();
  await expect(page.getByText(/Top-Down plan view/i)).toBeVisible();
  await sidebar.getByRole('button', { name: 'Walk' }).click();
  await expect(page.getByText(/Walk Mode:/i)).toBeVisible();
  await sidebar.getByRole('button', { name: 'Dollhouse' }).click();

  await page.getByRole('button', { name: /← Site/ }).click();
  await expect(explorer.getByText('Shmurat Almogim · Haifa')).toBeVisible();

  expect(errors).toEqual([]);
});
