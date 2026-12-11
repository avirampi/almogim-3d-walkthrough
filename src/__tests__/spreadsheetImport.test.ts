import { describe, expect, it } from 'vitest';
import { UNITS_RAW } from '../data/siteData';
import { hydrateUnits } from '../domain/explorer';
import {
  computeTakenIdsFromImport,
  decodeSheetText,
  createSampleAvailabilityCsv,
  normalizeAptNumber,
  normalizeBuildingId,
  parseAvailabilityRows,
  parseCombinedUnitToken,
  parseDelimitedText,
} from '../domain/spreadsheetImport';

const UNITS = hydrateUnits(UNITS_RAW);

describe('spreadsheetImport — Leftover / Taken Apartment Availability Importer', () => {
  it('normalizes English, reversed, Hebrew, and numeric building IDs accurately', () => {
    expect(normalizeBuildingId('A1')).toBe('A1');
    expect(normalizeBuildingId('1A')).toBe('A1');
    expect(normalizeBuildingId('בניין 7')).toBe('A7');
    expect(normalizeBuildingId('14C')).toBe('C14');
    expect(normalizeBuildingId('מבנה 15')).toBe('D15');
    expect(normalizeBuildingId('B-12')).toBe('B12');
    expect(normalizeBuildingId('Z99')).toBeNull();
    expect(normalizeAptNumber('דירה 48')).toBe(48);
    expect(normalizeAptNumber('Apt 12')).toBe(12);
    expect(parseCombinedUnitToken('1A-48')).toEqual({ b: 'A1', apt: 48 });
    expect(parseCombinedUnitToken('בניין 14 דירה 5')).toEqual({ b: 'C14', apt: 5 });
  });

  it('parses Hebrew Excel/CSV sheets with leftover/available apartments and computes exact taken set', () => {
    const csv = [
      'בניין,דירה,הערה',
      'A1,45,קומה גבוהה',
      '7A,55,נוף פתוח',
      '14,9,פארק',
      'B2,14,מערב',
      'Z99,1,שורה לא תקינה',
    ].join('\n');

    const rows = parseDelimitedText(csv);
    const parsed = parseAvailabilityRows(rows, UNITS);
    expect(parsed.matchedIds).toEqual(['A1-45', 'A7-55', 'C14-9', 'B2-14']);
    expect(parsed.unmatchedCount).toBe(1);
    expect(parsed.suggestedMode).toBe('available');

    const takenInAvailableMode = computeTakenIdsFromImport(parsed, 'available', UNITS);
    expect(takenInAvailableMode.length).toBe(UNITS.length - 4);
    expect(takenInAvailableMode).not.toContain('A1-45');
    expect(takenInAvailableMode).not.toContain('A7-55');
    expect(takenInAvailableMode).toContain('A1-1');

    const takenInTakenMode = computeTakenIdsFromImport(parsed, 'taken', UNITS);
    expect(takenInTakenMode).toEqual(['A1-45', 'A7-55', 'C14-9', 'B2-14']);
  });

  it('auto-detects mixed Status column (זמינה / נמכרה) and handles combined single-column paste', () => {
    const mixed = [
      ['מזהה', 'סטטוס'],
      ['A1-10', 'זמינה'],
      ['A1-11', 'נמכרה'],
      ['A7-20', 'פנויה'],
      ['B4-5', 'תפוסה'],
    ];
    const parsed = parseAvailabilityRows(mixed, UNITS);
    expect(parsed.hasStatusColumn).toBe(true);
    expect(parsed.suggestedMode).toBe('status-column');
    expect(parsed.explicitAvailableIds).toEqual(['A1-10', 'A7-20']);
    expect(parsed.explicitTakenIds).toEqual(['A1-11', 'B4-5']);

    const taken = computeTakenIdsFromImport(parsed, 'status-column', UNITS);
    expect(taken).toContain('A1-11');
    expect(taken).toContain('B4-5');
    expect(taken).not.toContain('A1-10');
    expect(taken).not.toContain('A7-20');
  });

  it('produces a valid downloadable sample CSV whose every row matches the 406-unit inventory', () => {
    const sample = createSampleAvailabilityCsv();
    const parsed = parseAvailabilityRows(parseDelimitedText(sample), UNITS);
    expect(parsed.matchedIds.length).toBe(12);
    expect(parsed.unmatchedCount).toBe(0);
  });

  it('never reads floor / apartment numbers as statuses (leftover list stays a leftover list)', () => {
    const rows = parseDelimitedText('Building,Apt,Floor\nB2,4,0\nA1,1,1\nA1,45,5\nB2,14,3');
    const parsed = parseAvailabilityRows(rows, UNITS);
    expect(parsed.matchedIds).toEqual(['B2-4', 'A1-1', 'A1-45', 'B2-14']);
    expect(parsed.explicitAvailableIds).toEqual([]);
    expect(parsed.explicitTakenIds).toEqual([]);
    expect(parsed.suggestedMode).toBe('available');
    const taken = computeTakenIdsFromImport(parsed, parsed.suggestedMode, UNITS);
    expect(UNITS.length - taken.length).toBe(4);
  });

  it('still honours yes/no flags inside a real status column', () => {
    const parsed = parseAvailabilityRows(parseDelimitedText('בניין,דירה,סטטוס\nA1,45,כן\nA1,46,לא'), UNITS);
    expect(parsed.matchedIds).toEqual(['A1-45', 'A1-46']);
    expect(parsed.explicitAvailableIds).toEqual(['A1-45']);
    expect(parsed.explicitTakenIds).toEqual(['A1-46']);
  });

  it('infers building and apartment columns in headerless sheets by checking real units', () => {
    const parsed = parseAvailabilityRows(parseDelimitedText('4,B5,4\n7,A7,55\n4,B2,14'), UNITS);
    expect(parsed.matchedIds).toEqual(['B5-4', 'A7-55', 'B2-14']);
  });

  it('parses multi-line quoted CSV cells and ignores unit-like free text in notes', () => {
    const rows = parseDelimitedText('"A1-45","note\nline2"\nB5,12');
    expect(rows).toEqual([['A1-45', 'note\nline2'], ['B5', '12']]);
    expect(parseCombinedUnitToken('Model B5 4 rooms')).toBeNull();
    expect(parseCombinedUnitToken('C14 · Apt 5')).toEqual({ b: 'C14', apt: 5 });
  });

  it('decodes Windows-1255 Hebrew CSV bytes as well as UTF-8', () => {
    // "בניין" encoded in Windows-1255
    const cp1255 = new Uint8Array([0xe1, 0xf0, 0xe9, 0xe9, 0xef]).buffer;
    expect(decodeSheetText(cp1255)).toBe('בניין');
    expect(decodeSheetText(new TextEncoder().encode('דירה').buffer as ArrayBuffer)).toBe('דירה');
  });

  it('correctly interprets inverted "Sold?" (נמכרה) status headers without flipping availability', () => {
    const parsed = parseAvailabilityRows(
      parseDelimitedText('מס. בניין,מס. דירה,נמכרה\nA1,45,כן\nA1,46,לא\nA7,55,true\nA7,56,false'),
      UNITS,
    );
    expect(parsed.matchedIds).toEqual(['A1-45', 'A1-46', 'A7-55', 'A7-56']);
    expect(parsed.explicitTakenIds).toEqual(['A1-45', 'A7-55']);
    expect(parsed.explicitAvailableIds).toEqual(['A1-46', 'A7-56']);
    expect(parsed.suggestedMode).toBe('status-column');
    const taken = computeTakenIdsFromImport(parsed, 'status-column', UNITS);
    expect(taken).toEqual(['A1-45', 'A7-55']);
  });

  it('reconciles duplicate rows with conflicting statuses (last row wins) and prefers letter-form building IDs', () => {
    const dup = parseAvailabilityRows(
      parseDelimitedText('בניין,דירה,סטטוס\nA1,45,זמינה\nA1,45,נמכרה\nA1,46,נמכרה\nA1,46,זמינה'),
      UNITS,
    );
    expect(dup.explicitTakenIds).toEqual(['A1-45']);
    expect(dup.explicitAvailableIds).toEqual(['A1-46']);

    const noHeader = parseAvailabilityRows(parseDelimitedText('4,14C,9\n5,A1,45'), UNITS);
    expect(noHeader.matchedIds).toEqual(['C14-9', 'A1-45']);
  });
});
