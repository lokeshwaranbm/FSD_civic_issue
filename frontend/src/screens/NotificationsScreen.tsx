import React from 'react';
import { AppNotification } from '../types';

interface NotificationsScreenProps {
  notifications: AppNotification[];
  onOpenTracking: (complaintId: string) => void;
  onMarkAllRead: () => void;
}

export function NotificationsScreen({
  notifications,
  onOpenTracking,
  onMarkAllRead,
}: NotificationsScreenProps): React.JSX.Element {
  return (
    <div className="screen-content notifications-screen">
      <section className="card">
        <div className="row-between">
          <h1 className="title">Notifications</h1>
          <button type="button" className="link-btn" onClick={onMarkAllRead}>
            Mark all as read
          </button>
        </div>
        <p className="subtext">Issue assigned, work started, and resolved updates are shown here.</p>
      </section>

      <section className="list-stack">
        {notifications.map((notification) => (
          <button
            key={notification.id}
            type="button"
            className={`card clickable notification-item ${notification.read ? '' : 'unread'}`}
            onClick={() => onOpenTracking(notification.complaintId)}
          >
            <div className="row-between">
              <p><strong>{notification.title}</strong></p>
              {!notification.read && <span className="dot" aria-hidden="true" />}
            </div>
            <p>{notification.message}</p>
            <p className="small-text">{new Date(notification.createdAt).toLocaleString()}</p>
          </button>
        ))}

        {notifications.length === 0 && (
          <div className="card">
            <p>No notifications yet.</p>
          </div>
        )}
      </section>
    </div>
  );
}
