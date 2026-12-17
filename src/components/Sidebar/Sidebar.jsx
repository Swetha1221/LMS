import React, { useMemo } from 'react';
import { X } from 'lucide-react';
import craffixLogo from '../../assets/craffixweb-logo.png';
import { buildSidebarCategories, LayoutGrid } from '../../config/sidebarCategories';
import './Sidebar.css';

export default function Sidebar({
  activeNav,
  onSelectNav,
  mobileOpen,
  onCloseMobile,
  academicYear = 3,
  userRole = 'student',
  featureVisibility = {},
}) {
  const categories = useMemo(
    () => buildSidebarCategories({ academicYear, userRole, featureVisibility }),
    [academicYear, userRole, featureVisibility]
  );

  const activeCategoryId = useMemo(() => {
    const found = categories.find((cat) => cat.items.some((item) => item.id === activeNav));
    return found ? found.id : null;
  }, [categories, activeNav]);

  function handleSelect(navId) {
    onSelectNav(navId);
    onCloseMobile();
  }

  function handleCategoryClick(cat) {
    const alreadyInCat = cat.items.find((item) => item.id === activeNav);
    const targetItem = alreadyInCat || cat.items[0];
    if (targetItem) {
      handleSelect(targetItem.id);
    }
  }

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}
      <aside
        className={`np-sidebar ${mobileOpen ? 'open' : ''}`}
        aria-label="Main Navigation"
      >
        <div className="sidebar-top">
          <button
            type="button"
            className="sidebar-brand-btn"
            title="NeoPAT Dashboard"
            aria-label="NeoPAT Dashboard"
            onClick={() => handleSelect('Dashboard')}
          >
            <img src={craffixLogo} alt="NeoPAT" className="sidebar-brand-img" />
          </button>

          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Sidebar Navigation">
          <button
            type="button"
            className={`sidebar-rail-item ${activeNav === 'Dashboard' ? 'active' : ''}`}
            onClick={() => handleSelect('Dashboard')}
            title="Dashboard"
            aria-current={activeNav === 'Dashboard' ? 'page' : undefined}
          >
            <span className="sidebar-rail-icon">
              <LayoutGrid size={18} strokeWidth={1.75} />
            </span>
            <span className="sidebar-rail-label">Dashboard</span>
          </button>

          {categories.map((cat) => {
            const CatIcon = cat.icon;
            const isActive = activeCategoryId === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                className={`sidebar-rail-item ${isActive ? 'active' : ''}`}
                onClick={() => handleCategoryClick(cat)}
                title={`${cat.label} — ${cat.subtitle}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="sidebar-rail-icon">
                  <CatIcon size={18} strokeWidth={1.75} />
                </span>
                <span className="sidebar-rail-label">{cat.shortLabel || cat.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
