import React, { useEffect, useMemo, useState } from 'react';
import { BottomNav, TabKey } from './components/BottomNav';
import { DesktopSidebar } from './components/DesktopSidebar';
import { initialComplaints, initialCommunityIssues, initialNotifications } from './data';
import { HomeDashboard } from './screens/HomeDashboard';
import { IssueTrackingScreen } from './screens/IssueTrackingScreen';
import { LoginScreen } from './screens/LoginScreen';
import { MyComplaintsScreen } from './screens/MyComplaintsScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ReportIssueScreen } from './screens/ReportIssueScreen';
import { RoleDashboardScreen } from './screens/RoleDashboardScreen';
import { AdminDashboardScreen } from './screens/AdminDashboardScreen';
import { AppNotification, AppUser, Complaint, ComplaintStatus, CommunityIssue, Coordinates, IssueCategory } from './types';
import { clearSession, fetchCurrentUser, getStoredToken, getStoredUser } from './utils/auth';
import { getCurrentLocation, clearLocationCache } from './utils/location';

export default function App(): React.JSX.Element {
  const [authLoading, setAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);

  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [selectedCategory, setSelectedCategory] = useState<IssueCategory | undefined>(undefined);
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | undefined>(undefined);
  const [filter, setFilter] = useState<ComplaintStatus | 'all'>('all');
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const [currentLocation, setCurrentLocation] = useState<string>('Detecting location...');
  const [userCoordinates, setUserCoordinates] = useState<Coordinates | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(false);

  const [complaints, setComplaints] = useState<Complaint[]>(initialComplaints);
  const [communityIssues, setCommunityIssues] = useState<CommunityIssue[]>(initialCommunityIssues);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);

  useEffect(() => {
    const hydrateSession = async (): Promise<void> => {
      const token = getStoredToken();
      const cachedUser = getStoredUser();

      if (!token) {
        setAuthLoading(false);
        return;
      }

      if (cachedUser) {
        setCurrentUser(cachedUser);
      }

      try {
        const user = await fetchCurrentUser(token);
        setCurrentUser(user);
      } catch {
        clearSession();
        setCurrentUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    void hydrateSession();
  }, []);

  const unreadCount = useMemo(() => notifications.filter((item) => !item.read).length, [notifications]);

  const detectLocation = async (): Promise<void> => {
    setIsLoadingLocation(true);
    setLocationError(null);

    try {
      const result = await getCurrentLocation();
      setUserCoordinates(result.coordinates);
      setCurrentLocation(result.displayName);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Location unavailable';
      setLocationError(message);
      setCurrentLocation('Location unavailable');
      setUserCoordinates(null);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const handleEnableLocation = (): void => {
    // Clear cache and retry
    clearLocationCache();
    detectLocation();
  };

  useEffect(() => {
    if (currentUser?.role === 'citizen') {
      void detectLocation();
    }
  }, [currentUser?.role]);

  const selectedComplaint = useMemo(
    () => complaints.find((item) => item.id === selectedComplaintId),
    [complaints, selectedComplaintId]
  );

  const openReport = (category?: IssueCategory): void => {
    setSelectedCategory(category);
    setIsReportOpen(true);
  };

  const openTracking = (complaintId: string): void => {
    setSelectedComplaintId(complaintId);
    setActiveTab('complaints');
  };

  const handleSubmitComplaint = (input: {
    category: IssueCategory;
    location: string;
    address?: string;
    description?: string;
    photoName?: string;
  }): void => {
    const id = `CIV-${1000 + complaints.length + 1}`;
    const now = new Date().toISOString();

    const newComplaint: Complaint = {
      id,
      category: input.category,
      location: input.location,
      address: input.address,
      description: input.description,
      photoName: input.photoName,
      status: 'pending',
      createdAt: now,
      updates: [{ id: `${id}-u1`, message: 'Complaint submitted.', createdAt: now }],
    };

    setComplaints((prev) => [newComplaint, ...prev]);
    setNotifications((prev) => [
      {
        id: `${id}-n1`,
        complaintId: id,
        title: 'Complaint submitted',
        message: `Your complaint ${id} has been received successfully.`,
        createdAt: now,
        read: false,
      },
      ...prev,
    ]);

    setSelectedComplaintId(id);
    setIsReportOpen(false);
    setActiveTab('complaints');
    setFilter('all');
  };

  const markAllNotificationsRead = (): void => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  const toggleSupportIssue = (issueId: string): void => {
    setCommunityIssues((prev) =>
      prev.map((issue) => {
        if (issue.id !== issueId) return issue;
        const nextSupported = !issue.isSupported;
        return {
          ...issue,
          isSupported: nextSupported,
          supportCount: nextSupported ? issue.supportCount + 1 : Math.max(0, issue.supportCount - 1),
        };
      })
    );
  };

  const toggleFollowIssue = (issueId: string): void => {
    setCommunityIssues((prev) =>
      prev.map((issue) => (issue.id === issueId ? { ...issue, isFollowing: !issue.isFollowing } : issue))
    );
  };

  const handleTabChange = (tab: TabKey): void => {
    setSelectedComplaintId(undefined);
    setIsReportOpen(false);
    setActiveTab(tab);
  };

  const openIssueDetails = (issueId: string): void => {
    window.alert(`Opening details for ${issueId}`);
  };

  const commentIssue = (issueId: string): void => {
    window.alert(`Open comment thread for ${issueId}`);
  };

  const handleLogout = (): void => {
    clearSession();
    setCurrentUser(null);
    setSelectedComplaintId(undefined);
    setIsReportOpen(false);
    setActiveTab('home');
  };

  if (authLoading) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Civic Connect</h1>
          <p className="subtext">Checking your session...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen onAuthenticated={setCurrentUser} />;
  }

  if (currentUser.role === 'admin') {
    return <AdminDashboardScreen onLogout={handleLogout} />;
  }

  if (currentUser.role === 'staff') {
    return (
      <div className="app-shell">
        <main className="mobile-frame">
          <RoleDashboardScreen user={currentUser} onLogout={handleLogout} />
        </main>
      </div>
    );
  }

  const renderActiveScreen = (): React.JSX.Element => {
    if (isReportOpen) {
      return <ReportIssueScreen selectedCategory={selectedCategory} onSubmit={handleSubmitComplaint} />;
    }

    if (activeTab === 'home') {
      return (
        <HomeDashboard
          citizenName={currentUser.name}
          currentLocation={currentLocation}
          userCoordinates={userCoordinates}
          locationError={locationError}
          isLoadingLocation={isLoadingLocation}
          communityIssues={communityIssues}
          onOpenReport={() => openReport()}
          onOpenNotifications={() => setActiveTab('notifications')}
          onOpenIssueDetails={openIssueDetails}
          onToggleSupport={toggleSupportIssue}
          onCommentIssue={commentIssue}
          onToggleFollowIssue={toggleFollowIssue}
          onEnableLocation={handleEnableLocation}
        />
      );
    }

    if (activeTab === 'notifications') {
      return (
        <NotificationsScreen
          notifications={notifications}
          onOpenTracking={openTracking}
          onMarkAllRead={markAllNotificationsRead}
        />
      );
    }

    if (activeTab === 'profile') {
      return (
        <ProfileScreen
          name={currentUser.name}
          phone="+91 98765 43210"
          complaints={complaints}
          onLogout={handleLogout}
        />
      );
    }

    if (selectedComplaintId) {
      return <IssueTrackingScreen complaint={selectedComplaint} onBack={() => setSelectedComplaintId(undefined)} />;
    }

    return (
      <MyComplaintsScreen
        complaints={complaints}
        filter={filter}
        onFilterChange={setFilter}
        onOpenTracking={openTracking}
      />
    );
  };

  return (
    <div className="app-shell">
      <div className="app-layout">
        <div className="desktop-sidebar-wrap">
          <DesktopSidebar activeTab={activeTab} onChange={handleTabChange} unreadCount={unreadCount} />
        </div>

        <div className="app-main">
          <header className="desktop-header">
            <div>
              <h2>Citizen Dashboard</h2>
              <p>Report, track, and manage civic complaints with ease.</p>
            </div>
          </header>

          <main className="mobile-frame">{renderActiveScreen()}</main>
        </div>
      </div>

      <BottomNav activeTab={activeTab} onChange={handleTabChange} unreadCount={unreadCount} />
    </div>
  );
}
