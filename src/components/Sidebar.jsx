import React, { useState } from 'react';
import { SlidersHorizontal, PackageCheck, Database, HelpCircle, Layers, ChevronDown, ChevronRight, BookOpen } from 'lucide-react';

export default function Sidebar({
  activeNav,
  setActiveNav,
  guideSections = [],
  selectedGuideSectionId,
  onOpenUserGuide
}) {
  const [isGuideMenuOpen, setIsGuideMenuOpen] = useState(false);

  const navItems = [
    { id: 'stock-reservation', label: 'Stock Reservation', icon: SlidersHorizontal, disabled: false },
    { id: 'supply-rules', label: 'Supply Rules', icon: Layers, disabled: true },
    { id: 'order-tracking', label: 'Order Tracking', icon: PackageCheck, disabled: true },
    { id: 'global-inventory', label: 'Global Inventory', icon: Database, disabled: true },
  ];

  const isGuideActive = activeNav === 'user-guide';

  const handleClickUserGuideRoot = () => {
    setIsGuideMenuOpen((prev) => (isGuideActive ? !prev : true));
    onOpenUserGuide(null);
  };

  const handleClickGuideSection = (sectionId) => {
    setIsGuideMenuOpen(true);
    onOpenUserGuide(sectionId);
  };

  return (
    <aside className="sidebar-container">
      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              className={`sidebar-item ${isActive ? 'active' : ''} ${item.disabled ? 'disabled-item' : ''}`}
              onClick={() => !item.disabled && setActiveNav(item.id)}
              disabled={item.disabled}
              title={item.disabled ? "Feature coming soon" : item.label}
            >
              {isActive && <div className="active-indicator"></div>}
              <Icon size={18} className="sidebar-icon" />
              <span className="sidebar-label">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className={`sidebar-footer ${isGuideActive ? 'guide-active-footer' : ''}`}>
        <button
          type="button"
          className={`user-guide-link ${isGuideActive ? 'active' : ''}`}
          onClick={handleClickUserGuideRoot}
          aria-expanded={isGuideMenuOpen}
        >
          {isGuideActive && <div className="active-indicator"></div>}
          <HelpCircle size={16} className="sidebar-icon" />
          <span className="sidebar-label">IIS App User Guide</span>
          <span className="guide-chevron">
            {isGuideMenuOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
        </button>

        {isGuideMenuOpen && guideSections.length > 0 && (
          <div className="sidebar-guide-submenu fade-in">
            {guideSections.map((section) => {
              const isSelected = isGuideActive && selectedGuideSectionId === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  className={`sidebar-guide-subitem ${isSelected ? 'active' : ''}`}
                  onClick={() => handleClickGuideSection(section.id)}
                  title={`Open ${section.title} Glossary`}
                >
                  <BookOpen size={12} />
                  <span>{section.title}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
