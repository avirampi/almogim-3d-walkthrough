import { expect, test } from '@playwright/test';
import { gotoApp, signInForTests } from './auth';

test.beforeEach(async ({ page }) => {
  await signInForTests(page);
});

test('Desktop: Site explorer, Winner tools (Budget, Wishlist, Taken, Surroundings, Hebrew RTL), Compare, and 3D Walkthrough load with zero errors', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  await gotoApp(page);

  // 1. Site Explorer loads with 406 units, queue #249/325 & WebGL canvas
  const explorer = page.getByRole('region', { name: 'Site and Units Explorer' });
  await expect(explorer.getByText('Shmurat Almogim')).toBeVisible();
  await expect(explorer.getByText('406 of 406 apartments')).toBeVisible();
  await expect(explorer.getByText(/#249\/325/)).toBeVisible();
  await expect(page.locator('#canvas-container canvas')).toBeVisible();

  // 2. Toggle Hebrew RTL and back to English LTR
  await explorer.getByTitle('Switch Hebrew / English').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(explorer.getByText('שמורת אלמוגים')).toBeVisible();
  await explorer.getByTitle('Switch Hebrew / English').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

  // 3. Budget & Queue Panel works
  await explorer.getByRole('button', { name: /Budget/ }).click();
  await expect(explorer.getByLabel('Lottery position')).toHaveValue('249');
  await explorer.getByRole('button', { name: /Budget/ }).click();

  // 4. Site Sunlight simulator toggle (now clearly labeled in the top-right 3D viewport toolbar!)
  await page.getByTestId('map-sun-btn').click();
  await expect(page.getByLabel('Time of day')).toBeVisible();
  await page.getByRole('button', { name: '21 Jun' }).click();
  await page.getByTestId('map-sun-btn').click();

  // 5. Open collapsible Filters drawer & verify cascading Building dropdown
  await explorer.getByTestId('toggle-filters-btn').click();
  const bldgSelect = explorer.getByLabel('Filter by building');
  await expect(bldgSelect.locator('option')).toHaveCount(16); // All + 15 buildings
  await explorer.getByRole('button', { name: '6', exact: true }).click();
  await expect(bldgSelect.locator('option')).toHaveCount(12); // All + 11 buildings with 6-room apts (excludes C11, C14, D13, D15)
  await explorer.getByRole('button', { name: '6', exact: true }).click(); // clear 6-room filter

  // Filter 5-room apartments, add to Wishlist, mark Taken, & shortlist 2 units for Compare
  await explorer.getByRole('button', { name: '5', exact: true }).click();
  await explorer.getByTestId('toggle-filters-btn').click(); // collapse filters drawer for spacious list
  await explorer.locator('[data-unit]').first().click();

  const details = page.getByLabel('Selected apartment and building details');
  await details.getByRole('button', { name: '★ Add to Wishlist' }).click();
  await details.getByRole('button', { name: '+ Compare' }).click();
  await details.getByRole('button', { name: 'Mark as taken' }).click();
  await expect(details.getByRole('button', { name: 'Taken (click to undo)' })).toBeVisible();

  await explorer.locator('[data-unit]').nth(1).click();
  await details.getByRole('button', { name: '+ Compare' }).click();

  // Open Wishlist drawer and verify entry is shown
  await explorer.getByRole('button', { name: /Wishlist \(1\)/ }).click();
  const wishlistDialog = page.getByRole('dialog', { name: 'Choosing-Day Priority Wishlist' });
  await expect(wishlistDialog).toBeVisible();
  await wishlistDialog.getByRole('button', { name: /Close/ }).click();

  // Open Surroundings modal
  await explorer.getByRole('button', { name: /Surroundings/ }).click();
  const surroundingsDialog = page.getByRole('dialog', { name: 'Surroundings, Views & Haifa Context' });
  await expect(surroundingsDialog).toBeVisible();
  await expect(surroundingsDialog.getByText(/MATAM Hi-Tech Park/)).toBeVisible();
  await surroundingsDialog.getByRole('button', { name: /Close/ }).click();

  // Open Compare drawer & jump to 3D Apartment
  await explorer.getByRole('button', { name: 'Compare (2)' }).click();
  await expect(page.getByRole('dialog', { name: 'Compare shortlisted apartments' })).toBeVisible();
  await expect(page.getByText('Apartment Comparison')).toBeVisible();

  await page.getByRole('button', { name: '3D View' }).first().click();
  await expect(page.getByRole('button', { name: /← Site/ })).toBeVisible();
  const sidebar = page.getByLabel('Apartment controls');
  await expect(sidebar.getByText('Direct sun ·')).toBeVisible({ timeout: 5000 });

  // 6. Switch camera modes: Top-Down -> Walk (verify wider 70° FOV + Zoom In/Out) -> Entire Floor 3D -> Back to Site
  await sidebar.getByRole('button', { name: 'Top-Down' }).click();
  await expect(page.getByText(/Top-Down plan view/i)).toBeVisible();
  await sidebar.getByRole('button', { name: 'Walk' }).click();
  await expect(page.getByText(/Walk Mode:/i)).toBeVisible();

  const walkZoom = page.getByRole('group', { name: 'Walk mode zoom controls' });
  await expect(walkZoom.getByText('70°')).toBeVisible();
  await walkZoom.getByRole('button', { name: 'Zoom out' }).click();
  await expect(walkZoom.getByText('76°')).toBeVisible();
  await walkZoom.getByRole('button', { name: 'Zoom in' }).click();
  await expect(walkZoom.getByText('70°')).toBeVisible();

  // Toggle Entire Floor 3D right from Apartment Header
  await page.getByRole('button', { name: /Entire Floor/ }).click();
  await expect(page.getByText(/Entire Floor \(\d+ apts\):/)).toBeVisible();
  await expect(page.getByLabel('Select building floor')).toBeVisible();

  await sidebar.getByRole('button', { name: 'Dollhouse' }).click();
  await page.getByRole('button', { name: /← Site/ }).click();
  await expect(explorer.getByText('Shmurat Almogim')).toBeVisible();

  expect(errors).toEqual([]);
});

test('Desktop: Map Layers switcher (Satellite, Hybrid, Street Map, Plot Plan) and 3D overlays work with zero errors', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  await gotoApp(page);
  await expect(page.locator('#canvas-container canvas')).toBeVisible();

  const layersBtn = page.getByTestId('map-layers-btn');
  await expect(layersBtn).toBeVisible();
  await layersBtn.click();

  const layersPanel = page.getByTestId('map-layers-panel');
  await expect(layersPanel).toBeVisible();
  await layersPanel.locator('[data-layer="satellite"]').click();
  await expect(layersBtn).toContainText('Satellite');
  await layersPanel.locator('[data-layer="hybrid"]').click();
  await expect(layersBtn).toContainText('Hybrid');
  await layersPanel.locator('[data-layer="streets"]').click();
  await expect(layersBtn).toContainText('Street Map');
  await layersPanel.locator('[data-layer="plan"]').click();
  await expect(layersBtn).toContainText('Plot Plan');
  await layersPanel.locator('[data-layer="landscape"]').click();
  await expect(layersBtn).toContainText('3D Landscape');

  // Toggle 3D overlays cleanly
  const checkboxes = layersPanel.locator('input[type="checkbox"]');
  await expect(checkboxes).toHaveCount(4);
  await checkboxes.nth(1).click(); // Parking Lots & Garages off
  await checkboxes.nth(2).click(); // Road & Street Names off
  await checkboxes.nth(1).click(); // back on
  await checkboxes.nth(2).click(); // back on
  // Plot Numbers (zoning plan) layer toggles on and off
  await checkboxes.nth(3).click();
  await expect(checkboxes.nth(3)).toBeChecked();
  await checkboxes.nth(3).click();
  await expect(checkboxes.nth(3)).not.toBeChecked();
  await layersBtn.click(); // close layers panel

  // Test "Stand on Balcony" 3D first-person viewpoint, floor stepping, neighbor toggle & exit
  const explorer = page.getByRole('region', { name: 'Site and Units Explorer' });
  await explorer.locator('[data-unit="A1-76"]').or(explorer.locator('[data-unit]').first()).first().click();
  const standBtn = page.getByTestId('stand-on-balcony-btn');
  await expect(standBtn).toBeVisible();
  await standBtn.click();

  const balconyHud = page.getByTestId('balcony-view-hud');
  await expect(balconyHud).toBeVisible();
  await expect(page.getByText(/Balcony View · Drag to look around/)).toBeVisible();
  await balconyHud.getByRole('button', { name: /Neighbors:/ }).click();
  await balconyHud.getByRole('button', { name: /Neighbors:/ }).click();
  await page.getByTestId('exit-balcony-btn').click();
  await expect(balconyHud).toBeHidden();

  // Test Quick Landmark Jump to Sammy Ofer Stadium & Neot Peres, then back to Site
  await page.getByTestId('jump-peres-btn').click();
  await expect(page.getByText(/Looking north: Shmurat Almogim in front/)).toBeVisible();
  await page.getByTestId('jump-stadium-btn').click();
  await expect(page.getByText(/Sammy Ofer Stadium · 30,780 seats/)).toBeVisible();
  await page.getByTestId('jump-site-btn').click();

  // Test Spreadsheet Availability Import (Leftover/Available apartments showcase)
  await explorer.getByTestId('upload-sheet-btn').click();
  const sheetModal = page.getByTestId('availability-import-modal');
  await expect(sheetModal).toBeVisible();
  await sheetModal.getByTestId('sheet-paste-area').fill('בניין,דירה\nA1,45\n7A,60\n14,9');
  await expect(sheetModal.getByTestId('sheet-preview')).toContainText('Matched 3 apartments');
  await sheetModal.getByTestId('sheet-apply-btn').click();
  await expect(sheetModal).toBeHidden();
  await expect(explorer.getByTestId('active-sheet-banner')).toContainText('Showing 3 available');
  await expect(explorer.getByText('3 of 406 apartments')).toBeVisible();
  // Quick search inside filtered available list
  await explorer.getByTestId('unit-search-input').fill('A1 45');
  await expect(explorer.getByText('1 of 406 apartments')).toBeVisible();
  await explorer.getByTestId('unit-search-input').fill('');
  // Reset availability back to all 406
  await explorer.getByTestId('active-sheet-banner').getByTitle('Clear availability list').click();
  await expect(explorer.getByText('406 of 406 apartments')).toBeVisible();

  expect(errors).toEqual([]);
});

test('Desktop: Full-page apartments list supports one-click taken, undo, paste list, bulk marking, my pick and Back navigation', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  await gotoApp(page);
  const explorer = page.getByRole('region', { name: 'Site and Units Explorer' });
  await expect(explorer.getByText('Shmurat Almogim')).toBeVisible();
  await explorer.getByTestId('open-full-list').click();

  const list = page.getByTestId('apartments-page');
  await expect(list).toBeVisible();
  await expect(page).toHaveURL(/#units$/);
  await expect(page.getByTestId('app-nav')).toContainText('Neot Navon');
  const counters = page.getByTestId('status-counters');
  await expect(counters).toContainText('Available 406');

  const rows = list.locator('table tbody tr');
  await expect(rows).toHaveCount(406);
  const firstId = await rows.first().getAttribute('data-row');
  const secondId = await rows.nth(1).getAttribute('data-row');
  expect(firstId).toBeTruthy();

  // One click marks taken; "Available" view hides it; Undo brings it back
  await rows.first().getByTestId('row-taken-btn').click();
  await expect(page.getByTestId('undo-toast')).toContainText(`${firstId} marked taken`);
  await expect(rows).toHaveCount(405);
  await expect(counters).toContainText('Taken 1');
  await page.getByTestId('undo-toast').getByRole('button', { name: 'Undo' }).click();
  await expect(rows).toHaveCount(406);

  // Paste a list of taken apartments
  await list.getByTestId('paste-taken-btn').click();
  const dialog = page.getByRole('dialog', { name: 'Paste taken list' });
  await dialog.getByRole('textbox').fill(`${firstId}, ${secondId?.replace('-', ' ')}, X99-1`);
  await expect(dialog).toContainText('Recognised: 2');
  await dialog.getByRole('button', { name: /Mark as taken \(2\)/ }).click();
  await expect(rows).toHaveCount(404);
  await list.locator('[data-view="taken"]').click();
  await expect(rows).toHaveCount(2);
  await list.locator('[data-view="available"]').click();

  // Bulk select two rows and mark them taken
  await rows.nth(0).getByRole('checkbox').check();
  await rows.nth(1).getByRole('checkbox').check();
  await expect(list.getByTestId('bulk-bar')).toContainText('2 selected');
  await list
    .getByTestId('bulk-bar')
    .getByRole('button', { name: /Mark as taken/ })
    .click();
  await expect(rows).toHaveCount(402);

  // Lottery position is editable and drives "picks before you"; target-price sort works
  await list.getByTestId('list-lottery-position').fill('100');
  await expect(counters).toContainText(`Picks before you ${100 - 1 - 4}`);
  await list.getByTestId('sort-price-header').click();
  await expect(list.getByLabel('Sort')).toHaveValue('price-asc');
  await list.getByTestId('sort-price-header').click();
  await expect(list.getByLabel('Sort')).toHaveValue('price-desc');

  // My pick
  await rows.first().getByRole('button', { name: 'Set as my pick' }).click();
  await expect(rows.first()).toHaveAttribute('data-status', 'mine');
  await expect(counters).toContainText('My pick:');

  // Browser Back returns to the site map
  await page.goBack();
  await expect(explorer.getByText('Shmurat Almogim')).toBeVisible();
  await expect(list).toHaveCount(0);

  expect(errors).toEqual([]);
});
