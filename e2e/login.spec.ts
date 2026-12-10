import { expect, test } from '@playwright/test';

test('Signed out: the login screen is shown and the app does not load', async ({ page }) => {
  await page.route('https://*.supabase.co/**', (route) => route.fulfill({ status: 200, json: {} }));
  await page.goto('/#units');
  await expect(page.getByTestId('login-screen')).toBeVisible();
  await expect(page.getByLabel('Email')).toBeVisible();
  await expect(page.getByTestId('app-nav')).toHaveCount(0);
  await expect(page.locator('#canvas-container')).toHaveCount(0);

  // Language toggle works before sign-in
  await page.getByRole('button', { name: 'Switch language' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});
