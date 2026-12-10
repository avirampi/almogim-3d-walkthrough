import { ACTIVE_PROJECT, projectStorageKey } from './domain/projects';

const PROJECT_ID = ACTIVE_PROJECT.id;

export const FILTERS_STORAGE_KEY = 'almogim-filters';
export const COMPARE_STORAGE_KEY = 'almogim-compare';
// Per-project personal state (multi-project ready). The legacy single-project key is migrated on load.
export const WINNER_STORAGE_KEY = projectStorageKey(PROJECT_ID, 'winner-v1');
export const LEGACY_WINNER_STORAGE_KEY = 'almogim-winner-v1';
export const LIST_VIEW_STORAGE_KEY = projectStorageKey(PROJECT_ID, 'list-view');
export const LIST_PREFS_STORAGE_KEY = projectStorageKey(PROJECT_ID, 'list-prefs');
export const LANG_STORAGE_KEY = 'almogim-lang';

/** Personal state that follows a signed-in user between devices (see services/cloudSync.ts). */
export const SYNCED_STORAGE_KEYS = [
  WINNER_STORAGE_KEY,
  COMPARE_STORAGE_KEY,
  FILTERS_STORAGE_KEY,
  LIST_VIEW_STORAGE_KEY,
  LIST_PREFS_STORAGE_KEY,
  LANG_STORAGE_KEY,
];
