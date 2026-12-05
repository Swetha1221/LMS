import React, { useState, useRef, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import ProfileBanner from './components/ProfileBanner/ProfileBanner';
import ContinueLearning from './components/ContinueLearning/ContinueLearning';
import UpcomingActivities from './components/UpcomingActivities/UpcomingActivities';
import QuickAccess from './components/QuickAccess/QuickAccess';
import ProgressOverview from './components/ProgressOverview/ProgressOverview';
import AssessmentRow from './components/AssessmentRow/AssessmentRow';
import PerformanceCards from './components/PerformanceCards/PerformanceCards';
import ContributionsHeatmap from './components/ContributionsHeatmap/ContributionsHeatmap';
import RecentActivity from './components/RecentActivity/RecentActivity';
import CoursesPage from './components/Courses/CoursesPage';
import DrivesTab from './components/DashboardTabs/DrivesTab';
import DriveDetailsPage from './components/Drives/DriveDetailsPage';
import MyCoursesPage from './components/Courses/MyCoursesPage';
import CourseDetailsPage from './components/Courses/CourseDetailsPage';
import MyLabsPage from './components/Labs/MyLabsPage';
import LabDetailsPage from './components/Labs/LabDetailsPage';
import MyTestsPage from './components/Tests/MyTestsPage';
import TestDetailsPage from './components/Tests/TestDetailsPage';
import OpenIdePage from './components/OpenIDE/OpenIdePage';
import LeaderboardPage from './components/Leaderboard/LeaderboardPage';
import StudentProfilePage from './components/Profile/StudentProfilePage';
import ProfessionalCoursesPage from './components/ProfessionalCourses/ProfessionalCoursesPage';
import ProfessionalCourseDetailsPage from './components/ProfessionalCourses/ProfessionalCourseDetailsPage';
import CourseEnrollmentPage from './components/ProfessionalCourses/CourseEnrollmentPage';
import InternshipsPage from './components/Internships/InternshipsPage';
import InternshipDetailsPage from './components/Internships/InternshipDetailsPage';
import InternshipApplicationPage from './components/Internships/InternshipApplicationPage';
import MyCertificatesPage from './components/Certificates/MyCertificatesPage';
import ProfileModal from './components/ProfileModal/ProfileModal';
import LoginPage from './components/Login/LoginPage';
import WelcomeBoard from './components/WelcomeBoard/WelcomeBoard';
import CoursesHubPage from './components/Courses/CoursesHubPage';
import CompactLeaderboard from './components/Leaderboard/CompactLeaderboard';
import CodeAdventurePage from './components/FirstYear/CodeAdventure/CodeAdventurePage';
import PredictOutputPage from './components/FirstYear/Interactive/PredictOutputPage';
import ProjectStudioPage from './components/FirstYear/ProjectStudio/ProjectStudioPage';
import InteractiveCodingLabPage from './components/FirstYear/Labs/InteractiveCodingLabPage';
import LogicDebuggingLabPage from './components/FirstYear/Labs/LogicDebuggingLabPage';
import DigitalLogicLabPage from './components/FirstYear/Labs/DigitalLogicLabPage';
import FirstYearHighlights from './components/FirstYear/Dashboard/FirstYearHighlights';
import ActivityProfileCard from './components/FirstYear/Dashboard/ActivityProfileCard';
import CodeXLabPage from './components/SecondYear/CodeXLab/CodeXLabPage';
import ThirdYearCodeXLabPage from './components/ThirdYear/CodeXLab/ThirdYearCodeXLabPage';
import CareerStudioPage from './components/ThirdYear/CareerStudioPage';
import TechDetectivePage from './components/FourthYear/TechDetective/TechDetectivePage';
import {
  resolveStudentByEmail,
  getPortalConfig,
} from './data/studentProfiles';
import {
  loadFirstYearProgress,
  saveFirstYearProgress,
  computeFirstYearRewards,
  appendActivityEvent,
} from './utils/firstYearProgress';
import {
  loadCodexProgress,
  saveCodexProgress,
  computeCodexSummary,
} from './utils/codexLabProgress';
import { computeActivityProfile } from './utils/activityProfile';
import {
  STUDENT_PROFILE,
  CONTINUE_LEARNING,
  UPCOMING_ACTIVITIES,
  QUICK_ACCESS_ITEMS,
  PROGRESS_OVERVIEW,
  NEO_PAT_DATA,
  NEO_COLAB_DATA,
  SOLVED_QUESTIONS,
  PERFORMANCE_CARDS,
  CONTRIBUTION_DATA,
  RECENT_ACTIVITIES,
  PLACEMENT_DRIVES,
  NOTIFICATIONS,
} from './data/dashboardData';
import {
  MY_COURSES_CATALOG,
  COURSES_BADGES_SUMMARY,
} from './data/myCoursesData';
import {
  MY_LABS_CATALOG,
  computeLabsBadgesSummary,
} from './data/labsData';
import {
  MY_TESTS_CATALOG,
  computeTestsBadgesSummary,
} from './data/testsData';
import { STUDENT_CERTIFICATES } from './data/certificatesData';
import { PROFESSIONAL_COURSES, loadProCoursesEnrollment, saveProCoursesEnrollment, formatShortDate } from './data/professionalCoursesData';
import { loadStudentPortfolio, saveStudentPortfolio } from './data/portfolioData';
import { SAMPLE_INTERNSHIPS, loadInternshipApplications, saveInternshipApplications } from './data/internshipsData';
import { loadCareerStudioState, saveCareerStudioState } from './data/careerStudioData';
import { loadThirdYearCodexProgress, saveThirdYearCodexProgress, computeThirdYearCodexSummary } from './data/thirdYearCodexData';
import { loadTechDetectiveState, saveTechDetectiveState } from './utils/techDetectiveStorage';
import './App.css';

function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/dashboard';
  return pathname;
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => sessionStorage.getItem('neopat_demo_auth') === 'true'
  );
  const [currentPath, setCurrentPath] = useState(() =>
    normalizePath(window.location.pathname)
  );
  const [activeTab, setActiveTab] = useState(() =>
    window.location.pathname === '/dashboard/courses' ? 'Course' : 'Skill'
  );
  const [returnToPath, setReturnToPath] = useState('/courses');
  const [myCoursesFilter, setMyCoursesFilter] = useState({
    search: '',
    sortBy: 'default',
    status: 'All',
  });
  const [labsCatalog, setLabsCatalog] = useState(MY_LABS_CATALOG);
  const [myLabsFilter, setMyLabsFilter] = useState({
    search: '',
    sortBy: 'default',
    status: 'All',
  });
  const [testsCatalog, setTestsCatalog] = useState(MY_TESTS_CATALOG);
  const [myTestsFilter, setMyTestsFilter] = useState({
    search: '',
    sortBy: 'default',
    status: 'All',
  });
  const [drivesCatalog, setDrivesCatalog] = useState(PLACEMENT_DRIVES);
  const [studentProfile, setStudentProfile] = useState(() => {
    const savedEmail = sessionStorage.getItem('neopat_demo_email');
    return resolveStudentByEmail(savedEmail) || { ...STUDENT_PROFILE, academicYear: 3, yearLabel: '3rd Year' };
  });
  const [firstYearProgress, setFirstYearProgress] = useState(() =>
    loadFirstYearProgress(studentProfile.registerNumber)
  );
  const [codexProgress, setCodexProgress] = useState(() =>
    loadCodexProgress(studentProfile.registerNumber)
  );
  const [y3CodexProgress, setY3CodexProgress] = useState(() =>
    loadThirdYearCodexProgress(studentProfile.registerNumber)
  );
  const [portfolio, setPortfolio] = useState(() =>
    loadStudentPortfolio(studentProfile)
  );
  const [proCoursesEnrollments, setProCoursesEnrollments] = useState(() =>
    loadProCoursesEnrollment(studentProfile.registerNumber)
  );
  const [internshipApplications, setInternshipApplications] = useState(() =>
    loadInternshipApplications(studentProfile.registerNumber)
  );
  const [careerState, setCareerState] = useState(() =>
    loadCareerStudioState(studentProfile.registerNumber)
  );
  const [techDetectiveState, setTechDetectiveState] = useState(() =>
    loadTechDetectiveState(studentProfile.registerNumber)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);

  useEffect(() => {
    function handlePopState() {
      const next = normalizePath(window.location.pathname);
      setCurrentPath(next);
      if (next === '/dashboard/courses') {
        setActiveTab('Course');
      } else if (next === '/dashboard') {
        setActiveTab((prev) => (prev === 'Drives' ? 'Drives' : 'Skill'));
      }
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function navigateTo(path) {
    const normalized = normalizePath(path);
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
  }

  function notify(msg) {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 2800);
  }

  const portalConfig = useMemo(
    () => getPortalConfig(studentProfile.academicYear),
    [studentProfile.academicYear]
  );

  const dashboardTabs = useMemo(
    () => (portalConfig.showDrives ? ['Skill', 'Course', 'Drives'] : ['Skill', 'Course']),
    [portalConfig.showDrives]
  );

  const visibleQuickAccessItems = useMemo(
    () =>
      QUICK_ACCESS_ITEMS.filter((q) => {
        if (!portalConfig.showDrives && q.id === 'drives') return false;
        if (!portalConfig.showCompanyTests && q.id === 'tests') return false;
        return true;
      }),
    [portalConfig.showDrives, portalConfig.showCompanyTests]
  );

  function updateY3CodexProgress(updater, activityCategory = null, activityRef = null) {
    setY3CodexProgress((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveThirdYearCodexProgress(studentProfile.registerNumber, next);
      return next;
    });
    if (activityCategory && activityRef) {
      updateFyProgress((prev) => appendActivityEvent(prev, activityCategory, activityRef));
    }
  }

  function updateCodexProgress(updater, activityCategory = null, activityRef = null) {
    setCodexProgress((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveCodexProgress(studentProfile.registerNumber, next);
      return next;
    });
    if (activityCategory && activityRef) {
      updateFyProgress((prev) => appendActivityEvent(prev, activityCategory, activityRef));
    }
  }

  function updateFyProgress(updater) {
    setFirstYearProgress((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveFirstYearProgress(studentProfile.registerNumber, next);
      return next;
    });
  }

  const FIELD_TO_ACTIVITY_CATEGORY = {
    fundamentalsCompleted: 'course',
    adventureCompleted: 'coding',
    codeBuilderCompleted: 'lab',
    codeInMotionWatched: 'lab',
    digitalLogicCompleted: 'lab',
    playgroundSolved: 'coding',
    practicalSolved: 'coding',
    bugHunterSolved: 'weekly',
    logicBuilderSolved: 'weekly',
  };

  function appendUniqueProgress(field, id) {
    updateFyProgress((prev) => {
      const list = prev[field] || [];
      if (list.includes(id)) return prev;
      const updated = { ...prev, [field]: [...list, id] };
      const category = FIELD_TO_ACTIVITY_CATEGORY[field] || 'coding';
      return appendActivityEvent(updated, category, `${field}:${id}`);
    });
  }

  const firstYearRewards = useMemo(
    () => computeFirstYearRewards(firstYearProgress),
    [firstYearProgress]
  );

  function handleUpdatePortfolio(updater) {
    setPortfolio((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveStudentPortfolio(studentProfile.registerNumber, next);
      return next;
    });
  }

  function handleEnrollProCourse(course, startIso, deadlineIso) {
    setProCoursesEnrollments((prev) => {
      const next = {
        ...prev,
        [course.id]: {
          enrolled: true,
          paymentStatus: 'Simulated Payment (Demo)',
          startDate: startIso,
          deadlineDate: deadlineIso,
          completedDate: null,
          completedModules: [],
          progress: 0,
        },
      };
      saveProCoursesEnrollment(studentProfile.registerNumber, next);
      return next;
    });
    setNotifications((prev) => [
      {
        id: `notif-pro-${Date.now()}`,
        title: `Enrolled: ${course.title}. Deadline: ${formatShortDate(deadlineIso)}`,
        time: 'Just now',
        unread: true,
      },
      ...prev,
    ]);
    notify(`Enrolled in ${course.title}! Deadline set to ${formatShortDate(deadlineIso)}.`);
  }

  function handleToggleProCourseModule(course, moduleId) {
    setProCoursesEnrollments((prev) => {
      const current = prev[course.id] || {};
      const existing = current.completedModules || [];
      const updatedMods = existing.includes(moduleId)
        ? existing.filter((id) => id !== moduleId)
        : [...existing, moduleId];
      const pct = Math.round((updatedMods.length / course.modules.length) * 100);
      const isDone = pct === 100;
      const next = {
        ...prev,
        [course.id]: {
          ...current,
          completedModules: updatedMods,
          progress: pct,
          completedDate: isDone ? current.completedDate || new Date().toISOString() : null,
        },
      };
      saveProCoursesEnrollment(studentProfile.registerNumber, next);
      return next;
    });
    notify('Course progress updated.');
  }

  function handleSendDeadlineReminder(course, daysLeft) {
    const label =
      daysLeft > 0 ? `${daysLeft} days remaining` : daysLeft === 0 ? 'Due today' : 'Overdue';
    setNotifications((prev) => [
      {
        id: `notif-dl-${Date.now()}`,
        title: `Course Deadline Reminder: ${course.title} (${label})`,
        time: 'Just now',
        unread: true,
      },
      ...prev,
    ]);
    notify(`Deadline notification sent for ${course.title}.`);
  }

  function handleApplyInternship(internship) {
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    setInternshipApplications((prev) => {
      if (prev.some((a) => a.internshipId === internship.id)) return prev;
      const next = [
        {
          internshipId: internship.id,
          company: internship.company,
          role: internship.role,
          status: 'Applied',
          appliedAt: today,
          updatedAt: today,
          history: [{ status: 'Applied', date: today }],
        },
        ...prev,
      ];
      saveInternshipApplications(studentProfile.registerNumber, next);
      return next;
    });
    setNotifications((prev) => [
      {
        id: `notif-int-${Date.now()}`,
        title: `Internship Applied: ${internship.company} — ${internship.role}`,
        time: 'Just now',
        unread: true,
      },
      ...prev,
    ]);
    notify(`Applied to ${internship.company} — ${internship.role}!`);
  }

  function handleUpdateInternshipStatus(internshipId, newStatus) {
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    setInternshipApplications((prev) => {
      const next = prev.map((app) => {
        if (app.internshipId !== internshipId) return app;
        return {
          ...app,
          status: newStatus,
          updatedAt: today,
          history: [...(app.history || []), { status: newStatus, date: today }],
        };
      });
      saveInternshipApplications(studentProfile.registerNumber, next);
      return next;
    });
    notify(`Application status updated to "${newStatus}".`);
  }

  function updateCareerState(updater) {
    setCareerState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveCareerStudioState(studentProfile.registerNumber, next);
      return next;
    });
  }

  function updateTechDetectiveState(updater) {
    setTechDetectiveState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveTechDetectiveState(studentProfile.registerNumber, next);
      return next;
    });
  }

  function handleSelectCareer(careerId) {
    updateCareerState((prev) => ({ ...prev, selectedCareerId: careerId }));
    navigateTo(`/career-studio/${careerId}`);
  }

  function handleToggleLesson(careerId, courseId, moduleId, lessonId) {
    const key = `${moduleId}:${lessonId}`;
    updateCareerState((prev) => {
      const list = prev.completedLessonIds || [];
      const exists = list.includes(key);
      return {
        ...prev,
        lastActiveLesson: { careerId, courseId, moduleId },
        completedLessonIds: exists ? list.filter((x) => x !== key) : [...list, key],
      };
    });
  }

  function handleCompleteExercise(course, mod) {
    const already = (careerState.completedExerciseIds || []).includes(mod.id);
    updateCareerState((prev) => {
      const list = prev.completedExerciseIds || [];
      return {
        ...prev,
        lastActiveLesson: {
          careerId: prev.selectedCareerId || routeCareerId,
          courseId: course.id,
          moduleId: mod.id,
        },
        completedExerciseIds: already ? list : [...list, mod.id],
      };
    });
    notify(`Exercise for "${mod.title}" completed!`);
  }

  function handleSaveQuizScore(course, mod, score) {
    updateCareerState((prev) => {
      const prevBest = prev.quizScores?.[mod.id] ?? -1;
      const best = Math.max(prevBest, score);
      const mods = prev.completedModuleIds || [];
      const shouldCompleteMod = score >= 50 && !mods.includes(mod.id);
      return {
        ...prev,
        quizScores: { ...(prev.quizScores || {}), [mod.id]: best },
        completedModuleIds: shouldCompleteMod ? [...mods, mod.id] : mods,
      };
    });
    notify(`Quiz submitted for "${mod.title}" — Score: ${score}%`);
  }

  function handleToggleModuleComplete(course, mod) {
    const wasDone = (careerState.completedModuleIds || []).includes(mod.id);
    updateCareerState((prev) => {
      const list = prev.completedModuleIds || [];
      return {
        ...prev,
        completedModuleIds: wasDone
          ? list.filter((id) => id !== mod.id)
          : [...list, mod.id],
      };
    });
    notify(wasDone ? `Marked "${mod.title}" incomplete.` : `Module "${mod.title}" completed!`);
  }

  function handleToggleCareerCourse(course) {
    const wasDone = (careerState.completedCourseIds || []).includes(course.id);
    updateCareerState((prev) => {
      const list = prev.completedCourseIds || [];
      const exists = list.includes(course.id);
      return {
        ...prev,
        lastActiveCourseId: course.id,
        completedCourseIds: exists ? list.filter((id) => id !== course.id) : [...list, course.id],
      };
    });
    if (!wasDone && course.skillsGained?.length) {
      handleUpdatePortfolio((prev) => {
        const existing = prev.skills || [];
        const merged = [...existing];
        course.skillsGained.forEach((sk) => {
          if (!merged.some((s) => s.toLowerCase() === sk.toLowerCase())) {
            merged.push(sk);
          }
        });
        return { ...prev, skills: merged };
      });
      notify(`Completed "${course.title}" and synced skills to your Portfolio!`);
    }
  }

  function handleSubmitCareerProject(project, repoUrl = '') {
    const already = (careerState.completedProjectIds || []).includes(project.id);
    updateCareerState((prev) => {
      const list = prev.completedProjectIds || [];
      return {
        ...prev,
        completedProjectIds: already ? list : [...list, project.id],
      };
    });
    handleUpdatePortfolio((prev) => {
      const projects = prev.projects || [];
      const existingIdx = projects.findIndex(
        (p) => p.title.toLowerCase() === project.title.toLowerCase()
      );
      if (existingIdx >= 0) {
        if (!repoUrl) return prev;
        return {
          ...prev,
          projects: projects.map((p, idx) =>
            idx === existingIdx ? { ...p, link: repoUrl } : p
          ),
        };
      }
      return {
        ...prev,
        projects: [
          ...projects,
          {
            id: `cs-${project.id}`,
            title: project.title,
            techStack: (project.requiredTechnologies || []).join(', '),
            description: project.expectedOutput || project.problemStatement,
            link: repoUrl || '',
          },
        ],
      };
    });
    notify(`Project "${project.title}" submitted and synced to your Portfolio!`);
  }

  function handleSubmitCareerCapstone(capstone) {
    const already = (careerState.completedCapstoneIds || []).includes(capstone.id);
    updateCareerState((prev) => {
      const list = prev.completedCapstoneIds || [];
      return {
        ...prev,
        completedCapstoneIds: already ? list : [...list, capstone.id],
      };
    });
    handleUpdatePortfolio((prev) => {
      const projects = prev.projects || [];
      if (projects.some((p) => p.title.toLowerCase() === capstone.title.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        projects: [
          ...projects,
          {
            id: `cs-${capstone.id}`,
            title: capstone.title,
            techStack: (capstone.requiredTechnologies || []).join(', '),
            description: capstone.expectedOutcome || capstone.problemStatement,
            link: '',
          },
        ],
      };
    });
    notify(`Capstone "${capstone.title}" submitted to your Portfolio!`);
  }

  function handleToggleCareerCert(cert) {
    const already = (careerState.completedCertIds || []).includes(cert.id);
    updateCareerState((prev) => {
      const list = prev.completedCertIds || [];
      return {
        ...prev,
        completedCertIds: already ? list.filter((id) => id !== cert.id) : [...list, cert.id],
      };
    });
    if (!already) {
      handleUpdatePortfolio((prev) => {
        const certs = prev.certifications || [];
        if (certs.some((c) => c.title.toLowerCase() === cert.title.toLowerCase())) {
          return prev;
        }
        return {
          ...prev,
          certifications: [
            ...certs,
            {
              id: `cs-${cert.id}`,
              title: cert.title,
              issuer: cert.issuer,
              date: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
              fileName: `${cert.id}.pdf`,
              fileUrl: null,
            },
          ],
        };
      });
      notify(`Certification "${cert.title}" added to your Portfolio!`);
    }
  }

  function handleSelectNav(navId) {
    const routeMap = {
      Dashboard: () => {
        setActiveTab('Skill');
        navigateTo('/dashboard');
      },
      Courses: () => navigateTo('/courses'),
      'Pro Courses': () => navigateTo('/professional-courses'),
      Labs: () => navigateTo('/labs'),
      'Company Specific Test': () => {
        if (!portalConfig.showCompanyTests) {
          notify('Company Specific Tests are available from 3rd Year.');
          return;
        }
        navigateTo('/tests');
      },
      'Open IDE': () => navigateTo('/ide'),
      Leaderboard: () => navigateTo('/leaderboard'),
      Certificates: () => navigateTo('/certificates'),
      Drives: () => {
        if (!portalConfig.showDrives) {
          notify('Placement Drives are available from 3rd Year onwards.');
          return;
        }
        navigateTo('/drives');
      },
      'Code Adventure': () => navigateTo('/code-adventure'),
      'Interactive Coding Lab': () => navigateTo('/interactive-coding-lab'),
      'Logic & Debugging Lab': () => navigateTo('/logic-debugging-lab'),
      'Digital Logic Lab': () => navigateTo('/digital-logic-lab'),
      'Project Studio': () => navigateTo('/project-studio'),
      'Career Studio': () => {
        if (Number(studentProfile.academicYear) !== 3) {
          notify('Career Studio is exclusively available for Third-Year students.');
          return;
        }
        navigateTo('/career-studio');
      },
      'CodeX Lab': () => {
        if (!portalConfig.showCodeXLab) {
          notify('CodeX Lab is available for Second-Year and Third-Year students.');
          return;
        }
        navigateTo('/codex-lab');
      },
      TechDetective: () => {
        if (Number(studentProfile.academicYear) !== 4) {
          notify('TechDetective is exclusively available for Fourth-Year students.');
          return;
        }
        navigateTo('/techdetective');
      },
    };
    if (routeMap[navId]) {
      routeMap[navId]();
    } else {
      notify(`Navigated to ${navId}`);
    }
  }

  function handleDashboardTabClick(tab) {
    setActiveTab(tab);
    if (tab === 'Course') {
      navigateTo('/dashboard/courses');
    } else {
      navigateTo('/dashboard');
    }
  }

  function handleQuickNavigate(item) {
    if (item.id === 'courses') {
      setActiveTab('Course');
      navigateTo('/dashboard/courses');
    } else if (item.id === 'pro-courses') {
      navigateTo('/professional-courses');
    } else if (item.id === 'labs') {
      navigateTo('/labs');
    } else if (item.id === 'tests') {
      navigateTo('/tests');
    } else if (item.id === 'ide') {
      navigateTo('/ide');
    } else if (item.tabTarget === 'Drives') {
      navigateTo('/drives');
    } else {
      notify(`Opening ${item.label} (${item.route})`);
    }
  }

  function handleOpenCourseDetails(courseId, sourcePath) {
    setReturnToPath(sourcePath);
    navigateTo(`/courses/${courseId}`);
  }

  function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }

  const isCoursesHubSubRoute =
    currentPath === '/courses/fundamentals' || currentPath === '/courses/exercises';
  const isCourseDetailsRoute =
    currentPath.startsWith('/courses/') && !isCoursesHubSubRoute;
  const routeCourseId = isCourseDetailsRoute
    ? currentPath.replace('/courses/', '')
    : null;
  const selectedCourse =
    MY_COURSES_CATALOG.find((c) => c.id === routeCourseId) ||
    MY_COURSES_CATALOG[0];

  const isLabDetailsRoute = currentPath.startsWith('/labs/');
  const routeLabId = isLabDetailsRoute ? currentPath.replace('/labs/', '') : null;
  const selectedLab =
    labsCatalog.find((l) => l.id === routeLabId) || labsCatalog[0];

  const isTestDetailsRoute = currentPath.startsWith('/tests/');
  const routeTestId = isTestDetailsRoute ? currentPath.replace('/tests/', '') : null;
  const selectedTest =
    testsCatalog.find((t) => t.id === routeTestId) || testsCatalog[0];

  const labsSummary = useMemo(
    () => computeLabsBadgesSummary(labsCatalog, studentProfile.registerNumber),
    [labsCatalog, studentProfile.registerNumber]
  );

  const testsSummary = useMemo(
    () => computeTestsBadgesSummary(testsCatalog, studentProfile.registerNumber),
    [testsCatalog, studentProfile.registerNumber]
  );

  const activityProfile = useMemo(
    () =>
      computeActivityProfile({
        activityLog: firstYearProgress.activityLog,
        labsSummary,
        testsSummary,
      }),
    [firstYearProgress.activityLog, labsSummary, testsSummary]
  );

  function handleRecordTestAttempt(testId, assessmentId, newAttempt) {
    setTestsCatalog((prev) =>
      prev.map((testItem) => {
        if (testItem.id !== testId) return testItem;
        const updatedAssessments = testItem.assessments.map((ass) =>
          ass.id === assessmentId
            ? {
                ...ass,
                completed: true,
                attempts: [...(ass.attempts || []), newAttempt],
              }
            : ass
        );
        const completedCount = updatedAssessments.filter((a) => a.completed).length;
        const newProgress = Math.round(
          (completedCount / updatedAssessments.length) * 100
        );
        const newStatus =
          newProgress === 100
            ? 'Completed'
            : newProgress > 0
            ? 'In Progress'
            : 'Not Started';

        const badgeId = `tb-${testId}-${assessmentId}`;
        const existingBadges = Array.isArray(testItem.earnedBadgeIds)
          ? testItem.earnedBadgeIds
          : [];
        const updatedBadges = existingBadges.includes(badgeId)
          ? existingBadges
          : [...existingBadges, badgeId];

        return {
          ...testItem,
          assessments: updatedAssessments,
          progress: newProgress,
          status: newStatus,
          earnedBadgeIds: updatedBadges,
          badges: updatedBadges.length,
        };
      })
    );
    notify(`Attempt #${newAttempt.attemptNo} recorded (${newAttempt.score}).`);
  }

  function handleCompleteLab(labId) {
    setLabsCatalog((prev) =>
      prev.map((item) => {
        if (item.id !== labId) return item;
        const badgeId = `b-${labId}-complete`;
        const existingBadges = Array.isArray(item.earnedBadgeIds)
          ? item.earnedBadgeIds
          : [];
        const updatedBadges = existingBadges.includes(badgeId)
          ? existingBadges
          : [...existingBadges, badgeId];
        return {
          ...item,
          progress: 100,
          status: 'Completed',
          validityStatus: 'Completed',
          isExpired: false,
          earnedBadgeIds: updatedBadges,
          badges: updatedBadges.length,
        };
      })
    );
    notify('Lab marked as Completed! Labs & Badges updated.');
  }

  const isDrivesRoute = currentPath === '/drives';
  const isDriveDetailsRoute = currentPath.startsWith('/drives/');
  const routeDriveId = isDriveDetailsRoute
    ? currentPath.replace('/drives/', '')
    : null;
  const selectedDrive =
    drivesCatalog.find((d) => d.id === routeDriveId) || drivesCatalog[0];

  function handleConfirmDriveApply(driveId) {
    setDrivesCatalog((prev) =>
      prev.map((d) => (d.id === driveId ? { ...d, registered: true } : d))
    );
    const target = drivesCatalog.find((d) => d.id === driveId);
    notify(
      `Successfully applied for ${target?.company || 'Drive'} (${target?.role || ''})!`
    );
  }

  const isProfileRoute = currentPath === '/profile';
  const isProCoursesRoute = currentPath === '/professional-courses';
  const isCourseEnrollRoute =
    currentPath.startsWith('/professional-courses/') && currentPath.endsWith('/enroll');
  const isProCourseDetailsRoute =
    currentPath.startsWith('/professional-courses/') && !isCourseEnrollRoute;
  const routeProCourseId = isCourseEnrollRoute
    ? currentPath.replace('/professional-courses/', '').replace('/enroll', '')
    : isProCourseDetailsRoute
    ? currentPath.replace('/professional-courses/', '')
    : null;
  const selectedProCourse =
    PROFESSIONAL_COURSES.find((c) => c.id === routeProCourseId) || PROFESSIONAL_COURSES[0];

  const isInternshipsRoute = currentPath === '/internships';
  const isInternshipApplyRoute =
    currentPath.startsWith('/internships/') && currentPath.endsWith('/apply');
  const isInternshipDetailsRoute =
    currentPath.startsWith('/internships/') && !isInternshipApplyRoute;
  const routeInternshipId = isInternshipApplyRoute
    ? currentPath.replace('/internships/', '').replace('/apply', '')
    : isInternshipDetailsRoute
    ? currentPath.replace('/internships/', '')
    : null;
  const selectedInternship =
    SAMPLE_INTERNSHIPS.find((i) => i.id === routeInternshipId) || SAMPLE_INTERNSHIPS[0];
  const isCertificatesRoute = currentPath === '/certificates';

  const rewardsSummary = useMemo(
    () => ({
      totalBadges:
        labsSummary.badges +
        testsSummary.badges +
        firstYearRewards.badgeCount,
      totalSuperBadges:
        labsSummary.superBadges +
        testsSummary.superBadges +
        firstYearRewards.superBadgeCount,
      items: [
        ...firstYearRewards.badges,
        {
          id: 'rw-1',
          title: 'DBMS & SQL Lab Mastery',
          description: 'Completed all SQL query & normalization labs.',
          date: '20 Apr 2026',
          isSuper: true,
        },
        {
          id: 'rw-2',
          title: 'Data Science & Analytics Path',
          description: 'Completed 100% of the Data Science Learning Path.',
          date: '15 May 2026',
          isSuper: true,
        },
        {
          id: 'rw-3',
          title: 'TCS NQT Mock Top Scorer',
          description: 'Achieved 90% in TCS NQT Foundation & Coding mocks.',
          date: '20 May 2026',
          isSuper: false,
        },
        {
          id: 'rw-4',
          title: 'Python Problem Solving',
          description: 'Solved all weekly Python lab challenges.',
          date: '15 Dec 2025',
          isSuper: false,
        },
      ],
    }),
    [labsSummary, testsSummary, firstYearRewards]
  );

  const codexSummary = useMemo(
    () => computeCodexSummary(codexProgress),
    [codexProgress]
  );

  const y3CodexSummary = useMemo(
    () => computeThirdYearCodexSummary(y3CodexProgress),
    [y3CodexProgress]
  );

  const neoPatWithXp = useMemo(
    () => ({
      ...NEO_PAT_DATA,
      score:
        NEO_PAT_DATA.score +
        firstYearRewards.xp +
        (Number(studentProfile.academicYear) === 3 ? y3CodexSummary.xp : codexSummary.xp),
    }),
    [firstYearRewards.xp, codexSummary.xp, y3CodexSummary.xp, studentProfile.academicYear]
  );

  const isSidebarCourses =
    currentPath === '/courses' ||
    isCoursesHubSubRoute ||
    (isCourseDetailsRoute && returnToPath === '/courses');

  const isSidebarLabs = currentPath === '/labs' || isLabDetailsRoute;
  const isSidebarTests = currentPath === '/tests' || isTestDetailsRoute;
  const isSidebarIde = currentPath === '/ide' || currentPath === '/coding-playground';
  const isSidebarLeaderboard = currentPath === '/leaderboard';

  const PATH_TO_NAV = {
    '/code-adventure': 'Code Adventure',
    '/interactive-coding-lab': 'Interactive Coding Lab',
    '/code-builder': 'Interactive Coding Lab',
    '/code-in-motion': 'Interactive Coding Lab',
    '/logic-debugging-lab': 'Logic & Debugging Lab',
    '/bug-hunter': 'Logic & Debugging Lab',
    '/logic-builder': 'Logic & Debugging Lab',
    '/digital-logic-lab': 'Digital Logic Lab',
    '/digital-logic': 'Digital Logic Lab',
    '/project-studio': 'Project Studio',
  };

  const isCodeXLabRoute = currentPath === '/codex-lab';
  const isCareerStudioRoute =
    currentPath === '/career-studio' || currentPath.startsWith('/career-studio/');
  const isTechDetectiveRoute =
    currentPath === '/techdetective' || currentPath.startsWith('/techdetective/');
  const routeCareerId = currentPath.startsWith('/career-studio/')
    ? currentPath.replace('/career-studio/', '')
    : null;

  const activeNav = isTechDetectiveRoute
    ? 'TechDetective'
    : isCareerStudioRoute
    ? 'Career Studio'
    : isCodeXLabRoute
    ? 'CodeX Lab'
    : PATH_TO_NAV[currentPath]
    ? PATH_TO_NAV[currentPath]
    : isProCoursesRoute || isProCourseDetailsRoute || isCourseEnrollRoute
    ? 'Pro Courses'
    : isInternshipsRoute
    ? 'Internships'
    : isCertificatesRoute
    ? 'Certificates'
    : isSidebarLeaderboard
    ? 'Leaderboard'
    : isSidebarIde
    ? 'Open IDE'
    : isSidebarTests
    ? 'Company Specific Test'
    : isSidebarLabs
    ? 'Labs'
    : isSidebarCourses
    ? 'Courses'
    : portalConfig.showDrives &&
      (isDrivesRoute || isDriveDetailsRoute || (activeTab === 'Drives' && currentPath === '/dashboard'))
    ? 'Drives'
    : 'Dashboard';

  const filteredUpcoming = searchQuery.trim()
    ? UPCOMING_ACTIVITIES.filter((a) =>
        a.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : UPCOMING_ACTIVITIES;

  function handleLoginSuccess(payload) {
    const resolvedStudent =
      payload?.student ||
      resolveStudentByEmail(payload?.email) || {
        ...STUDENT_PROFILE,
        academicYear: 3,
        yearLabel: '3rd Year',
      };
    sessionStorage.setItem('neopat_demo_auth', 'true');
    sessionStorage.setItem('neopat_demo_email', resolvedStudent.email);
    setStudentProfile(resolvedStudent);
    setFirstYearProgress(loadFirstYearProgress(resolvedStudent.registerNumber));
    setCodexProgress(loadCodexProgress(resolvedStudent.registerNumber));
    setY3CodexProgress(loadThirdYearCodexProgress(resolvedStudent.registerNumber));
    setPortfolio(loadStudentPortfolio(resolvedStudent));
    setProCoursesEnrollments(loadProCoursesEnrollment(resolvedStudent.registerNumber));
    setInternshipApplications(loadInternshipApplications(resolvedStudent.registerNumber));
    setCareerState(loadCareerStudioState(resolvedStudent.registerNumber));
    setTechDetectiveState(loadTechDetectiveState(resolvedStudent.registerNumber));
    setIsAuthenticated(true);
    setActiveTab('Skill');
    navigateTo('/dashboard');
    notify(`Signed in as ${resolvedStudent.name} (${resolvedStudent.yearLabel || 'Student'})`);
  }

  function handleLogout() {
    sessionStorage.removeItem('neopat_demo_auth');
    sessionStorage.removeItem('neopat_demo_email');
    setIsAuthenticated(false);
    navigateTo('/login');
  }

  if (!isAuthenticated || currentPath === '/login') {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        academicYear={studentProfile.academicYear || 3}
      />

      <div className="app-main">
        <Header
          student={studentProfile}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenProfileModal={() => navigateTo('/profile')}
          onOpenCertificates={() => navigateTo('/profile')}
          certificatesCount={STUDENT_CERTIFICATES.length}
          onLogout={handleLogout}
          onNotify={notify}
        />

        <main className="dashboard-content">
          {Number(studentProfile.academicYear) === 4 && isTechDetectiveRoute ? (
            <TechDetectivePage
              student={studentProfile}
              tdState={techDetectiveState}
              onUpdateTdState={updateTechDetectiveState}
              onNotify={notify}
            />
          ) : Number(studentProfile.academicYear) === 3 && isCareerStudioRoute ? (
            <CareerStudioPage
              routeCareerId={routeCareerId}
              student={studentProfile}
              portfolio={portfolio}
              careerState={careerState}
              onSelectCareer={handleSelectCareer}
              onClearCareerView={() => navigateTo('/career-studio')}
              onToggleLesson={handleToggleLesson}
              onCompleteExercise={handleCompleteExercise}
              onSaveQuizScore={handleSaveQuizScore}
              onToggleModuleComplete={handleToggleModuleComplete}
              onToggleCourseComplete={handleToggleCareerCourse}
              onSubmitProject={handleSubmitCareerProject}
              onSubmitCapstone={handleSubmitCareerCapstone}
              onToggleCertComplete={handleToggleCareerCert}
              onNavigate={navigateTo}
            />
          ) : isCodeXLabRoute && portalConfig.showCodeXLab && Number(studentProfile.academicYear) === 3 ? (
            <ThirdYearCodeXLabPage
              progress={y3CodexProgress}
              onSelectStation={(stationId) =>
                updateY3CodexProgress((prev) => ({ ...prev, lastStationId: stationId }))
              }
              onCompleteMission={(missionId) => {
                updateY3CodexProgress(
                  (prev) => ({
                    ...prev,
                    completedMissions: (prev.completedMissions || []).includes(missionId)
                      ? prev.completedMissions
                      : [...(prev.completedMissions || []), missionId],
                  }),
                  'lab',
                  `y3codex:${missionId}`
                );
                notify(`Third-Year Engineering ${missionId.toUpperCase()} completed!`);
              }}
            />
          ) : isCodeXLabRoute && portalConfig.showCodeXLab ? (
            <CodeXLabPage
              progress={codexProgress}
              onSelectStation={(stationId) =>
                updateCodexProgress((prev) => ({ ...prev, lastStationId: stationId }))
              }
              onCompleteMission={(missionId) => {
                updateCodexProgress(
                  (prev) => ({
                    ...prev,
                    completedMissions: (prev.completedMissions || []).includes(missionId)
                      ? prev.completedMissions
                      : [...(prev.completedMissions || []), missionId],
                  }),
                  'lab',
                  `codex:${missionId}`
                );
                notify(`Engineering ${missionId.toUpperCase()} completed!`);
              }}
              onSaveExperiment={(expObj) =>
                updateCodexProgress((prev) => {
                  const list = prev.customExperiments || [];
                  const exists = list.some((e) => e.id === expObj.id);
                  return {
                    ...prev,
                    customExperiments: exists
                      ? list.map((e) => (e.id === expObj.id ? expObj : e))
                      : [expObj, ...list],
                  };
                })
              }
              onSubmitExperiment={(expObj) => {
                updateCodexProgress(
                  (prev) => {
                    const list = prev.customExperiments || [];
                    const exists = list.some((e) => e.id === expObj.id);
                    const nextExps = exists
                      ? list.map((e) => (e.id === expObj.id ? expObj : e))
                      : [expObj, ...list];
                    const done = prev.completedMissions || [];
                    return {
                      ...prev,
                      customExperiments: nextExps,
                      completedMissions: done.includes('mission-07')
                        ? done
                        : [...done, 'mission-07'],
                    };
                  },
                  'project',
                  `codex:exp:${expObj.id}`
                );
                notify('Experiment submitted & Mission 07 cleared!');
              }}
              onNotify={notify}
            />
          ) : currentPath === '/code-adventure' ? (
            <CodeAdventurePage
              progress={firstYearProgress}
              onCompleteChallenge={(id) => appendUniqueProgress('adventureCompleted', id)}
              onNavigateRoute={navigateTo}
            />
          ) : currentPath === '/interactive-coding-lab' ||
            currentPath === '/code-builder' ||
            currentPath === '/code-in-motion' ? (
            <InteractiveCodingLabPage
              progress={firstYearProgress}
              onCompleteSnippet={(id) => appendUniqueProgress('codeInMotionWatched', id)}
              onCompleteBuilder={(id) => appendUniqueProgress('codeBuilderCompleted', id)}
            />
          ) : currentPath === '/logic-debugging-lab' ||
            currentPath === '/bug-hunter' ||
            currentPath === '/logic-builder' ? (
            <LogicDebuggingLabPage
              initialTab={currentPath === '/bug-hunter' ? 'bug' : 'logic'}
              academicYear={studentProfile.academicYear || 3}
              solvedPuzzles={firstYearProgress.logicBuilderSolved || []}
              onSolvePuzzle={(id) => appendUniqueProgress('logicBuilderSolved', id)}
              solvedBugs={firstYearProgress.bugHunterSolved || []}
              onSolveBug={(id) => appendUniqueProgress('bugHunterSolved', id)}
            />
          ) : currentPath === '/digital-logic-lab' ||
            currentPath === '/digital-logic' ? (
            <DigitalLogicLabPage
              progress={firstYearProgress}
              onCompleteChallenge={(id) => appendUniqueProgress('digitalLogicCompleted', id)}
            />
          ) : currentPath === '/predict-output' ? (
            <PredictOutputPage
              progress={firstYearProgress}
              onRecordPrediction={(qId, selectedIdx, isCorrect, reset = false) =>
                updateFyProgress((prev) => {
                  const nextMap = { ...(prev.predictAnswered || {}) };
                  if (reset) {
                    delete nextMap[qId];
                  } else {
                    nextMap[qId] = { selectedIdx, isCorrect };
                  }
                  const updated = { ...prev, predictAnswered: nextMap };
                  return isCorrect && !reset
                    ? appendActivityEvent(updated, 'weekly', `predict:${qId}`)
                    : updated;
                })
              }
            />
          ) : currentPath === '/coding-playground' ? (
            <OpenIdePage
              student={studentProfile}
              onNotify={notify}
              playgroundMode={true}
              solvedExercises={firstYearProgress.playgroundSolved || []}
              onSolveExercise={(id) => appendUniqueProgress('playgroundSolved', id)}
            />
          ) : currentPath === '/project-studio' ? (
            <ProjectStudioPage
              progress={firstYearProgress}
              onUpdateProjectState={(projId, nextProjState) =>
                updateFyProgress((prev) => {
                  const prevMods = prev.projectStudio?.[projId]?.completedModules?.length || 0;
                  const nextMods = nextProjState?.completedModules?.length || 0;
                  const wasSubmitted = Boolean(prev.projectStudio?.[projId]?.submitted);
                  const isSubmitted = Boolean(nextProjState?.submitted);
                  let updated = {
                    ...prev,
                    projectStudio: {
                      ...(prev.projectStudio || {}),
                      [projId]: nextProjState,
                    },
                  };
                  if (nextMods > prevMods) {
                    updated = appendActivityEvent(updated, 'project', `proj:${projId}:mod:${nextMods}`);
                  }
                  if (!wasSubmitted && isSubmitted) {
                    updated = appendActivityEvent(updated, 'project', `proj:${projId}:submitted`);
                  }
                  return updated;
                })
              }
              onNotify={notify}
            />
          ) : isCertificatesRoute ? (
            <MyCertificatesPage
              certificates={STUDENT_CERTIFICATES}
              student={studentProfile}
              globalSearch={searchQuery}
              onNotify={notify}
            />
          ) : isCourseEnrollRoute ? (
            <CourseEnrollmentPage
              course={selectedProCourse}
              student={studentProfile}
              alreadyEnrolled={Boolean(proCoursesEnrollments[selectedProCourse?.id]?.enrolled)}
              onUpdateStudent={setStudentProfile}
              onConfirmEnroll={handleEnrollProCourse}
              onBackToDetails={() => navigateTo(`/professional-courses/${selectedProCourse.id}`)}
              onBackToCatalog={() => navigateTo('/professional-courses')}
            />
          ) : isProCourseDetailsRoute ? (
            <ProfessionalCourseDetailsPage
              course={selectedProCourse}
              student={studentProfile}
              enrollment={proCoursesEnrollments[selectedProCourse?.id]}
              onBack={() => navigateTo('/professional-courses')}
              onStartEnroll={(id) => navigateTo(`/professional-courses/${id}/enroll`)}
              onToggleModule={handleToggleProCourseModule}
              onNotify={notify}
            />
          ) : isProCoursesRoute ? (
            <ProfessionalCoursesPage
              student={studentProfile}
              enrollments={proCoursesEnrollments}
              onOpenCourseDetails={(id) => navigateTo(`/professional-courses/${id}`)}
              onSendDeadlineReminder={handleSendDeadlineReminder}
              globalSearch={searchQuery}
            />
          ) : isInternshipApplyRoute ? (
            <InternshipApplicationPage
              internship={selectedInternship}
              student={studentProfile}
              portfolio={portfolio}
              existingApplication={internshipApplications.find(
                (a) => a.internshipId === selectedInternship?.id
              )}
              onUpdateStudent={setStudentProfile}
              onUpdatePortfolio={handleUpdatePortfolio}
              onSubmitApplication={handleApplyInternship}
              onBackToDetails={() => navigateTo(`/internships/${selectedInternship.id}`)}
              onBackToProfile={() => navigateTo('/profile')}
            />
          ) : isInternshipDetailsRoute ? (
            <InternshipDetailsPage
              internship={selectedInternship}
              student={studentProfile}
              portfolio={portfolio}
              application={internshipApplications.find(
                (a) => a.internshipId === selectedInternship?.id
              )}
              onBack={() => navigateTo('/profile')}
              onStartApply={(opp) => navigateTo(`/internships/${opp.id}/apply`)}
            />
          ) : isInternshipsRoute ? (
            <InternshipsPage
              student={studentProfile}
              portfolio={portfolio}
              applications={internshipApplications}
              onApplyInternship={handleApplyInternship}
              onUpdateApplicationStatus={handleUpdateInternshipStatus}
              onOpenProfile={() => navigateTo('/profile')}
              globalSearch={searchQuery}
            />
          ) : isProfileRoute ? (
            <StudentProfilePage
              student={studentProfile}
              portfolio={portfolio}
              proCoursesEnrollments={proCoursesEnrollments}
              internshipApplications={internshipApplications}
              onUpdateStudent={setStudentProfile}
              onUpdatePortfolio={handleUpdatePortfolio}
              onApplyInternship={handleApplyInternship}
              onUpdateApplicationStatus={handleUpdateInternshipStatus}
              onNavigate={navigateTo}
              onBack={() => navigateTo('/dashboard')}
              onNotify={notify}
            />
          ) : isDrivesRoute && portalConfig.showDrives ? (
            <DrivesTab
              drives={drivesCatalog}
              searchQuery={searchQuery}
              onViewDetails={(drive) => navigateTo(`/drives/${drive.id}`)}
            />
          ) : isDriveDetailsRoute && portalConfig.showDrives ? (
            <DriveDetailsPage
              drive={selectedDrive}
              student={studentProfile}
              onConfirmApply={handleConfirmDriveApply}
              onBack={() => navigateTo('/drives')}
            />
) : isSidebarLeaderboard ? (
            <LeaderboardPage globalSearch={searchQuery} />
          ) : isSidebarIde ? (
            <OpenIdePage student={studentProfile} onNotify={notify} />
          ) : isTestDetailsRoute ? (
            <TestDetailsPage
              test={selectedTest}
              onRecordAttempt={handleRecordTestAttempt}
              onBack={() => navigateTo('/tests')}
              onNotify={notify}
            />
          ) : currentPath === '/tests' ? (
            <MyTestsPage
              tests={testsCatalog}
              summary={testsSummary}
              globalSearch={searchQuery}
              filterState={myTestsFilter}
              onUpdateFilter={(patch) =>
                setMyTestsFilter((prev) => ({ ...prev, ...patch }))
              }
              onOpenTest={(test) => navigateTo(`/tests/${test.id}`)}
            />
          ) : isLabDetailsRoute ? (
            <LabDetailsPage
              lab={selectedLab}
              onCompleteLab={handleCompleteLab}
              onBack={() => navigateTo('/labs')}
              onNotify={notify}
            />
          ) : currentPath === '/labs' ? (
            <MyLabsPage
              labs={labsCatalog}
              summary={labsSummary}
              globalSearch={searchQuery}
              filterState={myLabsFilter}
              onUpdateFilter={(patch) =>
                setMyLabsFilter((prev) => ({ ...prev, ...patch }))
              }
              onOpenLab={(lab) => navigateTo(`/labs/${lab.id}`)}
            />
          ) : isCourseDetailsRoute ? (
            <CourseDetailsPage
              course={selectedCourse}
              backLabel={
                returnToPath === '/dashboard/courses'
                  ? 'Back to Dashboard Courses'
                  : 'Back to My Courses'
              }
              onBack={() => navigateTo(returnToPath)}
              onNotify={notify}
            />
          ) : currentPath === '/courses' ||
            currentPath === '/courses/fundamentals' ||
            currentPath === '/courses/exercises' ||
            currentPath === '/fundamentals' ||
            currentPath === '/practical-exercises' ? (
            <CoursesHubPage
              isFirstYear={portalConfig.isFirstYear}
              initialSubTab={
                currentPath.includes('fundamentals')
                  ? 'fundamentals'
                  : currentPath.includes('exercises')
                  ? 'exercises'
                  : 'courses'
              }
              courses={MY_COURSES_CATALOG}
              summary={COURSES_BADGES_SUMMARY}
              globalSearch={searchQuery}
              filterState={myCoursesFilter}
              onUpdateFilter={(patch) =>
                setMyCoursesFilter((prev) => ({ ...prev, ...patch }))
              }
              onOpenCourse={(course) =>
                handleOpenCourseDetails(course.id, '/courses')
              }
              firstYearProgress={firstYearProgress}
              onCompleteTopic={(id) => appendUniqueProgress('fundamentalsCompleted', id)}
              onSaveAssessment={(langId, res) =>
                updateFyProgress((prev) => {
                  const updated = {
                    ...prev,
                    fundamentalsAssessments: {
                      ...(prev.fundamentalsAssessments || {}),
                      [langId]: res,
                    },
                  };
                  return res?.passed
                    ? appendActivityEvent(updated, 'assessment', `fund-quiz:${langId}`)
                    : updated;
                })
              }
              onSolvePractical={(id) => appendUniqueProgress('practicalSolved', id)}
              onOpenPlayground={() => navigateTo('/coding-playground')}
              onNotify={notify}
            />
          ) : (
            <>
              {/* Dashboard Tabs Bar */}
              <div className="dashboard-tabs-row" role="tablist" aria-label="Dashboard Sections">
                {dashboardTabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab}
                    className={`dashboard-tab-btn ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => handleDashboardTabClick(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {currentPath === '/dashboard/courses' || activeTab === 'Course' ? (
                <CoursesPage
                  student={studentProfile}
                  globalSearch={searchQuery}
                  onNotify={notify}
                  onOpenCourse={(courseId) =>
                    handleOpenCourseDetails(courseId, '/dashboard/courses')
                  }
                />
              ) : (
                <>
                  {/* Page Title & Last Updated */}
                  <div className="dashboard-title-row">
                    <h1 className="dashboard-heading">
                      {portalConfig.isFirstYear ? 'First-Year Dashboard' : 'Dashboard'}
                    </h1>
                    <span className="last-updated-pill">
                      Last Updated on {studentProfile.lastUpdated || STUDENT_PROFILE.lastUpdated}
                    </span>
                  </div>

                  {/* Welcome Board */}
                  <WelcomeBoard student={studentProfile} stats={PROGRESS_OVERVIEW} />

                  {activeTab === 'Skill' && (
                    <>
                      {portalConfig.isFirstYear && (
                        <FirstYearHighlights
                          student={studentProfile}
                          progress={firstYearProgress}
                          rewards={firstYearRewards}
                          labsSummary={labsSummary}
                          onNavigate={navigateTo}
                        />
                      )}

                      <ActivityProfileCard
                        activityProfile={activityProfile}
                        onNavigate={navigateTo}
                      />

                      <div className="row-three-col">
                        <ContinueLearning
                          data={CONTINUE_LEARNING}
                          onContinue={() =>
                            handleOpenCourseDetails('mc-8', '/dashboard/courses')
                          }
                          onViewAll={() => handleDashboardTabClick('Course')}
                        />

                        <UpcomingActivities
                          activities={filteredUpcoming}
                          onSelectActivity={(act) =>
                            notify(`${act.title} — ${act.dateTime} (${act.status})`)
                          }
                          onViewAll={() =>
                            notify('Showing all upcoming scheduled activities')
                          }
                        />

                        <QuickAccess
                          items={visibleQuickAccessItems}
                          onQuickNavigate={handleQuickNavigate}
                        />
                      </div>

                      <ProgressOverview data={PROGRESS_OVERVIEW} />

                      <AssessmentRow
                        neoPat={neoPatWithXp}
                        neoColab={NEO_COLAB_DATA}
                        solvedQuestions={SOLVED_QUESTIONS}
                      />

                      <PerformanceCards cards={PERFORMANCE_CARDS} />

                      <CompactLeaderboard
                        onViewFullLeaderboard={() => navigateTo('/leaderboard')}
                      />

                      <div className="row-bottom-two">
                        <ContributionsHeatmap contributionData={CONTRIBUTION_DATA} />
                        <RecentActivity activities={RECENT_ACTIVITIES} />
                      </div>
                    </>
                  )}

                  {portalConfig.showDrives && activeTab === 'Drives' && (
                    <DrivesTab
                      drives={drivesCatalog}
                      searchQuery={searchQuery}
                      onViewDetails={(drive) => navigateTo(`/drives/${drive.id}`)}
                    />
                  )}
                </>
              )}
            </>
          )}
        </main>
      </div>

      {showProfileModal && (
        <ProfileModal
          student={studentProfile}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {toastMessage && (
        <div className="np-toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
