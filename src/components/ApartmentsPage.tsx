import { useEffect, useMemo, useState } from 'react';
import { bOrder, fmtILS, fmtM, roomInk, SORTS } from '../domain/explorer';
import { evaluateUnitFinance, type FinanceProfile } from '../domain/finance';
import { localizeFloor, localizeOutdoor, sqmUnit, t, type I18nKey, type Lang } from '../domain/i18n';
import type { ProjectDef } from '../domain/projects';
import { persist } from '../services/cloudSync';
import {
  LIST_VIEWS,
  matchesListView,
  parseUnitIdList,
  picksBeforeMe,
  unitStatus,
  type ChoiceMarks,
  type ListView,
  type UnitStatus,
} from '../domain/unitStatus';
import type { InventoryUnit, SortKey } from '../types/site';
import type { SmartBadge } from '../domain/viewAnalysis';

const AIR_DIRS = ['N', 'E', 'S', 'W'] as const;
const ROOM_OPTIONS = [3, 4, 4.5, 5, 5.5, 6, 6.5];

const SORT_OPTIONS: [SortKey, I18nKey][] = [
  ['bldg', 'sortBldg'],
  ['rooms-desc', 'sortRooms'],
  ['price-asc', 'sortPrice'],
  ['price-desc', 'sortPriceDesc'],
  ['ppm-asc', 'sortPpm'],
  ['area-desc', 'sortArea'],
  ['floor-desc', 'sortFloor'],
  ['score-desc', 'sortScore'],
];

const VIEW_LABEL: Record<ListView, I18nKey> = {
  available: 'viewAvailable',
  all: 'viewAll',
  taken: 'viewTaken',
  shortlist: 'viewShortlist',
};

const STATUS_PILL: Record<UnitStatus, string> = {
  available: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/40',
  taken: 'bg-rose-500/15 text-rose-200 border-rose-400/40',
  mine: 'bg-amber-400/25 text-amber-100 border-amber-300/70',
};
const STATUS_LABEL: Record<UnitStatus, I18nKey> = {
  available: 'statusAvailable',
  taken: 'statusTaken',
  mine: 'statusMine',
};

interface ListPrefs {
  rooms: number[];
  b: string;
  sort: SortKey;
  q: string;
  /** Only apartments sold at target price (מחיר מטרה). */
  target: boolean;
}
const DEFAULT_PREFS: ListPrefs = { rooms: [], b: '', sort: 'bldg', q: '', target: false };

function loadPrefs(key: string): ListPrefs {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export interface ApartmentsPageProps {
  lang: Lang;
  project: ProjectDef;
  prefsStorageKey: string;
  units: InventoryUnit[];
  takenSet: Set<string>;
  marks: ChoiceMarks;
  wishlistIds: Set<string>;
  compareIds: string[];
  scoresById: Record<string, number>;
  /** Short reasons per unit (sea view, big balcony, best ₪/m²…), shown under each apartment. */
  badgesById: Record<string, SmartBadge[]>;
  finance: FinanceProfile;
  lotteryPosition: number;
  onLotteryPositionChange: (pos: number) => void;
  listView: ListView;
  onListViewChange: (v: ListView) => void;
  onSetTaken: (ids: string[], taken: boolean) => void;
  onToggleMine: (id: string) => void;
  onToggleWishlist: (id: string) => void;
  onShortlistMany: (ids: string[]) => void;
  onToggleCompare: (id: string) => void;
  onShowOnMap: (u: InventoryUnit) => void;
  onOpen3D: (u: InventoryUnit) => void;
  onOpenWishlist: () => void;
  onOpenCompare: () => void;
  onOpenUploadSheet: () => void;
}

export function ApartmentsPage({
  lang,
  project,
  prefsStorageKey,
  units,
  takenSet,
  marks,
  wishlistIds,
  compareIds,
  scoresById,
  badgesById,
  finance,
  lotteryPosition,
  onLotteryPositionChange,
  listView,
  onListViewChange,
  onSetTaken,
  onToggleMine,
  onToggleWishlist,
  onShortlistMany,
  onToggleCompare,
  onShowOnMap,
  onOpen3D,
  onOpenWishlist,
  onOpenCompare,
  onOpenUploadSheet,
}: ApartmentsPageProps) {
  const he = lang === 'he';
  const [prefs, setPrefs] = useState<ListPrefs>(() => loadPrefs(prefsStorageKey));
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');

  useEffect(() => {
    persist(prefsStorageKey, JSON.stringify(prefs));
  }, [prefs, prefsStorageKey]);

  const validIds = useMemo(() => new Set(units.map((u) => u.id)), [units]);
  const buildings = useMemo(
    () => [...new Set(units.map((u) => u.b))].sort((a, b) => bOrder(a) - bOrder(b)),
    [units],
  );

  const counts = useMemo(() => {
    let taken = 0;
    for (const u of units) if (takenSet.has(u.id) && marks.mineId !== u.id) taken++;
    return { total: units.length, taken, available: units.length - taken };
  }, [units, takenSet, marks.mineId]);

  // Units matching rooms/building/search (before the status view), used for per-view counts
  const baseFiltered = useMemo(() => {
    const q = prefs.q.trim().toLowerCase();
    const tokens = q.split(/[\s,/]+/).filter(Boolean);
    return units.filter((u) => {
      if (prefs.rooms.length && !prefs.rooms.includes(u.rooms)) return false;
      if (prefs.b && u.b !== prefs.b) return false;
      if (prefs.target && !u.price) return false;
      if (tokens.length) {
        const hay = `${u.id} ${u.b} ${u.apt} ${u.type} ${u.rooms} fl${u.floor}`.toLowerCase();
        if (!tokens.every((tok) => hay.includes(tok))) return false;
      }
      return true;
    });
  }, [units, prefs.rooms, prefs.b, prefs.q, prefs.target]);

  const viewCounts = useMemo(() => {
    const c: Record<ListView, number> = { available: 0, all: 0, taken: 0, shortlist: 0 };
    for (const u of baseFiltered) {
      const st = unitStatus(u.id, marks, takenSet);
      for (const v of LIST_VIEWS) if (matchesListView(v, st, wishlistIds.has(u.id))) c[v]++;
    }
    return c;
  }, [baseFiltered, marks, takenSet, wishlistIds]);

  const rows = useMemo(() => {
    const list = baseFiltered.filter((u) =>
      matchesListView(listView, unitStatus(u.id, marks, takenSet), wishlistIds.has(u.id)),
    );
    const cmp =
      prefs.sort === 'score-desc'
        ? (a: InventoryUnit, b: InventoryUnit) =>
            (scoresById[b.id] ?? 0) - (scoresById[a.id] ?? 0) || SORTS.bldg(a, b)
        : (SORTS[prefs.sort] ?? SORTS.bldg);
    return list.sort(cmp);
  }, [baseFiltered, listView, marks, takenSet, wishlistIds, prefs.sort, scoresById]);

  // Drop selections that are no longer visible
  const visibleSelected = useMemo(
    () => rows.filter((u) => selected.has(u.id)).map((u) => u.id),
    [rows, selected],
  );

  const toggleSelect = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const allShownSelected = rows.length > 0 && visibleSelected.length === rows.length;

  const parsed = useMemo(() => parseUnitIdList(pasteText, validIds), [pasteText, validIds]);

  const myPick = marks.mineId ? units.find((u) => u.id === marks.mineId) : null;
  const before = project.lotteryWinners ? picksBeforeMe(lotteryPosition, counts.taken) : null;
  const shortlistTaken = [...wishlistIds].filter((id) => takenSet.has(id) && marks.mineId !== id).length;

  const unitLabel = (u: InventoryUnit) => `${u.b} · ${t(lang, 'apt')} ${u.apt}`;
  const whyLine = (u: InventoryUnit) =>
    (badgesById[u.id] ?? [])
      .slice(0, 3)
      .map((b) => t(lang, b.key))
      .join(' · ');
  const fill = (s: string, vals: Record<string, string | number>) =>
    s.replace(/\{(\w+)\}/g, (_, k: string) => String(vals[k] ?? ''));
  const shortlistLeft = [...wishlistIds].filter((id) => !takenSet.has(id) || marks.mineId === id).length;

  const renderActions = (u: InventoryUnit, st: UnitStatus, compact: boolean) => {
    const isWish = wishlistIds.has(u.id);
    const isCmp = compareIds.includes(u.id);
    const base = `btn !px-2 ${compact ? '!py-1.5 min-h-[38px]' : '!py-1 min-h-[30px]'} text-[11px] font-semibold`;
    return (
      <div className="flex flex-wrap items-center gap-1 justify-end">
        <button
          type="button"
          data-testid="row-taken-btn"
          aria-pressed={st === 'taken'}
          onClick={() => onSetTaken([u.id], st !== 'taken')}
          title={st === 'taken' ? t(lang, 'markAvailable') : t(lang, 'markTaken')}
          className={`${base} ${st === 'taken' ? '!bg-rose-500/25 !text-rose-100 !border-rose-400/50' : ''}`}
        >
          {st === 'taken' ? `↺ ${t(lang, 'markAvailable')}` : `✕ ${t(lang, 'statusTaken')}`}
        </button>
        <button
          type="button"
          aria-pressed={isWish}
          aria-label={isWish ? t(lang, 'inWishlist') : t(lang, 'addWishlist')}
          title={isWish ? t(lang, 'inWishlist') : t(lang, 'addWishlist')}
          onClick={() => onToggleWishlist(u.id)}
          className={`${base} ${isWish ? '!bg-amber-400/20 !text-amber-200 !border-amber-400/50' : ''}`}
        >
          ★
        </button>
        <button
          type="button"
          aria-pressed={st === 'mine'}
          aria-label={st === 'mine' ? t(lang, 'unsetMine') : t(lang, 'setMine')}
          title={st === 'mine' ? t(lang, 'unsetMine') : t(lang, 'setMine')}
          onClick={() => onToggleMine(u.id)}
          className={`${base} ${st === 'mine' ? '!bg-amber-300 !text-slate-950 !border-amber-200' : ''}`}
        >
          ♛
        </button>
        <button
          type="button"
          aria-pressed={isCmp}
          title={isCmp ? t(lang, 'inCompare') : t(lang, 'addCompare')}
          onClick={() => onToggleCompare(u.id)}
          className={`${base} ${isCmp ? '!bg-sky-500/25 !text-sky-200 !border-sky-400/50' : ''}`}
        >
          ⇄
        </button>
        <button type="button" onClick={() => onShowOnMap(u)} className={base} title={t(lang, 'showOnMap')}>
          📍
        </button>
        {u.m && (
          <button
            type="button"
            onClick={() => onOpen3D(u)}
            className={`${base} primary`}
            title={t(lang, 'open3d')}
          >
            3D
          </button>
        )}
      </div>
    );
  };

  return (
    <main
      aria-label={t(lang, 'navList')}
      data-testid="apartments-page"
      className="fixed inset-x-0 bottom-0 top-[52px] z-30 bg-slate-950 text-slate-100 flex flex-col"
    >
      {/* Status summary + controls */}
      <div className="shrink-0 border-b border-white/10 bg-slate-900/80 px-3 md:px-5 py-2.5 space-y-2.5">
        {before != null && (
          <section
            aria-labelledby="choosing-day-h"
            data-testid="choosing-day"
            className="rounded-[14px] border border-slate-800 bg-slate-900 px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-1"
          >
            <h2 id="choosing-day-h" className="text-[19px] font-bold m-0">
              {t(lang, 'choosingDay')}
            </h2>
            <p className="m-0 text-[14px] text-slate-300 tabular-nums">
              {fill(t(lang, 'choosingDayLine'), {
                pos: lotteryPosition,
                total: project.lotteryWinners ?? '',
                before,
              })}
            </p>
            <p className="m-0 text-[14px] text-slate-400">
              {wishlistIds.size > 0
                ? fill(t(lang, 'shortlistLeft'), { left: shortlistLeft, total: wishlistIds.size })
                : t(lang, 'shortlistEmpty')}
            </p>
          </section>
        )}
        <div className="flex flex-wrap items-center gap-2 text-[12px]" data-testid="status-counters">
          <span className={`px-2 py-1 rounded-lg border font-semibold ${STATUS_PILL.available}`}>
            {t(lang, 'statusAvailable')} <b className="tabular-nums">{counts.available}</b>
          </span>
          <span className={`px-2 py-1 rounded-lg border font-semibold ${STATUS_PILL.taken}`}>
            {t(lang, 'statusTaken')} <b className="tabular-nums">{counts.taken}</b>
          </span>
          {before != null && (
            <span className="px-2 py-1 rounded-lg border border-white/15 bg-white/5 font-semibold inline-flex items-center gap-1.5">
              <label className="inline-flex items-center gap-1">
                <span className="text-slate-400 font-normal">{t(lang, 'queueLabel')}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  data-testid="list-lottery-position"
                  aria-label={t(lang, 'queueLabel')}
                  min={1}
                  max={project.lotteryWinners ?? 999}
                  value={lotteryPosition}
                  onChange={(e) => {
                    const v = Math.round(Number(e.target.value));
                    if (Number.isFinite(v) && v >= 1)
                      onLotteryPositionChange(Math.min(v, project.lotteryWinners ?? 999));
                  }}
                  className="w-16 bg-white/10 border border-white/15 rounded px-1.5 py-0.5 text-[12px] tabular-nums outline-none focus:border-amber-400/60"
                  dir="ltr"
                />
              </label>
              <span className="text-slate-500">·</span>
              {t(lang, 'picksBefore')} <b className="tabular-nums">{before}</b>
            </span>
          )}
          <span
            className={`px-2 py-1 rounded-lg border font-semibold ${
              myPick ? STATUS_PILL.mine : 'hidden md:inline-block border-white/10 text-slate-400'
            }`}
          >
            ♛ {t(lang, 'statusMine')}: {myPick ? <span dir="ltr">{myPick.id}</span> : '—'}
          </span>
          {shortlistTaken > 0 && (
            <button
              type="button"
              onClick={onOpenWishlist}
              className="px-2 py-1 rounded-lg border border-rose-400/40 bg-rose-500/10 text-rose-200 font-semibold cursor-pointer"
            >
              ★ {t(lang, 'lostFromShortlist')}: {shortlistTaken}/{wishlistIds.size}
            </button>
          )}
          <div className="ms-auto flex items-center gap-1.5">
            <button
              type="button"
              data-testid="paste-taken-btn"
              onClick={() => setPasteOpen(true)}
              aria-label={t(lang, 'pasteTaken')}
              title={t(lang, 'pasteHint')}
              className="btn !py-1 text-[12px]"
            >
              📋 <span className="hidden sm:inline">{t(lang, 'pasteTaken')}</span>
            </button>
            <button type="button" onClick={onOpenUploadSheet} className="btn !py-1 text-[12px]">
              📊 <span className="hidden sm:inline">{t(lang, 'uploadSheet')}</span>
            </button>
            <button type="button" onClick={onOpenWishlist} className="btn !py-1 text-[12px]">
              ★ {wishlistIds.size}
            </button>
            <button type="button" onClick={onOpenCompare} className="btn !py-1 text-[12px]">
              ⇄ {compareIds.length}
            </button>
          </div>
        </div>

        {/* Status view segmented control */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label={t(lang, 'colStatus')}
            className="flex gap-1 bg-white/5 p-1 rounded-xl"
          >
            {LIST_VIEWS.map((v) => (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={listView === v}
                data-view={v}
                onClick={() => onListViewChange(v)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition cursor-pointer ${
                  listView === v ? 'bg-slate-100 text-slate-900' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t(lang, VIEW_LABEL[v])} <span className="tabular-nums opacity-70">{viewCounts[v]}</span>
              </button>
            ))}
          </div>

          <input
            type="search"
            value={prefs.q}
            onChange={(e) => setPrefs({ ...prefs, q: e.target.value })}
            placeholder={t(lang, 'searchPlaceholder')}
            aria-label={t(lang, 'searchPlaceholder')}
            className="flex-1 min-w-[140px] max-w-xs bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-[13px] outline-none focus:border-amber-400/60"
          />
          <select
            aria-label={t(lang, 'building')}
            value={prefs.b}
            onChange={(e) => setPrefs({ ...prefs, b: e.target.value })}
            className="sel !py-1.5 text-[12px]"
          >
            <option value="">{t(lang, 'allBuildings')}</option>
            {buildings.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <select
            aria-label={t(lang, 'sortBy')}
            value={prefs.sort}
            onChange={(e) => setPrefs({ ...prefs, sort: e.target.value as SortKey })}
            className="sel !py-1.5 text-[12px]"
          >
            {SORT_OPTIONS.map(([k, label]) => (
              <option key={k} value={k}>
                {t(lang, 'sortBy')}: {t(lang, label)}
              </option>
            ))}
          </select>
        </div>
        <div
          className="flex items-center gap-1 overflow-x-auto whitespace-nowrap"
          role="group"
          aria-label={t(lang, 'rooms')}
        >
          <span className="text-[11px] text-slate-400 me-1">{t(lang, 'rooms')}</span>
          {ROOM_OPTIONS.map((r) => {
            const on = prefs.rooms.includes(r);
            return (
              <button
                key={r}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  setPrefs({ ...prefs, rooms: on ? prefs.rooms.filter((x) => x !== r) : [...prefs.rooms, r] })
                }
                className={`chip ${on ? 'on' : ''}`}
              >
                {r}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={prefs.target}
            data-testid="list-target-only"
            onClick={() => setPrefs({ ...prefs, target: !prefs.target })}
            className={`chip ms-2 ${prefs.target ? 'on' : ''}`}
          >
            ₪ {t(lang, 'targetOnly')}
          </button>
          {(prefs.rooms.length > 0 || prefs.b || prefs.q || prefs.target) && (
            <button
              type="button"
              onClick={() => setPrefs({ ...DEFAULT_PREFS, sort: prefs.sort })}
              className="text-[11px] text-amber-300 hover:underline ms-1 cursor-pointer"
            >
              {t(lang, 'resetFilters')}
            </button>
          )}
          <span className="ms-auto text-[11px] text-slate-400 tabular-nums">
            {rows.length} {t(lang, 'of')} {units.length}
          </span>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto custom-scroll pb-24">
        {rows.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">{t(lang, 'noResults')}</div>
        ) : (
          <>
            {/* Desktop / tablet table */}
            <table className="hidden md:table w-full text-[13px] border-separate border-spacing-0">
              <thead className="sticky top-0 z-[1] bg-slate-900 text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-3 py-2 text-start w-8">
                    <input
                      type="checkbox"
                      aria-label={t(lang, 'selectAll')}
                      checked={allShownSelected}
                      onChange={() =>
                        setSelected(allShownSelected ? new Set() : new Set(rows.map((u) => u.id)))
                      }
                    />
                  </th>
                  <th className="px-2 py-2 text-start">{t(lang, 'colStatus')}</th>
                  <th className="px-2 py-2 text-start">{t(lang, 'colApartment')}</th>
                  <th className="px-2 py-2 text-start">{t(lang, 'floor')}</th>
                  <th className="px-2 py-2 text-start">{t(lang, 'rooms')}</th>
                  <th className="px-2 py-2 text-start">{t(lang, 'colSize')}</th>
                  <th className="px-2 py-2 text-start">{t(lang, 'air')}</th>
                  <th className="px-2 py-2 text-end">
                    <button
                      type="button"
                      data-testid="sort-price-header"
                      onClick={() =>
                        setPrefs({ ...prefs, sort: prefs.sort === 'price-asc' ? 'price-desc' : 'price-asc' })
                      }
                      className="uppercase cursor-pointer hover:text-white"
                      title={t(lang, 'sortBy')}
                    >
                      {t(lang, 'price')}{' '}
                      {prefs.sort === 'price-asc' ? '▲' : prefs.sort === 'price-desc' ? '▼' : '↕'}
                    </button>
                  </th>
                  <th
                    className="px-2 py-2 text-end"
                    title={he ? 'התאמה להעדפות ולתקציב שלך' : 'Fit to your preferences & budget'}
                  >
                    {t(lang, 'matchScore')} ⓘ
                  </th>
                  <th className="px-3 py-2 text-end">{t(lang, 'colActions')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => {
                  const st = unitStatus(u.id, marks, takenSet);
                  const fin = evaluateUnitFinance(u, finance);
                  return (
                    <tr
                      key={u.id}
                      data-row={u.id}
                      data-status={st}
                      className={`group ${selected.has(u.id) ? 'bg-amber-400/10' : 'hover:bg-white/[0.04]'} ${
                        st === 'taken' ? 'text-slate-500' : ''
                      }`}
                    >
                      <td className="px-3 py-1.5 border-b border-white/5">
                        <input
                          type="checkbox"
                          aria-label={`${u.id}`}
                          checked={selected.has(u.id)}
                          onChange={() => toggleSelect(u.id)}
                        />
                      </td>
                      <td className="px-2 py-1.5 border-b border-white/5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full border text-[11px] font-semibold ${STATUS_PILL[st]}`}
                        >
                          {st === 'mine' ? '♛ ' : ''}
                          {t(lang, STATUS_LABEL[st])}
                        </span>
                      </td>
                      <td className="px-2 py-1.5 border-b border-white/5 font-semibold whitespace-nowrap">
                        <span className={st === 'taken' ? 'line-through' : ''}>{unitLabel(u)}</span>
                        {wishlistIds.has(u.id) && <span className="text-amber-300 ms-1">★</span>}
                        <div className="text-[11px] font-normal text-slate-500" dir="ltr">
                          {u.type}
                        </div>
                        {whyLine(u) && (
                          <div
                            className="text-[12px] font-normal text-amber-200 mt-0.5"
                            data-testid="why-line"
                          >
                            {whyLine(u)}
                          </div>
                        )}
                      </td>
                      <td className="px-2 py-1.5 border-b border-white/5 whitespace-nowrap">
                        {localizeFloor(lang, u.floor)}
                      </td>
                      <td
                        className="px-2 py-1.5 border-b border-white/5 font-bold"
                        style={{ color: st === 'taken' ? undefined : roomInk(u.rooms) }}
                      >
                        {u.rooms}
                      </td>
                      <td className="px-2 py-1.5 border-b border-white/5 whitespace-nowrap tabular-nums">
                        {u.area} {sqmUnit(lang)}
                        <span className="text-slate-400">
                          {' '}
                          + {u.bal} {localizeOutdoor(lang, u.kind).toLowerCase()}
                        </span>
                      </td>
                      <td className="px-2 py-1.5 border-b border-white/5 whitespace-nowrap" dir="ltr">
                        {AIR_DIRS.map((d) => (
                          <span key={d} className={`dir ${u.air.includes(d) ? 'on' : ''}`}>
                            {d}
                          </span>
                        ))}
                      </td>
                      <td className="px-2 py-1.5 border-b border-white/5 text-end whitespace-nowrap tabular-nums">
                        {u.price ? (
                          <>
                            <div>{fmtM(u.price)}</div>
                            {fin && (
                              <div
                                className={`text-[10.5px] ${
                                  fin.fit === 'fit'
                                    ? 'text-emerald-300'
                                    : fin.fit === 'tight'
                                      ? 'text-amber-300'
                                      : 'text-rose-300'
                                }`}
                              >
                                ~{fmtILS(fin.monthlyPayment)}/{he ? 'ח׳' : 'mo'}
                              </div>
                            )}
                          </>
                        ) : (
                          <span className="text-slate-500" title={t(lang, 'noTargetPrice')}>
                            —
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-1.5 border-b border-white/5 text-end tabular-nums text-emerald-300">
                        {scoresById[u.id] ?? 0}%
                      </td>
                      <td className="px-3 py-1.5 border-b border-white/5">{renderActions(u, st, false)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Mobile cards */}
            <ul className="md:hidden p-2 space-y-2">
              {rows.map((u) => {
                const st = unitStatus(u.id, marks, takenSet);
                return (
                  <li
                    key={u.id}
                    data-row={u.id}
                    data-status={st}
                    className={`rounded-xl border p-2.5 ${
                      selected.has(u.id)
                        ? 'border-amber-400/60 bg-amber-400/10'
                        : 'border-white/10 bg-white/[0.03]'
                    } ${st === 'taken' ? 'opacity-70' : ''}`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        aria-label={u.id}
                        checked={selected.has(u.id)}
                        onChange={() => toggleSelect(u.id)}
                        className="w-4 h-4"
                      />
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold ${STATUS_PILL[st]}`}
                      >
                        {st === 'mine' ? '♛ ' : ''}
                        {t(lang, STATUS_LABEL[st])}
                      </span>
                      <span className={`font-semibold text-[14px] ${st === 'taken' ? 'line-through' : ''}`}>
                        {unitLabel(u)}
                      </span>
                      <span className="text-[12px] text-slate-400">· {localizeFloor(lang, u.floor)}</span>
                      {wishlistIds.has(u.id) && <span className="text-amber-300">★</span>}
                    </div>
                    <div className="text-[12px] text-slate-300 mt-1 flex flex-wrap gap-x-2">
                      <b style={{ color: roomInk(u.rooms) }}>
                        {u.rooms} {t(lang, 'rooms')}
                      </b>
                      <span className="tabular-nums">
                        {u.area} {sqmUnit(lang)} + {u.bal} {localizeOutdoor(lang, u.kind).toLowerCase()}
                      </span>
                      <span className="tabular-nums">{u.price ? fmtM(u.price) : '—'}</span>
                      <span className="text-emerald-300 tabular-nums">{scoresById[u.id] ?? 0}%</span>
                    </div>
                    {whyLine(u) && <div className="text-[12px] text-amber-200 mt-1">{whyLine(u)}</div>}
                    <div className="mt-2">{renderActions(u, st, true)}</div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      {/* Bulk action bar */}
      {visibleSelected.length > 0 && (
        <div
          data-testid="bulk-bar"
          className="glass fixed z-40 bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 md:inset-x-auto md:start-1/2 md:-translate-x-1/2 rtl:md:translate-x-1/2 px-3 py-2 flex flex-wrap items-center gap-2"
        >
          <span className="text-[13px] font-semibold">
            {visibleSelected.length} {t(lang, 'selectedN')}
          </span>
          <button
            type="button"
            className="btn !py-1 text-[12px] !bg-rose-500/25 !text-rose-100 !border-rose-400/50"
            onClick={() => {
              onSetTaken(visibleSelected, true);
              setSelected(new Set());
            }}
          >
            ✕ {t(lang, 'markTaken')}
          </button>
          <button
            type="button"
            className="btn !py-1 text-[12px]"
            onClick={() => {
              onSetTaken(visibleSelected, false);
              setSelected(new Set());
            }}
          >
            ↺ {t(lang, 'markAvailable')}
          </button>
          <button
            type="button"
            className="btn !py-1 text-[12px]"
            onClick={() => {
              onShortlistMany(visibleSelected);
              setSelected(new Set());
            }}
          >
            ★ {t(lang, 'addWishlist').replace(/^★\s*/, '')}
          </button>
          <button
            type="button"
            className="text-[12px] text-slate-400 hover:text-white cursor-pointer"
            onClick={() => setSelected(new Set())}
          >
            {t(lang, 'clearSelection')}
          </button>
        </div>
      )}

      {/* Paste taken list dialog */}
      {pasteOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-3"
          onClick={() => setPasteOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t(lang, 'pasteTaken')}
            className="glass w-full max-w-md p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-[15px] font-bold">📋 {t(lang, 'pasteTaken')}</h2>
            <p className="text-[12px] text-slate-400">{t(lang, 'pasteHint')}</p>
            <textarea
              autoFocus
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              rows={6}
              dir="ltr"
              aria-label={t(lang, 'pasteTaken')}
              className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-[13px] font-mono outline-none focus:border-amber-400/60"
              placeholder="A1-45, C14-13&#10;B2 7"
            />
            <div className="text-[12px] space-y-1">
              <div className="text-emerald-300">
                {t(lang, 'pasteFound')}: <b>{parsed.ids.length}</b>
                {parsed.ids.length > 0 && (
                  <span className="text-slate-400" dir="ltr">
                    {' '}
                    ({parsed.ids.slice(0, 12).join(', ')}
                    {parsed.ids.length > 12 ? ' …' : ''})
                  </span>
                )}
              </div>
              {parsed.unknown.length > 0 && (
                <div className="text-rose-300">
                  {t(lang, 'pasteUnknown')}: <span dir="ltr">{parsed.unknown.slice(0, 8).join(', ')}</span>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn" onClick={() => setPasteOpen(false)}>
                {t(lang, 'close')}
              </button>
              <button
                type="button"
                className="btn primary"
                disabled={parsed.ids.length === 0}
                onClick={() => {
                  onSetTaken(parsed.ids, true);
                  setPasteText('');
                  setPasteOpen(false);
                }}
              >
                {t(lang, 'pasteApply')} ({parsed.ids.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
