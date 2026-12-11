/**
 * Supabase project used for sign-in and syncing personal data between devices.
 *
 * Both values are public by design: the anon key only grants what the row-level security policies in
 * `supabase/schema.sql` allow (each signed-in user reads and writes only their own rows). Never put the
 * `service_role` / secret key here. Build-time env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) override the
 * committed defaults, e.g. to point a preview build at a staging project.
 *
 * When either value is empty the app runs in guest mode: no sign-in button, everything stays in this browser.
 */
const DEFAULT_SUPABASE_URL = 'https://jgxpbmixslwzqdjeuysz.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_lPBe_eyv0l5Fm1phSFxK9w_gACwsF8N';

export const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
export const SUPABASE_ANON_KEY: string = import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;

export const CLOUD_ENABLED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
