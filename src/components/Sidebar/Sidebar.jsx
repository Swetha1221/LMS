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
  CalendarCheck,
  Users,
  Bell,
  ShieldCheck,
  Award,
  FileCheck,
  Mic,
  Scale,
  TrendingDown,
  MessageCircleQuestion,
  Share2,
  Radio,
  ClipboardX,
  Bot,
  FileBarChart,
  Shield,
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

const CAREER_TOOLS_NAV_ITEMS = [
  { id: 'Project Showcase', label: 'Project Showcase', icon: FolderKanban },
  { id: 'Certificate Vault', label: 'Certificate Vault', icon: Award },
  { id: 'Resume & ATS Checker', label: 'Resume ATS', icon: FileCheck },
  { id: 'GD & Communication Practice', label: 'GD Practice', icon: Mic },
  { id: 'Offer Comparison', label: 'Offer Compare', icon: Scale },
  { id: 'Rejection Insights', label: 'Rejection Insights', icon: TrendingDown },
];

const INTEGRATED_SUITE_ITEMS = [
  { id: 'Interview Booking', label: 'Interviews', icon: CalendarCheck },
  { id: 'Alumni Connect', label: 'Alumni Connect', icon: Users },
  { id: 'Skill Gap Analyzer', label: 'Skill Gap', icon: Sparkles },
  { id: 'Notifications & Digest', label: 'Notifications', icon: Bell },
  { id: 'Internship Logbook', label: 'Logbook', icon: BookOpen },
  { id: 'Doubt Forum', label: 'Doubt Forum', icon: MessageCircleQuestion },
  { id: 'Alumni Referrals', label: 'Referrals', icon: Share2 },
  { id: 'Live Drive Tracker', label: 'Live Drives', icon: Radio },
  { id: 'Company CRM', label: 'Company CRM', icon: Building2 },
  { id: 'Rejection Feedback', label: 'Rejection Log', icon: ClipboardX },
  { id: 'AI Assistant', label: 'AI Assistant', icon: Bot },
  { id: 'Reports & Exports', label: 'Reports', icon: FileBarChart, staffOnly: true },
  { id: 'Role Hub', label: 'Placement Hub', icon: ShieldCheck, staffOnly: true },
  { id: 'Policy Governance', label: 'Governance', icon: Shield, adminOnly: true },
];

const STAFF_ROLES = ['faculty', 'mentor', 'tutor', 'hod', 'coordinator', 'hr', 'admin'];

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

  const suiteItems = INTEGRATED_SUITE_ITEMS.filter((item) => {
    if (item.adminOnly && userRole !== 'admin') return false;
    if (item.staffOnly && !STAFF_ROLES.includes(userRole)) return false;
    return true;
  });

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

          {isStudent && <div className="sidebar-divider" aria-hidden="true" />}

          {isStudent &&
            CAREER_TOOLS_NAV_ITEMS.map((item) => {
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

          <div className="sidebar-divider" aria-hidden="true" />

          {suiteItems.map((item) => {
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
