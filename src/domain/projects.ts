/**
 * Multi-project registry.
 *
 * The app started as a single-project tool for Shmurat Almogim. Neot Navon (Haifa) has several
 * developers building side by side, so every project is described here and every piece of the
 * buyer's personal state (taken marks, shortlist, my pick, preferences) is stored under a key
 * namespaced by project id. Adding a project = adding a `ProjectDef` + its inventory/model data.
 */

export interface DeveloperDef {
  id: string;
  name: { en: string; he: string };
  website?: string;
}

export interface ProjectDef {
  id: string;
  developerId: string;
  neighborhood: { en: string; he: string };
  name: { en: string; he: string };
  /** Short lottery / programme line shown under the project name. */
  subtitle: { en: string; he: string };
  /** Total winners in the lottery queue (used for "picks before you"). */
  lotteryWinners: number | null;
  /** True while buyers are picking apartments: "available only" is the default list view. */
  choosingPeriod: boolean;
}

export const DEVELOPERS: Record<string, DeveloperDef> = {
  almogim: { id: 'almogim', name: { en: 'Almogim', he: 'אלמוגים' } },
};

export const PROJECTS: ProjectDef[] = [
  {
    id: 'almogim-shmurat',
    developerId: 'almogim',
    neighborhood: { en: 'Neot Navon, Haifa', he: 'נאות נבון, חיפה' },
    name: { en: 'Shmurat Almogim', he: 'שמורת אלמוגים' },
    subtitle: { en: 'Lottery #2181 · Mechir Matara', he: 'הגרלה 2181 · מחיר מטרה' },
    lotteryWinners: 325,
    choosingPeriod: true,
  },
];

export const ACTIVE_PROJECT: ProjectDef = PROJECTS[0];

export function projectById(id: string): ProjectDef | undefined {
  return PROJECTS.find((p) => p.id === id);
}

export function developerOf(p: ProjectDef): DeveloperDef | undefined {
  return DEVELOPERS[p.developerId];
}

/** Groups projects by developer, in registry order (for a future project switcher). */
export function projectsByDeveloper(
  projects: ProjectDef[] = PROJECTS,
): { developer: DeveloperDef; projects: ProjectDef[] }[] {
  const out: { developer: DeveloperDef; projects: ProjectDef[] }[] = [];
  for (const p of projects) {
    const dev = DEVELOPERS[p.developerId] ?? {
      id: p.developerId,
      name: { en: p.developerId, he: p.developerId },
    };
    const group = out.find((g) => g.developer.id === dev.id);
    if (group) group.projects.push(p);
    else out.push({ developer: dev, projects: [p] });
  }
  return out;
}

/** localStorage key for a piece of per-project state, e.g. `nn:almogim:choices-v2`. */
export function projectStorageKey(projectId: string, name: string): string {
  return `nn:${projectId}:${name}`;
}
