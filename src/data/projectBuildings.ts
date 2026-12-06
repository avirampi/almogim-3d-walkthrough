/**
 * Buildings of the other Neot Navon projects (see src/data/projects.ts), ready to be placed on the site map.
 *
 * Facts here come from the developers' project pages and unit tables. `site` (position, footprint and
 * rotation in Almogim site metres: x East, y North, origin = SITE_GEO_ORIGIN) stays null until it is
 * measured from the zoning-plan sheet or the developer's site plan: the 3D view skips unplaced buildings
 * rather than guessing where they are.
 */
import type { Localized } from '../types/project';

export interface ProjectBuildingSite {
  /** Footprint centre, metres East / North of SITE_GEO_ORIGIN. */
  cx: number;
  cy: number;
  /** Footprint width (along the building's own x) and depth, metres. */
  w: number;
  d: number;
  /** Rotation of the footprint, degrees clockwise from true North. */
  rotDeg: number;
  /** Document the placement was measured from. */
  source: string;
}

export interface ProjectBuildingDef {
  project: string;
  /** Building id as used in the project's unit table (e.g. 'A', 'B1', '21'). */
  id: string;
  /** Other labels the developer uses for the same building (plan type, permit number). */
  aliases?: string[];
  kind: 'tower' | 'midrise';
  /** Residential floors above ground; null when not published. */
  floors: number | null;
  /** Total apartments in the building (all programs), when published. */
  units: number | null;
  site: ProjectBuildingSite | null;
  label?: Localized;
}

const midrise = (
  project: string,
  id: string,
  floors: number | null,
  units: number | null,
  aliases?: string[],
) => ({ project, id, kind: 'midrise', floors, units, site: null, aliases }) satisfies ProjectBuildingDef;

export const PROJECT_BUILDINGS: ProjectBuildingDef[] = [
  // Shbiro plot 218 (lottery 1574): tower A + eight 8-floor buildings, 282 units in all.
  { project: 'shbiro-218', id: 'A', kind: 'tower', floors: 24, units: 113, site: null },
  midrise('shbiro-218', 'B1', 8, 22),
  midrise('shbiro-218', 'B2', 8, 22),
  midrise('shbiro-218', 'B3', 8, 22),
  midrise('shbiro-218', 'B4', 8, 22),
  midrise('shbiro-218', 'B5', 8, 22),
  midrise('shbiro-218', 'C', 8, 15),
  midrise('shbiro-218', 'D1', 8, 22),
  midrise('shbiro-218', 'D2', 8, 22),
  // Shbiro plot 222 (lottery 2025): four 7–8 floor buildings, 91 units.
  midrise('shbiro-222', '21', null, 22, ['D1']),
  midrise('shbiro-222', '22', null, 23, ['G1']),
  midrise('shbiro-222', '23', null, 24, ['G2']),
  midrise('shbiro-222', '24', null, 22, ['D2']),
  // Shbiro plot 223 (lottery 2024): tower 12 + building 11, 131 units.
  {
    project: 'shbiro-223',
    id: '12',
    aliases: ['A', 'A12'],
    kind: 'tower',
    floors: 23,
    units: 112,
    site: null,
  },
  midrise('shbiro-223', '11', 7, 19, ['H', 'H11']),
];

export const buildingsOfProject = (project: string): ProjectBuildingDef[] =>
  PROJECT_BUILDINGS.filter((b) => b.project === project);

export const placedBuildings = (): (ProjectBuildingDef & { site: ProjectBuildingSite })[] =>
  PROJECT_BUILDINGS.filter((b): b is ProjectBuildingDef & { site: ProjectBuildingSite } => b.site !== null);
