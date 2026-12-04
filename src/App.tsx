import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApartmentHeader } from './components/ApartmentHeader';
import { ApartmentSidebar } from './components/ApartmentSidebar';
import { CompareDrawer } from './components/CompareDrawer';
import { CompassHud } from './components/CompassHud';
import { MobileJoystick } from './components/MobileJoystick';
import { ModeHint } from './components/ModeHint';
import { SiteExplorer } from './components/SiteExplorer';
import { UnitDetailsPanel } from './components/UnitDetailsPanel';
import { APARTMENTS } from './data/apartments';
import { FILTER_DEFAULT, toggleCompareId } from './domain/explorer';
import { computeBalconyBearing, resolveUnitKey } from './domain/orientation';
import { localISO, sunPosition, sunTimes } from './domain/solar';
import {
  BLD_BY_ID,
  SORTED_BUILDINGS,
  UNIT_BY_ID,
  UNITS,
  UNITS_ON,
  WalkthroughEngine,
} from './engine/WalkthroughEngine';
import type { CameraMode, EngineSnapshot } from './types/apartment';
import type { ExplorerFilters, InventoryUnit } from './types/site';

const FILTERS_STORAGE_KEY = 'almogim-filters';
const COMPARE_STORAGE_KEY = 'almogim-compare';

function loadStoredFilters(): ExplorerFilters {
  try {
    const raw = localStorage.getItem(FILTERS_STORAGE_KEY);
    return raw ? { ...FILTER_DEFAULT, ...JSON.parse(raw) } : { ...FILTER_DEFAULT };
  } catch {
    return { ...FILTER_DEFAULT };
  }
}

function loadStoredCompare(): string[] {
  try {
    const raw = localStorage.getItem(COMPARE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string' && Boolean(UNIT_BY_ID[id])) : [];
  } catch {
    return [];
  }
}

const INITIAL_SNAPSHOT: EngineSnapshot = {
  appMode: 'site',
  camMode: 'dollhouse',
  currentAptKey: 'T-T5G',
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

export default function App() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const labelsHostRef = useRef<HTMLDivElement | null>(null);
  const compassDialRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<WalkthroughEngine | null>(null);

  const [snapshot, setSnapshot] = useState<EngineSnapshot>(INITIAL_SNAPSHOT);
  const [filters, setFilters] = useState<ExplorerFilters>(loadStoredFilters);
  const [selectedUnit, setSelectedUnit] = useState<InventoryUnit | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [openedUnit, setOpenedUnit] = useState<InventoryUnit | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>(loadStoredCompare);
  const [compareOpen, setCompareOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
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
    try {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const handleToggleCompare = useCallback((unitId: string) => {
    setCompareIds((prev) => {
      const next = toggleCompareId(prev, unitId);
      try {
        localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handleClearCompare = useCallback(() => {
    setCompareIds([]);
    try {
      localStorage.setItem(COMPARE_STORAGE_KEY, '[]');
    } catch {
      // ignore
    }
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

  const openUnitIn3D = useCallback((u: InventoryUnit, mode: CameraMode = 'dollhouse') => {
    if (!u.m) return;
    setMobileSheetOpen(false);
    setOpenedUnit(u);
    history.replaceState(null, '', `#${u.m}`);
    engineRef.current?.openApartment(u.m, mode, u);
  }, []);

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
      onSnapshot: setSnapshot,
      onSitePickUnit: (unitId) => {
        const u = UNIT_BY_ID[unitId];
        if (u) selectUnit(u);
      },
      onSitePickBuilding: (bid, floor) => {
        selectBuilding(bid, floor);
      },
    });
    engine.setCompassElement(compassDialRef.current);
    engineRef.current = engine;

    // Expose debug/test handle on window
    (window as unknown as Record<string, unknown>).almogim = {
      UNITS,
      BUILDINGS: SORTED_BUILDINGS,
      APARTMENTS,
      balconyBearing: (key: string) => computeBalconyBearing(APARTMENTS, key),
      resolveUnit: (key: string) => resolveUnitKey(APARTMENTS, key),
      sunPosition,
      sunTimes,
    };

    // Route from URL hash (#site, #site/B2-14, #T-T3H@5B-2-4/topdown)
    const [hashUnit, hashMode] = decodeURIComponent(window.location.hash.slice(1)).split('/');
    if (!hashUnit || hashUnit === 'site') {
      const initialUnit = hashMode ? (UNIT_BY_ID[hashMode] ?? null) : null;
      if (initialUnit) {
        setSelectedUnit(initialUnit);
        setSelectedBuilding(initialUnit.b);
        setSelectedFloor(initialUnit.floor);
      }
      engine.enterSite(
        filtersRef.current,
        initialUnit,
        initialUnit?.b ?? null,
        initialUnit?.floor ?? null,
      );
    } else {
      const validKey = resolveUnitKey(APARTMENTS, hashUnit).apt ? hashUnit : 'T-T5G';
      const mode: CameraMode =
        hashMode === 'topdown' || hashMode === 'fps' || hashMode === 'dollhouse'
          ? hashMode
          : 'dollhouse';
      engine.openApartment(validKey, mode, null);
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [selectUnit, selectBuilding]);

  // Keep Three.js site visuals synced with filter & selection state
  useEffect(() => {
    engineRef.current?.setRightPanelOpen(Boolean(selectedUnit || selectedBuilding));
    if (snapshot.appMode === 'site') {
      engineRef.current?.updateSiteState(filters, selectedUnit, selectedBuilding, selectedFloor);
    }
  }, [filters, selectedUnit, selectedBuilding, selectedFloor, snapshot.appMode]);

  // Global keyboard shortcuts in Site mode (Escape clears selection, Enter opens 3D)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (snapshot.appMode !== 'site') return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('select, input, button, textarea')) return;
      if (e.key === 'Escape') {
        if (compareOpen) setCompareOpen(false);
        else clearSelection();
      } else if (e.key === 'Enter' && selectedUnit?.m && !compareOpen) {
        openUnitIn3D(selectedUnit);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [snapshot.appMode, compareOpen, selectedUnit, clearSelection, openUnitIn3D]);

  const activeRooms = useMemo(() => {
    const { apt } = resolveUnitKey(APARTMENTS, snapshot.currentAptKey);
    return engineRef.current?.getView()?.rooms ?? apt?.rooms ?? [];
  }, [snapshot.currentAptKey]);

  const comparedUnits = useMemo(
    () => compareIds.map((id) => UNIT_BY_ID[id]).filter((u): u is InventoryUnit => Boolean(u)),
    [compareIds],
  );

  const isSiteMode = snapshot.appMode === 'site';

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* 3D WebGL Viewport */}
      <div ref={canvasHostRef} id="canvas-container" className="fixed inset-0 w-full h-full" />

      {/* Projected 3D Labels (Room Labels, Measure Badges, Building Chips) */}
      <div
        ref={labelsHostRef}
        id="labels-layer"
        className="fixed inset-0 pointer-events-none overflow-hidden z-10"
      />

      {/* Site Mode UI */}
      {isSiteMode && (
        <>
          <SiteExplorer
            units={UNITS}
            buildings={SORTED_BUILDINGS}
            bldById={BLD_BY_ID}
            filters={filters}
            selectedUnit={selectedUnit}
            selectedBuilding={selectedBuilding}
            compareIds={compareIds}
            snapshot={snapshot}
            mobileSheetOpen={mobileSheetOpen}
            onMobileSheetChange={setMobileSheetOpen}
            onFiltersChange={updateFilters}
            onResetFilters={() =>
              updateFilters({ ...FILTER_DEFAULT, sort: filters.sort, group: filters.group })
            }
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
            onSunDate={(iso) => engineRef.current?.setSunDate(iso)}
            onSunHour={(h) => engineRef.current?.setSunHour(h)}
          />

          <UnitDetailsPanel
            selectedUnit={selectedUnit}
            selectedBuilding={selectedBuilding}
            selectedFloor={selectedFloor}
            bldById={BLD_BY_ID}
            units={UNITS}
            unitsOn={UNITS_ON}
            filters={filters}
            compareIds={compareIds}
            onSelectUnit={(u) => selectUnit(u)}
            onOpenUnit={(u, mode) => openUnitIn3D(u, mode)}
            onClearSelection={clearSelection}
            onToggleFilterBuilding={(bid) =>
              updateFilters({ ...filters, b: filters.b === bid ? '' : bid })
            }
            onToggleCompare={handleToggleCompare}
          />
        </>
      )}

      {/* Apartment Mode UI */}
      {!isSiteMode && (
        <>
          <ApartmentHeader
            currentAptKey={snapshot.currentAptKey}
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

      {/* Mobile Virtual Joystick (Walk mode on small/touch screens, hidden when sidebar drawer is open) */}
      {!isSiteMode && snapshot.camMode === 'fps' && !sidebarOpen && (
        <MobileJoystick onMove={(f, r) => engineRef.current?.setMoveInput(f, r)} />
      )}

      {/* Persistent HUDs */}
      <CompassHud
        dialRef={compassDialRef}
        siteMode={isSiteMode}
        fpsMobile={!isSiteMode && snapshot.camMode === 'fps'}
        hideOnMobile={
          isSiteMode ? mobileSheetOpen || Boolean(selectedUnit || selectedBuilding) : sidebarOpen
        }
      />
      <ModeHint
        text={snapshot.hint}
        siteMode={isSiteMode}
        hideOnMobile={sidebarOpen || (!isSiteMode && snapshot.camMode === 'fps')}
      />

      {/* Side-by-Side Compare Modal */}
      <CompareDrawer
        open={compareOpen}
        units={comparedUnits}
        onClose={() => setCompareOpen(false)}
        onRemove={handleToggleCompare}
        onClearAll={handleClearCompare}
        onOpenUnit={(u, mode) => openUnitIn3D(u, mode)}
      />
    </div>
  );
}
