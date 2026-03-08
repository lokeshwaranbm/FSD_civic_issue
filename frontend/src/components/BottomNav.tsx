import React from 'react';
import { Bell, ClipboardList, Home, LucideIcon, UserRound } from 'lucide-react';

export type TabKey = 'home' | 'complaints' | 'notifications' | 'profile';

interface BottomNavProps {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
  unreadCount: number;
}

const items: Array<{ key: TabKey; label: string; icon: LucideIcon }> = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'complaints', label: 'My Complaints', icon: ClipboardList },
  { key: 'notifications', label: 'Updates', icon: Bell },
  { key: 'profile', label: 'Profile', icon: UserRound },
];

export function BottomNav({ activeTab, onChange, unreadCount }: BottomNavProps): React.JSX.Element {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {items.map((item) => {
        const active = item.key === activeTab;
        const Icon = item.icon;
        return (
          <button
            key={item.key}
            type="button"
            className={`nav-item ${active ? 'active' : ''}`}
            onClick={() => onChange(item.key)}
            aria-current={active ? 'page' : undefined}
          >
            <span className="icon" aria-hidden="true"><Icon size={18} strokeWidth={2} /></span>
            <span className="label">{item.label}</span>
            {item.key === 'notifications' && unreadCount > 0 && (
              <span className="badge" aria-label={`${unreadCount} unread updates`}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
