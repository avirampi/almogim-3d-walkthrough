import type { InventoryUnit } from '../types/site';

export type AvailabilityImportMode = 'available' | 'taken' | 'status-column';

export interface SheetImportMeta {
  fileName: string;
  mode: AvailabilityImportMode;
  matchedCount: number;
  availableCount: number;
  importedAt: string;
}

export interface ParsedSheetResult {
  /** Unique matched unit IDs (e.g. `A1-48`) in file order. */
  matchedIds: string[];
  /** When a status column is present, units explicitly flagged available. */
  explicitAvailableIds: string[];
  /** When a status column is present, units explicitly flagged taken/sold. */
  explicitTakenIds: string[];
  /** True when the sheet contains both available and taken statuses in a status column. */
  hasStatusColumn: boolean;
  /** Number of non-empty data rows scanned (excluding header). */
  totalRows: number;
  /** Up to 12 sample unmatched raw rows for transparent user feedback. */
  unmatchedSamples: string[];
  /** Total count of unmatched non-empty rows. */
  unmatchedCount: number;
  /** Recommended import mode inferred from headers/statuses. */
  suggestedMode: AvailabilityImportMode;
}

/** Unique building number -> canonical Shmurat Almogim building ID (`1..15` are all unique!). */
const NUM_TO_BLDG: Record<number, string> = {
  1: 'A1',
  2: 'B2',
  3: 'C3',
  4: 'B4',
  5: 'B5',
  6: 'B6',
  7: 'A7',
  8: 'B8',
  9: 'B9',
  10: 'B10',
  11: 'C11',
  12: 'B12',
  13: 'D13',
  14: 'C14',
  15: 'D15',
};

const VALID_BLDGS = new Set(Object.values(NUM_TO_BLDG));

const BLDG_HEADER_RE = /^(building|bldg\.?|bld\.?|b|tower|בניין|בנין|מבנה|מגדל|מס['״׳.]?\s*בניין|מספר\s*בניין)$/i;
const APT_HEADER_RE = /^(apt\.?(?:\s*#)?|apartment|unit(?:\s*#)?|flat|דירה|מס['״׳.]?\s*דירה|מספר\s*דירה|יחידה|מספר\s*יחידה)$/i;
const ID_HEADER_RE = /^(id|unit\s*id|apt\s*id|code|מזהה|קוד\s*דירה|בניין\s*[-/]\s*דירה)$/i;
const STATUS_HEADER_RE = /^(status|availability|state|sold|taken|סטטוס|מצב|זמינות|פנויה|נמכרה|נמכר|תפוסה)$/i;
/** Status column headers whose boolean semantics are inverted ("Sold? Yes" => taken, "Sold? No" => available). */
const NEGATIVE_STATUS_HEADER_RE = /^(sold|taken|unavailable|נמכרה|נמכר|תפוסה|תפוס)$/i;

/** Status words that are unambiguous anywhere in a row. */
const AVAILABLE_WORD_RE = /^(available|avail|free|open|left|leftover|זמין|זמינה|פנוי|פנויה|נותרה|נותר|פתוחה)$/i;
const TAKEN_WORD_RE = /^(taken|sold|selected|reserved|picked|unavailable|נמכר|נמכרה|תפוס|תפוסה|נבחר|נבחרה|שמור|שמורה|לא\s*זמינה|לא\s*פנויה)$/i;
/** Yes/no-style values: only trusted inside a column whose header says it is a status column
 *  (otherwise a floor `0` or apartment `1` would be read as a status). */
const YES_FLAG_RE = /^(yes|y|true|1|כן)$/i;
const NO_FLAG_RE = /^(no|n|false|0|לא)$/i;

const isAvailableStatus = (v: string, inStatusColumn: boolean, inverted = false) =>
  AVAILABLE_WORD_RE.test(v) || (inStatusColumn && (inverted ? NO_FLAG_RE.test(v) : YES_FLAG_RE.test(v)));
const isTakenStatus = (v: string, inStatusColumn: boolean, inverted = false) =>
  TAKEN_WORD_RE.test(v) || (inStatusColumn && (inverted ? YES_FLAG_RE.test(v) : NO_FLAG_RE.test(v)));

/** Upload limits: keeps a malformed or huge sheet from freezing the tab. */
export const MAX_SHEET_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_SHEET_ROWS = 5000;

/**
 * Normalizes any Hebrew/English building representation (`A1`, `1A`, `A-1`, `בניין 1A`, `7`, `מבנה 14`)
 * into a canonical Shmurat Almogim building ID (`A1`..`D15`), or `null` if invalid.
 */
export function normalizeBuildingId(raw: unknown): string | null {
  if (raw == null) return null;
  const s = String(raw)
    .trim()
    .replace(/^(בניין|בנין|מבנה|מגדל|building|bldg|bld)\s*[:#-]?\s*/i, '')
    .trim()
    .toUpperCase();
  if (!s) return null;

  // Canonical form: A1, B12, C14, D15 (with optional dash/space: A-1, B 10)
  const m1 = s.match(/^([ABCD])[\s-]?(\d{1,2})$/);
  if (m1) {
    const id = `${m1[1]}${Number(m1[2])}`;
    return VALID_BLDGS.has(id) ? id : null;
  }

  // Reversed developer sheet form: 1A, 2B, 14C, 15D
  const m2 = s.match(/^(\d{1,2})[\s-]?([ABCD])$/);
  if (m2) {
    const id = `${m2[2]}${Number(m2[1])}`;
    return VALID_BLDGS.has(id) ? id : null;
  }

  // Bare building number: 1..15 (every building number in Shmurat Almogim is unique)
  const m3 = s.match(/^(\d{1,2})$/);
  if (m3) {
    return NUM_TO_BLDG[Number(m3[1])] ?? null;
  }

  return null;
}

/** Extracts an integer apartment number from cells like `48`, `Apt 48`, `דירה 48`, `#48`. */
export function normalizeAptNumber(raw: unknown): number | null {
  if (raw == null) return null;
  const s = String(raw)
    .trim()
    .replace(/^(apt\.?|apartment|unit|דירה|מס['״׳]?\s*דירה|#)\s*[:#-]?\s*/i, '')
    .trim();
  const m = s.match(/^(\d{1,3})$/);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= 200 ? n : null;
}

/**
 * Parses a single combined cell or text line such as:
 *   `A1-48`, `1A/48`, `B12 14`, `בניין 7 דירה 12`, `C14 · Apt 5`
 */
export function parseCombinedUnitToken(raw: unknown): { b: string; apt: number } | null {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s) return null;

  // Pattern 1: Letter+Num or Num+Letter followed by separator and apartment number
  const m1 = s.match(
    /^(?:בניין|בנין|מבנה|building|bldg)?\s*([ABCD]\s*-?\s*\d{1,2}|\d{1,2}\s*-?\s*[ABCD])\s*[-/:·,\s]+(?:apt\.?|apartment|unit|דירה|#)?\s*(\d{1,3})$/i,
  );
  if (m1) {
    const b = normalizeBuildingId(m1[1]);
    const apt = Number(m1[2]);
    if (b && apt >= 1 && apt <= 200) return { b, apt };
  }

  // Pattern 2: Hebrew/English labeled numeric building + apartment ("בניין 7 דירה 12")
  const m2 = s.match(/^(?:בניין|בנין|מבנה|building|bldg)\s*[:#-]?\s*(\d{1,2})[\s,·/-]+(?:דירה|apt\.?|unit)\s*[:#-]?\s*(\d{1,3})$/i);
  if (m2) {
    const b = normalizeBuildingId(m2[1]);
    const apt = Number(m2[2]);
    if (b && apt >= 1 && apt <= 200) return { b, apt };
  }

  return null;
}

/** Parse CSV / TSV / pasted text into a 2D array of string cells (RFC-4180 quotes incl. multi-line
 *  quoted cells, UTF-8 BOM safe). */
export function parseDelimitedText(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, '').trim();
  if (!clean) return [];

  // Auto-detect delimiter from the first few lines (tab > semicolon > comma)
  const sampleLines = clean.split(/\r?\n/, 5);
  const sample = sampleLines.join('\n');
  const tabCount = (sample.match(/\t/g) ?? []).length;
  const semiCount = (sample.match(/;/g) ?? []).length;
  const commaCount = (sample.match(/,/g) ?? []).length;
  const delim =
    tabCount > 0 && tabCount >= commaCount
      ? '\t'
      : semiCount > commaCount && semiCount >= sampleLines.length * 0.5
        ? ';'
        : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let inQuotes = false;
  const endRow = () => {
    row.push(cur.trim());
    if (row.some((c) => c.length > 0)) rows.push(row);
    row = [];
    cur = '';
  };
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"' && cur.trim() === '') {
      inQuotes = true;
      cur = '';
    } else if (ch === delim) {
      row.push(cur.trim());
      cur = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i++;
      endRow();
    } else {
      cur += ch;
    }
  }
  endRow();
  return rows;
}

/**
 * Core tabular availability parser: accepts any 2D grid from Excel (`xlsx`) or CSV/paste,
 * auto-detects Hebrew/English columns, validates every match against the 406-unit inventory,
 * and returns exact matched IDs + diagnostic preview.
 */
export function parseAvailabilityRows(rows: unknown[][], units: InventoryUnit[]): ParsedSheetResult {
  const validIds = new Set(units.map((u) => u.id));
  const nonEmpty = rows.filter((r) => Array.isArray(r) && r.some((c) => String(c ?? '').trim() !== ''));

  if (nonEmpty.length === 0) {
    return {
      matchedIds: [],
      explicitAvailableIds: [],
      explicitTakenIds: [],
      hasStatusColumn: false,
      totalRows: 0,
      unmatchedSamples: [],
      unmatchedCount: 0,
      suggestedMode: 'available',
    };
  }

  // Scan first 5 rows for a recognizable header row
  let headerIdx = -1;
  let bldgCol = -1;
  let aptCol = -1;
  let idCol = -1;
  let statusCol = -1;
  let invertedStatusHeader = false;

  const scanLimit = Math.min(5, nonEmpty.length);
  for (let r = 0; r < scanLimit; r++) {
    const row = nonEmpty[r].map((c) => String(c ?? '').trim());
    let b = -1;
    let a = -1;
    let id = -1;
    let st = -1;
    row.forEach((cell, idx) => {
      if (b === -1 && BLDG_HEADER_RE.test(cell)) b = idx;
      else if (a === -1 && APT_HEADER_RE.test(cell)) a = idx;
      else if (id === -1 && ID_HEADER_RE.test(cell)) id = idx;
      else if (st === -1 && STATUS_HEADER_RE.test(cell)) st = idx;
    });
    if ((b !== -1 && a !== -1) || id !== -1) {
      headerIdx = r;
      bldgCol = b;
      aptCol = a;
      idCol = id;
      statusCol = st;
      invertedStatusHeader = st >= 0 && NEGATIVE_STATUS_HEADER_RE.test(row[st] ?? '');
      break;
    }
  }

  const dataRows = headerIdx >= 0 ? nonEmpty.slice(headerIdx + 1) : nonEmpty;

  // If no explicit header row, infer columns from the data itself
  if (headerIdx === -1 && dataRows.length > 0) {
    const sampleRows = dataRows.slice(0, 20).map((r) => r.map((c) => String(c ?? '').trim()));
    const colCount = Math.max(...sampleRows.map((r) => r.length));
    const need = Math.max(1, Math.ceil(sampleRows.filter((r) => r.some(Boolean)).length * 0.6));

    // Status column: unambiguous status words only
    for (let c = 0; c < colCount && statusCol === -1; c++) {
      const hits = sampleRows.filter((r) => isAvailableStatus(r[c] ?? '', false) || isTakenStatus(r[c] ?? '', false)).length;
      if (hits >= need) statusCol = c;
    }

    // Building column: best score, letter-form IDs (A1, 7A) count double over bare numbers
    let bestB = 0;
    for (let c = 0; c < colCount; c++) {
      if (c === statusCol) continue;
      let score = 0;
      let hits = 0;
      for (const r of sampleRows) {
        const v = r[c] ?? '';
        if (!normalizeBuildingId(v)) continue;
        hits++;
        score += /[ABCD]/i.test(v) ? 2 : 1;
      }
      if (hits >= need && score > bestB) {
        bestB = score;
        bldgCol = c;
      }
    }

    // Apartment column: the column whose (building, apt) pairs actually exist in the inventory.
    // Ties go to the column nearest after the building column (the usual sheet order).
    if (bldgCol >= 0) {
      let bestHits = 0;
      let bestRank = Infinity;
      for (let c = 0; c < colCount; c++) {
        if (c === bldgCol || c === statusCol) continue;
        let hits = 0;
        for (const r of sampleRows) {
          const b = normalizeBuildingId(r[bldgCol]);
          const apt = normalizeAptNumber(r[c]);
          if (b && apt != null && validIds.has(`${b}-${apt}`)) hits++;
        }
        const rank = c > bldgCol ? c - bldgCol : colCount + (bldgCol - c);
        if (hits >= need && (hits > bestHits || (hits === bestHits && rank < bestRank))) {
          bestHits = hits;
          bestRank = rank;
          aptCol = c;
        }
      }
      if (aptCol === -1) bldgCol = -1; // no reliable pair: use the per-row fallbacks below
    }
  }

  const matchedSet = new Set<string>();
  const matchedIds: string[] = [];
  const availSet = new Set<string>();
  const takenSet = new Set<string>();
  const unmatchedSamples: string[] = [];
  let unmatchedCount = 0;

  for (const row of dataRows) {
    const cells = row.map((c) => String(c ?? '').trim());
    if (cells.every((c) => !c)) continue;

    let unitId: string | null = null;

    // 1. Explicit ID column
    if (idCol >= 0 && cells[idCol]) {
      const tok = parseCombinedUnitToken(cells[idCol]);
      if (tok) {
        const cand = `${tok.b}-${tok.apt}`;
        if (validIds.has(cand)) unitId = cand;
      }
    }

    // 2. Explicit Building + Apartment columns
    if (!unitId && bldgCol >= 0 && aptCol >= 0) {
      const b = normalizeBuildingId(cells[bldgCol]);
      const apt = normalizeAptNumber(cells[aptCol]);
      if (b && apt != null) {
        const cand = `${b}-${apt}`;
        if (validIds.has(cand)) unitId = cand;
      }
    }

    // 3. Fallback: scan all cells for combined token (`A1-48`) or adjacent building + apt pair
    if (!unitId) {
      for (const cell of cells) {
        const tok = parseCombinedUnitToken(cell);
        if (tok) {
          const cand = `${tok.b}-${tok.apt}`;
          if (validIds.has(cand)) {
            unitId = cand;
            break;
          }
        }
      }
    }
    if (!unitId && cells.length >= 2) {
      // First pass: prefer explicit letter-form building IDs (e.g. A1, 7A, 14C) to avoid matching "4 rooms, 14, 9" as B4-14
      for (let pass = 0; pass < 2 && !unitId; pass++) {
        for (let i = 0; i < cells.length - 1; i++) {
          if (pass === 0 && !/[ABCD]/i.test(cells[i])) continue;
          const b = normalizeBuildingId(cells[i]);
          const apt = normalizeAptNumber(cells[i + 1]);
          if (b && apt != null) {
            const cand = `${b}-${apt}`;
            if (validIds.has(cand)) {
              unitId = cand;
              break;
            }
          }
        }
      }
    }

    if (!unitId) {
      unmatchedCount++;
      if (unmatchedSamples.length < 12) {
        unmatchedSamples.push(cells.filter(Boolean).join(' · ').slice(0, 64));
      }
      continue;
    }

    if (!matchedSet.has(unitId)) {
      matchedSet.add(unitId);
      matchedIds.push(unitId);
    }

    // Status: from the status column, or else any unambiguous status word outside the ID columns
    const inStatusColumn = statusCol >= 0;
    const statusCell = inStatusColumn
      ? (cells[statusCol] ?? '')
      : (cells.find(
          (c, idx) =>
            idx !== bldgCol &&
            idx !== aptCol &&
            idx !== idCol &&
            (isAvailableStatus(c, false) || isTakenStatus(c, false)),
        ) ?? '');
    if (statusCell) {
      if (isAvailableStatus(statusCell, inStatusColumn, invertedStatusHeader)) {
        takenSet.delete(unitId);
        availSet.add(unitId);
      } else if (isTakenStatus(statusCell, inStatusColumn, invertedStatusHeader)) {
        availSet.delete(unitId);
        takenSet.add(unitId);
      }
    }
  }

  const hasStatusColumn = availSet.size > 0 && takenSet.size > 0;
  let suggestedMode: AvailabilityImportMode = 'available';
  if (hasStatusColumn) {
    suggestedMode = 'status-column';
  } else if (takenSet.size > 0 && availSet.size === 0) {
    suggestedMode = 'taken';
  }

  return {
    matchedIds,
    explicitAvailableIds: [...availSet],
    explicitTakenIds: [...takenSet],
    hasStatusColumn,
    totalRows: dataRows.length,
    unmatchedSamples,
    unmatchedCount,
    suggestedMode,
  };
}

/**
 * Computes the resulting `takenIds` array to store in Winner state based on the user's chosen mode:
 *   - `'available'`: ONLY `parsed.matchedIds` remain available; every other unit in the project becomes taken.
 *   - `'taken'`: `parsed.matchedIds` become taken; all other units remain available.
 *   - `'status-column'`: uses explicit taken/available statuses from the uploaded sheet.
 */
export function computeTakenIdsFromImport(
  parsed: ParsedSheetResult,
  mode: AvailabilityImportMode,
  units: InventoryUnit[],
): string[] {
  if (mode === 'available') {
    const avail = new Set(parsed.matchedIds);
    return units.filter((u) => !avail.has(u.id)).map((u) => u.id);
  }
  if (mode === 'status-column') {
    if (parsed.explicitAvailableIds.length > 0 && parsed.explicitTakenIds.length === 0) {
      const avail = new Set(parsed.explicitAvailableIds);
      return units.filter((u) => !avail.has(u.id)).map((u) => u.id);
    }
    if (parsed.explicitTakenIds.length > 0) {
      // Deterministic & transparent: every unit explicitly marked taken/sold in the status column becomes taken
      return [...parsed.explicitTakenIds];
    }
  }
  // mode === 'taken'
  return [...parsed.matchedIds];
}

/**
 * Parses an uploaded `.xlsx`, `.xls`, `.ods`, `.csv`, or `.tsv` browser `File` into `ParsedSheetResult`.
 * Uses dynamic `import('xlsx')` so the Excel engine is code-split and only fetched when needed!
 * Scans across all worksheets (e.g. cover summary + per-plot tabs `מגרש 211 / 214 / 215`).
 */
export async function parseAvailabilityFile(file: File, units: InventoryUnit[]): Promise<ParsedSheetResult> {
  if (file.size > MAX_SHEET_FILE_BYTES) {
    throw new Error(`File is too large (${(file.size / 1048576).toFixed(1)} MB, max 5 MB)`);
  }
  const buf = await file.arrayBuffer();
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.csv') || lower.endsWith('.tsv') || lower.endsWith('.txt')) {
    const rows = parseDelimitedText(decodeSheetText(buf));
    return parseAvailabilityRows(rows.slice(0, MAX_SHEET_ROWS), units);
  }

  const XLSX = await import('xlsx');
  const wb = XLSX.read(buf, { type: 'array', sheetRows: MAX_SHEET_ROWS });
  if (!wb.SheetNames.length) {
    return parseAvailabilityRows([], units);
  }

  // Parse each worksheet independently (they may have different column orders) and merge matched units!
  const matchedSet = new Set<string>();
  const matchedIds: string[] = [];
  const availSet = new Set<string>();
  const takenSet = new Set<string>();
  const unmatchedSamples: string[] = [];
  let totalRows = 0;
  let unmatchedCount = 0;
  let remainingBudget = MAX_SHEET_ROWS;

  for (const name of wb.SheetNames) {
    if (remainingBudget <= 0) break;
    const sheet = wb.Sheets[name];
    if (!sheet) continue;
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' }).slice(0, remainingBudget);
    remainingBudget -= rows.length;
    const res = parseAvailabilityRows(rows, units);
    // Skip cover/legend tabs that contain zero matching units unless no other sheet matches
    if (res.matchedIds.length === 0) continue;
    totalRows += res.totalRows;
    unmatchedCount += res.unmatchedCount;
    for (const s of res.unmatchedSamples) {
      if (unmatchedSamples.length < 12) unmatchedSamples.push(s);
    }
    for (const id of res.matchedIds) {
      if (!matchedSet.has(id)) {
        matchedSet.add(id);
        matchedIds.push(id);
      }
    }
    for (const id of res.explicitAvailableIds) {
      takenSet.delete(id);
      availSet.add(id);
    }
    for (const id of res.explicitTakenIds) {
      availSet.delete(id);
      takenSet.add(id);
    }
  }

  const hasStatusColumn = availSet.size > 0 && takenSet.size > 0;
  let suggestedMode: AvailabilityImportMode = 'available';
  if (hasStatusColumn) suggestedMode = 'status-column';
  else if (takenSet.size > 0 && availSet.size === 0) suggestedMode = 'taken';

  return {
    matchedIds,
    explicitAvailableIds: [...availSet],
    explicitTakenIds: [...takenSet],
    hasStatusColumn,
    totalRows,
    unmatchedSamples,
    unmatchedCount,
    suggestedMode,
  };
}

/**
 * Decodes CSV bytes: UTF-8 when valid, otherwise Windows-1255 (Excel's default "CSV" encoding on
 * Hebrew-locale Windows), so Hebrew headers and statuses survive either way.
 */
export function decodeSheetText(buf: ArrayBuffer): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buf);
  } catch {
    return new TextDecoder('windows-1255').decode(buf);
  }
}

/** Creates a ready-to-use bilingual CSV template users can download, fill out, or test immediately. */
export function createSampleAvailabilityCsv(): string {
  return [
    'Building,Apt,Status',
    'A1,45,Available',
    'A1,50,Available',
    'A1,60,Available',
    'A7,55,Available',
    'A7,65,Available',
    'B2,14,Available',
    'B4,11,Available',
    'B6,10,Available',
    'C3,8,Available',
    'C14,9,Available',
    'D13,11,Available',
    'D15,14,Available',
  ].join('\n');
}
