import React, { useState, useMemo, useEffect } from 'react';
import {
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Users,
  Plus,
  GraduationCap,
} from 'lucide-react';
import {
  calculateReadinessScore,
  YEAR_READINESS_CONFIG,
} from '../../services/placementCentralService';
import {
  CircularGauge,
  StatCard,
  ProgressBarRow,
  StatusPill,
} from '../shared/PlacementSharedUI';
import '../shared/PlacementFeatures.css';

export default function PlacementReadinessPage({
  role = 'student',
  currentStudent,
  allStudents = [],
  assignedStudentIds = [],
  onUpdateStudent,
  onNavigate,
  onNotify,
}) {
  const isStudent = role === 'student';
  const [selectedStudentId, setSelectedStudentId] = useState(
    currentStudent?.registerNumber || allStudents[0]?.registerNumber || ''
  );
  const [yearFilter, setYearFilter] = useState('All');
  const [newSkill, setNewSkill] = useState('');
  const [cgpaInput, setCgpaInput] = useState(currentStudent?.cgpa ?? 8.0);
  const [backlogInput, setBacklogInput] = useState(currentStudent?.activeBacklogs ?? 0);

  useEffect(() => {
    setCgpaInput(currentStudent?.cgpa ?? 8.0);
    setBacklogInput(currentStudent?.activeBacklogs ?? 0);
  }, [currentStudent?.registerNumber, currentStudent?.cgpa, currentStudent?.activeBacklogs]);

  const visibleCohort = useMemo(() => {
    if (role === 'mentor' || role === 'tutor') {
      const set = new Set(assignedStudentIds);
      const filtered = allStudents.filter((s) => set.has(s.registerNumber));
      return filtered.length > 0 ? filtered : allStudents;
    }
    return allStudents;
  }, [role, allStudents, assignedStudentIds]);

  const activeStudent = isStudent
    ? currentStudent
    : visibleCohort.find((s) => s.registerNumber === selectedStudentId) || visibleCohort[0];

  const readiness = useMemo(
    () => calculateReadinessScore(activeStudent),
    [activeStudent]
  );

  const cohortWithScores = useMemo(
    () =>
      visibleCohort.map((s) => ({
        student: s,
        readiness: calculateReadinessScore(s),
      })),
    [visibleCohort]
  );

  const yearComparison = useMemo(() => {
    return [1, 2, 3, 4].map((yr) => {
      const list = cohortWithScores.filter((item) => Number(item.student.academicYear) === yr);
      const avg =
        list.length > 0
          ? Math.round(list.reduce((sum, i) => sum + i.readiness.overall, 0) / list.length)
          : 0;
      return {
        year: yr,
        label: `${yr === 1 ? '1st' : yr === 2 ? '2nd' : yr === 3 ? '3rd' : '4th'} Year`,
        count: list.length,
        avg,
        target: YEAR_READINESS_CONFIG[yr].targetScore,
      };
    });
  }, [cohortWithScores]);

  const deptAverage = useMemo(() => {
    if (cohortWithScores.length === 0) return 0;
    return Math.round(
      cohortWithScores.reduce((sum, i) => sum + i.readiness.overall, 0) / cohortWithScores.length
    );
  }, [cohortWithScores]);

  const attentionList = useMemo(
    () =>
      cohortWithScores.filter(
        (i) => i.readiness.overall < 65 || Number(i.student.activeBacklogs) > 0
      ),
    [cohortWithScores]
  );

  const filteredCohort = useMemo(() => {
    if (yearFilter === 'All') return cohortWithScores;
    return cohortWithScores.filter((i) => String(i.student.academicYear) === String(yearFilter));
  }, [cohortWithScores, yearFilter]);

  function handleSaveAcademicStats(e) {
    e.preventDefault();
    if (!activeStudent || !onUpdateStudent) return;
    const parsedCgpa = Math.max(0, Math.min(10, parseFloat(cgpaInput) || 0));
    const parsedBacklogs = Math.max(0, parseInt(backlogInput, 10) || 0);
    onUpdateStudent(activeStudent.registerNumber, (prev) => ({
      ...prev,
      cgpa: Number(parsedCgpa.toFixed(2)),
      activeBacklogs: parsedBacklogs,
    }));
    onNotify?.('Academic stats updated! Readiness Score & Company Eligibility recalculated.');
  }

  function handleAddSkill(e) {
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed || !activeStudent || !onUpdateStudent) return;
    onUpdateStudent(activeStudent.registerNumber, (prev) => {
      const existing = prev.skills || [];
      if (existing.some((s) => s.toLowerCase() === trimmed.toLowerCase())) return prev;
      return { ...prev, skills: [...existing, trimmed] };
    });
    setNewSkill('');
    onNotify?.(`Added skill "${trimmed}" — Readiness & Eligibility updated!`);
  }

  return (
    <div className="pf-page">
      <div className="pf-header-bar">
        <div className="pf-title-group">
          <h1>
            {isStudent
              ? `Placement Readiness Score (${activeStudent?.yearLabel})`
              : `${role.toUpperCase()} — Placement Readiness Analytics`}
          </h1>
          <p>
            {isStudent
              ? 'Dynamic 100-point score calculated from your academics, skills, coding, projects, certifications, and interviews.'
              : 'Real-time student readiness tracking, year-wise comparison, and early intervention insights.'}
          </p>
        </div>
        {isStudent && readiness && (
          <div className="pf-badge-pill pf-pill-blue">
            <Target size={14} />
            <span>Target Score: {readiness.targetScore}/100</span>
          </div>
        )}
      </div>

      {!isStudent && (
        <>
          <div className="pf-grid-4">
            <StatCard
              icon={Users}
              label="Monitored Students"
              value={cohortWithScores.length}
              sub="Across active batches"
            />
            <StatCard
              icon={TrendingUp}
              iconBg="#dcfce7"
              iconColor="#15803d"
              label="Average Readiness"
              value={`${deptAverage}/100`}
              sub="Dynamic cohort mean"
            />
            <StatCard
              icon={AlertTriangle}
              iconBg="#fee2e2"
              iconColor="#b91c1c"
              label="Needs Attention"
              value={attentionList.length}
              sub="Score < 65 or backlogs"
            />
            <StatCard
              icon={GraduationCap}
              iconBg="#f3e8ff"
              iconColor="#7c3aed"
              label="Job Ready / Star"
              value={cohortWithScores.filter((i) => i.readiness.overall >= 72).length}
              sub="Meeting placement benchmark"
            />
          </div>

          <div className="pf-grid-2">
            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Year-Wise Readiness Comparison</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {yearComparison.map((yc) => (
                  <ProgressBarRow
                    key={yc.year}
                    label={`${yc.label} (${yc.count} students)`}
                    value={yc.avg}
                    rightText={`${yc.avg}/100 (Target ${yc.target})`}
                    color={yc.avg >= yc.target ? '#16a34a' : '#2563eb'}
                  />
                ))}
              </div>
            </div>

            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Students Needing Attention</span>
                <span className="pf-badge-pill pf-pill-red">{attentionList.length} Flagged</span>
              </div>
              {attentionList.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  All monitored students are currently above the minimum readiness threshold.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {attentionList.slice(0, 4).map(({ student, readiness: r }) => (
                    <div
                      key={student.registerNumber}
                      className="pf-alert-box warning"
                      style={{ justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <div>
                        <strong style={{ fontSize: 13 }}>{student.name}</strong>{' '}
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          ({student.yearLabel} • CGPA {student.cgpa})
                        </span>
                        <div style={{ fontSize: 12, color: '#92400e', marginTop: 2 }}>
                          Readiness: {r.overall}/100 • {r.recommendedActivities[0]}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="np-btn-outline"
                        onClick={() => setSelectedStudentId(student.registerNumber)}
                      >
                        Inspect
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="np-card">
            <div className="np-card-header">
              <span className="np-card-title">Student Readiness Directory</span>
              <select
                className="pf-select"
                style={{ width: 150 }}
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
              >
                <option value="All">All Years</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>
            <div className="pf-table-wrap">
              <table className="pf-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Year</th>
                    <th>CGPA</th>
                    <th>Score</th>
                    <th>Level</th>
                    <th>Coding Solved</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCohort.map(({ student, readiness: r }) => (
                    <tr key={student.registerNumber}>
                      <td>
                        <strong>{student.name}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          {student.registerNumber}
                        </div>
                      </td>
                      <td>{student.yearLabel}</td>
                      <td>{Number(student.cgpa).toFixed(2)}</td>
                      <td>
                        <strong>{r.overall}</strong> / 100
                      </td>
                      <td>
                        <StatusPill status={r.level} />
                      </td>
                      <td>{student.codingStats?.solved || 0}</td>
                      <td>
                        <button
                          type="button"
                          className="np-btn-outline"
                          onClick={() => setSelectedStudentId(student.registerNumber)}
                        >
                          View Breakdown
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeStudent && readiness && (
        <>
          <div className="pf-grid-2">
            <div className="np-card" style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
              <CircularGauge
                value={readiness.overall}
                size={152}
                strokeWidth={12}
                color={readiness.levelColor}
                label={readiness.level}
              />
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>{activeStudent.name}</h2>
                  <StatusPill status={readiness.level} />
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>
                  {activeStudent.yearLabel} • CGPA {Number(activeStudent.cgpa).toFixed(2)} • Active Backlogs:{' '}
                  {activeStudent.activeBacklogs || 0}
                </p>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
                  {activeStudent.yearLabel} Focus Areas:
                </div>
                <div className="pf-chip-list">
                  {readiness.focusAreas.map((f) => (
                    <span key={f} className="pf-chip match">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Category-Wise Breakdown (100%)</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                {readiness.categories.map((cat) => (
                  <ProgressBarRow
                    key={cat.key}
                    label={`${cat.label} (${cat.weight}%)`}
                    value={cat.score}
                    rightText={`${cat.score}/100`}
                    color={
                      cat.score >= 80
                        ? '#16a34a'
                        : cat.score >= 65
                        ? '#2563eb'
                        : '#d97706'
                    }
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="pf-grid-3">
            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Strengths & Weaknesses</span>
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#15803d', marginBottom: 6 }}>
                  Top Strengths
                </div>
                <div className="pf-chip-list">
                  {readiness.strengths.map((s) => (
                    <span key={s} className="pf-chip match">
                      <CheckCircle2 size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#b45309', marginBottom: 6 }}>
                  Areas Needing Focus
                </div>
                <div className="pf-chip-list">
                  {readiness.weaknesses.map((w) => (
                    <span key={w} className="pf-chip missing">
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Skills to Improve</span>
              </div>
              {readiness.skillsToImprove.length === 0 ? (
                <p style={{ fontSize: 13, color: '#15803d', fontWeight: 600 }}>
                  All core skills for {activeStudent.yearLabel} are covered!
                </p>
              ) : (
                <div className="pf-chip-list" style={{ marginBottom: 12 }}>
                  {readiness.skillsToImprove.map((sk) => (
                    <span key={sk} className="pf-chip missing">
                      Missing: {sk}
                    </span>
                  ))}
                </div>
              )}
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                Current Verified Skills ({activeStudent.skills?.length || 0})
              </div>
              <div className="pf-chip-list">
                {(activeStudent.skills || []).map((sk) => (
                  <span key={sk} className="pf-chip">
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Recommended Next Activities</span>
                <Sparkles size={16} color="#2563eb" />
              </div>
              <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                {readiness.recommendedActivities.map((act, idx) => (
                  <li key={idx} style={{ color: 'var(--text-secondary)' }}>
                    {act}
                  </li>
                ))}
              </ul>
              {isStudent && onNavigate && (
                <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="np-btn-primary" onClick={() => onNavigate('/practice-tracker')}>
                    Open Practice & Track
                  </button>
                  <button type="button" className="np-btn-outline" onClick={() => onNavigate('/eligibility')}>
                    Check Eligibility
                  </button>
                </div>
              )}
            </div>
          </div>

          {isStudent && (
            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Update Academic & Skill Profile (Live Sync)</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Changes immediately update Readiness Score & Company Eligibility
                </span>
              </div>
              <div className="pf-grid-2">
                <form onSubmit={handleSaveAcademicStats} style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 110 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                      CGPA (0 - 10)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      className="pf-input"
                      value={cgpaInput}
                      onChange={(e) => setCgpaInput(e.target.value)}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 110 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                      Active Backlogs
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="15"
                      className="pf-input"
                      value={backlogInput}
                      onChange={(e) => setBacklogInput(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="np-btn-primary">
                    Save & Recalculate
                  </button>
                </form>

                <form onSubmit={handleAddSkill} style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                      Add Technical Skill
                    </label>
                    <input
                      type="text"
                      className="pf-input"
                      placeholder="e.g. System Design, REST APIs, React"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="np-btn-outline">
                    <Plus size={14} /> Add Skill
                  </button>
                </form>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
