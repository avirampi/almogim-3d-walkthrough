import type { BuilderApi, MaterialPalette } from '../engine/builders';
import type { SiteMapLayer } from '../engine/mapTileLayers';

export interface PlanTransform {
  mirrorX?: boolean;
  axisW?: number;
  northDeg?: number;
}

export interface UnderlayTransform {
  x: number;
  z: number;
  rot: number;
  scale: number;
}

export interface BlueprintConfig {
  url: string;
  page?: number;
  xf?: UnderlayTransform;
}

export interface VariantDef {
  id: string;
  label: string;
  file?: string;
  blueprint?: BlueprintConfig;
  transform?: PlanTransform;
}

export interface RoomMeta {
  id: string;
  name: string;
  dim: string;
  x: number;
  yp: number;
  cam: [number, number, number];
  look: [number, number, number];
  quick: boolean;
}

export interface ApartmentDef {
  title: string;
  subtitle: string;
  transform: Required<PlanTransform>;
  balconyDir: number;
  blueprint?: BlueprintConfig;
  variants?: VariantDef[];
  center: { x: number; yp: number };
  dollhouseCam: [number, number, number];
  topdownY: number;
  fpsStart: [number, number, number];
  rooms: RoomMeta[];
  build: (b: BuilderApi, m: MaterialPalette) => void;
}

export interface ResolvedUnit {
  baseId: string;
  apt: ApartmentDef | undefined;
  variant: VariantDef | null;
  key: string;
}

export interface MappedView {
  center: { x: number; yp: number };
  dollhouseCam: [number, number, number];
  fpsStart: [number, number, number];
  topdownY: number;
  rooms: RoomMeta[];
}

export type AppMode = 'site' | 'apt' | 'floor';
export type CameraMode = 'dollhouse' | 'topdown' | 'fps';
export type ClickTool = 'measure' | 'align' | null;

export interface FloorUnitSummary {
  id: string;
  apt: number;
  rooms: number;
  type: string;
  hasModel: boolean;
}

export interface FloorViewInfo {
  buildingId: string;
  floor: number;
  units: FloorUnitSummary[];
}

export interface SunSpotReport {
  name: string;
  todayHours: number;
  samples: (0 | 1 | 2)[];
  seasons: { label: string; hours: number }[];
}

export interface SunHoursReport {
  dateISO: string;
  spots: SunSpotReport[];
  contextNote: string;
}

export interface UnderlayUiState {
  show: boolean;
  page: number;
  pageCount: number;
  opacity: number;
  onTop: boolean;
  status: string;
  isError: boolean;
  hasUnderlay: boolean;
}

export interface BalconyViewInfo {
  unitId: string;
  buildingId: string;
  floor: number;
  apt: number;
  bearingDeg: number;
  fov: number;
}

export interface EngineSnapshot {
  appMode: AppMode;
  camMode: CameraMode;
  currentAptKey: string;
  floorInfo: FloorViewInfo | null;
  balconyView: BalconyViewInfo | null;
  fpsFov: number;
  showNeighbors: boolean;
  showParking: boolean;
  showRoadLabels: boolean;
  /** Plot outlines and every plot number of zoning plan 304-0086512. */
  showPlotMarks: boolean;
  mapLayer: SiteMapLayer;
  clickTool: ClickTool;
  hint: string | null;
  measureReadout: string;
  sunDate: string;
  sunHour: number;
  sunRise: string;
  sunSet: string;
  sunInfo: string;
  sunHours: SunHoursReport | null;
  underlay: UnderlayUiState;
  layers: {
    furniture: boolean;
    labels: boolean;
    grid: boolean;
    ceiling: boolean;
  };
}
