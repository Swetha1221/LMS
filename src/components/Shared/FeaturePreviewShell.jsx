import React, { useEffect, useMemo } from 'react';
import { X, LayoutGrid } from 'lucide-react';
import { buildSidebarCategories } from '../../config/sidebarCategories';
import './FeaturePreviewShell.css';

export default function FeaturePreviewShell({
  activeNav,
  onSelectNav,
  onClose,
  academicYear = 3,
  userRole = 'student',
  featureVisibility = {},
  children,
}) {
  const categories = useMemo(
    () => buildSidebarCategories({ academicYear, userRole, featureVisibility }),
    [academicYear, userRole, featureVisibility]
  );

  const activeCategory = useMemo(
    () => categories.find((cat) => cat.items.some((item) => item.id === activeNav)) || null,
    [categories, activeNav]
  );

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && !document.querySelector('.np-modal-backdrop')) {
        onClose?.();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const HeaderIcon = activeCategory?.icon || LayoutGrid;
  const headingTitle = activeCategory?.label || activeNav || 'Feature Workspace';
  const headingSubtitle =
    activeCategory?.subtitle || 'Interactive learning & placement workspace';
  const tabs = activeCategory?.items || [];

  return (
    <section className="np-preview-shell" aria-label={`${headingTitle} Workspace`}>
      <div className="np-preview-top">
        <header className="np-preview-header">
          <div className="np-preview-title-area">
            <span className="np-preview-icon-box" aria-hidden="true">
              <HeaderIcon size={19} strokeWidth={2} />
            </span>
            <div className="np-preview-heading-text">
              <h2 className="np-preview-title">{headingTitle}</h2>
              <p className="np-preview-subtitle">{headingSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            className="np-preview-close-btn"
            onClick={onClose}
            aria-label="Close workspace"
            title="Close (Esc)"
          >
            <X size={17} strokeWidth={2.2} />
          </button>
        </header>

        {tabs.length > 1 && (
          <div className="np-preview-tabs" role="tablist" aria-label={`${headingTitle} Features`}>
            {tabs.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeNav === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`np-preview-tab ${isActive ? 'active' : ''}`}
                  onClick={() => onSelectNav?.(tab.id)}
                >
                  {TabIcon && <TabIcon size={14} strokeWidth={2} />}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="np-preview-body">{children}</div>
    </section>
  );
}
