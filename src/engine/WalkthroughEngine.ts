import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { APARTMENTS } from '../data/apartments';
import { BUILDINGS, SITE_MAP, UNITS_RAW } from '../data/siteData';
import {
  baseFloor,
  bOrder,
  computeSiteCenter,
  FLOOR_H,
  floorName,
  hydrateUnits,
  isFiltered,
  matchesFilters,
} from '../domain/explorer';
import { computeBalconyBearing, facadeDistance, resolveUnitKey } from '../domain/orientation';
import {
  fmtHM,
  formatSunInfo,
  localISO,
  sunDirectionVec,
  sunPosition,
  sunTimes,
} from '../domain/solar';
import type {
  ApartmentDef,
  AppMode,
  BalconyViewInfo,
  CameraMode,
  ClickTool,
  EngineSnapshot,
  FloorViewInfo,
  MappedView,
  PlanTransform,
  RoomMeta,
  SunHoursReport,
  UnderlayUiState,
} from '../types/apartment';
import { SAMMY_OFER_STADIUM, type SiteRoadLabelDef } from '../data/neighborhoodData';
import { NEOT_NAVON_CENTER, type NeighbourhoodView } from '../domain/neotNavon';
import type { BuildingDef, ExplorerFilters, InventoryUnit } from '../types/site';
import { clearGroup, createBuilderApi, pz } from './builders';
import { buildEntireFloor } from './floorBuilder';
import type { SiteMapLayer } from './mapTileLayers';
import { SiteMassingController, type SiteSlabUserData } from './siteBuilder';
import { DynamicSkyController } from './skyEnvironment';
import { SunContextController } from './sunContext';
import { createMaterialPalette } from './textures';
import {
  idbDel,
  idbGet,
  idbPut,
  rasterizeUnderlay,
  sourceKey,
  type StoredUnderlay,
} from './underlayStore';

export const UNITS: InventoryUnit[] = hydrateUnits(UNITS_RAW);
export const UNIT_BY_ID: Record<string, InventoryUnit> = Object.fromEntries(UNITS.map((u) => [u.id, u]));
/** True when WebGL runs on a CPU rasterizer (SwiftShader, llvmpipe, Microsoft Basic Render, …). */
export function isSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}

export type SiteLandmark = 'site' | 'stadium' | 'peres' | 'coast';

export const SORTED_BUILDINGS: BuildingDef[] = [...BUILDINGS].sort((a, b) => bOrder(a.id) - bOrder(b.id));
export const BLD_BY_ID: Record<string, BuildingDef> = Object.fromEntries(
  SORTED_BUILDINGS.map((b) => [b.id, b]),
);
export const UNITS_ON: Record<string, InventoryUnit[]> = {};
for (const u of UNITS) {
  (UNITS_ON[`${u.b}|${u.floor}`] ??= []).push(u);
}
export const SITE_CENTER = computeSiteCenter(SORTED_BUILDINGS);

/** Redraw interval while nothing changes (~5 fps keeps traffic and the train moving). */
const IDLE_FRAME_MS = 200;
/** Upper bound on shadow-map staleness while the camera moves without other scene changes. */
const SHADOW_REFRESH_MS = 250;

const SITE_HINT_EN = 'Click a building or an apartment · drag to orbit · right-drag to pan · scroll to zoom';
const SITE_HINT_HE = 'לחצו על בניין או דירה · גרירה לסיבוב · כפתור ימני להזזה · גלגלת לזום';
const ALIGN_STEPS = [
  'Align 1/4 · Click a sharp corner on the crimson BLUEPRINT lines',
  'Align 2/4 · Click the SAME corner on the 3D model',
  'Align 3/4 · Click a second BLUEPRINT point, far from the first',
  'Align 4/4 · Click the SAME point on the 3D model',
];
const UL_W0 = 30;
const DEFAULT_APT_FOV = 48;
export const DEFAULT_FPS_FOV = 70;
export const MIN_FPS_FOV = 38;
export const MAX_FPS_FOV = 92;
export const DEFAULT_BALCONY_FOV = 58;
export const MIN_BALCONY_FOV = 32;
export const MAX_BALCONY_FOV = 84;

export interface EngineCallbacks {
  onSnapshot: (snap: EngineSnapshot) => void;
  onSitePickUnit: (unitId: string) => void;
  onSitePickBuilding: (bid: string, floor: number | null) => void;
  onFloorPickUnit?: (unitId: string) => void;
}

export class WalkthroughEngine {
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly orthoCam: THREE.OrthographicCamera;
  private activeCam: THREE.Camera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly controls: OrbitControls;

  private readonly mats = createMaterialPalette();
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly groundMesh: THREE.Mesh;
  private readonly gridHelper: THREE.GridHelper;

  private readonly archGroup = new THREE.Group();
  private readonly furnitureGroup = new THREE.Group();
  private readonly ceilingGroup = new THREE.Group();
  private readonly measureGroup = new THREE.Group();
  private readonly alignMarkers = new THREE.Group();
  private readonly underlayGroup = new THREE.Group();

  private readonly siteCtrl: SiteMassingController;
  private readonly sunCtx: SunContextController;
  private readonly skyCtrl: DynamicSkyController;

  private readonly matMeasureDot = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
  private readonly matMeasureLine = new THREE.LineBasicMaterial({ color: 0x22d3ee });
  private readonly matAlignBp = new THREE.MeshBasicMaterial({ color: 0xe11d48, depthTest: false });
  private readonly matAlignModel = new THREE.MeshBasicMaterial({ color: 0x06b6d4, depthTest: false });
  private readonly matUnderlay = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
  });

  private readonly aptDefaults: {
    far: number;
    minDist: number;
    maxDist: number;
    fogNear: number;
    fogFar: number;
    shadow: number;
    shadowFar: number;
  };

  private xf: Required<PlanTransform> = { mirrorX: false, axisW: 0, northDeg: 0 };
  private appMode: AppMode = 'site';
  private camMode: CameraMode = 'dollhouse';
  private currentAptKey = 'T-T5G';
  private floorInfo: FloorViewInfo | null = null;
  private floorPickMeshes: THREE.Mesh[] = [];
  private balconyView: BalconyViewInfo | null = null;
  private balconyBaseYaw = 0;
  private balconyYawOffset = 0;
  private balconyPitch = -0.05;
  private balconyFov = DEFAULT_BALCONY_FOV;
  private fpsFov = DEFAULT_FPS_FOV;
  private view: MappedView | null = null;
  private openedUnit: InventoryUnit | null = null;
  private animGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
  private orthoSpan = 22;

  private sunDate = localISO(new Date());
  private sunHour = 11.5;
  private sunRise = '--:--';
  private sunSet = '--:--';
  private sunInfo = '';
  private sunHasCtx = false;
  private sunHours: SunHoursReport | null = null;
  private sunHoursTimer: ReturnType<typeof setTimeout> | null = null;

  private layers = { furniture: true, labels: true, grid: false, ceiling: false };
  private clickTool: ClickTool = null;
  private hint: string | null = null;
  private measureReadout = '—';
  private measurePoints: THREE.Vector3[] = [];
  private measureMidpoint: THREE.Vector3 | null = null;
  private measureBadgeEl: HTMLDivElement | null = null;
  private alignPts: THREE.Vector2[] = [];

  private underlayMesh: THREE.Mesh | null = null;
  private ul: StoredUnderlay | null = null;
  private ulLoadedKey: string | null = null;
  private ulToken = 0;
  private underlayUi: UnderlayUiState = {
    show: true,
    page: 1,
    pageCount: 1,
    opacity: 0.65,
    onTop: true,
    status: 'Shown in Top-Down view.',
    isError: false,
    hasUnderlay: false,
  };

  private roomLabels: { el: HTMLDivElement; pos: THREE.Vector3 }[] = [];
  private bldLabels: { b: BuildingDef; el: HTMLDivElement; pos: THREE.Vector3; w: number; h: number }[] = [];
  private roadLabels: { def: SiteRoadLabelDef; el: HTMLDivElement; pos: THREE.Vector3; w: number; h: number }[] = [];
  private showRoadLabels = true;
  private lang: 'en' | 'he' = 'en';
  private readonly lowPower: boolean;
  private lastRenderMs = -Infinity;
  /**
   * On-demand rendering: a frame is drawn when the camera moved or something called
   * invalidate(); otherwise the scene only ticks at IDLE_FRAME_MS so traffic, the train and
   * late-loading textures still update without redrawing everything 60 times a second.
   */
  private needsRender = true;
  /** Shadow maps are cached and redrawn only after invalidate() or every SHADOW_REFRESH_MS. */
  private needsShadow = true;
  private lastShadowMs = -Infinity;
  private lastRenderedCam: THREE.Camera | null = null;
  private readonly lastCamPos = new THREE.Vector3();
  private readonly lastCamQuat = new THREE.Quaternion();
  private readonly lastCamProj = new THREE.Matrix4();

  private readonly keys: Record<string, boolean> = {};
  private readonly joyMove = { forward: 0, right: 0 };
  private fpsYaw = 0;
  private fpsPitch = 0;
  private isDraggingFps = false;
  private activeLookPointerId: number | null = null;
  private readonly activeTouchPointers = new Map<number, { x: number; y: number }>();
  private pinchStartDist = 0;
  private pinchStartFov = DEFAULT_FPS_FOV;
  private lastPointer = { x: 0, y: 0 };
  private downPos: { x: number; y: number } | null = null;
  private hoverPending = false;
  private currentFilters: ExplorerFilters | null = null;
  private allowedUnitIds: Set<string> | null = null;
  private selectedBuilding: string | null = null;
  private activeLandmark: SiteLandmark | null = null;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNDC = new THREE.Vector2();
  private readonly floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.02);
  private lastFrameMs = typeof performance !== 'undefined' ? performance.now() : 0;
  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpDir = new THREE.Vector3();
  private rafId = 0;
  private disposed = false;
  /** When true (e.g. the full-page apartments list covers the canvas) the render loop idles. */
  private suspended = false;

  private compassDialEl: HTMLElement | null = null;
  /** Unwrapped dial angle, so the CSS transition never spins the long way across ±180°. */
  private compassRad: number | null = null;
  private rightPanelOpen = false;

  constructor(
    private readonly container: HTMLElement,
    private readonly labelsLayer: HTMLElement,
    private readonly callbacks: EngineCallbacks,
  ) {
    this.scene.background = new THREE.Color(0xdbeafe);
    this.scene.fog = new THREE.Fog(0xdbeafe, 32, 80);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.08, 140);
    this.camera.position.set(13.5, 13.5, 8.5);
    this.orthoCam = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 100);
    this.activeCam = this.camera;

    // Software WebGL (no GPU: CI runners, VMs, some locked-down PCs) cannot keep up with the full
    // scene, so drop the costliest features there; GPU users get the full-quality renderer.
    this.lowPower = isSoftwareWebGL();
    this.renderer = new THREE.WebGLRenderer({ antialias: !this.lowPower, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(this.lowPower ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.lowPower;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    container.appendChild(this.renderer.domElement);

    // Physical Mediterranean Sky Dome + subtle PMREM IBL (HDR Sky radiance is ~10-30x, so keep intensity ~0.07!)
    this.skyCtrl = new DynamicSkyController(this.renderer);
    this.scene.add(this.skyCtrl.sky);
    this.scene.environmentIntensity = 0.07;

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.02;
    this.controls.minDistance = 1.5;
    this.controls.maxDistance = 42;
    this.controls.minZoom = 0.3;
    this.controls.maxZoom = 14;

    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x5c734c, 0.42);
    this.scene.add(this.hemiLight);

    const isMobileDevice =
      typeof window !== 'undefined' &&
      (window.innerWidth < 900 || 'ontouchstart' in window || navigator.maxTouchPoints > 0);
    const shadowRes = isMobileDevice ? 2048 : 4096;
    this.sunLight = new THREE.DirectionalLight(0xfff8e7, 1.65);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = shadowRes;
    this.sunLight.shadow.mapSize.height = shadowRes;
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 55;
    const sd = 17;
    this.sunLight.shadow.camera.left = -sd;
    this.sunLight.shadow.camera.right = sd;
    this.sunLight.shadow.camera.top = sd;
    this.sunLight.shadow.camera.bottom = -sd;
    this.sunLight.shadow.bias = -0.0003;
    this.sunLight.shadow.normalBias = 0.08;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.aptDefaults = {
      far: this.camera.far,
      minDist: this.controls.minDistance,
      maxDist: this.controls.maxDistance,
      fogNear: (this.scene.fog as THREE.Fog).near,
      fogFar: (this.scene.fog as THREE.Fog).far,
      shadow: this.sunLight.shadow.camera.right,
      shadowFar: this.sunLight.shadow.camera.far,
    };

    this.groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 110),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.95 }),
    );
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.position.set(6, -0.08, -8);
    this.groundMesh.receiveShadow = true;
    this.scene.add(this.groundMesh);

    this.gridHelper = new THREE.GridHelper(30, 30, 0x0284c7, 0x94a3b8);
    this.gridHelper.position.set(6, 0.025, -8);
    const gridMat = this.gridHelper.material as THREE.Material;
    gridMat.opacity = 0.45;
    gridMat.transparent = true;
    this.gridHelper.visible = false;
    this.scene.add(this.gridHelper);

    this.underlayGroup.visible = false;
    this.scene.add(
      this.archGroup,
      this.furnitureGroup,
      this.ceilingGroup,
      this.measureGroup,
      this.alignMarkers,
      this.underlayGroup,
    );

    this.siteCtrl = new SiteMassingController(
      SORTED_BUILDINGS,
      BLD_BY_ID,
      UNITS_ON,
      APARTMENTS,
      SITE_MAP,
    );
    this.scene.add(this.siteCtrl.group);

    this.sunCtx = new SunContextController(
      SORTED_BUILDINGS,
      BLD_BY_ID,
      UNITS,
      APARTMENTS,
      SITE_CENTER,
    );
    this.scene.add(this.sunCtx.group);

    this.bindEvents();
    this.setSunDate(this.sunDate);
    this.animate();
  }

  /** Called by the compass HUD's ref on every mount, so a remounted dial keeps turning. */
  setCompassElement(el: HTMLElement | null): void {
    this.compassDialEl = el;
    this.compassRad = null;
    this.invalidate(false);
  }

  setRightPanelOpen(open: boolean): void {
    this.rightPanelOpen = open;
    this.invalidate(false);
  }

  /** Set analog movement vector for mobile virtual joystick in Walk mode (range [-1, 1]). */
  setMoveInput(forward: number, right: number): void {
    this.joyMove.forward = THREE.MathUtils.clamp(forward, -1, 1);
    this.joyMove.right = THREE.MathUtils.clamp(right, -1, 1);
  }

  /** Set Walk Mode field-of-view (38° zoomed-in .. 92° wide-angle). */
  setFpsFov(fov: number): void {
    const next = Math.round(THREE.MathUtils.clamp(fov, MIN_FPS_FOV, MAX_FPS_FOV));
    if (next === this.fpsFov && this.camera.fov === next) return;
    this.fpsFov = next;
    if (this.appMode !== 'site' && this.camMode === 'fps') {
      this.camera.fov = this.fpsFov;
      this.camera.updateProjectionMatrix();
    }
    this.emit();
  }

  /** Adjust Walk Mode zoom by delta degrees (negative = zoom in, positive = zoom out / wider). */
  adjustFpsZoom(deltaDeg: number): void {
    this.setFpsFov(this.fpsFov + deltaDeg);
  }

  /** Enter immersive 3D "Stand on Balcony" panoramic viewpoint at the unit's exact floor & facade. */
  enterBalconyView(unit: InventoryUnit, bearingDeg: number): void {
    const b = BLD_BY_ID[unit.b];
    if (!b) return;
    if (this.appMode !== 'site') {
      this.enterSite(
        this.currentFilters ?? {
          rooms: [],
          b: '',
          fmin: -1,
          fmax: 17,
          air: [],
          kind: [],
          target: false,
          sort: 'rooms-desc',
          group: 'rooms',
        },
        unit,
        unit.b,
        unit.floor,
        { fly: false },
      );
    }
    this.animGoal = null;
    const rad = THREE.MathUtils.degToRad(bearingDeg);
    const dx = Math.sin(rad);
    const dy = Math.cos(rad);
    const fd = facadeDistance(b, dx, dy);
    const base = baseFloor(b);
    const eyeY = (unit.floor - base) * FLOOR_H + 1.65;

    const wasSameBuilding = this.balconyView?.buildingId === unit.b;
    const prevYawOffset = wasSameBuilding ? this.balconyYawOffset : 0;
    const prevPitch = wasSameBuilding ? this.balconyPitch : -0.05;

    this.balconyView = {
      unitId: unit.id,
      buildingId: unit.b,
      floor: unit.floor,
      apt: unit.apt,
      bearingDeg,
      fov: this.balconyFov,
    };
    this.balconyBaseYaw = -rad;
    this.balconyYawOffset = prevYawOffset;
    this.balconyPitch = prevPitch;

    this.controls.enabled = false;
    // 1.5 m keeps depth precision for the 7.6 km site far plane (camera stands 2.85 m off the facade)
    this.camera.near = 1.5;
    this.camera.fov = this.balconyFov;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(b.label[0] + dx * (fd + 2.85), eyeY, -(b.label[1] + dy * (fd + 2.85)));
    this.updateBalconyRotation();

    // Hide the amber cone marker so it doesn't float in front of the viewer on the balcony
    this.siteCtrl.placeMarker(null);
    this.renderer.domElement.style.cursor = 'grab';
    this.hint = this.modeHintText();
    this.emit();
  }

  /** Exit "Stand on Balcony" mode smoothly back to 3D Site Orbit. */
  exitBalconyView(flyOut = true): void {
    if (!this.balconyView) return;
    const { buildingId, floor, unitId } = this.balconyView;
    this.balconyView = null;
    this.isDraggingFps = false;
    this.activeLookPointerId = null;
    this.camera.near = 2.0;
    this.camera.fov = DEFAULT_APT_FOV;
    this.camera.updateProjectionMatrix();
    this.controls.enabled = true;
    this.renderer.domElement.style.cursor = '';
    const u = UNIT_BY_ID[unitId] ?? null;
    this.siteCtrl.placeMarker(u);
    if (flyOut) this.flyToBuilding(buildingId, floor);
    this.hint = this.modeHintText();
    this.emit();
  }

  /** Zoom Balcony View telephoto/wide FOV (32°..84°). */
  setBalconyFov(fov: number): void {
    const next = Math.round(THREE.MathUtils.clamp(fov, MIN_BALCONY_FOV, MAX_BALCONY_FOV));
    if (next === this.balconyFov && (!this.balconyView || this.camera.fov === next)) return;
    this.balconyFov = next;
    if (this.balconyView) {
      this.balconyView = { ...this.balconyView, fov: next };
      this.camera.fov = next;
      this.camera.updateProjectionMatrix();
      this.emit();
    }
  }

  adjustBalconyZoom(deltaDeg: number): void {
    this.setBalconyFov(this.balconyFov + deltaDeg);
  }

  resetBalconyLook(): void {
    if (!this.balconyView) return;
    this.balconyYawOffset = 0;
    this.balconyPitch = -0.05;
    this.updateBalconyRotation();
    this.setBalconyFov(DEFAULT_BALCONY_FOV);
  }

  private updateBalconyRotation(): void {
    this.camera.quaternion.setFromEuler(
      new THREE.Euler(this.balconyPitch, this.balconyBaseYaw + this.balconyYawOffset, 0, 'YXZ'),
    );
  }

  /** Toggle 3D surrounding Neot Navon neighboring-plot massing envelopes on/off. */
  setShowNeighbors(visible: boolean): void {
    this.siteCtrl.setShowNeighbors(visible);
    this.emit();
  }

  /** Toggle 3D parking cars and underground garage portals on/off. */
  setShowParking(visible: boolean): void {
    this.siteCtrl.setShowParking(visible);
    this.emit();
  }

  /** Toggle floating road, street, parking & coastal landmark labels on/off. */
  setShowRoadLabels(visible: boolean): void {
    this.showRoadLabels = visible;
    if (!visible) {
      for (const r of this.roadLabels) r.el.style.display = 'none';
    }
    this.emit();
  }

  /** Full-window render with no side panels (the `#view/<name>` links): no left-panel offset when framing. */
  private presentation = false;

  setPresentation(on: boolean): void {
    this.presentation = on;
  }

  /** Show or hide every Neot Navon plot's outline and number. */
  getShowPlotMarks(): boolean {
    return this.siteCtrl.getShowPlotMarks();
  }

  setShowPlotMarks(visible: boolean): void {
    this.siteCtrl.setShowPlotMarks(visible);
    this.emit();
  }

  /**
   * Frame the whole Neot Navon neighbourhood from a fixed direction: straight down (north up) or from a
   * compass side, looking across the plots. `instant` skips the fly animation (used by `#view/<name>`).
   */
  flyToNeighbourhoodView(view: NeighbourhoodView, instant = false): void {
    if (this.appMode !== 'site') return;
    if (this.balconyView) this.exitBalconyView(false);
    const [cx, cy] = NEOT_NAVON_CENTER;
    const target = new THREE.Vector3(cx, 0, -cy);
    const side: Record<Exclude<NeighbourhoodView, 'top'>, [number, number]> = {
      south: [0, -1],
      north: [0, 1],
      east: [1, 0],
      west: [-1, 0],
      southwest: [-Math.SQRT1_2, -Math.SQRT1_2],
    };
    // Site (x East, y North) → Three.js (x, -z); side views look down at about 23°
    const dir =
      view === 'top'
        ? new THREE.Vector3(0, 1, 0.0015)
        : new THREE.Vector3(side[view][0], 0.42, -side[view][1]).normalize();
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const fit = Math.max(1, 1.5 / Math.max(w / Math.max(1, h), 0.5));
    this.flyTo(target, dir, (view === 'top' ? 1250 : 1050) * fit);
    if (instant && this.animGoal) {
      this.camera.position.copy(this.animGoal.pos);
      this.controls.target.copy(this.animGoal.target);
      this.animGoal = null;
      this.controls.update();
    }
    this.emit();
  }

  /** Switch 3D site base map layer (Landscape, Satellite, Hybrid, Street Map, Plot Plan). */
  setMapLayer(layer: SiteMapLayer): void {
    this.siteCtrl.setMapLayer(layer);
    this.emit();
  }

  private landmarkHintText(landmark: SiteLandmark): string | null {
    const he = this.lang === 'he';
    if (landmark === 'stadium') {
      const km = (Math.hypot(SAMMY_OFER_STADIUM.cx, SAMMY_OFER_STADIUM.cy) / 1000).toFixed(1);
      return he
        ? `אצטדיון סמי עופר · 30,780 מושבים · כ-${km} ק״מ צפון-מערבית לשמורת אלמוגים · נאות פרס ממזרח`
        : `Sammy Ofer Stadium · 30,780 seats · ~${km} km north-west of Shmurat Almogim · Neot Peres to its east`;
    }
    if (landmark === 'peres') {
      return he
        ? 'מבט צפונה: שמורת אלמוגים בחזית → נאות נבון צפון → נאות פרס ואצטדיון סמי עופר (כ-0.6–1.2 ק״מ)'
        : 'Looking north: Shmurat Almogim in front → North Neot Navon → Neot Peres & Sammy Ofer Stadium (~0.6–1.2 km)';
    }
    return this.modeHintText();
  }

  /** Sync active UI language ('en' | 'he') into 3D road, parking & coastal landmark labels + hints. */
  setLang(lang: 'en' | 'he'): void {
    this.lang = lang;
    this.updateRoadLabelContent();
    if (!this.clickTool) {
      this.hint =
        this.appMode === 'site' && !this.balconyView && this.activeLandmark
          ? this.landmarkHintText(this.activeLandmark)
          : this.modeHintText();
      this.emit();
    }
  }

  getView(): MappedView | null {
    return this.view;
  }

  getActiveTransform(): Required<PlanTransform> {
    return { ...this.xf };
  }

  // ---------------- Public UI actions ----------------

  enterSite(
    filters: ExplorerFilters,
    selectedUnit: InventoryUnit | null,
    selectedBuilding: string | null,
    selectedFloor: number | null,
    opts: { fly?: boolean } = {},
  ): void {
    if (this.sunHoursTimer) clearTimeout(this.sunHoursTimer);
    this.cancelClickTools();
    const firstBuild = this.siteCtrl.slabs.length === 0;
    this.appMode = 'site';
    this.floorInfo = null;
    this.floorPickMeshes = [];
    this.camera.fov = DEFAULT_APT_FOV;
    this.camera.updateProjectionMatrix();
    this.setSiteRendering(true);
    this.siteCtrl.build(this.renderer.capabilities.getMaxAnisotropy());
    if (firstBuild) this.buildSiteLabels();

    this.useCamera(this.camera);
    this.controls.enabled = true;
    this.controls.enableRotate = true;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.renderer.domElement.style.cursor = '';
    this.hint = this.modeHintText();

    this.updateSiteState(filters, selectedUnit, selectedBuilding, selectedFloor);
    this.updateSun();

    if (firstBuild) {
      this.flyOverview();
      if (this.animGoal) {
        this.camera.position.copy(this.animGoal.pos);
        this.controls.target.copy(this.animGoal.target);
        this.animGoal = null;
      }
    }
    if (opts.fly !== false) {
      if (selectedUnit) this.flyToBuilding(selectedUnit.b, selectedUnit.floor);
      else if (selectedBuilding) this.flyToBuilding(selectedBuilding, selectedFloor);
      else this.flyOverview();
    }
    this.emit();
  }

  updateSiteState(
    filters: ExplorerFilters,
    selectedUnit: InventoryUnit | null,
    selectedBuilding: string | null,
    selectedFloor: number | null,
    allowedUnitIds: Set<string> | null = null,
  ): void {
    this.invalidate();
    this.currentFilters = filters;
    this.allowedUnitIds = allowedUnitIds;
    this.selectedBuilding = selectedBuilding;
    this.siteCtrl.updateColors(filters, selectedUnit, selectedBuilding, selectedFloor, allowedUnitIds);
    this.siteCtrl.placeMarker(this.balconyView ? null : selectedUnit);
    this.updateSiteLabelContent();
  }

  flyToBuilding(bid: string, floor: number | null = null): void {
    this.activeLandmark = null;
    if (this.balconyView) this.exitBalconyView(false);
    const b = BLD_BY_ID[bid];
    if (!b) return;
    const base = baseFloor(b);
    const h = (b.maxFloor - base + 1) * FLOOR_H;
    const target = new THREE.Vector3(
      b.label[0],
      floor != null ? (floor - base + 0.5) * FLOOR_H : h * 0.45,
      -b.label[1],
    );
    const dir = this.animGoal
      ? this.animGoal.pos.clone().sub(this.animGoal.target)
      : this.camera.position.clone().sub(this.controls.target);
    dir.y = Math.max(dir.y, Math.hypot(dir.x, dir.z) * 0.45);
    dir.normalize();
    this.flyTo(target, dir, Math.max(95, h * 2.6));
  }

  flyOverview(): void {
    this.activeLandmark = null;
    if (this.balconyView) this.exitBalconyView(false);
    const aspect = (this.container.clientWidth || window.innerWidth) / Math.max(1, this.container.clientHeight || window.innerHeight);
    const portraitScale = aspect < 1 ? Math.min(1.85, 1 / Math.max(aspect, 0.5)) : 1;
    this.flyTo(
      new THREE.Vector3(SITE_CENTER.x, 0, SITE_CENTER.z),
      new THREE.Vector3(65, 185, 195).normalize(),
      295 * portraitScale,
    );
  }

  flyToLandmark(landmark: SiteLandmark): void {
    if (this.appMode !== 'site') return;
    if (this.balconyView) this.exitBalconyView(false);
    if (landmark === 'site') {
      this.flyOverview();
      this.hint = this.modeHintText();
      this.emit();
      return;
    }
    this.activeLandmark = landmark;
    if (landmark === 'stadium') {
      // Frame Sammy Ofer Stadium with the Neot Peres towers immediately to its east
      this.flyTo(
        new THREE.Vector3(SAMMY_OFER_STADIUM.cx + 115, 22, -SAMMY_OFER_STADIUM.cy),
        new THREE.Vector3(90, 290, 410).normalize(),
        680,
      );
      this.hint = this.landmarkHintText('stadium');
      this.emit();
      return;
    }
    if (landmark === 'peres') {
      // Look north from behind the project: Shmurat Almogim in front, the Neot Navon infill,
      // then Neot Peres and Sammy Ofer Stadium on the horizon
      this.flyTo(
        new THREE.Vector3(-70, 20, -560),
        new THREE.Vector3(0.18, 0.62, 1).normalize(),
        980,
      );
      this.hint = this.landmarkHintText('peres');
      this.emit();
      return;
    }
    this.hint = this.modeHintText();
    this.emit();
    // Coast / Sea corridor overview from Shmurat Almogim out to Dado Beach & Mediterranean Sea
    this.flyTo(
      new THREE.Vector3(-560, 18, -140),
      new THREE.Vector3(460, 340, 260).normalize(),
      1150,
    );
  }

  openApartment(key: string, mode: CameraMode = 'dollhouse', unit: InventoryUnit | null = null): void {
    this.balconyView = null;
    this.openedUnit = unit;
    this.floorInfo = null;
    this.floorPickMeshes = [];
    this.appMode = 'apt';
    this.camMode = 'dollhouse';
    this.setSiteRendering(false);
    this.renderer.domElement.style.cursor = '';
    for (const l of this.bldLabels) l.el.style.display = 'none';
    for (const r of this.roadLabels) r.el.style.display = 'none';
    this.gridHelper.visible = this.layers.grid;
    this.loadApartment(key);
    if (mode !== 'dollhouse') this.setCamMode(mode);
    if (this.animGoal) {
      this.camera.position.copy(this.animGoal.pos);
      this.controls.target.copy(this.animGoal.target);
      this.animGoal = null;
    }
    this.updateUnderlayVisibility();
    this.emit();
  }

  /** Open an Entire Floor 3D view showing ALL apartments on `(buildingId, floor)` together around the lobby core. */
  openFloor(
    buildingId: string,
    floor: number,
    mode: CameraMode = 'dollhouse',
    focusUnitId: string | null = null,
  ): void {
    const unitsOnFloor = (UNITS_ON[`${buildingId}|${floor}`] ?? []).slice().sort((a, b) => a.apt - b.apt);
    if (unitsOnFloor.length === 0) return;
    if (this.sunHoursTimer) clearTimeout(this.sunHoursTimer);

    this.cancelClickTools();
    this.unloadUnderlay();
    this.balconyView = null;
    this.appMode = 'floor';
    this.camMode = 'dollhouse';
    this.setSiteRendering(false);
    this.renderer.domElement.style.cursor = '';
    for (const l of this.bldLabels) l.el.style.display = 'none';
    for (const r of this.roadLabels) r.el.style.display = 'none';

    // Entire floor is always rendered in true North-up coordinates (northDeg = 0)
    this.xf = { mirrorX: false, axisW: 0, northDeg: 0 };

    clearGroup(this.archGroup);
    clearGroup(this.furnitureGroup);
    clearGroup(this.ceilingGroup);
    this.clearMeasure();
    this.roomLabels.forEach((l) => l.el.remove());
    this.roomLabels = [];

    const result = buildEntireFloor(
      buildingId,
      unitsOnFloor,
      { archGroup: this.archGroup, furnitureGroup: this.furnitureGroup, ceilingGroup: this.ceilingGroup },
      this.mats,
      focusUnitId,
    );

    this.view = result.view;
    this.floorPickMeshes = result.unitPickMeshes;
    this.floorInfo = { buildingId, floor, units: result.unitsSummary };
    this.sunHours = null;
    this.sunHasCtx = false;
    this.sunCtx.group.visible = false;

    this.furnitureGroup.visible = this.layers.furniture;
    this.ceilingGroup.visible = this.layers.ceiling;
    this.gridHelper.visible = this.layers.grid;
    this.gridHelper.position.set(Math.round(this.view.center.x), 0.025, -Math.round(this.view.center.yp));
    this.groundMesh.visible = true;
    this.groundMesh.position.set(this.view.center.x, -0.08, pz(this.view.center.yp));
    this.sunLight.target.position.set(this.view.center.x, 0, pz(this.view.center.yp));

    // Expand camera & shadow frustum for full multi-apartment floor plate
    this.camera.far = 350;
    this.camera.updateProjectionMatrix();
    this.controls.minDistance = 2;
    this.controls.maxDistance = 95;
    const fog = this.scene.fog as THREE.Fog;
    fog.near = 65;
    fog.far = 260;
    const sc = this.sunLight.shadow.camera;
    const sd = 28;
    sc.left = -sd;
    sc.right = sd;
    sc.top = sd;
    sc.bottom = -sd;
    sc.far = 90;
    sc.updateProjectionMatrix();

    this.updateSun();

    // Clickable floating apartment labels over each unit on the floor
    this.roomLabels = result.labels.map(({ unit, pos }) => {
      const el = document.createElement('div');
      el.className = 'room-label';
      el.style.pointerEvents = 'auto';
      el.style.cursor = 'pointer';
      const focused = unit.id === focusUnitId;
      el.style.borderColor = focused ? 'rgba(251,191,36,0.9)' : 'rgba(56,189,248,0.6)';
      el.innerHTML = `<b style="color:${focused ? '#fbbf24' : '#38bdf8'}">Apt ${unit.apt}</b> · ${unit.rooms}r<span class="dim">${unit.type} · ${unit.area} m² · click to enter</span>`;
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (this.callbacks.onFloorPickUnit) this.callbacks.onFloorPickUnit(unit.id);
      });
      el.style.display = this.layers.labels ? 'block' : 'none';
      this.labelsLayer.appendChild(el);
      return { el, pos };
    });

    this.setCamMode(mode);
    if (this.animGoal) {
      this.camera.position.copy(this.animGoal.pos);
      this.controls.target.copy(this.animGoal.target);
      this.animGoal = null;
    }
    this.updateUnderlayVisibility();
    this.emit();
  }

  loadApartment(aptId: string): void {
    const { apt, variant, key } = resolveUnitKey(APARTMENTS, aptId);
    if (!apt) return;
    this.currentAptKey = key;
    this.cancelClickTools();

    const t = { ...apt.transform, ...(variant?.transform ?? {}) };
    this.xf = {
      mirrorX: Boolean(t.mirrorX),
      axisW: t.axisW ?? 0,
      northDeg: t.northDeg ?? 0,
    };
    this.view = this.computeView(apt);

    clearGroup(this.archGroup);
    clearGroup(this.furnitureGroup);
    clearGroup(this.ceilingGroup);
    this.clearMeasure();
    this.roomLabels.forEach((l) => l.el.remove());
    this.roomLabels = [];

    const builder = createBuilderApi(
      { archGroup: this.archGroup, furnitureGroup: this.furnitureGroup, ceilingGroup: this.ceilingGroup },
      this.mats,
      this.xf,
    );
    apt.build(builder, this.mats);

    this.furnitureGroup.visible = this.layers.furniture;
    this.ceilingGroup.visible = this.layers.ceiling;
    this.gridHelper.position.set(Math.round(this.view.center.x), 0.025, -Math.round(this.view.center.yp));
    this.sunLight.target.position.set(this.view.center.x, 0, pz(this.view.center.yp));

    this.sunHasCtx = this.sunCtx.update(key, this.view, this.xf, this.openedUnit);
    this.groundMesh.visible = !this.sunHasCtx;
    const sc = this.sunLight.shadow.camera;
    sc.far = this.sunHasCtx ? 520 : this.aptDefaults.shadowFar;
    sc.updateProjectionMatrix();
    this.camera.far = this.sunHasCtx ? 900 : this.aptDefaults.far;
    this.camera.updateProjectionMatrix();
    const fog = this.scene.fog as THREE.Fog;
    fog.near = this.sunHasCtx ? 80 : this.aptDefaults.fogNear;
    fog.far = this.sunHasCtx ? 480 : this.aptDefaults.fogFar;

    this.updateSun();
    this.scheduleSunHours();

    this.roomLabels = this.view.rooms.map((r) => {
      const el = document.createElement('div');
      el.className = 'room-label';
      el.innerHTML = `${r.name}<span class="dim">${r.dim}</span>`;
      el.style.display = this.layers.labels && this.appMode === 'apt' ? 'block' : 'none';
      this.labelsLayer.appendChild(el);
      return { el, pos: new THREE.Vector3(r.x, 0.35, pz(r.yp)) };
    });

    this.setCamMode(this.camMode === 'fps' ? 'dollhouse' : this.camMode);
    void this.loadUnderlayForApt(key);
    this.emit();
  }

  setCamMode(mode: CameraMode): void {
    this.camMode = mode;
    if (!this.view) return;
    const cx = this.view.center.x;
    const cz = pz(this.view.center.yp);
    this.sunCtx.group.visible = this.sunHasCtx && mode !== 'topdown';
    this.groundMesh.visible = !this.sunCtx.group.visible;
    this.skyCtrl.sky.visible = mode !== 'topdown' && this.sunHasCtx;

    if (mode === 'topdown') {
      this.camera.fov = DEFAULT_APT_FOV;
      this.camera.updateProjectionMatrix();
      this.useCamera(this.orthoCam);
      this.controls.enabled = true;
      this.controls.enableRotate = false;
      this.animGoal = null;
      this.orthoSpan = this.view.topdownY * 0.9;
      this.orthoCam.zoom = 1;
      this.updateOrthoFrustum();
      const nr = THREE.MathUtils.degToRad(this.xf.northDeg);
      this.orthoCam.position.set(cx - Math.sin(nr) * 0.001, 30, cz + Math.cos(nr) * 0.001);
      this.controls.target.set(cx, 0, cz);
      this.controls.update();
    } else {
      this.useCamera(this.camera);
      this.controls.enableRotate = true;
      if (mode === 'dollhouse') {
        this.camera.fov = DEFAULT_APT_FOV;
        this.camera.updateProjectionMatrix();
        this.controls.enabled = true;
        this.controls.maxPolarAngle = Math.PI / 2 - 0.02;
        const aspect = (this.container.clientWidth || window.innerWidth) / Math.max(1, this.container.clientHeight || window.innerHeight);
        const basePos = new THREE.Vector3(...this.view.dollhouseCam);
        const target = new THREE.Vector3(cx, 0.5, cz);
        if (aspect < 1) {
          // Pull back on narrow portrait phones so the whole apartment fits horizontally
          const scale = Math.min(1.85, 1 / Math.max(aspect, 0.52));
          basePos.sub(target).multiplyScalar(scale).add(target);
        }
        this.animGoal = { pos: basePos, target };
      } else if (mode === 'fps') {
        this.controls.enabled = false;
        this.animGoal = null;
        this.camera.fov = this.fpsFov;
        this.camera.updateProjectionMatrix();
        this.camera.position.set(...this.view.fpsStart);
        this.fpsYaw = 0;
        this.fpsPitch = -0.05;
        this.updateFpsRotation();
      }
    }
    if (!this.clickTool) this.hint = this.modeHintText();
    void this.ensureUnderlay();
    this.emit();
  }

  teleportToRoom(r: RoomMeta): void {
    if (this.camMode === 'fps') {
      this.camera.position.set(r.cam[0], 1.6, r.cam[2]);
      const dx = r.look[0] - r.cam[0];
      const dz = r.look[2] - r.cam[2];
      this.fpsYaw = Math.atan2(-dx, -dz);
      this.fpsPitch = -0.08;
      this.updateFpsRotation();
    } else {
      if (this.camMode === 'topdown') this.setCamMode('dollhouse');
      this.animGoal = {
        pos: new THREE.Vector3(r.x + 3.8, 5.2, pz(r.yp) + 3.8),
        target: new THREE.Vector3(r.x, 0.5, pz(r.yp)),
      };
    }
  }

  setSunDate(dateISO: string): void {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return;
    this.sunDate = dateISO;
    const { rise, set } = sunTimes(dateISO);
    this.sunRise = fmtHM(rise);
    this.sunSet = fmtHM(set);
    this.updateSun();
    this.scheduleSunHours();
    this.emit();
  }

  setSunHour(hour: number): void {
    this.updateSun(hour);
    this.emit();
  }

  setLayer(key: keyof EngineSnapshot['layers'], visible: boolean): void {
    this.layers[key] = visible;
    if (key === 'furniture') this.furnitureGroup.visible = visible;
    if (key === 'grid') this.gridHelper.visible = visible && this.appMode !== 'site';
    if (key === 'ceiling') this.ceilingGroup.visible = visible;
    if (key === 'labels') {
      this.roomLabels.forEach((l) => {
        l.el.style.display = visible && this.appMode !== 'site' ? 'block' : 'none';
      });
    }
    this.emit();
  }

  toggleMeasure(): void {
    this.invalidate();
    if (this.clickTool === 'measure') {
      this.setClickTool(null);
      return;
    }
    this.cancelClickTools();
    this.setClickTool('measure');
  }

  clearMeasure(): void {
    this.measurePoints = [];
    this.measureMidpoint = null;
    clearGroup(this.measureGroup);
    if (this.measureBadgeEl) {
      this.measureBadgeEl.remove();
      this.measureBadgeEl = null;
    }
    this.measureReadout = '—';
    this.emit();
  }

  // ---------------- Underlay controls ----------------

  setUnderlayShow(show: boolean): void {
    this.underlayUi = { ...this.underlayUi, show };
    void this.ensureUnderlay();
    this.emit();
  }

  setUnderlayOpacity(opacity: number): void {
    this.underlayUi = { ...this.underlayUi, opacity };
    this.applyUnderlayMaterial();
    if (this.ul) {
      this.ul.opacity = opacity;
      void idbPut(this.currentAptKey, this.ul);
    }
    this.emit();
  }

  setUnderlayOnTop(onTop: boolean): void {
    this.underlayUi = { ...this.underlayUi, onTop };
    this.applyUnderlayMaterial();
    if (this.ul) {
      this.ul.onTop = onTop;
      void idbPut(this.currentAptKey, this.ul);
    }
    this.emit();
  }

  setUnderlayPage(page: number): void {
    if (!this.ul) return;
    const p = Math.max(1, page || 1);
    this.ul.source.page = p;
    this.underlayUi = { ...this.underlayUi, page: p };
    void idbPut(this.currentAptKey, this.ul);
    if (this.camMode !== 'topdown') this.setCamMode('topdown');
    else void this.ensureUnderlay(true);
    this.emit();
  }

  setUnderlayFile(file: File): void {
    this.ul = {
      source: { kind: 'blob', blob: file, name: file.name, page: 1 },
      xf: null,
      opacity: this.underlayUi.opacity,
      onTop: this.underlayUi.onTop,
    };
    this.underlayUi = { ...this.underlayUi, show: true, page: 1, hasUnderlay: true };
    void idbPut(this.currentAptKey, this.ul);
    if (this.camMode !== 'topdown') this.setCamMode('topdown');
    else void this.ensureUnderlay(true);
    this.emit();
  }

  async resetUnderlay(): Promise<void> {
    this.invalidate();
    await idbDel(this.currentAptKey);
    this.cancelClickTools();
    await this.loadUnderlayForApt(this.currentAptKey);
  }

  toggleAlign(): void {
    if (this.clickTool === 'align') {
      this.cancelClickTools();
      return;
    }
    if (!this.underlayGroup.visible) {
      this.underlayUi = {
        ...this.underlayUi,
        status: 'Switch to Top-Down with a blueprint loaded, then press Align.',
        isError: true,
      };
      this.emit();
      return;
    }
    this.cancelClickTools();
    this.setClickTool('align');
    this.hint = ALIGN_STEPS[0];
    this.emit();
  }

  // ---------------- Internal helpers ----------------

  private mapPt(p: [number, number, number]): [number, number, number] {
    const px = (x: number) => (this.xf.mirrorX ? this.xf.axisW - x : x);
    return [px(p[0]), p[1], p[2]];
  }

  private computeView(apt: ApartmentDef): MappedView {
    const px = (x: number) => (this.xf.mirrorX ? this.xf.axisW - x : x);
    return {
      center: { x: px(apt.center.x), yp: apt.center.yp },
      dollhouseCam: this.mapPt(apt.dollhouseCam),
      fpsStart: this.mapPt(apt.fpsStart),
      topdownY: apt.topdownY,
      rooms: apt.rooms.map((r) => ({
        ...r,
        x: px(r.x),
        cam: this.mapPt(r.cam),
        look: this.mapPt(r.look),
      })),
    };
  }

  private updateSun(hour = this.sunHour): void {
    this.sunHour = hour;
    const { alt, az } = sunPosition(this.sunDate, hour);
    this.sunInfo = formatSunInfo(alt, az);

    const isSite = this.appMode === 'site';
    const cx = isSite ? SITE_CENTER.x : this.view ? this.view.center.x : 5;
    const cz = isSite ? SITE_CENTER.z : this.view ? pz(this.view.center.yp) : -8;
    if (isSite) this.sunLight.target.position.set(cx, 0, cz);

    const [dx, dy, dz] = sunDirectionVec(Math.max(alt, 2), az, this.xf.northDeg, isSite);
    const radius = isSite ? 320 : this.sunHasCtx ? 250 : 26;
    this.sunLight.position.set(cx + dx * radius, dy * radius, cz + dz * radius);

    const k = THREE.MathUtils.clamp(alt / 40, 0, 1);
    const dayFactor = THREE.MathUtils.clamp((alt + 5) / 35, 0, 1);
    this.sunLight.color.setHSL(0.08 + k * 0.04, 0.82 - k * 0.62, 0.68 + k * 0.28);
    this.sunLight.intensity = alt > 0 ? 0.65 + 1.55 * Math.sqrt(k) : 0;
    this.hemiLight.intensity = 0.14 + dayFactor * 0.36;
    // Physical Sky outputs HDR radiance (~10-25), so 0.02..0.08 gives crisp sky glints without washing out shadows!
    this.scene.environmentIntensity = 0.02 + dayFactor * 0.06;

    const showSkyDome = isSite || (this.camMode !== 'topdown' && this.sunHasCtx);
    const skyColor = this.skyCtrl.update(this.scene, [dx, dy, dz], alt, az, showSkyDome);
    (this.scene.background as THREE.Color).copy(skyColor);
    (this.scene.fog as THREE.Fog).color.copy(skyColor);
  }

  private scheduleSunHours(): void {
    if (this.sunHoursTimer) clearTimeout(this.sunHoursTimer);
    if (this.appMode !== 'apt' || !this.view) return;
    this.sunHoursTimer = setTimeout(() => {
      if (this.disposed || this.appMode !== 'apt' || !this.view) return;
      this.sunHours = this.sunCtx.computeSunHours(
        this.scene,
        this.view,
        this.xf,
        this.sunDate,
        this.archGroup,
        this.ceilingGroup,
      );
      this.emit();
    }, 80);
  }

  private useCamera(cam: THREE.Camera): void {
    this.activeCam = cam;
    this.controls.object = cam;
  }

  private updateOrthoFrustum(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);
    // Keep the full apartment width visible on narrow portrait phones (aspect < 1)
    const halfH = aspect < 1 ? (this.orthoSpan / 2) / Math.max(aspect, 0.52) : this.orthoSpan / 2;
    this.orthoCam.left = -halfH * aspect;
    this.orthoCam.right = halfH * aspect;
    this.orthoCam.top = halfH;
    this.orthoCam.bottom = -halfH;
    this.orthoCam.updateProjectionMatrix();
  }

  private updateFpsRotation(): void {
    this.camera.quaternion.setFromEuler(new THREE.Euler(this.fpsPitch, this.fpsYaw, 0, 'YXZ'));
  }

  private modeHintText(): string | null {
    const isTouch =
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 || 'ontouchstart' in window || navigator.maxTouchPoints > 0);
    const he = this.lang === 'he';
    if (this.appMode === 'site') {
      if (this.balconyView) {
        return he
          ? 'מבט מהמרפסת · גררו להביט סביב (180°) · גלגלת לזום · Esc ליציאה'
          : 'Balcony View · Drag to look around (180°) · Scroll to zoom · Esc to exit';
      }
      if (isTouch) {
        return he
          ? 'לחצו על בניין · אצבע לסיבוב · 2 אצבעות לזום/הזזה'
          : 'Tap a building · 1 finger to orbit · 2 fingers to zoom/pan';
      }
      return he ? SITE_HINT_HE : SITE_HINT_EN;
    }
    if (this.camMode === 'topdown') {
      if (isTouch) {
        return he
          ? 'מבט-על (צפון למעלה) · גרירה להזזה · צביטה לזום'
          : 'Top-Down plan view (north up) · Drag to pan · Pinch to zoom';
      }
      return he
        ? 'מבט-על (אורתוגרפי, צפון למעלה) · גרירה להזזה · גלגלת לזום'
        : 'Top-Down plan view (orthographic, north up) · Drag to pan, scroll to zoom';
    }
    if (this.camMode === 'fps') {
      if (isTouch) {
        return he
          ? 'מצב הליכה: ג׳ויסטיק לתנועה · גרירה למבט · צביטה או ± לזום'
          : 'Walk Mode: Joystick to move · Drag to look · Pinch or ± to zoom';
      }
      return he
        ? 'מצב הליכה: WASD / חצים לתנועה · גרירה למבט · גלגלת או ± לזום'
        : 'Walk Mode: WASD / Arrows to move · Drag to look · Scroll or ± to zoom';
    }
    if (this.appMode === 'floor') {
      return he
        ? 'קומה שלמה בתלת-ממד · לחצו על תווית דירה לכניסה · גרירה לסיבוב · גלגלת לזום'
        : 'Entire Floor 3D · Click any apartment label to enter it · Drag to orbit · Scroll to zoom';
    }
    return null;
  }

  private setClickTool(tool: ClickTool): void {
    this.clickTool = tool;
    if (tool === 'measure') {
      this.hint = 'Tape Measure Active: Click any 2 points on the floor to measure distance';
    } else if (!tool) {
      this.hint = this.modeHintText();
    }
    this.emit();
  }

  private cancelClickTools(): void {
    this.alignPts = [];
    clearGroup(this.alignMarkers);
    this.setClickTool(null);
  }

  private setSiteRendering(on: boolean): void {
    this.siteCtrl.group.visible = on;
    for (const g of [
      this.archGroup,
      this.furnitureGroup,
      this.ceilingGroup,
      this.measureGroup,
      this.groundMesh,
      this.sunCtx.group,
    ]) {
      g.visible = !on;
    }
    this.roomLabels.forEach((l) => {
      l.el.style.display = !on && this.layers.labels ? 'block' : 'none';
    });
    if (this.measureBadgeEl) this.measureBadgeEl.style.display = on ? 'none' : 'block';
    if (on) {
      this.gridHelper.visible = false;
      this.underlayGroup.visible = false;
    }
    // Raise camera.near in site mode (2.0 vs 0.08) for ~28× better depth-buffer precision (zero coastal Z-fighting!)
    this.camera.near = on ? 2.0 : 0.08;
    this.camera.far = on ? 7600 : this.aptDefaults.far;
    this.camera.updateProjectionMatrix();
    this.controls.minDistance = on ? 12 : this.aptDefaults.minDist;
    this.controls.maxDistance = on ? 2200 : this.aptDefaults.maxDist;
    const fog = this.scene.fog as THREE.Fog;
    fog.near = on ? 1750 : this.aptDefaults.fogNear;
    fog.far = on ? 5400 : this.aptDefaults.fogFar;
    const sc = this.sunLight.shadow.camera;
    const s = on ? 220 : this.aptDefaults.shadow;
    sc.left = -s;
    sc.right = s;
    sc.top = s;
    sc.bottom = -s;
    sc.far = on ? 900 : this.aptDefaults.shadowFar;
    sc.updateProjectionMatrix();
  }

  private buildSiteLabels(): void {
    this.bldLabels = this.siteCtrl.labels.map(({ b, pos }) => {
      const el = document.createElement('div');
      el.className = 'bld-label';
      el.dataset.bldg = b.id;
      el.addEventListener('click', () => {
        if (this.appMode === 'site') this.callbacks.onSitePickBuilding(b.id, null);
      });
      this.labelsLayer.appendChild(el);
      return { b, el, pos, w: 62, h: 22 };
    });

    this.roadLabels = this.siteCtrl.roadLabels.map(({ def, pos }) => {
      const el = document.createElement('div');
      el.className = `site-road-label kind-${def.kind}${def.id.startsWith('plan-num:') ? ' plan-num' : ''}`;
      el.dataset.roadId = def.id;
      if (def.color) el.style.borderColor = def.color;
      this.labelsLayer.appendChild(el);
      return { def, el, pos, w: 120, h: 22 };
    });
    this.updateRoadLabelContent();
  }

  private updateRoadLabelContent(): void {
    for (const r of this.roadLabels) {
      const text = this.lang === 'he' ? r.def.he : r.def.en;
      if (r.def.routeNum) {
        const blue = r.def.routeNum === '2' ? ' blue' : '';
        r.el.innerHTML = `<span class="road-shield${blue}">${r.def.routeNum}</span><span>${text}</span>`;
      } else {
        r.el.textContent = text;
      }
      // Cache measured dimensions once per language switch (zero per-frame layout thrashing!)
      r.w = r.el.offsetWidth || Math.max(88, text.length * 7.2 + (r.def.routeNum ? 38 : 20));
      r.h = r.el.offsetHeight || 22;
    }
  }

  private updateSiteLabelContent(): void {
    const f = this.currentFilters;
    const allowed = this.allowedUnitIds;
    const filtered = (f ? isFiltered(f) : false) || allowed !== null;
    for (const l of this.bldLabels) {
      const n = f
        ? UNITS.filter(
            (u) => u.b === l.b.id && matchesFilters(u, f) && (allowed === null || allowed.has(u.id)),
          ).length
        : 0;
      l.el.innerHTML = `${l.b.id}<small>${filtered ? n : l.b.plot}</small>`;
      l.el.title = `Building ${l.b.id} · plot ${l.b.plot} · ${n} matching apartments`;
      l.el.classList.toggle('on', this.selectedBuilding === l.b.id);
      l.el.classList.toggle('none', filtered && !n);
      l.w = l.el.offsetWidth || 62;
      l.h = l.el.offsetHeight || 22;
    }
  }

  private flyTo(target: THREE.Vector3, dir: THREE.Vector3, dist: number): void {
    const pos = target.clone().addScaledVector(dir, dist);
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const leftPx = w > 900 && !this.presentation ? 400 : 0;
    const rightPx = !this.rightPanelOpen || w <= 900 ? 0 : 355;
    const worldPerPx = (2 * dist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))) / Math.max(1, h);
    const viewDir = dir.clone().negate();
    const right = new THREE.Vector3().crossVectors(viewDir, new THREE.Vector3(0, 1, 0)).normalize();
    const shift = right.multiplyScalar(-((leftPx - rightPx) / 2) * worldPerPx);
    // On mobile portrait, shift target down when the bottom details sheet is open so the building sits cleanly in the top half
    if (w < 768 && this.rightPanelOpen) {
      const camUp = new THREE.Vector3().crossVectors(right, viewDir).normalize();
      shift.addScaledVector(camUp, -h * 0.22 * worldPerPx);
    }
    this.animGoal = { pos: pos.add(shift), target: target.clone().add(shift) };
  }

  // ---------------- Underlay internals ----------------

  private defaultUnderlay(aptId: string): StoredUnderlay | null {
    const { apt, variant } = resolveUnitKey(APARTMENTS, aptId);
    const bp = variant?.blueprint ?? apt?.blueprint;
    if (!bp) return null;
    return {
      source: { kind: 'url', url: bp.url, name: bp.url.split('/').pop() ?? bp.url, page: bp.page ?? 1 },
      xf: bp.xf ? { ...bp.xf } : null,
      opacity: 0.65,
      onTop: true,
    };
  }

  private applyUnderlayMaterial(): void {
    this.matUnderlay.opacity = this.underlayUi.opacity;
    this.matUnderlay.depthTest = !this.underlayUi.onTop;
    this.matUnderlay.needsUpdate = true;
  }

  private applyUnderlayXf(): void {
    if (!this.ul?.xf) return;
    this.underlayGroup.position.set(this.ul.xf.x, 0.045, this.ul.xf.z);
    this.underlayGroup.rotation.y = this.ul.xf.rot;
    this.underlayGroup.scale.set(this.ul.xf.scale, 1, this.ul.xf.scale);
  }

  private updateUnderlayVisibility(): void {
    this.underlayGroup.visible =
      this.appMode === 'apt' &&
      this.camMode === 'topdown' &&
      this.underlayUi.show &&
      Boolean(this.underlayMesh) &&
      Boolean(this.ulLoadedKey?.startsWith(`${this.currentAptKey}|`));
  }

  private unloadUnderlay(): void {
    if (this.underlayMesh) {
      this.underlayGroup.remove(this.underlayMesh);
      this.underlayMesh.geometry.dispose();
      this.underlayMesh = null;
    }
    if (this.matUnderlay.map) {
      this.matUnderlay.map.dispose();
      this.matUnderlay.map = null;
    }
    this.ulLoadedKey = null;
    this.updateUnderlayVisibility();
  }

  private async ensureUnderlay(force = false): Promise<void> {
    this.updateUnderlayVisibility();
    if (this.appMode !== 'apt' || this.camMode !== 'topdown' || !this.underlayUi.show || !this.ul) return;
    const key = `${this.currentAptKey}|${sourceKey(this.ul.source)}`;
    if (!force && key === this.ulLoadedKey) return;
    const token = ++this.ulToken;
    const aptAtStart = this.currentAptKey;
    this.underlayUi = {
      ...this.underlayUi,
      status: `Loading ${this.ul.source.name} (page ${this.ul.source.page})…`,
      isError: false,
    };
    this.emit();

    try {
      const { canvas, pageCount } = await rasterizeUnderlay(
        this.ul.source,
        this.renderer.capabilities.maxTextureSize,
      );
      if (this.disposed || token !== this.ulToken || aptAtStart !== this.currentAptKey) return;
      this.unloadUnderlay();
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
      this.matUnderlay.map = tex;
      this.applyUnderlayMaterial();
      this.underlayMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(UL_W0, (UL_W0 * canvas.height) / canvas.width),
        this.matUnderlay,
      );
      this.underlayMesh.rotation.x = -Math.PI / 2;
      this.underlayMesh.renderOrder = 10;
      this.underlayGroup.add(this.underlayMesh);
      if (!this.ul.xf && this.view) {
        // Official developer sheets are drawn north-up, so rotate by -northDeg to align with the plan frame
        this.ul.xf = {
          x: this.view.center.x,
          z: pz(this.view.center.yp),
          rot: -THREE.MathUtils.degToRad(this.xf.northDeg),
          scale: 1,
        };
      }
      this.applyUnderlayXf();
      this.ulLoadedKey = key;
      this.underlayUi = {
        ...this.underlayUi,
        pageCount,
        status: `${this.ul.source.name} · page ${this.ul.source.page}/${pageCount}. Use Align to fit it to the model.`,
        isError: false,
      };
      this.updateUnderlayVisibility();
      this.emit();
    } catch (err) {
      if (this.disposed || token !== this.ulToken) return;
      const msg = err instanceof Error ? err.message : String(err);
      this.underlayUi = { ...this.underlayUi, status: msg, isError: !msg.includes('public demo') };
      this.emit();
    }
  }

  private async loadUnderlayForApt(aptId: string): Promise<void> {
    this.unloadUnderlay();
    const saved = await idbGet(aptId);
    if (this.disposed || aptId !== this.currentAptKey) return;
    this.ul = saved ?? this.defaultUnderlay(aptId);
    this.underlayUi = {
      ...this.underlayUi,
      page: this.ul ? this.ul.source.page : 1,
      opacity: this.ul ? this.ul.opacity : 0.65,
      onTop: this.ul ? this.ul.onTop : true,
      hasUnderlay: Boolean(this.ul),
      status: this.ul
        ? `${this.ul.source.name} · page ${this.ul.source.page} — shown in Top-Down view.`
        : 'No blueprint set for this apartment. Choose a PDF or image.',
      isError: false,
    };
    this.applyUnderlayMaterial();
    this.emit();
    void this.ensureUnderlay();
  }

  // ---------------- Pointer / keyboard events ----------------

  private pickFloor(e: MouseEvent): THREE.Vector3 | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(this.pointerNDC, this.activeCam);
    const hit = new THREE.Vector3();
    return this.raycaster.ray.intersectPlane(this.floorPlane, hit) ? hit : null;
  }

  private pickSlab(e: MouseEvent): SiteSlabUserData | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.siteCtrl.slabs, false);
    const hit =
      hits.find((h) => ((h.object as THREE.Mesh).material as THREE.MeshStandardMaterial).opacity === 1) ??
      hits[0];
    return hit ? (hit.object.userData as SiteSlabUserData) : null;
  }

  private onMeasureClick(hit: THREE.Vector3): void {
    if (this.measurePoints.length >= 2) this.clearMeasure();
    this.measurePoints.push(hit.clone());
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), this.matMeasureDot);
    dot.position.copy(hit).setY(0.06);
    this.measureGroup.add(dot);

    if (this.measurePoints.length === 2) {
      const [p1, p2] = this.measurePoints;
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        p1.clone().setY(0.06),
        p2.clone().setY(0.06),
      ]);
      this.measureGroup.add(new THREE.Line(lineGeo, this.matMeasureLine));
      const dist = p1.distanceTo(p2).toFixed(2);
      this.measureReadout = `${dist} m`;
      this.measureMidpoint = p1.clone().add(p2).multiplyScalar(0.5).setY(0.25);

      const badge = document.createElement('div');
      badge.className = 'measure-badge';
      badge.textContent = `${dist} m`;
      this.labelsLayer.appendChild(badge);
      this.measureBadgeEl = badge;
      this.emit();
    }
  }

  private onAlignClick(hit: THREE.Vector3): void {
    this.alignPts.push(new THREE.Vector2(hit.x, hit.z));
    const isBp = this.alignPts.length % 2 === 1;
    const marker = new THREE.Mesh(
      new THREE.RingGeometry(0.06, 0.12, 24),
      isBp ? this.matAlignBp : this.matAlignModel,
    );
    marker.rotation.x = -Math.PI / 2;
    marker.position.set(hit.x, 0.1, hit.z);
    marker.renderOrder = 20;
    this.alignMarkers.add(marker);

    if (this.alignPts.length < 4) {
      this.hint = ALIGN_STEPS[this.alignPts.length];
      this.emit();
      return;
    }

    if (!this.ul?.xf) {
      this.cancelClickTools();
      return;
    }

    const [b1, m1, b2, m2] = this.alignPts;
    const db = b2.clone().sub(b1);
    const dm = m2.clone().sub(m1);
    const den = db.lengthSq();
    if (den < 0.04 || dm.lengthSq() < 0.04) {
      this.cancelClickTools();
      this.underlayUi = {
        ...this.underlayUi,
        status: 'Align points were too close together — try again with points further apart.',
        isError: true,
      };
      this.emit();
      return;
    }

    let ar = (dm.x * db.x + dm.y * db.y) / den;
    let ai = (dm.y * db.x - dm.x * db.y) / den;
    const k = Math.hypot(ar, ai);
    let newRot = this.ul.xf.rot - Math.atan2(ai, ar);
    const quarter = Math.PI / 2;
    const snapped = Math.round(newRot / quarter) * quarter;
    if (Math.abs(newRot - snapped) < THREE.MathUtils.degToRad(2)) {
      const theta = this.ul.xf.rot - snapped;
      ar = k * Math.cos(theta);
      ai = k * Math.sin(theta);
      newRot = snapped;
    }
    const mul = (v: THREE.Vector2) => new THREE.Vector2(ar * v.x - ai * v.y, ar * v.y + ai * v.x);
    const bMid = b1.clone().add(b2).multiplyScalar(0.5);
    const mMid = m1.clone().add(m2).multiplyScalar(0.5);
    const c = mMid.sub(mul(bMid));
    const p = mul(new THREE.Vector2(this.ul.xf.x, this.ul.xf.z)).add(c);
    this.ul.xf = { x: p.x, z: p.y, rot: newRot, scale: this.ul.xf.scale * k };
    this.applyUnderlayXf();
    void idbPut(this.currentAptKey, this.ul);
    this.cancelClickTools();
    this.underlayUi = {
      ...this.underlayUi,
      status: `Aligned (×${k.toFixed(3)}, rotated ${THREE.MathUtils.radToDeg(Math.atan2(ai, ar)).toFixed(1)}° cw). Saved for ${this.currentAptKey}.`,
      isError: false,
    };
    console.info(`[underlay] ${this.currentAptKey} xf =`, JSON.stringify(this.ul.xf));
    this.emit();
  }

  private readonly onKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('input, select, textarea, button')) return;
    this.keys[e.code] = true;
    if (this.appMode === 'site' && this.balconyView) {
      // Esc is handled by the React app (App.tsx) so it is never processed twice
      if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') {
        e.preventDefault();
        this.adjustBalconyZoom(-5);
      } else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        this.adjustBalconyZoom(5);
      } else if (e.key === '0') {
        this.resetBalconyLook();
      }
      return;
    }
    if (this.appMode !== 'site' && this.camMode === 'fps') {
      if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') {
        e.preventDefault();
        this.adjustFpsZoom(-5);
      } else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        this.adjustFpsZoom(5);
      } else if (e.key === '0') {
        this.setFpsFov(DEFAULT_FPS_FOV);
      }
    }
  };

  private readonly onWheel = (e: WheelEvent) => {
    this.invalidate(false);
    if (this.appMode === 'site' && this.balconyView) {
      e.preventDefault();
      this.adjustBalconyZoom(Math.sign(e.deltaY) * 3);
      return;
    }
    if (this.appMode !== 'site' && this.camMode === 'fps') {
      e.preventDefault();
      this.adjustFpsZoom(Math.sign(e.deltaY) * 3);
    }
  };

  private readonly onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private readonly onBlur = () => {
    for (const k of Object.keys(this.keys)) this.keys[k] = false;
    this.joyMove.forward = 0;
    this.joyMove.right = 0;
    this.isDraggingFps = false;
    this.activeLookPointerId = null;
    this.activeTouchPointers.clear();
    this.pinchStartDist = 0;
  };

  private readonly onPointerDown = (e: PointerEvent) => {
    this.invalidate(false);
    this.downPos = { x: e.clientX, y: e.clientY };
    if (this.clickTool) return;
    const isLookMode =
      (this.appMode !== 'site' && this.camMode === 'fps') ||
      (this.appMode === 'site' && this.balconyView !== null);
    if (isLookMode) {
      if (e.pointerType === 'touch') {
        this.activeTouchPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this.activeTouchPointers.size === 2) {
          const pts = [...this.activeTouchPointers.values()];
          this.pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          this.pinchStartFov = this.balconyView ? this.balconyFov : this.fpsFov;
          this.isDraggingFps = false;
          this.activeLookPointerId = null;
          return;
        }
      }
      if (this.activeLookPointerId === null) {
        this.isDraggingFps = true;
        this.activeLookPointerId = e.pointerId;
        this.lastPointer = { x: e.clientX, y: e.clientY };
        if (this.balconyView) this.renderer.domElement.style.cursor = 'grabbing';
      }
    }
  };

  private readonly onWindowPointerMove = (e: PointerEvent) => {
    const isLookMode =
      (this.appMode !== 'site' && this.camMode === 'fps') ||
      (this.appMode === 'site' && this.balconyView !== null);
    if (isLookMode) {
      if (this.activeTouchPointers.has(e.pointerId)) {
        this.activeTouchPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this.activeTouchPointers.size === 2 && this.pinchStartDist > 10) {
          const pts = [...this.activeTouchPointers.values()];
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          const ratio = this.pinchStartDist / Math.max(10, dist);
          if (this.balconyView) this.setBalconyFov(this.pinchStartFov * ratio);
          else this.setFpsFov(this.pinchStartFov * ratio);
          return;
        }
      }
      if (this.isDraggingFps && e.pointerId === this.activeLookPointerId) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.lastPointer = { x: e.clientX, y: e.clientY };
        if (this.balconyView) {
          this.balconyYawOffset = THREE.MathUtils.clamp(this.balconyYawOffset + dx * 0.0042, -1.65, 1.65);
          this.balconyPitch = THREE.MathUtils.clamp(this.balconyPitch + dy * 0.0042, -0.85, 0.65);
          this.updateBalconyRotation();
        } else {
          this.fpsYaw -= dx * 0.0045;
          this.fpsPitch = Math.max(-1.1, Math.min(1.1, this.fpsPitch - dy * 0.0045));
          this.updateFpsRotation();
        }
      }
    }
  };

  private readonly onWindowPointerUp = (e: PointerEvent) => {
    this.activeTouchPointers.delete(e.pointerId);
    if (this.activeTouchPointers.size < 2) this.pinchStartDist = 0;
    if (e.pointerId === this.activeLookPointerId) {
      this.isDraggingFps = false;
      this.activeLookPointerId = null;
      if (this.balconyView) this.renderer.domElement.style.cursor = 'grab';
    }
  };

  private readonly onCanvasClick = (e: MouseEvent) => {
    if (this.downPos && Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y) > 5) return;
    if (this.appMode === 'site') {
      if (this.balconyView) return;
      const s = this.pickSlab(e);
      if (!s) return;
      const fu = (UNITS_ON[`${s.b}|${s.f}`] ?? []).filter(
        (u) =>
          (this.currentFilters ? matchesFilters(u, this.currentFilters) : true) &&
          (this.allowedUnitIds === null || this.allowedUnitIds.has(u.id)),
      );
      if (fu.length === 1) this.callbacks.onSitePickUnit(fu[0].id);
      else this.callbacks.onSitePickBuilding(s.b, s.f);
      return;
    }
    if (this.appMode === 'floor' && !this.clickTool && this.camMode !== 'fps') {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointerNDC.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      this.raycaster.setFromCamera(this.pointerNDC, this.activeCam);
      const hits = this.raycaster.intersectObjects(this.floorPickMeshes, false);
      const uid = hits[0]?.object.userData?.floorUnitId as string | undefined;
      if (uid && this.callbacks.onFloorPickUnit) {
        this.callbacks.onFloorPickUnit(uid);
        return;
      }
    }
    if (!this.clickTool) return;
    const hit = this.pickFloor(e);
    if (!hit) return;
    if (this.clickTool === 'measure') this.onMeasureClick(hit);
    else if (this.clickTool === 'align') this.onAlignClick(hit);
  };

  private readonly onCanvasPointerMove = (e: PointerEvent) => {
    if (this.appMode !== 'site' || this.balconyView || this.hoverPending || e.buttons) return;
    this.hoverPending = true;
    requestAnimationFrame(() => {
      this.hoverPending = false;
      if (this.disposed || this.appMode !== 'site') return;
      const s = this.pickSlab(e);
      this.renderer.domElement.style.cursor = s ? 'pointer' : '';
      const nextHint = !s
        ? this.modeHintText()
        : (() => {
            const fu = (UNITS_ON[`${s.b}|${s.f}`] ?? []).slice().sort((a, b) => a.apt - b.apt);
            return (
              `${s.b} · ${floorName(s.f)} · ` +
              (fu.length
                ? fu.map((u) => `apt ${u.apt}: ${u.rooms} rooms`).join(' · ')
                : 'lobby / no apartments')
            );
          })();
      if (nextHint !== this.hint) {
        this.hint = nextHint;
        this.emit();
      }
    });
  };

  private readonly onResize = () => {
    this.invalidate();
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.updateOrthoFrustum();
    this.renderer.setSize(w, h);
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('pointermove', this.onWindowPointerMove);
    window.addEventListener('pointerup', this.onWindowPointerUp);
    window.addEventListener('pointercancel', this.onWindowPointerUp);
    window.addEventListener('resize', this.onResize);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.addEventListener('click', this.onCanvasClick);
    this.renderer.domElement.addEventListener('pointermove', this.onCanvasPointerMove);
    this.renderer.domElement.addEventListener('wheel', this.onWheel, { passive: false });
  }

  private projectToScreen(vec3: THREE.Vector3): { x: number; y: number; visible: boolean } {
    this.tmpVec.copy(vec3).project(this.activeCam);
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    return {
      x: (this.tmpVec.x * 0.5 + 0.5) * w,
      y: (-this.tmpVec.y * 0.5 + 0.5) * h,
      visible: this.tmpVec.z < 1,
    };
  }

  /** Pause / resume rendering while an opaque page covers the 3D canvas (saves GPU & battery). */
  setSuspended(suspended: boolean): void {
    this.suspended = suspended;
    if (!suspended) this.lastFrameMs = typeof performance !== 'undefined' ? performance.now() : this.lastFrameMs;
    if (!suspended) this.invalidate();
  }

  private readonly animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);
    if (this.suspended) return;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : this.lastFrameMs + 16;
    const dt = Math.min(Math.max((nowMs - this.lastFrameMs) / 1000, 0), 0.05);
    this.lastFrameMs = nowMs;

    if (this.animGoal && (this.appMode === 'site' || this.camMode !== 'fps') && !this.balconyView) {
      this.camera.position.lerp(this.animGoal.pos, 0.09);
      this.controls.target.lerp(this.animGoal.target, 0.09);
      if (this.camera.position.distanceTo(this.animGoal.pos) < 0.05) this.animGoal = null;
    }

    if (this.appMode !== 'site' && this.camMode === 'fps') {
      const speed = 3.2 * dt;
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
      right.y = 0;
      right.normalize();

      const moveF =
        (this.keys.KeyW || this.keys.ArrowUp ? 1 : 0) -
        (this.keys.KeyS || this.keys.ArrowDown ? 1 : 0) +
        this.joyMove.forward;
      const moveR =
        (this.keys.KeyD || this.keys.ArrowRight ? 1 : 0) -
        (this.keys.KeyA || this.keys.ArrowLeft ? 1 : 0) +
        this.joyMove.right;
      if (moveF !== 0) this.camera.position.addScaledVector(forward, speed * THREE.MathUtils.clamp(moveF, -1, 1));
      if (moveR !== 0) this.camera.position.addScaledVector(right, speed * THREE.MathUtils.clamp(moveR, -1, 1));
      this.camera.position.y = 1.6;
    } else if (!this.balconyView) {
      this.controls.update();
    }

    if (this.cameraChanged()) this.needsRender = true;
    if (!this.needsRender && nowMs - this.lastRenderMs < IDLE_FRAME_MS) return;

    if (this.compassDialEl) {
      const northRad = THREE.MathUtils.degToRad(this.appMode === 'site' ? 0 : this.xf.northDeg);
      let heading = northRad;
      if (this.appMode === 'site' || this.camMode !== 'topdown') {
        this.activeCam.getWorldDirection(this.tmpDir);
        heading = Math.atan2(this.tmpDir.x, -this.tmpDir.z);
      }
      const target = northRad - heading;
      if (this.compassRad === null) {
        this.compassRad = target;
      } else {
        const delta = THREE.MathUtils.euclideanModulo(target - this.compassRad + Math.PI, Math.PI * 2) - Math.PI;
        this.compassRad += delta;
      }
      this.compassDialEl.style.transform = `rotate(${this.compassRad}rad)`;
    }

    if (this.appMode === 'site') {
      this.siteCtrl.update(dt);
      const camPos = this.activeCam.position;
      const vw = this.container.clientWidth || window.innerWidth;
      const vh = this.container.clientHeight || window.innerHeight;
      // Keep labels strictly inside the unobstructed 3D canvas area (never behind left sidebar, right panel, or clipped at edges!)
      const minX = vw >= 768 && !this.presentation ? 414 : 10;
      const maxX = !this.balconyView && this.rightPanelOpen && vw >= 900 ? vw - 368 : vw - 10;
      const minY = this.balconyView ? 112 : vw >= 768 ? 14 : 62;
      const maxY = this.presentation ? vh - 10 : vh - 52;
      const placed: { x1: number; y1: number; x2: number; y2: number }[] = [];
      const overlapsPlaced = (x1: number, y1: number, x2: number, y2: number, pad = 5): boolean => {
        for (const r of placed) {
          if (x1 - pad < r.x2 && x2 + pad > r.x1 && y1 - pad < r.y2 && y2 + pad > r.y1) return true;
        }
        return false;
      };

      const siteDist = Math.hypot(camPos.x - SITE_CENTER.x, camPos.y, camPos.z - SITE_CENTER.z);
      // 1. Place highest-priority golden building badges (selected first; fade out neatly when zoomed > 860m out to coast)
      const orderedBlds = this.selectedBuilding
        ? [...this.bldLabels].sort((a, b) => (a.b.id === this.selectedBuilding ? -1 : b.b.id === this.selectedBuilding ? 1 : 0))
        : this.bldLabels;

      for (const l of orderedBlds) {
        if (this.balconyView && l.b.id === this.balconyView.buildingId) {
          l.el.style.display = 'none';
          continue;
        }
        if (siteDist > 860 && l.b.id !== this.selectedBuilding) {
          l.el.style.display = 'none';
          continue;
        }
        const p = this.projectToScreen(l.pos);
        const w = l.w;
        const h = l.h;
        const x1 = p.x - w / 2;
        const x2 = p.x + w / 2;
        const y1 = p.y - h;
        const y2 = p.y;
        const inSafeView = p.visible && x1 >= minX && x2 <= maxX && y1 >= minY && y2 <= maxY;
        if (!inSafeView || (siteDist > 420 && overlapsPlaced(x1, y1, x2, y2, 3))) {
          l.el.style.display = 'none';
          continue;
        }
        l.el.style.display = '';
        l.el.style.left = `${p.x}px`;
        l.el.style.top = `${p.y}px`;
        placed.push({ x1, y1, x2, y2 });
      }

      // 2. Place road, highway, landmark & parking labels in strict priority order with collision culling
      const kindRank: Record<SiteRoadLabelDef['kind'], number> = {
        plot: 0,
        highway: 1,
        landmark: 2,
        street: 3,
        parking: 4,
      };
      const showPlots = this.siteCtrl.getShowPlotMarks();
      if (!this.showRoadLabels && !showPlots) {
        for (const r of this.roadLabels) r.el.style.display = 'none';
      } else {
        const showParking = this.siteCtrl.getShowParking();
        // Zoning-plan facility labels (ids 'plan:…') come right after the residential plot numbers and may be culled
        const rank = (d: SiteRoadLabelDef) =>
          kindRank[d.kind] + (d.id.startsWith('plan:') ? 0.5 : d.id.startsWith('plan-num:') ? 0.7 : 0);
        const orderedRoads = [...this.roadLabels].sort((a, b) => rank(a.def) - rank(b.def));
        for (const r of orderedRoads) {
          if (
            (r.def.kind === 'parking' && !showParking) ||
            (r.def.kind === 'plot' ? !showPlots : !this.showRoadLabels)
          ) {
            r.el.style.display = 'none';
            continue;
          }
          const dist = camPos.distanceTo(r.pos);
          const minD = r.def.minDist ?? 0;
          const maxD = r.def.maxDist ?? 2200;
          if (dist < minD || dist > maxD) {
            r.el.style.display = 'none';
            continue;
          }
          const p = this.projectToScreen(r.pos);
          if (!p.visible) {
            r.el.style.display = 'none';
            continue;
          }
          const w = r.w;
          const h = r.h;
          const x1 = p.x - w / 2;
          const x2 = p.x + w / 2;
          const y1 = p.y - h / 2;
          const y2 = p.y + h / 2;
          const inSafeView = x1 >= minX && x2 <= maxX && y1 >= minY && y2 <= maxY;
          // Residential plot numbers are never culled: each one marks its own plot
          const cullable = r.def.kind !== 'plot' || r.def.id.startsWith('plan');
          if (!inSafeView || (cullable && overlapsPlaced(x1, y1, x2, y2, 6))) {
            r.el.style.display = 'none';
            continue;
          }
          r.el.style.display = '';
          r.el.style.left = `${p.x}px`;
          r.el.style.top = `${p.y}px`;
          placed.push({ x1, y1, x2, y2 });
        }
      }
    } else if (this.layers.labels) {
      for (const item of this.roomLabels) {
        const p = this.projectToScreen(item.pos);
        if (p.visible) {
          item.el.style.left = `${p.x}px`;
          item.el.style.top = `${p.y}px`;
          item.el.style.opacity = '1';
        } else {
          item.el.style.opacity = '0';
        }
      }
    }

    if (this.measureBadgeEl && this.measureMidpoint && this.appMode !== 'site') {
      const p = this.projectToScreen(this.measureMidpoint);
      this.measureBadgeEl.style.left = `${p.x}px`;
      this.measureBadgeEl.style.top = `${p.y}px`;
      this.measureBadgeEl.style.display = p.visible ? 'block' : 'none';
    }

    // Low-power mode: cap at ~8 fps so the main thread stays responsive to input
    if (this.lowPower && nowMs - this.lastRenderMs < 120) return;
    this.lastRenderMs = nowMs;
    this.needsRender = false;
    if (this.renderer.shadowMap.enabled && (this.needsShadow || nowMs - this.lastShadowMs >= SHADOW_REFRESH_MS)) {
      this.renderer.shadowMap.needsUpdate = true;
      this.needsShadow = false;
      this.lastShadowMs = nowMs;
    }
    this.renderer.render(this.scene, this.activeCam);
    this.rememberCamera();
  };

  /**
   * Requests a redraw on the next animation frame. Call it after any change to the scene that
   * the camera check in animate() cannot see; `shadows = false` skips the shadow-map refresh
   * (camera-only changes never move shadows).
   */
  invalidate(shadows = true): void {
    this.needsRender = true;
    if (shadows) this.needsShadow = true;
  }

  private cameraChanged(): boolean {
    const cam = this.activeCam;
    return (
      cam !== this.lastRenderedCam ||
      cam.position.distanceToSquared(this.lastCamPos) > 1e-10 ||
      Math.abs(cam.quaternion.dot(this.lastCamQuat)) < 1 - 1e-10 ||
      !cam.projectionMatrix.equals(this.lastCamProj)
    );
  }

  private rememberCamera(): void {
    const cam = this.activeCam;
    this.lastRenderedCam = cam;
    this.lastCamPos.copy(cam.position);
    this.lastCamQuat.copy(cam.quaternion);
    this.lastCamProj.copy(cam.projectionMatrix);
  }

  private emit(): void {
    this.invalidate();
    this.callbacks.onSnapshot({
      appMode: this.appMode,
      camMode: this.camMode,
      currentAptKey: this.currentAptKey,
      floorInfo: this.floorInfo,
      balconyView: this.balconyView,
      fpsFov: this.fpsFov,
      showNeighbors: this.siteCtrl.getShowNeighbors(),
      showParking: this.siteCtrl.getShowParking(),
      showRoadLabels: this.showRoadLabels,
      showPlotMarks: this.siteCtrl.getShowPlotMarks(),
      mapLayer: this.siteCtrl.getMapLayer(),
      clickTool: this.clickTool,
      hint: this.hint,
      measureReadout: this.measureReadout,
      sunDate: this.sunDate,
      sunHour: this.sunHour,
      sunRise: this.sunRise,
      sunSet: this.sunSet,
      sunInfo: this.sunInfo,
      sunHours: this.sunHours,
      underlay: { ...this.underlayUi },
      layers: { ...this.layers },
    });
  }

  getSnapshot(): EngineSnapshot {
    return {
      appMode: this.appMode,
      camMode: this.camMode,
      currentAptKey: this.currentAptKey,
      floorInfo: this.floorInfo,
      balconyView: this.balconyView,
      fpsFov: this.fpsFov,
      showNeighbors: this.siteCtrl.getShowNeighbors(),
      showParking: this.siteCtrl.getShowParking(),
      showRoadLabels: this.showRoadLabels,
      showPlotMarks: this.siteCtrl.getShowPlotMarks(),
      mapLayer: this.siteCtrl.getMapLayer(),
      clickTool: this.clickTool,
      hint: this.hint,
      measureReadout: this.measureReadout,
      sunDate: this.sunDate,
      sunHour: this.sunHour,
      sunRise: this.sunRise,
      sunSet: this.sunSet,
      sunInfo: this.sunInfo,
      sunHours: this.sunHours,
      underlay: { ...this.underlayUi },
      layers: { ...this.layers },
    };
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    if (this.sunHoursTimer) clearTimeout(this.sunHoursTimer);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('pointermove', this.onWindowPointerMove);
    window.removeEventListener('pointerup', this.onWindowPointerUp);
    window.removeEventListener('pointercancel', this.onWindowPointerUp);
    window.removeEventListener('resize', this.onResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.removeEventListener('click', this.onCanvasClick);
    this.renderer.domElement.removeEventListener('pointermove', this.onCanvasPointerMove);
    this.renderer.domElement.removeEventListener('wheel', this.onWheel);

    clearGroup(this.archGroup);
    clearGroup(this.furnitureGroup);
    clearGroup(this.ceilingGroup);
    clearGroup(this.measureGroup);
    clearGroup(this.alignMarkers);
    this.unloadUnderlay();
    this.roomLabels.forEach((l) => l.el.remove());
    this.bldLabels.forEach((l) => l.el.remove());
    this.roadLabels.forEach((r) => r.el.remove());
    this.measureBadgeEl?.remove();
    this.siteCtrl.dispose();
    this.sunCtx.dispose();
    this.skyCtrl.dispose(this.scene);
    this.mats.dispose();
    this.matMeasureDot.dispose();
    this.matMeasureLine.dispose();
    this.matAlignBp.dispose();
    this.matAlignModel.dispose();
    this.matUnderlay.dispose();
    this.groundMesh.geometry.dispose();
    (this.groundMesh.material as THREE.Material).dispose();
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

export { computeBalconyBearing, resolveUnitKey };
