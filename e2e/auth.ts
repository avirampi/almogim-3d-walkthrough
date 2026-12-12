import { expect, type Page } from '@playwright/test';

const SUPABASE_REF = 'jgxpbmixslwzqdjeuysz';

/**
 * Pretend a user is signed in: seed a Supabase session in localStorage and answer every Supabase call
 * locally, so E2E runs never hit the real project (and work offline in CI).
 */
export async function signInForTests(page: Page, { approved = true }: { approved?: boolean } = {}) {
  await page.route(`https://${SUPABASE_REF}.supabase.co/**`, async (route) => {
    const req = route.request();
    if (req.url().includes('/rest/v1/app_users')) {
      return route.fulfill({ status: 200, json: approved ? [{ approved: true, is_admin: false }] : [] });
    }
    if (req.url().includes('/rest/v1/user_state')) {
      return route.fulfill({ status: req.method() === 'GET' ? 200 : 201, json: [] });
    }
    return route.fulfill({ status: 200, json: {} });
  });
  const session = {
    access_token: 'e2e-access-token',
    refresh_token: 'e2e-refresh-token',
    token_type: 'bearer',
    expires_in: 3600 * 24 * 365,
    expires_at: Math.floor(Date.now() / 1000) + 3600 * 24 * 365,
    user: {
      id: '00000000-0000-4000-8000-000000000e2e',
      aud: 'authenticated',
      role: 'authenticated',
      email: 'e2e@example.com',
      app_metadata: {},
      user_metadata: {},
      created_at: new Date().toISOString(),
    },
  };
  await page.addInitScript(
    ([key, value]) => {
      try {
        if (!localStorage.getItem(key)) localStorage.setItem(key, value);
      } catch {
        // Frames without storage access (about:blank, sandboxed iframes) don't need a session.
      }
    },
    [`sb-${SUPABASE_REF}-auth-token`, JSON.stringify(session)],
  );
}

/**
 * Open the app as a signed-in user and wait until it is ready. After sign-in the app and its 3D engine are
 * lazy-loaded, so on software WebGL in CI the first frame can take well over the default 5 s expect timeout.
 */
export async function gotoApp(page: Page, url = '/') {
  await page.goto(url);
  await expect(page.locator('#canvas-container canvas')).toBeAttached({ timeout: 60_000 });
}
