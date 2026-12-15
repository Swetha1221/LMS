import React, { useState, useMemo } from 'react';
import {
  Building2,
  Bell,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Edit3,
  Plus,
  Save,
  Users,
} from 'lucide-react';
import {
  evaluateCompanyEligibility,
  generateSmartAlerts,
} from '../../services/placementCentralService';
import { StatCard, StatusPill } from '../shared/PlacementSharedUI';
import '../shared/PlacementFeatures.css';

export default function EligibilityMatcherPage({
  role = 'student',
  currentStudent,
  allStudents = [],
  assignedStudentIds = [],
  companies = [],
  customAlerts = [],
  readAlertIds = [],
  onMarkAlertRead,
  onSaveCompany,
  onAddCompany,
  onNavigate,
  onNotify,
}) {
  const isStudent = role === 'student';
  const canManageCompanies = role === 'hr' || role === 'admin';
  const [categoryTab, setCategoryTab] = useState('All');
  const [editingCompanyId, setEditingCompanyId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCompForm, setNewCompForm] = useState({
    name: '',
    tier: 'Enterprise IT',
    ctc: '6.0 LPA (Illustrative)',
    minCgpa: 7.0,
    maxBacklogs: 0,
    requiredSkills: 'Data Structures, SQL',
    requiredLanguages: 'Java, Python',
  });

  const visibleCohort = useMemo(() => {
    if (role === 'mentor' || role === 'tutor') {
      const set = new Set(assignedStudentIds);
      const list = allStudents.filter((s) => set.has(s.registerNumber));
      return list.length > 0 ? list : allStudents;
    }
    return allStudents;
  }, [role, allStudents, assignedStudentIds]);

  const studentEvaluations = useMemo(() => {
    if (!currentStudent) return [];
    return companies.map((comp) => evaluateCompanyEligibility(currentStudent, comp));
  }, [currentStudent, companies]);

  const eligibleList = studentEvaluations.filter((e) => e.status === 'Eligible');
  const almostList = studentEvaluations.filter((e) => e.status === 'Almost Eligible');
  const notYetList = studentEvaluations.filter((e) => e.status === 'Not Yet Eligible');

  const smartAlerts = useMemo(() => {
    if (!currentStudent) return [];
    return generateSmartAlerts(currentStudent, companies, customAlerts, readAlertIds);
  }, [currentStudent, companies, customAlerts, readAlertIds]);

  const filteredEvaluations = useMemo(() => {
    if (categoryTab === 'Eligible') return eligibleList;
    if (categoryTab === 'Almost Eligible') return almostList;
    if (categoryTab === 'Not Yet Eligible') return notYetList;
    return studentEvaluations;
  }, [categoryTab, eligibleList, almostList, notYetList, studentEvaluations]);

  // Cohort analytics for Mentor/Tutor/HOD/Coordinator/HR
  const cohortAnalytics = useMemo(() => {
    const gapCounts = {};
    const studentSummaries = visibleCohort.map((st) => {
      const evals = companies.map((c) => evaluateCompanyEligibility(st, c));
      const eligCount = evals.filter((e) => e.status === 'Eligible').length;
      const almostCount = evals.filter((e) => e.status === 'Almost Eligible').length;
      evals.forEach((e) => {
        e.missingSkills.forEach((sk) => {
          gapCounts[sk] = (gapCounts[sk] || 0) + 1;
        });
      });
      return { student: st, eligCount, almostCount, evals };
    });

    const commonGaps = Object.entries(gapCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    const approaching = studentSummaries.filter((s) => s.almostCount > 0);
    const struggling = studentSummaries.filter((s) => s.eligCount === 0);

    return { studentSummaries, commonGaps, approaching, struggling };
  }, [visibleCohort, companies]);

  function startEditCompany(comp) {
    setEditingCompanyId(comp.id);
    setEditDraft({
      ...comp,
      minCgpa: comp.eligibility.minCgpa,
      maxBacklogs: comp.eligibility.maxBacklogs,
      requiredSkillsStr: (comp.eligibility.requiredSkills || []).join(', '),
      requiredLanguagesStr: (comp.eligibility.requiredLanguages || []).join(', '),
      eligibleYearsStr: (comp.eligibility.eligibleYears || [3, 4]).join(', '),
    });
  }

  function handleSaveEdit(e) {
    e.preventDefault();
    if (!editDraft || !onSaveCompany) return;
    const updated = {
      ...editDraft,
      eligibility: {
        ...editDraft.eligibility,
        minCgpa: Number(editDraft.minCgpa) || 6.0,
        maxBacklogs: Number(editDraft.maxBacklogs) || 0,
        requiredSkills: editDraft.requiredSkillsStr
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        requiredLanguages: editDraft.requiredLanguagesStr
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        eligibleYears: editDraft.eligibleYearsStr
          .split(',')
          .map((n) => parseInt(n.trim(), 10))
          .filter((n) => [1, 2, 3, 4].includes(n)),
      },
    };
    delete updated.minCgpa;
    delete updated.maxBacklogs;
    delete updated.requiredSkillsStr;
    delete updated.requiredLanguagesStr;
    delete updated.eligibleYearsStr;
    onSaveCompany(updated);
    setEditingCompanyId(null);
    setEditDraft(null);
    onNotify?.(`Updated eligibility criteria for ${updated.name}. Smart alerts notified!`);
  }

  function handleCreateCompany(e) {
    e.preventDefault();
    if (!newCompForm.name.trim() || !onAddCompany) return;
    const id = newCompForm.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const comp = {
      id: `${id}-${Date.now()}`,
      name: newCompForm.name.trim(),
      fullName: newCompForm.name.trim(),
      initials: newCompForm.name.trim().slice(0, 2).toUpperCase(),
      color: '#2563eb',
      tier: newCompForm.tier,
      ctc: newCompForm.ctc,
      overview: `Illustrative mock company profile for ${newCompForm.name.trim()}.`,
      illustrativeNote: 'Illustrative mock recruitment pattern for campus preparation only.',
      eligibility: {
        minCgpa: Number(newCompForm.minCgpa) || 7.0,
        maxBacklogs: Number(newCompForm.maxBacklogs) || 0,
        eligibleYears: [3, 4],
        requiredSkills: newCompForm.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
        requiredLanguages: newCompForm.requiredLanguages.split(',').map((s) => s.trim()).filter(Boolean),
        requiredCertifications: [],
        otherCriteria: 'Configurable mock requirement.',
      },
      prepContent: {
        aptitude: ['Quantitative & Analytical Reasoning'],
        logical: ['Logical Puzzles & Pattern Series'],
        techMcqs: ['Core CS & Programming Fundamentals'],
        codingQuestions: [{ title: 'Array & String Problem Solving', difficulty: 'Medium', topic: 'Arrays' }],
        concepts: ['Data Structures & SQL'],
        interviewQuestions: ['Explain your key academic project.'],
        hrPrep: ['Why this company?'],
        sampleAssessment: [],
      },
    };
    onAddCompany(comp);
    setShowAddForm(false);
    setNewCompForm({
      name: '',
      tier: 'Enterprise IT',
      ctc: '6.0 LPA (Illustrative)',
      minCgpa: 7.0,
      maxBacklogs: 0,
      requiredSkills: 'Data Structures, SQL',
      requiredLanguages: 'Java, Python',
    });
    onNotify?.(`Added mock company "${comp.name}" to Eligibility Matcher & Prep Hub!`);
  }

  return (
    <div className="pf-page">
      <div className="pf-header-bar">
        <div className="pf-title-group">
          <h1>
            {isStudent
              ? 'Company Eligibility Matcher & Smart Alerts'
              : `${role.toUpperCase()} — Eligibility & Skill Gap Insights`}
          </h1>
          <p>
            Illustrative mock criteria used for academic preparation — dynamically matched against student CGPA, backlogs, and skills.
          </p>
        </div>
        {canManageCompanies && (
          <button
            type="button"
            className="np-btn-primary"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            <Plus size={15} /> Add Mock Company
          </button>
        )}
      </div>

      {isStudent ? (
        <>
          <div className="pf-grid-4">
            <StatCard
              icon={CheckCircle2}
              iconBg="#dcfce7"
              iconColor="#15803d"
              label="Eligible Companies"
              value={eligibleList.length}
              sub="All criteria met"
            />
            <StatCard
              icon={AlertCircle}
              iconBg="#fef3c7"
              iconColor="#b45309"
              label="Almost Eligible"
              value={almostList.length}
              sub="Close CGPA or 1-2 skill gaps"
            />
            <StatCard
              icon={XCircle}
              iconBg="#fee2e2"
              iconColor="#b91c1c"
              label="Not Yet Eligible"
              value={notYetList.length}
              sub="Needs academic/skill growth"
            />
            <StatCard
              icon={Bell}
              iconBg="#eff6ff"
              iconColor="#2563eb"
              label="Smart Alerts"
              value={smartAlerts.filter((a) => a.unread).length}
              sub={`${smartAlerts.length} total active`}
            />
          </div>

          {/* Smart Alerts Section */}
          <div className="np-card">
            <div className="np-card-header">
              <span className="np-card-title">Smart Placement Alerts</span>
              <span className="pf-badge-pill pf-pill-blue">Auto-Generated</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {smartAlerts.slice(0, 5).map((alert) => (
                <div
                  key={alert.id}
                  className={`pf-alert-box ${alert.type}`}
                  style={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                      {alert.title}
                      {alert.unread && (
                        <span
                          className="pf-badge-pill pf-pill-blue"
                          style={{ marginLeft: 8, fontSize: 10.5, padding: '2px 7px' }}
                        >
                          New
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                      {alert.message}
                    </div>
                  </div>
                  {alert.unread && onMarkAlertRead && (
                    <button
                      type="button"
                      className="np-btn-outline"
                      onClick={() => onMarkAlertRead(alert.id)}
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="pf-tabs">
            {['All', 'Eligible', 'Almost Eligible', 'Not Yet Eligible'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`pf-tab-btn ${categoryTab === tab ? 'active' : ''}`}
                onClick={() => setCategoryTab(tab)}
              >
                {tab} (
                {tab === 'All'
                  ? studentEvaluations.length
                  : tab === 'Eligible'
                  ? eligibleList.length
                  : tab === 'Almost Eligible'
                  ? almostList.length
                  : notYetList.length}
                )
              </button>
            ))}
          </div>

          {/* Company Cards */}
          <div className="pf-grid-2">
            {filteredEvaluations.map((ev) => (
              <div key={ev.company.id} className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        background: ev.company.color,
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: 14,
                      }}
                    >
                      {ev.company.initials}
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700 }}>{ev.company.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {ev.company.tier} • {ev.company.ctc}
                      </div>
                    </div>
                  </div>
                  <StatusPill status={ev.status} />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: 8,
                    padding: '10px 12px',
                    background: 'var(--bg-subtle)',
                    borderRadius: 8,
                    fontSize: 12.5,
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Required CGPA:</span>{' '}
                    <strong>{ev.minCgpa.toFixed(2)}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Your CGPA:</span>{' '}
                    <strong style={{ color: ev.cgpaOk ? '#15803d' : '#b91c1c' }}>
                      {ev.studentCgpa.toFixed(2)}
                    </strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Max Backlogs:</span>{' '}
                    <strong>{ev.company.eligibility.maxBacklogs}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Eligible Years:</span>{' '}
                    <strong>{(ev.company.eligibility.eligibleYears || []).join(', ')}</strong>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Required Skills</div>
                  <div className="pf-chip-list">
                    {ev.matchingSkills.map((sk) => (
                      <span key={sk} className="pf-chip match">
                        ✓ {sk}
                      </span>
                    ))}
                    {ev.missingSkills.map((sk) => (
                      <span key={sk} className="pf-chip missing">
                        ✗ {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', background: '#f8fafc', padding: 10, borderRadius: 8 }}>
                  <strong>Suggestion:</strong> {ev.suggestion}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="np-btn-outline"
                    onClick={() => onNavigate?.('/company-prep')}
                  >
                    Prepare in Company Hub
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="pf-grid-3">
            <StatCard
              icon={Users}
              label="Approaching Eligibility"
              value={cohortAnalytics.approaching.length}
              sub="Almost Eligible for 1+ companies"
            />
            <StatCard
              icon={AlertCircle}
              iconBg="#fee2e2"
              iconColor="#b91c1c"
              label="Not Meeting Criteria"
              value={cohortAnalytics.struggling.length}
              sub="0 eligible companies currently"
            />
            <StatCard
              icon={Building2}
              iconBg="#eff6ff"
              iconColor="#2563eb"
              label="Configured Companies"
              value={companies.length}
              sub="Illustrative mock profiles"
            />
          </div>

          {showAddForm && canManageCompanies && (
            <form className="np-card" onSubmit={handleCreateCompany}>
              <div className="np-card-header">
                <span className="np-card-title">Add New Mock Company Criteria</span>
              </div>
              <div className="pf-grid-3">
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Company Name</label>
                  <input
                    className="pf-input"
                    required
                    value={newCompForm.name}
                    onChange={(e) => setNewCompForm({ ...newCompForm, name: e.target.value })}
                    placeholder="e.g. Oracle"
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Minimum CGPA</label>
                  <input
                    type="number"
                    step="0.1"
                    className="pf-input"
                    value={newCompForm.minCgpa}
                    onChange={(e) => setNewCompForm({ ...newCompForm, minCgpa: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Max Backlogs</label>
                  <input
                    type="number"
                    className="pf-input"
                    value={newCompForm.maxBacklogs}
                    onChange={(e) => setNewCompForm({ ...newCompForm, maxBacklogs: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Required Skills (comma-separated)</label>
                  <input
                    className="pf-input"
                    value={newCompForm.requiredSkills}
                    onChange={(e) => setNewCompForm({ ...newCompForm, requiredSkills: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Required Languages</label>
                  <input
                    className="pf-input"
                    value={newCompForm.requiredLanguages}
                    onChange={(e) => setNewCompForm({ ...newCompForm, requiredLanguages: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                  <button type="submit" className="np-btn-primary">
                    Save Company
                  </button>
                  <button type="button" className="np-btn-outline" onClick={() => setShowAddForm(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="pf-grid-2">
            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Common Skill Gaps Across Cohort</span>
              </div>
              <div className="pf-chip-list">
                {cohortAnalytics.commonGaps.map(([skill, count]) => (
                  <span key={skill} className="pf-chip missing">
                    {skill} ({count} company-student gaps)
                  </span>
                ))}
              </div>
            </div>

            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Students Requiring Academic/Skill Improvement</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {cohortAnalytics.struggling.slice(0, 4).map(({ student }) => (
                  <div key={student.registerNumber} className="pf-alert-box warning">
                    <div>
                      <strong style={{ fontSize: 13 }}>{student.name}</strong> ({student.yearLabel}) — CGPA{' '}
                      {student.cgpa}, Backlogs: {student.activeBacklogs}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="np-card">
            <div className="np-card-header">
              <span className="np-card-title">Student Eligibility Matrix</span>
            </div>
            <div className="pf-table-wrap">
              <table className="pf-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Year</th>
                    <th>CGPA</th>
                    <th>Eligible</th>
                    <th>Almost Eligible</th>
                    <th>Top Gap</th>
                  </tr>
                </thead>
                <tbody>
                  {cohortAnalytics.studentSummaries.map(({ student, eligCount, almostCount, evals }) => {
                    const firstGap = evals.find((e) => e.missingSkills.length > 0)?.missingSkills[0] || 'None';
                    return (
                      <tr key={student.registerNumber}>
                        <td>
                          <strong>{student.name}</strong>
                        </td>
                        <td>{student.yearLabel}</td>
                        <td>{Number(student.cgpa).toFixed(2)}</td>
                        <td>
                          <span className="pf-badge-pill pf-pill-green">{eligCount}</span>
                        </td>
                        <td>
                          <span className="pf-badge-pill pf-pill-amber">{almostCount}</span>
                        </td>
                        <td>{firstGap}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {canManageCompanies && (
            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Company Eligibility Criteria Manager (Illustrative Mock Data)</span>
              </div>
              <div className="pf-table-wrap">
                <table className="pf-table">
                  <thead>
                    <tr>
                      <th>Company</th>
                      <th>Min CGPA</th>
                      <th>Max Backlogs</th>
                      <th>Years</th>
                      <th>Required Skills</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {companies.map((c) => {
                      const isEditing = editingCompanyId === c.id;
                      return (
                        <tr key={c.id}>
                          <td>
                            <strong>{c.name}</strong>
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                type="number"
                                step="0.1"
                                className="pf-input"
                                style={{ width: 80 }}
                                value={editDraft.minCgpa}
                                onChange={(e) => setEditDraft({ ...editDraft, minCgpa: e.target.value })}
                              />
                            ) : (
                              c.eligibility.minCgpa
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                type="number"
                                className="pf-input"
                                style={{ width: 70 }}
                                value={editDraft.maxBacklogs}
                                onChange={(e) => setEditDraft({ ...editDraft, maxBacklogs: e.target.value })}
                              />
                            ) : (
                              c.eligibility.maxBacklogs
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                className="pf-input"
                                style={{ width: 100 }}
                                value={editDraft.eligibleYearsStr}
                                onChange={(e) => setEditDraft({ ...editDraft, eligibleYearsStr: e.target.value })}
                              />
                            ) : (
                              (c.eligibility.eligibleYears || []).join(', ')
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                className="pf-input"
                                value={editDraft.requiredSkillsStr}
                                onChange={(e) => setEditDraft({ ...editDraft, requiredSkillsStr: e.target.value })}
                              />
                            ) : (
                              (c.eligibility.requiredSkills || []).join(', ')
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <button type="button" className="np-btn-primary" onClick={handleSaveEdit}>
                                <Save size={13} /> Save
                              </button>
                            ) : (
                              <button type="button" className="np-btn-outline" onClick={() => startEditCompany(c)}>
                                <Edit3 size={13} /> Edit
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
