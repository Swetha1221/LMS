import React from 'react';
import {
  LayoutGrid,
  BookOpen,
  GraduationCap,
  FlaskConical,
  Briefcase,
  ClipboardCheck,
  Code2,
  Compass,
  PlayCircle,
  Bug,
  Cpu,
  FolderKanban,
  Sparkles,
  ScanSearch,
  Target,
  Building2,
  Trophy,
  Map,
  BarChart3,
  X,
} from 'lucide-react';
import craffixLogo from '../../assets/craffixweb-logo.png';
import './Sidebar.css';

const CORE_NAV_ITEMS = [
  { id: 'Dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'Courses', label: 'Courses', icon: BookOpen },
  { id: 'Pro Courses', label: 'Pro Courses', icon: GraduationCap },
  { id: 'Labs', label: 'Labs', icon: FlaskConical },
  { id: 'Drives', label: 'Drives', icon: Briefcase, minYear: 3 },
  { id: 'Company Specific Test', label: 'Company Specific Test', icon: ClipboardCheck, hideForYear2: true },
  { id: 'Open IDE', label: 'Open IDE', icon: Code2 },
  { id: 'Code Adventure', label: 'Code Adventure', icon: Compass, year1Only: true },
];

const FIRST_YEAR_LABS_ITEMS = [
  { id: 'Interactive Coding Lab', label: 'Interactive Lab', icon: PlayCircle },
  { id: 'Logic & Debugging Lab', label: 'Logic & Debug', icon: Bug },
  { id: 'Digital Logic Lab', label: 'Digital Logic', icon: Cpu },
  { id: 'Project Studio', label: 'Project Studio', icon: FolderKanban },
];

const SECOND_YEAR_ITEMS = [
  { id: 'Project Studio', label: 'Project Studio', icon: FolderKanban },
  { id: 'Logic & Debugging Lab', label: 'Bug Hunter', icon: Bug },
  { id: 'CodeX Lab', label: 'CodeX Lab', icon: Sparkles },
];

const THIRD_YEAR_ITEMS = [
  { id: 'Career Studio', label: 'Career Studio', icon: Compass },
  { id: 'CodeX Lab', label: 'CodeX Lab', icon: Sparkles },
  { id: 'Logic & Debugging Lab', label: 'Logic & Debug', icon: Bug },
];

const FOURTH_YEAR_ITEMS = [
  { id: 'TechDetective', label: 'TECHDETECTIVE', icon: ScanSearch },
  { id: 'Logic & Debugging Lab', label: 'Logic & Debug', icon: Bug },
];

const SHARED_SENIOR_ITEMS = [
  { id: 'Logic & Debugging Lab', label: 'Logic & Debug', icon: Bug },
];

const PLACEMENT_NAV_ITEMS = [
  { id: 'Readiness Score', label: 'Readiness', icon: Target, visKey: 'readinessScore' },
  { id: 'Eligibility Matcher', label: 'Eligibility', icon: Building2, visKey: 'eligibilityMatcher' },
  { id: 'Gamification', label: 'Gamification', icon: Trophy, visKey: 'gamification' },
  { id: 'Roadmap', label: 'Roadmap', icon: Map, visKey: 'personalizedRoadmap' },
  { id: 'Company Prep', label: 'Company Prep', icon: Briefcase, visKey: 'companyPrepHub' },
  { id: 'Practice & Track', label: 'Practice & Track', icon: BarChart3, visKey: 'practiceTracker' },
];

export default function Sidebar({
  activeNav,
  onSelectNav,
  mobileOpen,
  onCloseMobile,
  academicYear = 3,
  userRole = 'student',
  featureVisibility = {},
}) {
  const year = Number(academicYear) || 3;
  const isStudent = userRole === 'student';
  const isFirstYear = year === 1;
  const isSecondYear = year === 2;
  const coreItems = isStudent
    ? CORE_NAV_ITEMS.filter((item) => {
        if (item.minYear && year < item.minYear) return false;
        if (isSecondYear && item.hideForYear2) return false;
        if (!isFirstYear && item.year1Only) return false;
        return true;
      })
    : [{ id: 'Dashboard', label: 'Dashboard', icon: LayoutGrid }];

  const extraItems = !isStudent
    ? []
    : isFirstYear
    ? FIRST_YEAR_LABS_ITEMS
    : isSecondYear
    ? SECOND_YEAR_ITEMS
    : year === 3
    ? THIRD_YEAR_ITEMS
    : year === 4
    ? FOURTH_YEAR_ITEMS
    : SHARED_SENIOR_ITEMS;

  const placementItems = PLACEMENT_NAV_ITEMS.filter(
    (item) => featureVisibility[item.visKey] !== false
  );

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}
      <aside className={`np-sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Main Navigation">
        <div className="sidebar-top">
          <button
            type="button"
            className="sidebar-brand-btn"
            title="CraffixLMS"
            aria-label="CraffixLMS Dashboard"
            onClick={() => {
              onSelectNav('Dashboard');
              onCloseMobile();
            }}
          >
            <img src={craffixLogo} alt="Craffixweb" className="sidebar-brand-img" />
          </button>
          <button
            className="sidebar-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {coreItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectNav(item.id);
                  onCloseMobile();
                }}
                title={item.label}
              >
                <span className="sidebar-nav-icon">
                  <Icon size={16} strokeWidth={2} />
                </span>
                <span className="sidebar-nav-label">{item.label}</span>
              </button>
            );
          })}

          {extraItems.length > 0 && <div className="sidebar-divider" aria-hidden="true" />}

          {extraItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectNav(item.id);
                  onCloseMobile();
                }}
                title={item.id}
              >
                <span className="sidebar-nav-icon">
                  <Icon size={16} strokeWidth={2} />
                </span>
                <span className="sidebar-nav-label">{item.label}</span>
              </button>
            );
          })}

          {placementItems.length > 0 && <div className="sidebar-divider" aria-hidden="true" />}

          {placementItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectNav(item.id);
                  onCloseMobile();
                }}
                title={item.id}
              >
                <span className="sidebar-nav-icon">
                  <Icon size={16} strokeWidth={2} />
                </span>
                <span className="sidebar-nav-label">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
