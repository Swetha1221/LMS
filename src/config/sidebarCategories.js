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
  TrendingUp,
  MessageCircleQuestion,
  Share2,
  Radio,
  ClipboardX,
  Bot,
  FileBarChart,
  Shield,
  MessageSquare,
  LineChart,
  FileSpreadsheet,
} from 'lucide-react';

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

export const STAFF_ROLES = ['faculty', 'mentor', 'tutor', 'hod', 'coordinator', 'hr', 'admin'];

function getYearSpecificItems(year) {
  if (year === 1) return FIRST_YEAR_LABS_ITEMS;
  if (year === 2) return SECOND_YEAR_ITEMS;
  if (year === 3) return THIRD_YEAR_ITEMS;
  if (year === 4) return FOURTH_YEAR_ITEMS;
  return SHARED_SENIOR_ITEMS;
}

export function buildSidebarCategories({
  academicYear = 3,
  userRole = 'student',
  featureVisibility = {},
}) {
  const year = Number(academicYear) || 3;
  const isStudent = userRole === 'student';
  const isFirstYear = year === 1;
  const isSecondYear = year === 2;

  const academicItems = isStudent
    ? [
        { id: 'Courses', label: 'Courses', icon: BookOpen },
        { id: 'Pro Courses', label: 'Pro Courses', icon: GraduationCap },
        { id: 'Labs', label: 'Labs', icon: FlaskConical },
        { id: 'Open IDE', label: 'Open IDE', icon: Code2 },
        ...(isFirstYear ? [{ id: 'Code Adventure', label: 'Code Adventure', icon: Compass }] : []),
        ...getYearSpecificItems(year),
      ]
    : [];

  const rawCategories = [
    {
      id: 'academics',
      label: 'Academics & Labs',
      shortLabel: 'Academics',
      subtitle: 'Courses, labs & coding IDE',
      icon: GraduationCap,
      items: academicItems,
    },
    {
      id: 'career-readiness',
      label: 'Career Readiness',
      shortLabel: 'Readiness',
      subtitle: 'Readiness, eligibility & roadmap',
      icon: Target,
      items: [
        { id: 'Readiness Score', label: 'Readiness', icon: Target, visKey: 'readinessScore' },
        { id: 'Eligibility Matcher', label: 'Eligibility', icon: Building2, visKey: 'eligibilityMatcher' },
        { id: 'Gamification', label: 'Gamification', icon: Trophy, visKey: 'gamification' },
        { id: 'Roadmap', label: 'Roadmap', icon: Map, visKey: 'personalizedRoadmap' },
        { id: 'Skill Gap Analyzer', label: 'Skill Gap', icon: Sparkles },
      ],
    },
    {
      id: 'learning-skill',
      label: 'Skill Development',
      shortLabel: 'Skills',
      subtitle: 'Practice, projects & certificates',
      icon: BookOpen,
      items: [
        { id: 'Practice & Track', label: 'Practice & Track', icon: BarChart3, visKey: 'practiceTracker' },
        { id: 'Project Showcase', label: 'Project Showcase', icon: FolderKanban, studentOnly: true },
        { id: 'Certificate Vault', label: 'Certificate Vault', icon: Award, studentOnly: true },
        { id: 'GD & Communication Practice', label: 'GD Practice', icon: Mic, studentOnly: true },
        { id: 'Internship Logbook', label: 'Logbook', icon: BookOpen },
      ],
    },
    {
      id: 'company-placement',
      label: 'Company & Placement',
      shortLabel: 'Placement',
      subtitle: 'Prep, drives, ATS & interviews',
      icon: Briefcase,
      items: [
        { id: 'Company Prep', label: 'Company Prep', icon: Briefcase, visKey: 'companyPrepHub' },
        {
          id: 'Company Specific Test',
          label: 'Company Tests',
          icon: ClipboardCheck,
          studentOnly: true,
          hideForYear2: true,
        },
        { id: 'Company CRM', label: 'Company CRM', icon: Building2 },
        { id: 'Resume & ATS Checker', label: 'Resume ATS', icon: FileCheck, studentOnly: true },
        { id: 'Interview Booking', label: 'Interviews', icon: CalendarCheck },
        { id: 'Live Drive Tracker', label: 'Live Drives', icon: Radio },
        { id: 'Drives', label: 'Drives', icon: Briefcase, minYear: 3, studentOnly: true },
      ],
    },
    {
      id: 'career-opportunities',
      label: 'Offers & Alumni',
      shortLabel: 'Alumni',
      subtitle: 'Offers, referrals & mentorship',
      icon: TrendingUp,
      items: [
        { id: 'Offer Comparison', label: 'Offer Compare', icon: Scale, studentOnly: true },
        { id: 'Rejection Insights', label: 'Rejection Insights', icon: TrendingDown, studentOnly: true },
        { id: 'Rejection Feedback', label: 'Rejection Log', icon: ClipboardX },
        { id: 'Alumni Referrals', label: 'Referrals', icon: Share2 },
        { id: 'Alumni Connect', label: 'Alumni Connect', icon: Users },
      ],
    },
    {
      id: 'performance-tracking',
      label: 'Performance & Progress',
      shortLabel: 'Progress',
      subtitle: 'Analytics, tests & next skills',
      icon: LineChart,
      items: [
        { id: 'Preparation Progress', label: 'Preparation Progress', icon: BarChart3, visKey: 'personalizedRoadmap' },
        { id: 'Topic Completion', label: 'Topic Completion', icon: Award, studentOnly: true },
        { id: 'Test Performance', label: 'Test Performance', icon: FileSpreadsheet, visKey: 'companyPrepHub' },
        { id: 'Recommended Next Skills', label: 'Recommended Next Skills', icon: Sparkles, studentOnly: true },
      ],
    },
    {
      id: 'communication-support',
      label: 'Support & Forum',
      shortLabel: 'Support',
      subtitle: 'Notifications, AI & doubt forum',
      icon: MessageSquare,
      items: [
        { id: 'Notifications & Digest', label: 'Notifications', icon: Bell },
        { id: 'AI Assistant', label: 'AI Assistant', icon: Bot },
        { id: 'Doubt Forum', label: 'Doubt Forum', icon: MessageCircleQuestion },
      ],
    },
    {
      id: 'staff-admin',
      label: 'Staff & Governance',
      shortLabel: 'Admin Hub',
      subtitle: 'Reports, hub & policy rules',
      icon: ShieldCheck,
      items: [
        { id: 'Reports & Exports', label: 'Reports', icon: FileBarChart, staffOnly: true },
        { id: 'Role Hub', label: 'Placement Hub', icon: ShieldCheck, staffOnly: true },
        { id: 'Policy Governance', label: 'Governance', icon: Shield, adminOnly: true },
      ],
    },
  ];

  return rawCategories
    .map((cat) => ({
      ...cat,
      items: cat.items.filter((item) => {
        if (item.studentOnly && !isStudent) return false;
        if (item.minYear && year < item.minYear) return false;
        if (isSecondYear && item.hideForYear2) return false;
        if (item.visKey && featureVisibility[item.visKey] === false) return false;
        if (item.adminOnly && userRole !== 'admin') return false;
        if (item.staffOnly && !STAFF_ROLES.includes(userRole)) return false;
        return true;
      }),
    }))
    .filter((cat) => cat.items.length > 0);
}

export { LayoutGrid };
