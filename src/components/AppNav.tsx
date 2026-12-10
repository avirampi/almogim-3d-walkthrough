import { AccountButton } from './AccountButton';
import { t, type Lang } from '../domain/i18n';
import { developerOf, type ProjectDef } from '../domain/projects';

export type AppPage = 'map' | 'list';

interface AppNavProps {
  lang: Lang;
  project: ProjectDef;
  page: AppPage;
  availableCount: number;
  onNavigate: (page: AppPage) => void;
  onToggleLang: () => void;
}

/** Top app bar for full-page views: project identity, page tabs and language toggle. */
export function AppNav({ lang, project, page, availableCount, onNavigate, onToggleLang }: AppNavProps) {
  const dev = developerOf(project);
  const tabs: { id: AppPage; label: string }[] = [
    { id: 'map', label: `🗺 ${t(lang, 'navMap')}` },
    { id: 'list', label: `☰ ${t(lang, 'navList')} (${availableCount})` },
  ];
  return (
    <header
      data-testid="app-nav"
      className="fixed top-0 inset-x-0 z-40 h-[52px] bg-slate-900 border-b border-white/10 text-slate-100 flex items-center gap-3 px-3 md:px-5"
    >
      <div className="min-w-0">
        <div className="text-[14px] font-bold truncate leading-tight">{project.name[lang]}</div>
        <div className="text-[10.5px] text-slate-400 truncate leading-tight">
          {dev ? `${dev.name[lang]} · ` : ''}
          {project.neighborhood[lang]}
        </div>
      </div>
      <nav
        aria-label={lang === 'he' ? 'ניווט ראשי' : 'Main navigation'}
        className="flex gap-1 bg-white/5 p-1 rounded-xl ms-auto md:ms-6"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-current={page === tab.id ? 'page' : undefined}
            onClick={() => onNavigate(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap transition cursor-pointer ${
              page === tab.id ? 'bg-slate-100 text-slate-900' : 'text-slate-300 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <button
        type="button"
        onClick={onToggleLang}
        aria-label="Switch language"
        className="btn !py-1.5 !px-2.5 text-[12px] font-bold md:ms-auto"
      >
        {lang === 'he' ? 'EN' : 'עב'}
      </button>
      <AccountButton lang={lang} />
    </header>
  );
}
