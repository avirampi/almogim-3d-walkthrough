import type { ApartmentDef } from '../../types/apartment';
import { APARTMENTS_3 } from './types3';
import { APARTMENTS_4 } from './types4';
import { APARTMENTS_5 } from './types5';
import { APARTMENTS_6 } from './types6';

export const APARTMENTS: Record<string, ApartmentDef> = {
  ...APARTMENTS_5,
  ...APARTMENTS_6,
  ...APARTMENTS_4,
  ...APARTMENTS_3,
};

// T-T5E = T-T5A reflected North↔South (identical room sizes on A1/A7 sheets)
APARTMENTS['T-T5E'] = {
  ...APARTMENTS['T-T5A'],
  title: 'Apartment T-T5E · 5 Rooms',
  subtitle: '125.4–126.0 m² + 30.1 m² covered balcony · same plan as T-T5A, flipped N↔S',
  transform: { mirrorX: true, axisW: 17.86, northDeg: 180 },
  blueprint: undefined,
  variants: [
    {
      id: 'A1-1',
      label: 'A1 · floor 1',
      file: '637-ALL_M211_מכר-BS-2-F01-637-211-A1-F1-E-50.pdf',
      transform: {},
    },
    {
      id: 'A1-2-4',
      label: 'A1 · floors 2–4',
      file: '637-ALL_M211_מכר-637-211-A1-T-T5E-2-4-50.pdf',
      transform: {},
    },
    {
      id: 'A1-5-7',
      label: 'A1 · floors 5–7',
      file: '637-ALL_M211_מכר-637-211-1A-T-T5E-5-7-50.pdf',
      transform: {},
    },
    {
      id: 'A1-8-16',
      label: 'A1 · floors 8–16',
      file: '637-ALL_M211_מכר-637-211-1A-T-T5E-8-16-50.pdf',
      transform: {},
    },
    {
      id: 'A7-1',
      label: 'A7 · floor 1',
      file: '637-ALL_M214_מכר-BS-2-F01-637-214-A7-F1-T-T5E-50.pdf',
      transform: {},
    },
    {
      id: 'A7-2-4',
      label: 'A7 · floors 2–4',
      file: '637-ALL_M214_מכר-637-214-A7-T-T5E-2-4-50.pdf',
      transform: {},
    },
    {
      id: 'A7-5-7',
      label: 'A7 · floors 5–7',
      file: '637-ALL_M214_מכר-637-214-A7-T-T5E-5-7-50.pdf',
      transform: {},
    },
    {
      id: 'A7-8-15',
      label: 'A7 · floors 8–15',
      file: '637-ALL_M214_מכר-637-214-A7-T-T5E-8-15-50.pdf',
      transform: {},
    },
  ],
};

// T-P6C = T-P6A reflected North↔South (verified on A1/A7 floor-plan penthouse sheet)
APARTMENTS['T-P6C'] = {
  ...APARTMENTS['T-P6A'],
  title: 'Penthouse T-P6C · 6 Rooms',
  subtitle: '≈117 m² + ≈24 m² terraces, pool · same plan as T-P6A, flipped N↔S',
  transform: { mirrorX: true, axisW: 30.4, northDeg: 180 },
  blueprint: { url: 'blueprints/site/שמורת-אלמוגים-תוכניות-מכר-קומתי-מגרש-211-בניין-A1.pdf', page: 5 },
  variants: [
    {
      id: 'A1-17',
      label: 'A1 · floor 17',
      blueprint: { url: 'blueprints/site/שמורת-אלמוגים-תוכניות-מכר-קומתי-מגרש-211-בניין-A1.pdf', page: 5 },
      transform: {},
    },
    {
      id: 'A7-16',
      label: 'A7 · floor 16',
      blueprint: { url: 'blueprints/site/שמורת-אלמוגים-תוכניות-מכר-קומתי-מגרש-214-בניין-A7.pdf', page: 5 },
      transform: {},
    },
  ],
};

// Expand `variants[].file` into a blueprint config per variant.
for (const apt of Object.values(APARTMENTS)) {
  for (const v of apt.variants ?? []) {
    if (v.file && !v.blueprint) v.blueprint = { url: `blueprints/site/${v.file}`, page: 1 };
  }
}
