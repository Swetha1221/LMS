import React from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  GraduationCap,
  ArrowRight,
} from 'lucide-react';
import './DashboardTabs.css';

export default function DrivesTab({ drives, searchQuery, onViewDetails }) {
  const filtered = drives.filter(
    (drive) =>
      drive.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drive.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <section className="np-card tab-section-card">
      <div className="tab-section-head">
        <div>
          <h3 className="np-card-title">Campus Placement Drives</h3>
          <p className="tab-section-sub">
            Eligible &amp; upcoming company drives for Batch 2027
          </p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="tab-empty-state">
          <Briefcase size={30} />
          <p>No placement drives match your search.</p>
        </div>
      ) : (
        <div className="drives-list">
          {filtered.map((drive) => (
            <div key={drive.id} className="drive-row-card">
              <div className="drive-left-wrap">
                <div
                  className="drive-logo-badge"
                  style={{ backgroundColor: drive.logoColor || '#1d4ed8' }}
                >
                  {drive.logoInitials || drive.company.slice(0, 2).toUpperCase()}
                </div>

                <div className="drive-main-info">
                  <div className="drive-company-row">
                    <h4 className="drive-company">{drive.company}</h4>
                    <span className="drive-ctc">{drive.ctc}</span>
                    <span className="drive-status-pill">{drive.status}</span>
                    {drive.registered && (
                      <span className="drive-reg-pill">
                        <CheckCircle2 size={12} /> Registered
                      </span>
                    )}
                  </div>
                  <p className="drive-role">{drive.role}</p>
                  <div className="drive-meta-tags">
                    <span>
                      <Calendar size={13} /> Drive: {drive.driveDate}
                    </span>
                    <span>
                      <ShieldCheck size={13} /> Min CGPA: {drive.minCgpa}
                    </span>
                    <span>
                      <GraduationCap size={13} />{' '}
                      {drive.eligibleDepartments?.join(', ')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="drive-action">
                <button
                  type="button"
                  className="np-btn-primary"
                  onClick={() => onViewDetails(drive)}
                >
                  <span>View Details</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
