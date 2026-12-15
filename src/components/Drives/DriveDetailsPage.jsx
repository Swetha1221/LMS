import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  MapPin,
  Globe,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  Clock,
  FileText,
  Award,
  Layers,
  X,
  AlertCircle,
} from 'lucide-react';
import { analyzeDriveEligibility } from '../../utils/driveEligibility';
import CgpaGapIndicator from './CgpaGapIndicator';
import './DriveDetailsPage.css';

export default function DriveDetailsPage({
  drive,
  student,
  onConfirmApply,
  onBack,
}) {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);

  const analysis = useMemo(
    () => analyzeDriveEligibility(drive, student),
    [drive, student]
  );
  const { isEligible } = analysis;
  const canApply = isEligible && drive.applicationOpen && !drive.registered;

  function handleConfirm() {
    onConfirmApply(drive.id);
    setShowConfirmModal(false);
  }

  return (
    <div className="drive-details-page">
      <div>
        <button type="button" className="mc-back-link" onClick={onBack}>
          <ArrowLeft size={14} />
          <span>Back to Drives</span>
        </button>
      </div>

      {/* A. Company Overview Banner */}
      <section className="dd-overview-banner">
        <div className="dd-banner-left">
          <div
            className="dd-company-logo"
            style={{ backgroundColor: drive.logoColor || '#1d4ed8' }}
          >
            {drive.logoInitials || drive.company.slice(0, 2).toUpperCase()}
          </div>

          <div>
            <div className="dd-company-title-row">
              <h1 className="dd-company-name">{drive.company}</h1>
              <span className="dd-industry-pill">{drive.industry}</span>
              {drive.registered && (
                <span className="dd-registered-pill">
                  <CheckCircle2 size={13} /> Registered
                </span>
              )}
            </div>
            <p className="dd-company-intro">{drive.intro}</p>

            <div className="dd-company-meta">
              <span>
                <MapPin size={13} /> {drive.location}
              </span>
              {drive.website && (
                <a
                  href={drive.website}
                  target="_blank"
                  rel="noreferrer"
                  className="dd-website-link"
                >
                  <Globe size={13} /> {drive.website}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="dd-ctc-box">
          <span>Package Offered</span>
          <strong>{drive.ctc}</strong>
          <small>{drive.role}</small>
        </div>
      </section>

      <div className="dd-sections-grid">
        {/* B. Job Description */}
        <section className="np-card dd-section-card">
          <div className="np-card-header">
            <div className="np-card-title-group">
              <span className="np-card-icon">
                <Briefcase size={18} />
              </span>
              <h2 className="np-card-title">Job Description</h2>
            </div>
            <span className="dd-tag-soft">
              {drive.jobType} • {drive.workLocation}
            </span>
          </div>

          <h3 className="dd-sub-heading">{drive.role}</h3>
          <ul className="dd-bullet-list">
            {drive.responsibilities.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>

          <div className="dd-skills-block">
            <div>
              <span className="dd-label">Required Technical Skills</span>
              <div className="dd-chips-row">
                {drive.requiredSkills.map((s) => (
                  <span key={s} className="dd-chip primary">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {drive.preferredSkills?.length > 0 && (
              <div>
                <span className="dd-label">Preferred Skills</span>
                <div className="dd-chips-row">
                  {drive.preferredSkills.map((s) => (
                    <span key={s} className="dd-chip">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* C. Eligibility Criteria */}
        <section className="np-card dd-section-card">
          <div className="np-card-header">
            <div className="np-card-title-group">
              <span className="np-card-icon">
                <ShieldCheck size={18} />
              </span>
              <h2 className="np-card-title">Eligibility Criteria</h2>
            </div>
            <span className={`dd-elig-badge ${isEligible ? 'ok' : 'no'}`}>
              {isEligible ? (
                <>
                  <CheckCircle2 size={13} /> Eligible (Your CGPA:{' '}
                  {analysis.studentCgpaLabel})
                </>
              ) : (
                <>
                  <AlertCircle size={13} /> Not Eligible
                </>
              )}
            </span>
          </div>

          <CgpaGapIndicator analysis={analysis} />

          <div className="dd-kv-grid">
            <div className="dd-kv-item">
              <span>Minimum CGPA</span>
              <strong>{analysis.requiredCgpaLabel}</strong>
            </div>
            <div className="dd-kv-item">
              <span>Your CGPA &amp; Gap</span>
              <strong>
                {analysis.studentCgpaLabel}
                {analysis.cgpaStatus === 'shortfall'
                  ? ` (Short by ${analysis.cgpaGapLabel})`
                  : analysis.cgpaStatus === 'eligible'
                  ? ' (Eligible)'
                  : ''}
              </strong>
            </div>
            <div className="dd-kv-item">
              <span>Eligible Departments</span>
              <strong className={analysis.meetsDepartment ? '' : 'text-red'}>
                {drive.eligibleDepartments?.join(', ')}{' '}
                {analysis.meetsDepartment ? '✓' : '(Mismatch)'}
              </strong>
            </div>
            <div className="dd-kv-item">
              <span>Degree Programmes</span>
              <strong className={analysis.meetsDegree ? '' : 'text-red'}>
                {drive.eligibleDegrees?.join(' / ')}{' '}
                {analysis.meetsDegree ? '✓' : '(Mismatch)'}
              </strong>
            </div>
            <div className="dd-kv-item">
              <span>Graduation Year</span>
              <strong className={analysis.meetsBatch ? '' : 'text-red'}>
                Batch {drive.graduationYear}{' '}
                {analysis.meetsBatch ? '✓' : `(Yours: ${student?.batch || 'N/A'})`}
              </strong>
            </div>
            <div className="dd-kv-item">
              <span>Your Standing Arrears</span>
              <strong className={analysis.meetsArrears ? '' : 'text-red'}>
                {analysis.studentArrears}{' '}
                {analysis.meetsArrears ? '(Meets policy)' : '(Exceeds policy)'}
              </strong>
            </div>
            <div className="dd-kv-item full">
              <span>Backlogs / Arrears Policy</span>
              <strong>{drive.backlogsPolicy}</strong>
            </div>
            {drive.otherEligibility && (
              <div className="dd-kv-item full">
                <span>Other Conditions</span>
                <strong className={analysis.meetsPercentage ? '' : 'text-red'}>
                  {drive.otherEligibility}
                  {!analysis.meetsPercentage ? ' (Not Met)' : ''}
                </strong>
              </div>
            )}
          </div>
        </section>

        {/* D. Recruitment Details */}
        <section className="np-card dd-section-card">
          <div className="np-card-header">
            <div className="np-card-title-group">
              <span className="np-card-icon">
                <Layers size={18} />
              </span>
              <h2 className="np-card-title">Recruitment Details</h2>
            </div>
            <span className="dd-tag-soft">{drive.roundsCount} Selection Rounds</span>
          </div>

          <ol className="dd-rounds-list">
            {drive.selectionRounds.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ol>

          <div className="dd-dates-pair">
            <div>
              <Clock size={14} />
              <span>
                Drive Date: <strong>{drive.driveDate}</strong>
              </span>
            </div>
            <div>
              <Clock size={14} />
              <span>
                Apply Before: <strong>{drive.applicationDeadline}</strong>
              </span>
            </div>
          </div>
        </section>

        {/* E. Required Documents & F. Placement Information */}
        <div className="dd-stacked-col">
          <section className="np-card dd-section-card">
            <div className="np-card-header">
              <div className="np-card-title-group">
                <span className="np-card-icon">
                  <FileText size={18} />
                </span>
                <h2 className="np-card-title">Required Documents</h2>
              </div>
            </div>

            <ul className="dd-bullet-list">
              {drive.requiredDocuments.map((doc, idx) => (
                <li key={idx}>{doc}</li>
              ))}
            </ul>
          </section>

          <section className="np-card dd-section-card">
            <div className="np-card-header">
              <div className="np-card-title-group">
                <span className="np-card-icon">
                  <Award size={18} />
                </span>
                <h2 className="np-card-title">Placement Information</h2>
              </div>
            </div>

            <div className="dd-kv-grid">
              <div className="dd-kv-item">
                <span>Salary Package</span>
                <strong>{drive.ctc}</strong>
              </div>
              <div className="dd-kv-item">
                <span>Employment Type</span>
                <strong>{drive.employmentType}</strong>
              </div>
              <div className="dd-kv-item full">
                <span>Job Location</span>
                <strong>{drive.workLocation}</strong>
              </div>
              {drive.trainingDetails && (
                <div className="dd-kv-item full">
                  <span>Training Details</span>
                  <strong>{drive.trainingDetails}</strong>
                </div>
              )}
              {drive.benefits?.length > 0 && (
                <div className="dd-kv-item full">
                  <span>Additional Benefits</span>
                  <strong>{drive.benefits.join(' • ')}</strong>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* 3. Application Section */}
      <section className="np-card dd-apply-bar" aria-label="Drive Application Section">
        <div className="dd-apply-summary">
          <div>
            <span>Company</span>
            <strong>{drive.company}</strong>
          </div>
          <div>
            <span>Job Role</span>
            <strong>{drive.role}</strong>
          </div>
          <div>
            <span>Package</span>
            <strong>{drive.ctc}</strong>
          </div>
          <div>
            <span>CGPA Standing</span>
            <strong
              className={
                analysis.cgpaStatus === 'shortfall' ||
                analysis.cgpaStatus === 'missing_profile'
                  ? 'text-red'
                  : 'text-green'
              }
            >
              {analysis.cgpaStatus === 'no_restriction'
                ? 'No CGPA restriction'
                : analysis.cgpaStatus === 'missing_profile'
                ? 'Update your academic profile'
                : analysis.cgpaStatus === 'shortfall'
                ? `${analysis.studentCgpaLabel} / ${analysis.requiredCgpaLabel} (Short by ${analysis.cgpaGapLabel})`
                : `${analysis.studentCgpaLabel} / ${analysis.requiredCgpaLabel} (Eligible)`}
            </strong>
          </div>
          <div>
            <span>Eligibility Status</span>
            <strong className={isEligible ? 'text-green' : 'text-red'}>
              {isEligible ? 'Eligible' : 'Not Eligible'}
            </strong>
          </div>
          <div>
            <span>Application Deadline</span>
            <strong>{drive.applicationDeadline}</strong>
          </div>
        </div>

        <div className="dd-apply-actions">
          <button type="button" className="np-btn-outline" onClick={onBack}>
            Back to Drives
          </button>

          {drive.registered ? (
            <button
              type="button"
              className="np-btn-primary dd-applied-btn"
              onClick={() => setShowApplicationModal(true)}
            >
              <CheckCircle2 size={15} />
              <span>View Application</span>
            </button>
          ) : (
            <button
              type="button"
              className="np-btn-primary"
              disabled={!canApply}
              onClick={() => setShowConfirmModal(true)}
              title={
                !drive.applicationOpen
                  ? 'Applications are not open yet'
                  : !isEligible
                  ? 'You do not meet the eligibility criteria'
                  : 'Apply for this drive'
              }
            >
              <span>
                {drive.applicationOpen ? 'Apply Now' : 'Applications Opening Soon'}
              </span>
            </button>
          )}
        </div>
      </section>

      {/* 4. Application Confirmation Modal */}
      {showConfirmModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowConfirmModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="profile-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-head">
              <h3>Confirm Drive Application</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowConfirmModal(false)}
                aria-label="Close confirmation"
              >
                <X size={18} />
              </button>
            </div>
            <div className="cd-modal-body">
              <p className="dd-confirm-copy">
                You are applying for <strong>{drive.role}</strong> at{' '}
                <strong>{drive.company}</strong> ({drive.ctc}).
              </p>
              <div className="dd-confirm-student">
                <span>Applicant: <strong>{student.name}</strong> ({student.registerNumber})</span>
                <span>Degree &amp; CGPA: <strong>{student.degree} • {student.cgpa}</strong></span>
              </div>
              <div className="dd-modal-actions">
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => setShowConfirmModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="np-btn-primary"
                  onClick={handleConfirm}
                >
                  Confirm Application
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Application Status Modal */}
      {showApplicationModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowApplicationModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="profile-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-head">
              <h3>Application Details</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowApplicationModal(false)}
                aria-label="Close application details"
              >
                <X size={18} />
              </button>
            </div>
            <div className="cd-modal-body">
              <div className="cd-attempt-summary-grid">
                <div>
                  <label>Company</label>
                  <strong>{drive.company}</strong>
                </div>
                <div>
                  <label>Role</label>
                  <strong>{drive.role}</strong>
                </div>
                <div>
                  <label>Applicant</label>
                  <strong>{student.name}</strong>
                </div>
                <div>
                  <label>Status</label>
                  <strong className="cd-attempt-status">Registered</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
