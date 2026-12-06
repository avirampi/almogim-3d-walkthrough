/**
 * Buildings of the other Neot Navon projects (see src/data/projects.ts), ready to be placed on the site map.
 *
 * Facts here come from the developers' project pages and unit tables. Footprints (site frame) are in
 * src/data/neotNavonPlan.ts, generated from the zoning plan and the neighbourhood map.
 */
import type { Localized } from '../types/project';

export interface ProjectBuildingDef {
  project: string;
  /** Building id as used in the project's unit table (e.g. 'A', 'B1', '21'). */
  id: string;
  /** Other labels the developer uses for the same building (plan type, permit number). */
  aliases?: string[];
  kind: 'tower' | 'midrise';
  /** Top residential floor number (floors above ground); null when not published. */
  floors: number | null;
  /** Total apartments in the building (all programs), when published. */
  units: number | null;
  label?: Localized;
}

const midrise = (
  project: string,
  id: string,
  floors: number | null,
  units: number | null,
  aliases?: string[],
) => ({ project, id, kind: 'midrise', floors, units, aliases }) satisfies ProjectBuildingDef;

export const PROJECT_BUILDINGS: ProjectBuildingDef[] = [
  // Shbiro plot 218 (lottery 1574): tower A + eight 8-floor buildings, 282 units in all.
  { project: 'shbiro-218', id: 'A', kind: 'tower', floors: 24, units: 113 },
  midrise('shbiro-218', 'B1', 8, 22),
  midrise('shbiro-218', 'B2', 8, 22),
  midrise('shbiro-218', 'B3', 8, 22),
  midrise('shbiro-218', 'B4', 8, 22),
  midrise('shbiro-218', 'B5', 8, 22),
  midrise('shbiro-218', 'C', 8, 15),
  midrise('shbiro-218', 'D1', 8, 22),
  midrise('shbiro-218', 'D2', 8, 22),
  // Shbiro plot 222 (lottery 2025): four 7–8 floor buildings, 91 units.
  midrise('shbiro-222', '21', 7, 22, ['D1']),
  midrise('shbiro-222', '22', 7, 23, ['G1']),
  midrise('shbiro-222', '23', 7, 24, ['G2']),
  midrise('shbiro-222', '24', 7, 22, ['D2']),
  // Shbiro plot 223 (lottery 2024): tower 12 + building 11, 131 units.
  {
    project: 'shbiro-223',
    id: '12',
    aliases: ['A', 'A12'],
    kind: 'tower',
    floors: 23,
    units: 112,
  },
  midrise('shbiro-223', '11', 7, 19, ['H', 'H11']),
  // Eshel HaYarden plots 207–208 (lottery 2183): ids are <plot>-<building>; floors = top residential floor,
  // units = all units in the ג'4 table. Lower floors (−1…−3) step down the slope as garden apartments.
  { project: 'eshel-2183', id: '207-1', kind: 'tower', floors: 23, units: 105 },
  midrise('eshel-2183', '207-2', 3, 8),
  midrise('eshel-2183', '207-3', 5, 19),
  midrise('eshel-2183', '207-4', 5, 17),
  midrise('eshel-2183', '207-5', 5, 13),
  midrise('eshel-2183', '207-6', 6, 16),
  { project: 'eshel-2183', id: '208-1', kind: 'tower', floors: 20, units: 87 },
  midrise('eshel-2183', '208-2', 6, 19),
  midrise('eshel-2183', '208-3', 6, 20),
  midrise('eshel-2183', '208-4', 6, 21),
  midrise('eshel-2183', '208-5', 4, 10),
  midrise('eshel-2183', '208-6', 7, 21),
];

export const buildingsOfProject = (project: string): ProjectBuildingDef[] =>
  PROJECT_BUILDINGS.filter((b) => b.project === project);
