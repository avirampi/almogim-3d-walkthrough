import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApartmentHeader } from './components/ApartmentHeader';
import { ApartmentsPage } from './components/ApartmentsPage';
import { AppNav, type AppPage } from './components/AppNav';
import { ApartmentSidebar } from './components/ApartmentSidebar';
import { AvailabilityImportModal } from './components/AvailabilityImportModal';
import { BalconyViewHud } from './components/BalconyViewHud';
import { CompareDrawer } from './components/CompareDrawer';
import { CompassHud } from './components/CompassHud';
import { MapLayersControl } from './components/MapLayersControl';
import { MobileJoystick } from './components/MobileJoystick';
import { ModeHint } from './components/ModeHint';
import { createHintStore, sameSnapshotExceptHint } from './components/hintStore';
import { NeighborhoodModal } from './components/NeighborhoodModal';
import { SiteExplorer } from './components/SiteExplorer';
import { UnitDetailsPanel } from './components/UnitDetailsPanel';
import { WalkZoomControls } from './components/WalkZoomControls';
import { UndoToast } from './components/UndoToast';
import { WishlistDrawer } from './components/WishlistDrawer';
import { APARTMENTS } from './data/apartments';
import { FILTER_DEFAULT, matchesUnitSearch, toggleCompareId } from './domain/explorer';
import { DEFAULT_FINANCE, evaluateUnitFinance, type FinanceProfile } from './domain/finance';
import { NEIGHBOURHOOD_VIEWS, type NeighbourhoodView } from './domain/neotNavon';
import { t, type Lang } from './domain/i18n';
import { ACTIVE_PROJECT } from './domain/projects';
import { persist } from './services/cloudSync';
import {
  COMPARE_STORAGE_KEY,
  FILTERS_STORAGE_KEY,
  LANG_STORAGE_KEY,
  LEGACY_WINNER_STORAGE_KEY,
  LIST_PREFS_STORAGE_KEY,
  LIST_VIEW_STORAGE_KEY,
  WINNER_STORAGE_KEY,
} from './storageKeys';
import {
  pushUndo,
  setTaken,
  toggleMine,
  type ChoiceMarks,
  type ListView,
  LIST_VIEWS,
} from './domain/unitStatus';
import { computeBalconyBearing, resolveUnitKey } from './domain/orientation';
import { localISO, sunPosition, sunTimes } from './domain/solar';
import type { SheetImportMeta } from './domain/spreadsheetImport';
import {
  analyzeUnitView,
  computeMatchScore,
  computeUnitBadges,
  DEFAULT_WEIGHTS,
  type PreferenceWeights,
  type SmartBadge,
  type ViewAnalysis,
} from './domain/viewAnalysis';
import {
  addToWishlist,
  DEFAULT_LOTTERY_POSITION,
  moveWishlistEntry,
  parseWinnerPlan,
  removeFromWishlist,
  updateWishlistEntry,
  type WishlistEntry,
} from './domain/winnerState';
import {
  BLD_BY_ID,
  DEFAULT_FPS_FOV,
  SORTED_BUILDINGS,
  UNIT_BY_ID,
  UNITS,
  UNITS_ON,
  WalkthroughEngine,
} from './engine/WalkthroughEngine';
import type { CameraMode, EngineSnapshot } from './types/apartment';
import type { ExplorerFilters, InventoryUnit } from './types/site';


function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? ({ ...fallback, ...JSON.parse(raw) } as T) : fallback;
  } catch {
    return fallback;
  }
}

function loadStoredCompare(): string[] {
  try {
    const raw = localStorage.getItem(COMPARE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string' && Boolean(UNIT_BY_ID[id]))
      : [];
  } catch {
    return [];
  }
}

interface StoredWinner {
  lotteryPosition: number;
  /** Units the user marked taken by hand. */
  takenIds: string[];
  /** Units marked taken by the last imported availability sheet (kept apart so clearing or
   *  re-importing a sheet never erases manual marks). */
  sheetTakenIds: string[];
  sheetImport: SheetImportMeta | null;
  /** My own final pick (at most one). */
  mineId: string | null;
  wishlist: WishlistEntry[];
  finance: FinanceProfile;
  weights: PreferenceWeights;
}

const DEFAULT_WINNER: StoredWinner = {
  lotteryPosition: DEFAULT_LOTTERY_POSITION,
  takenIds: [],
  sheetTakenIds: [],
  sheetImport: null,
  mineId: null,
  wishlist: [],
  finance: DEFAULT_FINANCE,
  weights: DEFAULT_WEIGHTS,
};

const INITIAL_SNAPSHOT: EngineSnapshot = {
  appMode: 'site',
  camMode: 'dollhouse',
  currentAptKey: 'T-T5G',
  floorInfo: null,
  balconyView: null,
  fpsFov: DEFAULT_FPS_FOV,
  showNeighbors: true,
  showParking: true,
  showRoadLabels: true,
  showPlotMarks: false,
  mapLayer: 'landscape',
  clickTool: null,
  hint: null,
  measureReadout: '—',
  sunDate: localISO(new Date()),
  sunHour: 11.5,
  sunRise: '--:--',
  sunSet: '--:--',
  sunInfo: '',
  sunHours: null,
  underlay: {
    show: true,
    page: 1,
    pageCount: 1,
    opacity: 0.65,
    onTop: true,
    status: 'Shown in Top-Down view.',
    isError: false,
    hasUnderlay: false,
  },
  layers: { furniture: true, labels: true, grid: false, ceiling: false },
};

// Static precomputed geometry/view analysis (runs once in < 5 ms for all 406 units)
const VIEWS_BY_ID: Record<string, ViewAnalysis> = Object.fromEntries(
  UNITS.map((u) => [u.id, analyzeUnitView(u, APARTMENTS, SORTED_BUILDINGS, BLD_BY_ID)]),
);
const TARGET_PPMS = UNITS.map((u) => u.ppm)
  .filter((p): p is number => p != null)
  .sort((a, b) => a - b);
const MIN_PPM = TARGET_PPMS[0] ?? 13000;
const MAX_PPM = TARGET_PPMS[TARGET_PPMS.length - 1] ?? 18000;
const P25_PPM = TARGET_PPMS[Math.floor(TARGET_PPMS.length * 0.25)] ?? 15000;
const BADGES_BY_ID: Record<string, SmartBadge[]> = Object.fromEntries(
  UNITS.map((u) => [u.id, computeUnitBadges(u, VIEWS_BY_ID[u.id], P25_PPM)]),
);
const VALID_UNIT_IDS = new Set(UNITS.map((u) => u.id));

export default function App() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const labelsHostRef = useRef<HTMLDivElement | null>(null);
  const compassDialRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<WalkthroughEngine | null>(null);
  // The compass HUD unmounts while the full apartments list is open; a callback ref hands every
  // new dial element to the engine (a plain ref left it rotating a detached node).
  const setCompassDial = useCallback((el: HTMLDivElement | null) => {
    compassDialRef.current = el;
    engineRef.current?.setCompassElement(el);
  }, []);

  const [lang, setLang] = useState<Lang>(() => {
    try {
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'he' || stored === 'en') return stored;
      // Most buyers are Hebrew speakers: follow the browser language on first visit
      return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('he')
        ? 'he'
        : 'en';
    } catch {
      return 'en';
    }
  });
  const [snapshot, setSnapshot] = useState<EngineSnapshot>(INITIAL_SNAPSHOT);
  const [hintStore] = useState(() => createHintStore(INITIAL_SNAPSHOT.hint));
  // Hover over buildings only changes the hint: update the hint store and skip the app-wide re-render.
  const onEngineSnapshot = useCallback(
    (next: EngineSnapshot) => {
      hintStore.set(next.hint);
      setSnapshot((prev) => (sameSnapshotExceptHint(prev, next) ? prev : next));
    },
    [hintStore],
  );
  const [filters, setFilters] = useState<ExplorerFilters>(() =>
    loadJson(FILTERS_STORAGE_KEY, { ...FILTER_DEFAULT }),
  );
  const [winner, setWinner] = useState<StoredWinner>(() => {
    let rawStr: string | null = null;
    try {
      rawStr = localStorage.getItem(WINNER_STORAGE_KEY) ?? localStorage.getItem(LEGACY_WINNER_STORAGE_KEY);
    } catch {
      // ignore
    }
    let parsedRaw: Partial<StoredWinner> | null = null;
    if (rawStr) {
      try {
        parsedRaw = JSON.parse(rawStr) as Partial<StoredWinner>;
      } catch {
        parsedRaw = null;
      }
    }
    const loaded: StoredWinner = parsedRaw ? { ...DEFAULT_WINNER, ...parsedRaw } : { ...DEFAULT_WINNER };
    // Older saves kept sheet-imported taken units inside `takenIds` (check raw JSON before DEFAULT_WINNER spread!)
    const migrated =
      parsedRaw?.sheetImport && !Array.isArray(parsedRaw.sheetTakenIds)
        ? { takenIds: [], sheetTakenIds: parsedRaw.takenIds ?? [] }
        : {};
    return {
      ...DEFAULT_WINNER,
      ...loaded,
      ...migrated,
      finance: { ...DEFAULT_FINANCE, ...(loaded.finance ?? {}) },
      weights: { ...DEFAULT_WEIGHTS, ...(loaded.weights ?? {}) },
    };
  });
  // Status view of the apartments list. During the choosing period "available" is the default,
  // and it also drives "hide taken" on the 3D site map.
  const [listView, setListViewState] = useState<ListView>(() => {
    try {
      const raw = localStorage.getItem(LIST_VIEW_STORAGE_KEY) as ListView | null;
      if (raw && LIST_VIEWS.includes(raw)) return raw;
    } catch {
      // ignore
    }
    return ACTIVE_PROJECT.choosingPeriod ? 'available' : 'all';
  });
  const setListView = useCallback((v: ListView) => {
    setListViewState(v);
    persist(LIST_VIEW_STORAGE_KEY, v);
  }, []);
  const hideTaken = listView === 'available';
  const setHideTaken = useCallback((v: boolean) => setListView(v ? 'available' : 'all'), [setListView]);
  const [page, setPage] = useState<AppPage>(() =>
    typeof window !== 'undefined' && window.location.hash.startsWith('#units') ? 'list' : 'map',
  );
  const [undoStack, setUndoStack] = useState<ChoiceMarks[]>([]);
  const [toast, setToast] = useState<{ message: string; stamp: number } | null>(null);
  const [fitsBudgetOnly, setFitsBudgetOnly] = useState(false);
  const [seaViewOnly, setSeaViewOnly] = useState(false);
  const [parkViewOnly, setParkViewOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedUnit, setSelectedUnit] = useState<InventoryUnit | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [openedUnit, setOpenedUnit] = useState<InventoryUnit | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>(loadStoredCompare);
  const [compareOpen, setCompareOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [surroundingsOpen, setSurroundingsOpen] = useState(false);
  const [uploadSheetOpen, setUploadSheetOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );

  const langRef = useRef(lang);
  langRef.current = lang;

  // Sync HTML dir/lang for RTL Hebrew support + 3D road/street labels
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
    engineRef.current?.setLang(lang);
    persist(LANG_STORAGE_KEY, lang);
  }, [lang]);

  const updateWinner = useCallback((updater: (prev: StoredWinner) => StoredWinner) => {
    setWinner((prev) => {
      const next = updater(prev);
      persist(WINNER_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const takenSet = useMemo(
    () => new Set([...winner.takenIds, ...winner.sheetTakenIds]),
    [winner.takenIds, winner.sheetTakenIds],
  );
  const marks = useMemo<ChoiceMarks>(
    () => ({ takenIds: winner.takenIds, sheetTakenIds: winner.sheetTakenIds, mineId: winner.mineId }),
    [winner.takenIds, winner.sheetTakenIds, winner.mineId],
  );

  /** Applies a change to the taken / my-pick marks, keeps an undo snapshot and shows a toast. */
  const applyMarks = useCallback(
    (fn: (m: ChoiceMarks) => ChoiceMarks, message: string) => {
      const next = fn(marks);
      setUndoStack((st) => pushUndo(st, marks));
      updateWinner((w) => ({ ...w, ...next }));
      setToast({ message, stamp: Date.now() });
    },
    [marks, updateWinner],
  );
  const undoMarks = useCallback(() => {
    setUndoStack((st) => {
      const prev = st[st.length - 1];
      if (prev) updateWinner((w) => ({ ...w, ...prev }));
      return st.slice(0, -1);
    });
    setToast(null);
  }, [updateWinner]);
  const dismissToast = useCallback(() => setToast(null), []);

  const setTakenMany = useCallback(
    (ids: string[], taken: boolean) => {
      if (ids.length === 0) return;
      const label = ids.length === 1 ? ids[0] : `${ids.length}×`;
      applyMarks(
        (m) => setTaken(m, ids, taken),
        `${label} ${t(lang, taken ? 'markedTakenToast' : 'markedAvailableToast')}`,
      );
    },
    [applyMarks, lang],
  );
  // Toggling a unit the sheet marked taken overrides the sheet for that unit only
  const toggleTaken = useCallback(
    (id: string) => setTakenMany([id], !takenSet.has(id)),
    [setTakenMany, takenSet],
  );
  const handleToggleMine = useCallback(
    (id: string) =>
      applyMarks(
        (m) => toggleMine(m, id),
        marks.mineId === id ? t(lang, 'mineClearedToast') : `${id} ${t(lang, 'mineToast')}`,
      ),
    [applyMarks, marks.mineId, lang],
  );
  const wishlistIds = useMemo(() => new Set(winner.wishlist.map((w) => w.id)), [winner.wishlist]);
  const toggleWishlist = useCallback(
    (id: string) =>
      updateWinner((w) => ({
        ...w,
        wishlist: w.wishlist.some((x) => x.id === id)
          ? removeFromWishlist(w.wishlist, id)
          : addToWishlist(w.wishlist, id),
      })),
    [updateWinner],
  );

  const scoresById = useMemo(
    () =>
      Object.fromEntries(
        UNITS.map((u) => [
          u.id,
          computeMatchScore(u, VIEWS_BY_ID[u.id], winner.finance, winner.weights, MIN_PPM, MAX_PPM),
        ]),
      ),
    [winner.finance, winner.weights],
  );

  const filtersRef = useRef(filters);
  filtersRef.current = filters;
  const selUnitRef = useRef(selectedUnit);
  selUnitRef.current = selectedUnit;
  const selBldgRef = useRef(selectedBuilding);
  selBldgRef.current = selectedBuilding;
  const selFloorRef = useRef(selectedFloor);
  selFloorRef.current = selectedFloor;

  const updateFilters = useCallback((next: ExplorerFilters) => {
    setFilters(next);
    persist(FILTERS_STORAGE_KEY, JSON.stringify(next));
  }, []);

  const handleToggleCompare = useCallback((unitId: string) => {
    setCompareIds((prev) => {
      const next = toggleCompareId(prev, unitId);
      persist(COMPARE_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const handleClearCompare = useCallback(() => {
    setCompareIds([]);
    persist(COMPARE_STORAGE_KEY, '[]');
  }, []);

  const selectUnit = useCallback((u: InventoryUnit, opts: { fly?: boolean } = {}) => {
    setSelectedUnit(u);
    setSelectedBuilding(u.b);
    setSelectedFloor(u.floor);
    history.replaceState(null, '', `#site/${u.id}`);
    engineRef.current?.setRightPanelOpen(true);
    if (opts.fly !== false) engineRef.current?.flyToBuilding(u.b, u.floor);
  }, []);

  const selectBuilding = useCallback((bid: string, floor: number | null = null) => {
    setSelectedUnit((prev) => (prev && prev.b !== bid ? null : prev));
    setSelectedBuilding(bid);
    setSelectedFloor(floor);
    history.replaceState(null, '', '#site');
    engineRef.current?.setRightPanelOpen(true);
    engineRef.current?.flyToBuilding(bid, floor);
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedUnit(null);
    setSelectedBuilding(null);
    setSelectedFloor(null);
    history.replaceState(null, '', '#site');
  }, []);

  const handleStandOnBalcony = useCallback((u: InventoryUnit, bearingDeg: number) => {
    setMobileSheetOpen(false);
    setSelectedUnit(u);
    setSelectedBuilding(u.b);
    setSelectedFloor(u.floor);
    engineRef.current?.enterBalconyView(u, bearingDeg);
  }, []);

  const findAdjacentFloorUnit = useCallback(
    (delta: 1 | -1): InventoryUnit | null => {
      const bv = snapshot.balconyView;
      if (!bv) return null;
      const b = BLD_BY_ID[bv.buildingId];
      if (!b) return null;
      const currentUnit = UNIT_BY_ID[bv.unitId];
      for (let f = bv.floor + delta; f >= b.minFloor && f <= b.maxFloor; f += delta) {
        const candidates = UNITS_ON[`${bv.buildingId}|${f}`] ?? [];
        if (candidates.length === 0) continue;
        // Prefer exact same apartment type / balcony direction on the next floor up or down
        const sameType = currentUnit ? candidates.find((c) => c.type === currentUnit.type) : undefined;
        if (sameType) return sameType;
        const sameBearing = candidates.find(
          (c) => Math.abs(((VIEWS_BY_ID[c.id].effectiveBearing - bv.bearingDeg + 540) % 360) - 180) <= 35,
        );
        return sameBearing ?? candidates[0];
      }
      return null;
    },
    [snapshot.balconyView],
  );

  const stepBalconyFloor = useCallback(
    (delta: 1 | -1) => {
      const next = findAdjacentFloorUnit(delta);
      if (!next) return;
      handleStandOnBalcony(next, VIEWS_BY_ID[next.id].effectiveBearing);
    },
    [findAdjacentFloorUnit, handleStandOnBalcony],
  );

  const openUnitIn3D = useCallback((u: InventoryUnit, mode: CameraMode = 'dollhouse') => {
    if (!u.m) return;
    setMobileSheetOpen(false);
    setOpenedUnit(u);
    history.replaceState(null, '', `#${u.m}`);
    engineRef.current?.openApartment(u.m, mode, u);
  }, []);

  const openFloorIn3D = useCallback(
    (buildingId: string, floor: number, focusUnitId?: string, mode: CameraMode = 'dollhouse') => {
      setMobileSheetOpen(false);
      setSelectedBuilding(buildingId);
      setSelectedFloor(floor);
      history.replaceState(null, '', `#floor/${buildingId}/${floor}`);
      engineRef.current?.openFloor(buildingId, floor, mode, focusUnitId ?? null);
    },
    [],
  );

  const backToSite = useCallback(() => {
    const u = openedUnit;
    const nextUnit = u ?? selUnitRef.current;
    const nextBldg = u ? u.b : selBldgRef.current;
    const nextFloor = u ? u.floor : selFloorRef.current;
    if (u) {
      setSelectedUnit(u);
      setSelectedBuilding(u.b);
      setSelectedFloor(u.floor);
    }
    history.replaceState(null, '', nextUnit ? `#site/${nextUnit.id}` : '#site');
    engineRef.current?.enterSite(filtersRef.current, nextUnit, nextBldg, nextFloor);
  }, [openedUnit]);

  // Mount Three.js WalkthroughEngine once
  useEffect(() => {
    if (!canvasHostRef.current || !labelsHostRef.current) return;
    const engine = new WalkthroughEngine(canvasHostRef.current, labelsHostRef.current, {
      onSnapshot: onEngineSnapshot,
      onSitePickUnit: (unitId) => {
        const u = UNIT_BY_ID[unitId];
        if (u) selectUnit(u);
      },
      onSitePickBuilding: (bid, floor) => {
        selectBuilding(bid, floor);
      },
      onFloorPickUnit: (unitId) => {
        const u = UNIT_BY_ID[unitId];
        if (u?.m) openUnitIn3D(u, 'dollhouse');
      },
    });
    engine.setCompassElement(compassDialRef.current);
    engine.setLang(langRef.current);
    engineRef.current = engine;

    (window as unknown as Record<string, unknown>).almogim = {
      UNITS,
      BUILDINGS: SORTED_BUILDINGS,
      APARTMENTS,
      balconyBearing: (key: string) => computeBalconyBearing(APARTMENTS, key),
      resolveUnit: (key: string) => resolveUnitKey(APARTMENTS, key),
      sunPosition,
      sunTimes,
    };

    const [hashUnit, hashMode, hashThird] = decodeURIComponent(window.location.hash.slice(1)).split('/');
    if (hashUnit === 'floor' && hashMode && hashThird !== undefined && BLD_BY_ID[hashMode]) {
      const fl = parseInt(hashThird, 10);
      if (!Number.isNaN(fl)) {
        engine.openFloor(hashMode, fl, 'dollhouse', null);
      } else {
        engine.enterSite(filtersRef.current, null, null, null);
      }
    } else if (hashUnit === 'view' && NEIGHBOURHOOD_VIEWS.includes(hashMode as NeighbourhoodView)) {
      // #view/<top|south|north|east|west|southwest>[/satellite|hybrid|landscape]: a clean, full-window render
      // of the whole neighbourhood with every plot outlined and numbered
      document.body.classList.add('present-mode');
      engine.setPresentation(true);
      engine.enterSite(filtersRef.current, null, null, null, { fly: false });
      engine.setShowPlotMarks(true);
      if (hashThird === 'satellite' || hashThird === 'hybrid' || hashThird === 'landscape') engine.setMapLayer(hashThird);
      engine.flyToNeighbourhoodView(hashMode as NeighbourhoodView, true);
    } else if (!hashUnit || hashUnit === 'site' || hashUnit === 'units') {
      const initialUnit = hashMode ? (UNIT_BY_ID[hashMode] ?? null) : null;
      if (initialUnit) {
        setSelectedUnit(initialUnit);
        setSelectedBuilding(initialUnit.b);
        setSelectedFloor(initialUnit.floor);
      }
      engine.enterSite(filtersRef.current, initialUnit, initialUnit?.b ?? null, initialUnit?.floor ?? null);
    } else {
      const validKey = resolveUnitKey(APARTMENTS, hashUnit).apt ? hashUnit : 'T-T5G';
      const mode: CameraMode =
        hashMode === 'topdown' || hashMode === 'fps' || hashMode === 'dollhouse' ? hashMode : 'dollhouse';
      engine.openApartment(validKey, mode, null);
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [selectUnit, selectBuilding, openUnitIn3D, onEngineSnapshot]);

  // Compute extra-filtered allowed unit IDs so 3D buildings showcase ONLY available / matching units!
  const allowedUnitIds = useMemo<Set<string> | null>(() => {
    const hasExtra =
      (hideTaken && takenSet.size > 0) ||
      fitsBudgetOnly ||
      seaViewOnly ||
      parkViewOnly ||
      searchQuery.trim().length > 0;
    if (!hasExtra) return null;
    const set = new Set<string>();
    for (const u of UNITS) {
      if (hideTaken && takenSet.has(u.id)) continue;
      if (fitsBudgetOnly) {
        const fin = evaluateUnitFinance(u, winner.finance);
        if (!fin || fin.fit === 'over') continue;
      }
      if (seaViewOnly && VIEWS_BY_ID[u.id]?.seaView === 'none') continue;
      if (parkViewOnly && !VIEWS_BY_ID[u.id]?.parkView) continue;
      if (searchQuery.trim() && !matchesUnitSearch(u, searchQuery)) continue;
      set.add(u.id);
    }
    return set;
  }, [hideTaken, takenSet, fitsBudgetOnly, winner.finance, seaViewOnly, parkViewOnly, searchQuery]);

  useEffect(() => {
    engineRef.current?.setRightPanelOpen(Boolean(selectedUnit || selectedBuilding));
    if (snapshot.appMode === 'site') {
      engineRef.current?.updateSiteState(
        filters,
        selectedUnit,
        selectedBuilding,
        selectedFloor,
        allowedUnitIds,
      );
    }
  }, [filters, selectedUnit, selectedBuilding, selectedFloor, allowedUnitIds, snapshot.appMode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (snapshot.appMode !== 'site') return;
      const target = e.target as HTMLElement | null;
      if (e.key === 'Escape') {
        // Already handled by an inner layer (e.g. a map popover closing itself)
        if (e.defaultPrevented) return;
        // Dialogs close on Esc wherever focus is (focus usually sits on the button that opened them)
        if (snapshot.balconyView) engineRef.current?.exitBalconyView(true);
        else if (uploadSheetOpen) setUploadSheetOpen(false);
        else if (compareOpen) setCompareOpen(false);
        else if (wishlistOpen) setWishlistOpen(false);
        else if (surroundingsOpen) setSurroundingsOpen(false);
        else if (page !== 'list' && !target?.closest('select, input, textarea')) clearSelection();
        return;
      }
      if (page === 'list') return;
      if (target?.closest('select, input, button, textarea')) return;
      if (
        e.key === 'Enter' &&
        selectedUnit?.m &&
        !uploadSheetOpen &&
        !compareOpen &&
        !wishlistOpen &&
        !surroundingsOpen
      ) {
        openUnitIn3D(selectedUnit);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    snapshot.appMode,
    snapshot.balconyView,
    uploadSheetOpen,
    compareOpen,
    wishlistOpen,
    surroundingsOpen,
    selectedUnit,
    clearSelection,
    openUnitIn3D,
    page,
  ]);

  // ---- Page navigation (pushState so the browser Back button works) ----
  const appModeRef = useRef(snapshot.appMode);
  appModeRef.current = snapshot.appMode;

  const navigateTo = useCallback((next: AppPage) => {
    setPage(next);
    if (next === 'list') {
      history.pushState(null, '', '#units');
    } else {
      const u = selUnitRef.current;
      history.pushState(null, '', u ? `#site/${u.id}` : '#site');
    }
  }, []);

  useEffect(() => {
    const onPop = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      const head = h.split('/')[0];
      if (head !== 'units' && head !== 'site' && head !== '') return;
      setPage(head === 'units' ? 'list' : 'map');
      if (appModeRef.current !== 'site') {
        engineRef.current?.enterSite(
          filtersRef.current,
          selUnitRef.current,
          selBldgRef.current,
          selFloorRef.current,
        );
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const listPageOpen = page === 'list' && snapshot.appMode === 'site';
  useEffect(() => {
    engineRef.current?.setSuspended(listPageOpen);
  }, [listPageOpen]);

  const showUnitOnMap = useCallback(
    (u: InventoryUnit) => {
      setPage('map');
      history.pushState(null, '', `#site/${u.id}`);
      selectUnit(u);
    },
    [selectUnit],
  );
  const openUnitFromList = useCallback(
    (u: InventoryUnit) => {
      // New history entry so Back returns to the list
      history.pushState(null, '', '#3d');
      openUnitIn3D(u);
    },
    [openUnitIn3D],
  );
  const availableCount = UNITS.length - [...takenSet].filter((id) => id !== winner.mineId).length;

  const activeRooms = useMemo(() => {
    if (snapshot.appMode === 'floor' && snapshot.floorInfo) {
      return engineRef.current?.getView()?.rooms ?? [];
    }
    const { apt } = resolveUnitKey(APARTMENTS, snapshot.currentAptKey);
    return engineRef.current?.getView()?.rooms ?? apt?.rooms ?? [];
  }, [snapshot.appMode, snapshot.currentAptKey, snapshot.floorInfo]);

  const comparedUnits = useMemo(
    () => compareIds.map((id) => UNIT_BY_ID[id]).filter((u): u is InventoryUnit => Boolean(u)),
    [compareIds],
  );

  const isSiteMode = snapshot.appMode === 'site';

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* 3D WebGL Viewport */}
      <div ref={canvasHostRef} id="canvas-container" className="fixed inset-0 w-full h-full" />

      {/* Projected 3D Labels */}
      <div
        ref={labelsHostRef}
        id="labels-layer"
        className="fixed inset-0 pointer-events-none overflow-hidden z-10"
      />

      {/* Full-page Apartments list (choosing-period working screen) */}
      {listPageOpen && (
        <>
          <AppNav
            lang={lang}
            project={ACTIVE_PROJECT}
            page="list"
            availableCount={availableCount}
            onNavigate={navigateTo}
            onToggleLang={() => setLang((l) => (l === 'he' ? 'en' : 'he'))}
          />
          <ApartmentsPage
            lang={lang}
            project={ACTIVE_PROJECT}
            prefsStorageKey={LIST_PREFS_STORAGE_KEY}
            units={UNITS}
            takenSet={takenSet}
            marks={marks}
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            scoresById={scoresById}
            finance={winner.finance}
            lotteryPosition={winner.lotteryPosition}
            onLotteryPositionChange={(pos) => updateWinner((w) => ({ ...w, lotteryPosition: pos }))}
            listView={listView}
            onListViewChange={setListView}
            onSetTaken={setTakenMany}
            onToggleMine={handleToggleMine}
            onToggleWishlist={toggleWishlist}
            onShortlistMany={(ids) =>
              updateWinner((w) => ({
                ...w,
                wishlist: ids.reduce((l, id) => addToWishlist(l, id), w.wishlist),
              }))
            }
            onToggleCompare={handleToggleCompare}
            onShowOnMap={showUnitOnMap}
            onOpen3D={openUnitFromList}
            onOpenWishlist={() => setWishlistOpen(true)}
            onOpenCompare={() => setCompareOpen(true)}
            onOpenUploadSheet={() => setUploadSheetOpen(true)}
          />
        </>
      )}

      {/* Site Mode UI */}
      {isSiteMode && !listPageOpen && (
        <>
          <SiteExplorer
            lang={lang}
            onToggleLang={() => setLang((l) => (l === 'he' ? 'en' : 'he'))}
            units={UNITS}
            buildings={SORTED_BUILDINGS}
            bldById={BLD_BY_ID}
            filters={filters}
            hideTaken={hideTaken}
            fitsBudgetOnly={fitsBudgetOnly}
            seaViewOnly={seaViewOnly}
            parkViewOnly={parkViewOnly}
            searchQuery={searchQuery}
            takenSet={takenSet}
            sheetImport={winner.sheetImport}
            wishlistIds={wishlistIds}
            viewsById={VIEWS_BY_ID}
            scoresById={scoresById}
            badgesById={BADGES_BY_ID}
            lotteryPosition={winner.lotteryPosition}
            finance={winner.finance}
            weights={winner.weights}
            selectedUnit={selectedUnit}
            selectedBuilding={selectedBuilding}
            compareIds={compareIds}
            snapshot={snapshot}
            mobileSheetOpen={mobileSheetOpen}
            onMobileSheetChange={setMobileSheetOpen}
            onFiltersChange={updateFilters}
            onHideTakenChange={setHideTaken}
            onFitsBudgetOnlyChange={setFitsBudgetOnly}
            onSeaViewOnlyChange={setSeaViewOnly}
            onParkViewOnlyChange={setParkViewOnly}
            onSearchQueryChange={setSearchQuery}
            onLotteryPositionChange={(pos) => updateWinner((w) => ({ ...w, lotteryPosition: pos }))}
            onFinanceChange={(f) => updateWinner((w) => ({ ...w, finance: f }))}
            onWeightsChange={(wt) => updateWinner((w) => ({ ...w, weights: wt }))}
            onResetFilters={() => {
              updateFilters({ ...FILTER_DEFAULT, sort: filters.sort, group: filters.group });
              setFitsBudgetOnly(false);
              setSeaViewOnly(false);
              setParkViewOnly(false);
              setSearchQuery('');
            }}
            onClearAvailability={() => {
              // No blocking confirm: the toast offers Undo, and manual taken marks are kept
              applyMarks(
                (m) => ({ ...m, sheetTakenIds: [] }),
                lang === 'he' ? 'הגיליון נוקה' : 'Imported sheet cleared',
              );
              updateWinner((w) => ({ ...w, sheetImport: null }));
            }}
            onSelectUnit={(u) => selectUnit(u)}
            onOpenUnit={(u) => openUnitIn3D(u)}
            onSelectBuilding={(bid) => selectBuilding(bid, null)}
            onOpenModels={() => {
              if (selectedUnit?.m) openUnitIn3D(selectedUnit);
              else {
                history.replaceState(null, '', `#${snapshot.currentAptKey}`);
                engineRef.current?.openApartment(snapshot.currentAptKey, 'dollhouse', null);
              }
            }}
            onOpenCompare={() => setCompareOpen(true)}
            onOpenWishlist={() => setWishlistOpen(true)}
            onOpenSurroundings={() => setSurroundingsOpen(true)}
            onOpenUploadSheet={() => setUploadSheetOpen(true)}
            onOpenList={() => navigateTo('list')}
            onToggleTaken={toggleTaken}
            mineId={winner.mineId}
            onSunDate={(iso) => engineRef.current?.setSunDate(iso)}
            onSunHour={(h) => engineRef.current?.setSunHour(h)}
          />

          <MapLayersControl
            lang={lang}
            mapLayer={snapshot.mapLayer}
            showNeighbors={snapshot.showNeighbors}
            showParking={snapshot.showParking}
            showRoadLabels={snapshot.showRoadLabels}
            showPlotMarks={snapshot.showPlotMarks}
            rightPanelOpen={!snapshot.balconyView && Boolean(selectedUnit || selectedBuilding)}
            inBalconyView={Boolean(snapshot.balconyView)}
            sunDate={snapshot.sunDate}
            sunHour={snapshot.sunHour}
            sunRise={snapshot.sunRise}
            sunSet={snapshot.sunSet}
            sunInfo={snapshot.sunInfo}
            onMapLayerChange={(layer) => engineRef.current?.setMapLayer(layer)}
            onToggleNeighbors={() => engineRef.current?.setShowNeighbors(!snapshot.showNeighbors)}
            onToggleParking={() => engineRef.current?.setShowParking(!snapshot.showParking)}
            onToggleRoadLabels={() => engineRef.current?.setShowRoadLabels(!snapshot.showRoadLabels)}
            onTogglePlotMarks={() => engineRef.current?.setShowPlotMarks(!snapshot.showPlotMarks)}
            onFlyLandmark={(landmark) => engineRef.current?.flyToLandmark(landmark)}
            onSunDate={(iso) => engineRef.current?.setSunDate(iso)}
            onSunHour={(h) => engineRef.current?.setSunHour(h)}
          />

          {snapshot.balconyView && (
            <BalconyViewHud
              lang={lang}
              balcony={snapshot.balconyView}
              unit={UNIT_BY_ID[snapshot.balconyView.unitId] ?? null}
              building={BLD_BY_ID[snapshot.balconyView.buildingId] ?? null}
              view={VIEWS_BY_ID[snapshot.balconyView.unitId] ?? null}
              showNeighbors={snapshot.showNeighbors}
              canStepUp={Boolean(findAdjacentFloorUnit(1))}
              canStepDown={Boolean(findAdjacentFloorUnit(-1))}
              onStepFloor={stepBalconyFloor}
              onToggleNeighbors={() => engineRef.current?.setShowNeighbors(!snapshot.showNeighbors)}
              onZoomIn={() => engineRef.current?.adjustBalconyZoom(-6)}
              onZoomOut={() => engineRef.current?.adjustBalconyZoom(6)}
              onResetLook={() => engineRef.current?.resetBalconyLook()}
              onExit={() => engineRef.current?.exitBalconyView(true)}
            />
          )}

          {!snapshot.balconyView && (
            <UnitDetailsPanel
              lang={lang}
              selectedUnit={selectedUnit}
              selectedBuilding={selectedBuilding}
              selectedFloor={selectedFloor}
              bldById={BLD_BY_ID}
              units={UNITS}
              unitsOn={UNITS_ON}
              filters={filters}
              finance={winner.finance}
              viewsById={VIEWS_BY_ID}
              scoresById={scoresById}
              badgesById={BADGES_BY_ID}
              compareIds={compareIds}
              wishlistIds={wishlistIds}
              takenSet={takenSet}
              allowedUnitIds={allowedUnitIds}
              onSelectUnit={(u) => selectUnit(u)}
              onOpenUnit={(u, mode) => openUnitIn3D(u, mode)}
              onOpenFloor={(bid, fl, focusId) => openFloorIn3D(bid, fl, focusId)}
              onStandOnBalcony={handleStandOnBalcony}
              onClearSelection={clearSelection}
              onToggleFilterBuilding={(bid) => updateFilters({ ...filters, b: filters.b === bid ? '' : bid })}
              onToggleCompare={handleToggleCompare}
              onToggleWishlist={toggleWishlist}
              onToggleTaken={toggleTaken}
              mineId={winner.mineId}
              onToggleMine={handleToggleMine}
            />
          )}
        </>
      )}

      {/* Apartment Mode UI */}
      {!isSiteMode && (
        <>
          <ApartmentHeader
            appMode={snapshot.appMode}
            currentAptKey={snapshot.currentAptKey}
            floorInfo={snapshot.floorInfo}
            openedUnit={openedUnit}
            compareCount={compareIds.length}
            onBackToSite={backToSite}
            onSelectType={(typeId) => {
              const resolved = resolveUnitKey(APARTMENTS, typeId);
              history.replaceState(null, '', `#${resolved.key}`);
              engineRef.current?.loadApartment(typeId);
            }}
            onSelectVariant={(varId) => {
              const nextKey = `${snapshot.currentAptKey.split('@')[0]}@${varId}`;
              history.replaceState(null, '', `#${nextKey}`);
              engineRef.current?.loadApartment(nextKey);
            }}
            onOpenFloor={(bid, fl, focusId) => openFloorIn3D(bid, fl, focusId)}
            onPickFloorUnit={(uid) => {
              const u = UNIT_BY_ID[uid];
              if (u?.m) openUnitIn3D(u, 'dollhouse');
            }}
            onOpenCompare={() => setCompareOpen(true)}
          />

          <ApartmentSidebar
            snapshot={snapshot}
            rooms={activeRooms}
            open={sidebarOpen}
            onOpenChange={setSidebarOpen}
            onSetCamMode={(m) => engineRef.current?.setCamMode(m)}
            onTeleport={(r) => engineRef.current?.teleportToRoom(r)}
            onSunDate={(iso) => engineRef.current?.setSunDate(iso)}
            onSunHour={(h) => engineRef.current?.setSunHour(h)}
            onSetLayer={(k, v) => engineRef.current?.setLayer(k, v)}
            onToggleMeasure={() => engineRef.current?.toggleMeasure()}
            onClearMeasure={() => engineRef.current?.clearMeasure()}
            onUnderlayShow={(show) => engineRef.current?.setUnderlayShow(show)}
            onUnderlayFile={(file) => engineRef.current?.setUnderlayFile(file)}
            onUnderlayPage={(p) => engineRef.current?.setUnderlayPage(p)}
            onUnderlayOpacity={(op) => engineRef.current?.setUnderlayOpacity(op)}
            onUnderlayOnTop={(onTop) => engineRef.current?.setUnderlayOnTop(onTop)}
            onToggleAlign={() => engineRef.current?.toggleAlign()}
            onResetUnderlay={() => void engineRef.current?.resetUnderlay()}
          />
        </>
      )}

      {/* Walk Mode Zoom In/Out Controls (wide 70° default, 38°..92°) */}
      {!isSiteMode && snapshot.camMode === 'fps' && (
        <WalkZoomControls
          fov={snapshot.fpsFov}
          onZoomIn={() => engineRef.current?.adjustFpsZoom(-6)}
          onZoomOut={() => engineRef.current?.adjustFpsZoom(6)}
          onReset={() => engineRef.current?.setFpsFov(DEFAULT_FPS_FOV)}
        />
      )}

      {/* Mobile Virtual Joystick (Walk mode on small/touch screens, hidden when sidebar drawer is open) */}
      {!isSiteMode && snapshot.camMode === 'fps' && !sidebarOpen && (
        <MobileJoystick onMove={(f, r) => engineRef.current?.setMoveInput(f, r)} />
      )}

      {/* Persistent HUDs */}
      {!listPageOpen && (
        <>
          <CompassHud
            dialRef={setCompassDial}
            siteMode={isSiteMode}
            fpsMobile={!isSiteMode && snapshot.camMode === 'fps'}
            hideOnMobile={
              isSiteMode ? mobileSheetOpen || Boolean(selectedUnit || selectedBuilding) : sidebarOpen
            }
          />
          <ModeHint
            store={hintStore}
            siteMode={isSiteMode}
            rightPanelOpen={!snapshot.balconyView && Boolean(selectedUnit || selectedBuilding)}
            hideOnMobile={sidebarOpen || (!isSiteMode && snapshot.camMode === 'fps')}
          />
        </>
      )}

      {toast && (
        <UndoToast
          lang={lang}
          message={toast.message}
          stamp={toast.stamp}
          canUndo={undoStack.length > 0}
          onUndo={undoMarks}
          onDismiss={dismissToast}
        />
      )}

      {/* Side-by-Side Compare Modal */}
      <CompareDrawer
        open={compareOpen}
        units={comparedUnits}
        finance={winner.finance}
        viewsById={VIEWS_BY_ID}
        scoresById={scoresById}
        onClose={() => setCompareOpen(false)}
        onRemove={handleToggleCompare}
        onClearAll={handleClearCompare}
        onOpenUnit={(u, mode) => openUnitIn3D(u, mode)}
      />

      {/* Choosing-Day Ranked Priority Wishlist Modal */}
      <WishlistDrawer
        open={wishlistOpen}
        lang={lang}
        lotteryPosition={winner.lotteryPosition}
        entries={winner.wishlist}
        takenSet={takenSet}
        unitById={UNIT_BY_ID}
        viewsById={VIEWS_BY_ID}
        scoresById={scoresById}
        finance={winner.finance}
        onClose={() => setWishlistOpen(false)}
        onMove={(id, delta) =>
          updateWinner((w) => ({ ...w, wishlist: moveWishlistEntry(w.wishlist, id, delta) }))
        }
        onUpdate={(id, patch) =>
          updateWinner((w) => ({ ...w, wishlist: updateWishlistEntry(w.wishlist, id, patch) }))
        }
        onRemove={(id) => updateWinner((w) => ({ ...w, wishlist: removeFromWishlist(w.wishlist, id) }))}
        onToggleTaken={toggleTaken}
        onImportPlan={(raw) => {
          const parsed = parseWinnerPlan(raw, VALID_UNIT_IDS);
          if (!parsed) return false;
          updateWinner((w) => ({
            ...w,
            lotteryPosition: parsed.lotteryPosition,
            takenIds: parsed.takenIds,
            wishlist: parsed.wishlist,
          }));
          return true;
        }}
        onOpenUnit={(u, mode) => openUnitIn3D(u, mode)}
      />

      {/* Haifa Surroundings, Map & Target-Price Guide Modal */}
      <NeighborhoodModal open={surroundingsOpen} lang={lang} onClose={() => setSurroundingsOpen(false)} />

      {/* Spreadsheet Upload Modal for Leftover/Available or Selected/Taken Apartments */}
      {uploadSheetOpen && (
        <AvailabilityImportModal
          lang={lang}
          units={UNITS}
          takenCount={takenSet.size}
          sheetTakenCount={winner.sheetTakenIds.length}
          activeImport={winner.sheetImport}
          onApply={(takenIds, meta) => {
            updateWinner((w) => ({ ...w, sheetTakenIds: takenIds, sheetImport: meta }));
            setHideTaken(true);
            setSelectedUnit(null);
          }}
          onClearAvailability={() => {
            updateWinner((w) => ({ ...w, sheetTakenIds: [], sheetImport: null }));
          }}
          onClose={() => setUploadSheetOpen(false)}
        />
      )}
    </div>
  );
}
