import React from 'react';
import { Bell, ClipboardList, Home, LucideIcon, UserRound } from 'lucide-react';
import { TabKey } from './BottomNav';

interface DesktopSidebarProps {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
  unreadCount: number;
}

const items: Array<{ key: TabKey; label: string; icon: LucideIcon }> = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'complaints', label: 'My Complaints', icon: ClipboardList },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'profile', label: 'Profile', icon: UserRound },
];

export function DesktopSidebar({ activeTab, onChange, unreadCount }: DesktopSidebarProps): React.JSX.Element {
  return (
    <aside className="desktop-sidebar" aria-label="Desktop navigation">
      <div className="desktop-brand">
        <div className="desktop-brand-icon" aria-hidden="true">
          <Home size={18} strokeWidth={2.2} />
        </div>
        <div>
          <h1>Civic Connect</h1>
          <p>Citizen Portal</p>
        </div>
      </div>

      <p className="desktop-nav-caption">Main Menu</p>

      <nav className="desktop-nav">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              className={`desktop-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onChange(item.key)}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="desktop-nav-icon" aria-hidden="true">
                <Icon size={18} strokeWidth={2} />
              </span>
              <span>{item.label}</span>
              {item.key === 'notifications' && unreadCount > 0 && (
                <span className="desktop-nav-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="desktop-sidebar-footer">
        <div className="desktop-user-chip">
          <span className="desktop-user-icon" aria-hidden="true">
            <UserRound size={15} strokeWidth={2.2} />
          </span>
          <div>
            <p className="desktop-user-name">Citizen User</p>
            <p className="desktop-user-role">Community Reporter</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
