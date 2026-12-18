import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  CalendarCheck2,
  ChevronRight,
  ChevronsUpDown,
  Coins,
  GraduationCap,
  Home,
  LogOut,
  MessageSquare,
  Send,
  User,
  Zap,
} from 'lucide-react';
import './workspaceShell.css';

const NAV_SECTIONS = [
  {
    label: 'OVERVIEW',
    items: [
      { id: 'home', label: 'Home', icon: Home, active: false },
      { id: 'bookings', label: 'Bookings', icon: CalendarCheck2, active: true },
      { id: 'messages', label: 'Messages', icon: MessageSquare, active: false },
      { id: 'analytics', label: 'Analytics', icon: BarChart3, active: false },
    ],
  },
  {
    label: 'MAIN',
    items: [
      { id: 'brands', label: 'Brands & Work', icon: Briefcase, badge: '3', active: false },
      { id: 'dm-automation', label: 'DM Automation', icon: Zap, active: false },
      { id: 'scheduling', label: 'Scheduling Posts', icon: Send, active: false },
    ],
  },
  {
    label: 'MORE',
    items: [
      { id: 'wallet', label: 'Wallet & Earnings', icon: Coins, active: false },
      { id: 'learn', label: 'Learn & Earn', icon: GraduationCap, active: false },
    ],
  },
];

const WorkspaceSidebar = ({
  user,
  activeSection = 'bookings',
  onSelectSection,
  onOpenCustomize,
  onEditProfile,
  onSignOut,
}) => {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const footerRef = useRef(null);

  const fullName =
    `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Creator';
  const initials =
    fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'CA';

  useEffect(() => {
    if (!accountMenuOpen) return;

    const handlePointerDown = (e) => {
      if (footerRef.current && !footerRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setAccountMenuOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountMenuOpen]);

  return (
    <aside className="ws-sidebar" aria-label="Workspace sidebar">
      <div className="ws-brand-row">
        <span className="ws-brand-square">C</span>
        <span>Creators.app</span>
      </div>

      <div className="ws-section-block">
        <div className="ws-section-label">YOUR WEBSITE</div>
        <button
          type="button"
          className="ws-site-card"
          onClick={() => onOpenCustomize?.()}
          title="Open website preview & customizer"
        >
          <span className="ws-site-left">
            <span className="ws-site-badge">{initials}</span>
            <span className="ws-site-url">
              creators.app/{user?.username || 'creator'}
            </span>
          </span>
          <ChevronRight size={14} color="#6c6c77" />
        </button>
      </div>

      {NAV_SECTIONS.map((section) => (
        <div className="ws-section-block" key={section.label}>
          <div className="ws-section-label">{section.label}</div>
          <nav className="ws-nav-group" aria-label={section.label}>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isCurrent = item.id === activeSection && item.active;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`ws-nav-item ${isCurrent ? 'is-active' : 'is-idle'}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => onSelectSection?.(item.id, Boolean(item.active))}
                >
                  <span className="ws-nav-left">
                    <Icon size={15} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="ws-nav-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      ))}

      <div className="ws-footer" ref={footerRef}>
        {accountMenuOpen && (
          <div className="ws-account-menu" role="menu" aria-label="Account options">
            <button
              type="button"
              role="menuitem"
              className="ws-account-menu-item"
              onClick={() => {
                setAccountMenuOpen(false);
                onEditProfile?.();
              }}
            >
              <User size={14} />
              <span>Profile</span>
            </button>
            <div className="ws-account-divider" />
            <button
              type="button"
              role="menuitem"
              className="ws-account-menu-item is-danger"
              onClick={() => {
                setAccountMenuOpen(false);
                onSignOut?.();
              }}
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        )}

        <button
          type="button"
          className="ws-user-row"
          aria-expanded={accountMenuOpen}
          aria-haspopup="menu"
          onClick={() => setAccountMenuOpen((prev) => !prev)}
        >
          <span className="ws-user-main">
            <span className="ws-user-avatar">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={fullName} />
              ) : (
                initials
              )}
            </span>
            <span className="ws-user-meta">
              <span className="ws-user-name" style={{ display: 'block' }}>
                {fullName}
              </span>
              <span className="ws-user-email" style={{ display: 'block' }}>
                {user?.email || user?.phone}
              </span>
            </span>
          </span>
          <span className="ws-chevrons" aria-hidden="true">
            <ChevronsUpDown size={15} />
          </span>
        </button>
      </div>
    </aside>
  );
};

export default WorkspaceSidebar;