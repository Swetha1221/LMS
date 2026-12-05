import React from 'react';
import {
  FileEdit,
  ClipboardCheck,
  CheckCircle2,
  ClipboardX,
} from 'lucide-react';
import './WelcomeBoard.css';

export default function WelcomeBoard({ student, stats }) {
  const studentName = student?.name?.trim() || 'Student';
  const enrolledCount = stats?.coursesEnrolled ?? 0;
  const completionPct = `${Number(stats?.overallCompletion ?? 0).toFixed(2)}%`;
  const completedCount = stats?.completedCourses ?? 0;
  const expiredCount = stats?.expiredCourses ?? 0;

  return (
    <section className="welcome-banner-section" aria-label="Student Welcome Banner">
      <div className="welcome-navy-banner">
        <h2 className="welcome-greeting">
          Hello, <span className="welcome-name-highlight">{studentName}</span>{' '}
          <span className="welcome-wave" role="img" aria-label="wave">
            👋
          </span>
        </h2>
        <p className="welcome-subline">
          Welcome to our online learning platform! We&apos;re excited to have you here and help you achieve your goals.
        </p>
        <p className="welcome-luck">Good Luck with your learning.</p>
      </div>

      <div className="welcome-stats-overlap">
        <div className="welcome-stat-card">
          <span className="welcome-stat-icon slate">
            <FileEdit size={18} />
          </span>
          <div>
            <strong className="welcome-stat-val">{enrolledCount}</strong>
            <span className="welcome-stat-label">Courses Enrolled</span>
          </div>
        </div>

        <div className="welcome-stat-card">
          <span className="welcome-stat-icon indigo">
            <ClipboardCheck size={18} />
          </span>
          <div>
            <strong className="welcome-stat-val">{completionPct}</strong>
            <span className="welcome-stat-label">Overall Completion</span>
          </div>
        </div>

        <div className="welcome-stat-card">
          <span className="welcome-stat-icon green">
            <CheckCircle2 size={18} />
          </span>
          <div>
            <strong className="welcome-stat-val">{completedCount}</strong>
            <span className="welcome-stat-label">Completed</span>
          </div>
        </div>

        <div className="welcome-stat-card">
          <span className="welcome-stat-icon red">
            <ClipboardX size={18} />
          </span>
          <div>
            <strong className="welcome-stat-val">{expiredCount}</strong>
            <span className="welcome-stat-label">Expired</span>
          </div>
        </div>
      </div>
    </section>
  );
}
