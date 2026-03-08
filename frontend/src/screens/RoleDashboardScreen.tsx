import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock3, ListChecks, LogOut, PlayCircle } from 'lucide-react';
import { categoryOptions } from '../data';
import { clearSession } from '../utils/auth';
import { AppUser, ComplaintStatus, CommunityIssue, IssueCategory } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { IssueCategoryIcon } from '../components/IssueCategoryIcon';
import { CommunityIssuesMap } from '../components/CommunityIssuesMap';
import { AdminDashboardScreen } from './AdminDashboardScreen';

interface RoleDashboardScreenProps {
  user: AppUser;
  onLogout: () => void;
}

type StaffPage = 'dashboard' | 'list' | 'details' | 'progress' | 'resolution';
type StaffPriority = 'high' | 'medium' | 'low';
type DistanceFilter = 'all' | 'lt2' | '2to5' | 'gt5';

interface StaffCoordinates {
  latitude: number;
  longitude: number;
}

interface StaffNotification {
  id: string;
  type: 'assignment' | 'priority' | 'admin';
  message: string;
  createdAt: string;
  unread: boolean;
}

interface StaffComplaint {
  id: string;
  issueType: IssueCategory;
  title: string;
  location: string;
  locationDetails: string;
  exactAddress: string;
  coordinates: StaffCoordinates;
  description: string;
  priority: StaffPriority;
  reportedAt: string;
  assignedAt: string;
  slaDeadlineAt: string;
  citizenPhotoUrl: string;
  status: ComplaintStatus;
  progressPhotos: string[];
  proofBeforePhotos: string[];
  proofAfterPhotos: string[];
  workNotes: string;
  resolutionNotes: string;
  resolvedAt?: string;
}

const defaultStaffCoordinates: StaffCoordinates = {
  latitude: 11.341,
  longitude: 77.7172,
};

const initialStaffComplaints: StaffComplaint[] = [
  {
    id: 'CIV-2201',
    issueType: 'garbage',
    title: 'Garbage Overflow Near Market Lane',
    location: 'Erode Central Market Junction',
    locationDetails: 'Near central bus stand and vegetable market entry gate.',
    exactAddress: 'Ward 12, Central Market Junction, Erode 638001',
    coordinates: { latitude: 11.3428, longitude: 77.7274 },
    description: 'Garbage bins overflowing for two days, foul smell affecting shops and pedestrians.',
    priority: 'high',
    reportedAt: '2026-03-08T06:15:00.000Z',
    assignedAt: '2026-03-08T08:15:00.000Z',
    slaDeadlineAt: '2026-03-08T14:30:00.000Z',
    citizenPhotoUrl:
      'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80',
    status: 'assigned',
    progressPhotos: [],
    proofBeforePhotos: [],
    proofAfterPhotos: [],
    workNotes: '',
    resolutionNotes: '',
  },
  {
    id: 'CIV-2202',
    issueType: 'road_damage',
    title: 'Deep Pothole Causing Slow Traffic',
    location: 'Perundurai Road Service Lane',
    locationDetails: 'In front of GH side service lane entry.',
    exactAddress: 'Perundurai Road Service Lane, Erode 638011',
    coordinates: { latitude: 11.3217, longitude: 77.7138 },
    description: 'Large pothole causing traffic slowdown and water accumulation.',
    priority: 'medium',
    reportedAt: '2026-03-08T04:40:00.000Z',
    assignedAt: '2026-03-08T07:40:00.000Z',
    slaDeadlineAt: '2026-03-08T18:00:00.000Z',
    citizenPhotoUrl:
      'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80',
    status: 'in_progress',
    progressPhotos: [],
    proofBeforePhotos: [],
    proofAfterPhotos: [],
    workNotes: 'Barricaded affected lane and informed road maintenance unit.',
    resolutionNotes: '',
  },
  {
    id: 'CIV-2203',
    issueType: 'water_leakage',
    title: 'Pipeline Leak Near Green Park',
    location: 'Brough Road',
    locationDetails: 'Leakage from cracked municipal pipeline opposite pharmacy.',
    exactAddress: 'Brough Road, Erode 638001',
    coordinates: { latitude: 11.3449, longitude: 77.7336 },
    description: 'Continuous water leakage reducing pressure in nearby households.',
    priority: 'high',
    reportedAt: '2026-03-07T21:05:00.000Z',
    assignedAt: '2026-03-08T06:00:00.000Z',
    slaDeadlineAt: '2026-03-08T11:00:00.000Z',
    citizenPhotoUrl:
      'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=1200&q=80',
    status: 'pending',
    progressPhotos: [],
    proofBeforePhotos: [],
    proofAfterPhotos: [],
    workNotes: '',
    resolutionNotes: '',
  },
  {
    id: 'CIV-2204',
    issueType: 'street_light_failure',
    title: 'Street Lights Not Working',
    location: 'Surampatti Main Road, Ward 7',
    locationDetails: 'Three poles not functioning near school crossing.',
    exactAddress: 'Surampatti Main Road, Near Government School, Ward 7, Erode 638009',
    coordinates: { latitude: 11.3592, longitude: 77.7068 },
    description: 'Street remains dark after 7 PM, creating safety concern for residents.',
    priority: 'low',
    reportedAt: '2026-03-07T18:25:00.000Z',
    assignedAt: '2026-03-07T19:10:00.000Z',
    slaDeadlineAt: '2026-03-08T20:00:00.000Z',
    citizenPhotoUrl:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
    status: 'resolved',
    progressPhotos: [],
    proofBeforePhotos: [],
    proofAfterPhotos: [],
    workNotes: 'Checked feeder panel and replaced damaged control wire.',
    resolutionNotes: 'Electrical team replaced faulty control module and restored lighting.',
    resolvedAt: '2026-03-08T10:15:00.000Z',
  },
];

const initialNotifications: StaffNotification[] = [
  {
    id: 'SN-1',
    type: 'assignment',
    message: 'New issue assigned: CIV-2201 (Garbage Overflow Near Market Lane).',
    createdAt: '2026-03-08T08:15:00.000Z',
    unread: true,
  },
  {
    id: 'SN-2',
    type: 'priority',
    message: 'Priority changed to HIGH for CIV-2203.',
    createdAt: '2026-03-08T09:30:00.000Z',
    unread: true,
  },
  {
    id: 'SN-3',
    type: 'admin',
    message: 'Admin message: Finish all overdue issues before 6 PM shift handover.',
    createdAt: '2026-03-08T11:00:00.000Z',
    unread: false,
  },
];

function categoryLabel(category: IssueCategory): string {
  return categoryOptions.find((option) => option.value === category)?.label ?? category;
}

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString();
}

function calculateDistanceKm(from: StaffCoordinates, to: StaffCoordinates): number {
  const earthRadiusKm = 6371;
  const dLat = ((to.latitude - from.latitude) * Math.PI) / 180;
  const dLng = ((to.longitude - from.longitude) * Math.PI) / 180;

  const lat1 = (from.latitude * Math.PI) / 180;
  const lat2 = (to.latitude * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function isOverdue(issue: StaffComplaint): boolean {
  if (issue.status === 'resolved') return false;
  return Date.now() > new Date(issue.slaDeadlineAt).getTime();
}

function formatDistance(distanceKm: number): string {
  if (!Number.isFinite(distanceKm)) return '-';
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m away`;
  }
  return `${distanceKm.toFixed(1)} km away`;
}

export function RoleDashboardScreen({ user, onLogout }: RoleDashboardScreenProps): React.JSX.Element {
  if (user.role === 'admin') {
    return <AdminDashboardScreen onLogout={onLogout} />;
  }

  const [activePage, setActivePage] = useState<StaffPage>('dashboard');
  const [complaints, setComplaints] = useState<StaffComplaint[]>(initialStaffComplaints);
  const [notifications, setNotifications] = useState<StaffNotification[]>(initialNotifications);
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  const [staffLocation, setStaffLocation] = useState<StaffCoordinates>(defaultStaffCoordinates);

  const [statusFilter, setStatusFilter] = useState<'all' | ComplaintStatus>('all');
  const [distanceFilter, setDistanceFilter] = useState<DistanceFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | StaffPriority>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | IssueCategory>('all');

  const [progressStatus, setProgressStatus] = useState<ComplaintStatus>('in_progress');
  const [progressNotesDraft, setProgressNotesDraft] = useState<string>('');
  const [resolutionNotesDraft, setResolutionNotesDraft] = useState<string>('');
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setStaffLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      () => {
        // use default fallback location
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }, []);

  const selectedComplaint = useMemo(
    () => complaints.find((item) => item.id === selectedComplaintId) ?? null,
    [complaints, selectedComplaintId]
  );

  const distanceByIssueId = useMemo(() => {
    const values = new Map<string, number>();
    complaints.forEach((issue) => {
      values.set(issue.id, calculateDistanceKm(staffLocation, issue.coordinates));
    });
    return values;
  }, [complaints, staffLocation]);

  const filteredComplaints = useMemo(() => {
    return complaints.filter((issue) => {
      if (statusFilter !== 'all' && issue.status !== statusFilter) {
        return false;
      }

      if (priorityFilter !== 'all' && issue.priority !== priorityFilter) {
        return false;
      }

      if (categoryFilter !== 'all' && issue.issueType !== categoryFilter) {
        return false;
      }

      if (distanceFilter !== 'all') {
        const distanceKm = distanceByIssueId.get(issue.id) ?? Infinity;
        if (distanceFilter === 'lt2' && distanceKm >= 2) return false;
        if (distanceFilter === '2to5' && (distanceKm < 2 || distanceKm > 5)) return false;
        if (distanceFilter === 'gt5' && distanceKm <= 5) return false;
      }

      return true;
    });
  }, [categoryFilter, complaints, distanceByIssueId, distanceFilter, priorityFilter, statusFilter]);

  const unreadNotificationCount = useMemo(() => notifications.filter((item) => item.unread).length, [notifications]);

  const overdueIssues = useMemo(() => complaints.filter((issue) => isOverdue(issue)), [complaints]);

  const addNotification = (type: StaffNotification['type'], message: string): void => {
    setNotifications((prev) => [
      {
        id: `SN-${Date.now()}`,
        type,
        message,
        createdAt: new Date().toISOString(),
        unread: true,
      },
      ...prev,
    ]);
  };

  const counts = useMemo(
    () => ({
      assigned: complaints.length,
      pending: complaints.filter((item) => item.status === 'pending' || item.status === 'assigned').length,
      inProgress: complaints.filter((item) => item.status === 'in_progress').length,
      completedToday: complaints.filter((item) => {
        if (item.status !== 'resolved' || !item.resolvedAt) return false;
        const resolved = new Date(item.resolvedAt);
        const now = new Date();
        return (
          resolved.getFullYear() === now.getFullYear() &&
          resolved.getMonth() === now.getMonth() &&
          resolved.getDate() === now.getDate()
        );
      }).length,
      overdue: overdueIssues.length,
    }),
    [complaints, overdueIssues.length]
  );

  const priorityTask = useMemo(() => {
    const rank: Record<StaffPriority, number> = { high: 0, medium: 1, low: 2 };
    return [...complaints]
      .filter((item) => item.status !== 'resolved')
      .sort((a, b) => {
        const priorityGap = rank[a.priority] - rank[b.priority];
        if (priorityGap !== 0) return priorityGap;
        return new Date(a.reportedAt).getTime() - new Date(b.reportedAt).getTime();
      })[0];
  }, [complaints]);

  const avgResolutionHours = useMemo(() => {
    const resolved = complaints.filter((item) => item.status === 'resolved' && item.resolvedAt);
    if (resolved.length === 0) return 0;

    const totalMs = resolved.reduce((acc, item) => {
      const start = new Date(item.assignedAt).getTime();
      const end = new Date(item.resolvedAt as string).getTime();
      return acc + Math.max(0, end - start);
    }, 0);

    return totalMs / resolved.length / (1000 * 60 * 60);
  }, [complaints]);

  const staffMapIssues = useMemo<CommunityIssue[]>(
    () =>
      complaints.map((item, index) => ({
        id: item.id,
        category: item.issueType,
        title: item.title,
        imageUrl: item.citizenPhotoUrl,
        location: item.location,
        coordinates: item.coordinates,
        timeReported: item.reportedAt,
        status: item.status,
        supportCount: 0,
        commentCount: 0,
        isSupported: false,
        isFollowing: index === 0,
      })),
    [complaints]
  );

  const openComplaintDetails = (id: string): void => {
    setSelectedComplaintId(id);
    setActivePage('details');
  };

  const openProgressPage = (): void => {
    if (!selectedComplaint) return;
    setProgressStatus(selectedComplaint.status === 'resolved' ? 'in_progress' : selectedComplaint.status);
    setProgressNotesDraft(selectedComplaint.workNotes);
    setActivePage('progress');
  };

  const addPhotoToComplaint = (file: File | undefined, type: 'progress' | 'before' | 'after'): void => {
    if (!selectedComplaint || !file) return;
    const url = URL.createObjectURL(file);
    setComplaints((prev) =>
      prev.map((item) => {
        if (item.id !== selectedComplaint.id) return item;
        return {
          ...item,
          progressPhotos: type === 'progress' ? [...item.progressPhotos, url] : item.progressPhotos,
          proofBeforePhotos: type === 'before' ? [...item.proofBeforePhotos, url] : item.proofBeforePhotos,
          proofAfterPhotos: type === 'after' ? [...item.proofAfterPhotos, url] : item.proofAfterPhotos,
        };
      })
    );
  };

  const startWork = (): void => {
    if (!selectedComplaint) return;
    setProgressStatus('in_progress');
    setProgressNotesDraft((prev) => (prev ? prev : 'Work started at site.')); 
  };

  const saveProgressUpdate = (): void => {
    if (!selectedComplaint) return;

    const nextStatus: ComplaintStatus = progressStatus === 'pending' ? 'in_progress' : progressStatus;

    setComplaints((prev) =>
      prev.map((item) =>
        item.id === selectedComplaint.id
          ? {
              ...item,
              status: nextStatus,
              workNotes: progressNotesDraft.trim(),
            }
          : item
      )
    );

    addNotification('admin', `Progress updated for ${selectedComplaint.id}: ${nextStatus.replace('_', ' ')}.`);
    setActivePage('details');
  };

  const markInProgress = (): void => {
    setProgressStatus('in_progress');
  };

  const submitResolution = (): void => {
    if (!selectedComplaint) return;

    setComplaints((prev) =>
      prev.map((item) =>
        item.id === selectedComplaint.id
          ? {
              ...item,
              status: 'resolved',
              resolutionNotes: resolutionNotesDraft.trim(),
              resolvedAt: new Date().toISOString(),
            }
          : item
      )
    );

    addNotification('admin', `Issue ${selectedComplaint.id} marked as resolved by field staff.`);
    setResolutionNotesDraft('');
    setActivePage('details');
  };

  const openMapNavigation = (): void => {
    if (!selectedComplaint) return;
    const { latitude, longitude } = selectedComplaint.coordinates;
    window.open(`https://www.google.com/maps?q=${latitude},${longitude}`, '_blank', 'noopener,noreferrer');
  };

  const markNotificationsRead = (): void => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const renderDashboard = (): React.JSX.Element => (
    <>
      <section className="staff-kpi-grid staff-ops-grid-4">
        <article className="card staff-kpi-card">
          <span className="staff-kpi-icon"><ListChecks size={18} /></span>
          <p className="small-text">Assigned Issues</p>
          <p className="staff-kpi-value">{counts.assigned}</p>
        </article>
        <article className="card staff-kpi-card">
          <span className="staff-kpi-icon"><Clock3 size={18} /></span>
          <p className="small-text">Pending Tasks</p>
          <p className="staff-kpi-value">{counts.pending}</p>
        </article>
        <article className="card staff-kpi-card">
          <span className="staff-kpi-icon"><PlayCircle size={18} /></span>
          <p className="small-text">In Progress Issues</p>
          <p className="staff-kpi-value">{counts.inProgress}</p>
        </article>
        <article className="card staff-kpi-card">
          <span className="staff-kpi-icon"><CheckCircle2 size={18} /></span>
          <p className="small-text">Completed Today</p>
          <p className="staff-kpi-value">{counts.completedToday}</p>
        </article>
      </section>

      {priorityTask && (
        <section className="card staff-priority-task">
          <h2 className="section-title">Next Priority Task</h2>
          <div className="row-between">
            <div>
              <p><strong>{priorityTask.id}</strong> • {priorityTask.title}</p>
              <p className="small-text">{priorityTask.location} • {formatDistance(distanceByIssueId.get(priorityTask.id) ?? 0)}</p>
              <p className="small-text">Priority: <span className={`staff-priority ${priorityTask.priority}`}>{priorityTask.priority.toUpperCase()}</span></p>
              <p className="small-text">Reported: {formatDateTime(priorityTask.reportedAt)}</p>
            </div>
            <button type="button" className="btn btn-primary staff-inline-btn" onClick={() => openComplaintDetails(priorityTask.id)}>
              View Details
            </button>
          </div>
        </section>
      )}

      <section className="card">
        <h2 className="section-title">Assigned Complaints</h2>
        <div className="staff-scroll-list">
          {complaints.map((item) => (
            <article key={item.id} className="list-item staff-task-item">
              <div className="staff-task-head">
                <p className="category-title">
                  <span className="icon-box" aria-hidden="true">
                    <IssueCategoryIcon category={item.issueType} size={16} />
                  </span>
                  <strong>{item.title}</strong>
                </p>
                <StatusBadge status={item.status} />
              </div>

              <p className="small-text">📍 {item.location}</p>
              <p className="small-text">{formatDistance(distanceByIssueId.get(item.id) ?? 0)}</p>
              <p className="small-text">Reported: {formatDateTime(item.reportedAt)}</p>

              <div className="staff-task-actions">
                <button type="button" className="btn btn-outline staff-inline-btn" onClick={() => openComplaintDetails(item.id)}>
                  View Details
                </button>
                <button
                  type="button"
                  className="btn btn-primary staff-inline-btn"
                  onClick={() => {
                    setSelectedComplaintId(item.id);
                    setProgressStatus('in_progress');
                    setActivePage('progress');
                  }}
                >
                  Start Work
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">Quick Actions</h2>
        <div className="staff-quick-actions">
          <button type="button" className="btn btn-outline" onClick={() => setActivePage('list')}>
            View Assigned Issues
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              const nearestOpenIssue = [...complaints]
                .filter((item) => item.status !== 'resolved')
                .sort((a, b) => (distanceByIssueId.get(a.id) ?? 999) - (distanceByIssueId.get(b.id) ?? 999))[0];

              if (nearestOpenIssue) {
                openComplaintDetails(nearestOpenIssue.id);
              }
            }}
          >
            Open Next Task
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              if (selectedComplaintId) {
                setActivePage('progress');
              } else if (priorityTask) {
                setSelectedComplaintId(priorityTask.id);
                setActivePage('progress');
              }
            }}
          >
            Update Work Status
          </button>
        </div>
      </section>

      <section className="card map-card">
        <h2 className="section-title">Map View</h2>
        <CommunityIssuesMap
          issues={staffMapIssues}
          userCoordinates={staffLocation}
          onSelectIssue={(issueId) => openComplaintDetails(issueId)}
        />
      </section>

      <section className="card">
        <h2 className="section-title">Performance</h2>
        <div className="staff-performance-grid">
          <div className="list-item">
            <p><strong>Tasks completed today</strong></p>
            <p className="staff-kpi-value">{counts.completedToday}</p>
          </div>
          <div className="list-item">
            <p><strong>Average resolution time</strong></p>
            <p className="staff-kpi-value">{avgResolutionHours.toFixed(1)}h</p>
          </div>
          <div className="list-item">
            <p><strong>Pending overdue issues</strong></p>
            <p className="staff-kpi-value staff-overdue-text">{counts.overdue}</p>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="row-between">
          <h2 className="section-title">Notifications</h2>
          <button type="button" className="link-btn" onClick={markNotificationsRead}>
            Mark all read ({unreadNotificationCount})
          </button>
        </div>

        <div className="list-stack">
          {notifications.slice(0, 3).map((item) => (
            <div key={item.id} className={`list-item ${item.unread ? 'notification-item unread' : ''}`}>
              <div>
                <p className="small-text"><strong>{item.type.toUpperCase()}</strong></p>
                <p>{item.message}</p>
                <p className="small-text">{formatDateTime(item.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {overdueIssues.length > 0 && (
        <section className="card staff-overdue-card">
          <h2 className="section-title">Overdue Alerts</h2>
          <div className="list-stack">
            {overdueIssues.map((issue) => (
              <button
                key={issue.id}
                type="button"
                className="list-item clickable"
                onClick={() => openComplaintDetails(issue.id)}
              >
                <div>
                  <p><strong>{issue.id}</strong> - {issue.title}</p>
                  <p className="small-text">SLA missed at {formatDateTime(issue.slaDeadlineAt)}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );

  const renderComplaintList = (): React.JSX.Element => (
    <>
      <section className="card">
        <h1 className="title">Assigned Complaint List</h1>
        <p className="subtext">Filter by status, distance, priority, or category for faster field execution.</p>

        <div className="staff-filter-grid">
          <label>
            <span className="small-text">Status</span>
            <select className="input" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as 'all' | ComplaintStatus)}>
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </label>

          <label>
            <span className="small-text">Distance</span>
            <select className="input" value={distanceFilter} onChange={(event) => setDistanceFilter(event.target.value as DistanceFilter)}>
              <option value="all">All Distances</option>
              <option value="lt2">Below 2 km</option>
              <option value="2to5">2 km to 5 km</option>
              <option value="gt5">Above 5 km</option>
            </select>
          </label>

          <label>
            <span className="small-text">Priority</span>
            <select className="input" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value as 'all' | StaffPriority)}>
              <option value="all">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>

          <label>
            <span className="small-text">Category</span>
            <select className="input" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value as 'all' | IssueCategory)}>
              <option value="all">All Categories</option>
              {categoryOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button type="button" className="btn btn-outline" onClick={() => setActivePage('dashboard')}>
          Back to Dashboard
        </button>
      </section>

      <section className="list-stack">
        {filteredComplaints.map((item) => {
          const distanceKm = distanceByIssueId.get(item.id) ?? 0;
          const overdue = isOverdue(item);
          return (
            <button key={item.id} type="button" className="card clickable staff-complaint-card" onClick={() => openComplaintDetails(item.id)}>
              <div className="row-between">
                <p className="category-title"><strong>{item.id}</strong></p>
                <StatusBadge status={item.status} />
              </div>

              <p><strong>{item.title}</strong></p>
              <p className="small-text"><strong>Category:</strong> {categoryLabel(item.issueType)}</p>
              <p className="small-text"><strong>Location:</strong> {item.location}</p>
              <p className="small-text"><strong>Distance:</strong> {formatDistance(distanceKm)}</p>
              <p className="small-text"><strong>Time Reported:</strong> {formatDateTime(item.reportedAt)}</p>
              <p className="small-text">
                <strong>Priority:</strong>{' '}
                <span className={`staff-priority ${item.priority}`}>{item.priority.toUpperCase()}</span>
              </p>

              {overdue && <p className="staff-overdue-text"><strong>Overdue Alert:</strong> SLA exceeded.</p>}
            </button>
          );
        })}

        {filteredComplaints.length === 0 && (
          <article className="card">
            <p className="subtext">No issues match the selected filters.</p>
          </article>
        )}
      </section>
    </>
  );

  const renderComplaintDetails = (): React.JSX.Element => {
    if (!selectedComplaint) {
      return (
        <section className="card">
          <h1 className="title">Complaint Details</h1>
          <p className="subtext">Select a complaint from the assigned list.</p>
        </section>
      );
    }

    return (
      <>
        <section className="staff-detail-layout">
          <div className="staff-detail-top-grid">
            <article className="card staff-detail-main-col">
              <div className="row-between">
                <div>
                  <h1 className="title">Complaint Details</h1>
                  <p className="subtext">Complaint ID: {selectedComplaint.id}</p>
                </div>
                <StatusBadge status={selectedComplaint.status} />
              </div>

              {isOverdue(selectedComplaint) && (
                <p className="staff-overdue-text"><strong>Overdue:</strong> This issue has exceeded SLA timeline.</p>
              )}

              <h2 className="section-title">Issue Description</h2>
              <p className="small-text"><strong>Issue Title:</strong> {selectedComplaint.title}</p>
              <p className="subtext staff-detail-text">{selectedComplaint.description}</p>
              <img className="staff-photo" src={selectedComplaint.citizenPhotoUrl} alt="Citizen uploaded evidence" />
            </article>

            <aside className="card staff-detail-side-col">
              <h2 className="section-title">Location Details</h2>
              <p className="small-text"><strong>Location Name:</strong> {selectedComplaint.location}</p>
              <p className="small-text"><strong>Address:</strong> {selectedComplaint.exactAddress}</p>
              <p className="small-text"><strong>Details:</strong> {selectedComplaint.locationDetails}</p>
              <p className="small-text">
                <strong>Coordinates:</strong> {selectedComplaint.coordinates.latitude.toFixed(6)},{' '}
                {selectedComplaint.coordinates.longitude.toFixed(6)}
              </p>
              <button type="button" className="btn btn-primary btn-lg" onClick={openMapNavigation}>
                Navigate to Issue Location
              </button>
            </aside>
          </div>

          <div className="staff-detail-bottom-grid">
            <article className="card">
              <h2 className="section-title">Work Progress Update</h2>
              <p className="small-text">Update work status, add field notes, and upload progress photos.</p>
              <button type="button" className="btn btn-primary btn-lg" onClick={openProgressPage}>
                Open Work Progress
              </button>
            </article>

            <article className="card">
              <h2 className="section-title">Resolution Submission</h2>
              <p className="small-text">Upload proof photos and submit final resolution notes.</p>
              <button
                type="button"
                className="btn btn-outline btn-lg"
                onClick={() => {
                  setResolutionNotesDraft(selectedComplaint.resolutionNotes);
                  setActivePage('resolution');
                }}
              >
                Open Resolution Form
              </button>
            </article>
          </div>
        </section>

        <section className="card">
          <button type="button" className="btn btn-outline" onClick={() => setActivePage('list')}>
            Back to Assigned List
          </button>
        </section>
      </>
    );
  };

  const renderProgressPage = (): React.JSX.Element => {
    if (!selectedComplaint) return renderComplaintDetails();

    return (
      <>
        <section className="card">
          <h1 className="title">Work Progress Update</h1>
          <p className="subtext">Update status, add notes, and upload progress photos for {selectedComplaint.id}.</p>
        </section>

        <section className="card">
          <h2 className="section-title">Work Progress Actions</h2>
          <div className="row-2">
            <button type="button" className="btn btn-primary btn-lg" onClick={startWork}>
              Start Work
            </button>
            <button type="button" className="btn btn-outline btn-lg" onClick={markInProgress}>
              Mark as In Progress
            </button>
          </div>

          <label htmlFor="progress-status" className="label">Current Status</label>
          <select
            id="progress-status"
            className="input"
            value={progressStatus}
            onChange={(event) => setProgressStatus(event.target.value as ComplaintStatus)}
          >
            <option value="pending">Pending</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </section>

        <section className="card">
          <h2 className="section-title">Upload Progress Photo</h2>
          <label className="btn btn-outline btn-lg staff-upload-btn">
            Add Progress Photo
            <input
              className="hidden-input"
              type="file"
              accept="image/*"
              onChange={(event) => addPhotoToComplaint(event.target.files?.[0], 'progress')}
            />
          </label>

          {selectedComplaint.progressPhotos.length > 0 && (
            <div className="staff-photo-grid">
              {selectedComplaint.progressPhotos.map((photo, index) => (
                <img key={`${photo}-${index}`} src={photo} alt={`Progress ${index + 1}`} className="staff-grid-photo" />
              ))}
            </div>
          )}

          <label htmlFor="work-notes" className="label">Add Work Notes</label>
          <textarea
            id="work-notes"
            className="input textarea"
            placeholder="Add field update notes..."
            value={progressNotesDraft}
            onChange={(event) => setProgressNotesDraft(event.target.value)}
          />
        </section>

        <section className="card">
          <div className="row-2">
            <button type="button" className="btn btn-outline btn-lg" onClick={() => setActivePage('details')}>
              Back
            </button>
            <button type="button" className="btn btn-primary btn-lg" onClick={saveProgressUpdate}>
              Save Progress
            </button>
          </div>
        </section>
      </>
    );
  };

  const renderResolutionPage = (): React.JSX.Element => {
    if (!selectedComplaint) return renderComplaintDetails();

    const disableSubmit =
      selectedComplaint.proofBeforePhotos.length === 0 ||
      selectedComplaint.proofAfterPhotos.length === 0 ||
      !resolutionNotesDraft.trim();

    return (
      <>
        <section className="card">
          <h1 className="title">Resolution Submission</h1>
          <p className="subtext">Submit proof and close complaint {selectedComplaint.id}.</p>
        </section>

        <section className="card">
          <h2 className="section-title">Resolution Photo Upload</h2>
          <p className="small-text">Upload both before and after photos before submitting resolution.</p>

          <label className="btn btn-outline btn-lg staff-upload-btn">
            Upload Before Photo
            <input
              className="hidden-input"
              type="file"
              accept="image/*"
              onChange={(event) => addPhotoToComplaint(event.target.files?.[0], 'before')}
            />
          </label>

          {selectedComplaint.proofBeforePhotos.length > 0 && (
            <div className="staff-photo-grid">
              {selectedComplaint.proofBeforePhotos.map((photo, index) => (
                <img key={`${photo}-${index}`} src={photo} alt={`Before proof ${index + 1}`} className="staff-grid-photo" />
              ))}
            </div>
          )}

          <label className="btn btn-outline btn-lg staff-upload-btn">
            Upload After Photo
            <input
              className="hidden-input"
              type="file"
              accept="image/*"
              onChange={(event) => addPhotoToComplaint(event.target.files?.[0], 'after')}
            />
          </label>

          {selectedComplaint.proofAfterPhotos.length > 0 && (
            <div className="staff-photo-grid">
              {selectedComplaint.proofAfterPhotos.map((photo, index) => (
                <img key={`${photo}-${index}`} src={photo} alt={`After proof ${index + 1}`} className="staff-grid-photo" />
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <label htmlFor="resolution-notes" className="label">Resolution Notes *</label>
          <textarea
            id="resolution-notes"
            className="input textarea"
            placeholder="Add completed work summary..."
            value={resolutionNotesDraft}
            onChange={(event) => setResolutionNotesDraft(event.target.value)}
          />
        </section>

        <section className="card">
          <div className="row-2">
            <button type="button" className="btn btn-outline btn-lg" onClick={() => setActivePage('details')}>
              Back
            </button>
            <button type="button" className="btn btn-primary btn-lg" onClick={submitResolution} disabled={disableSubmit}>
              Submit Resolution
            </button>
          </div>
        </section>
      </>
    );
  };

  const renderActivePage = (): React.JSX.Element => {
    if (activePage === 'list') return renderComplaintList();
    if (activePage === 'details') return renderComplaintDetails();
    if (activePage === 'progress') return renderProgressPage();
    if (activePage === 'resolution') return renderResolutionPage();
    return renderDashboard();
  };

  const staffPageLabelMap: Record<StaffPage, string> = {
    dashboard: "Today's Tasks Overview",
    list: 'Assigned Complaints List',
    details: 'Complaint Details',
    progress: 'Work Progress Update',
    resolution: 'Resolution Submission',
  };

  return (
    <div className="screen-content staff-screen">
      <section className="card staff-header-card">
        <div className="row-between">
          <div>
            <h1 className="title">Staff Dashboard</h1>
            <p className="subtext">Welcome, {user.name}</p>
            <p className="small-text">{staffPageLabelMap[activePage]} • {now.toLocaleString()}</p>
          </div>
          <button
            type="button"
            className="btn btn-outline staff-logout-top"
            onClick={() => {
              clearSession();
              onLogout();
            }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </section>

      {renderActivePage()}
    </div>
  );
}
