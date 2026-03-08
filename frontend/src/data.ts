import { AppNotification, CategoryOption, Complaint, CommunityIssue } from './types';

export const categoryOptions: CategoryOption[] = [
  { value: 'garbage', label: 'Garbage' },
  { value: 'road_damage', label: 'Road Damage' },
  { value: 'water_leakage', label: 'Water Leakage' },
  { value: 'street_light_failure', label: 'Street Light Failure' },
  { value: 'drainage_blockage', label: 'Drainage Blockage' },
];

export const initialComplaints: Complaint[] = [
  {
    id: 'CIV-1001',
    category: 'road_damage',
    location: 'Main Road, Sector 4',
    description: 'Large pothole near bus stop.',
    status: 'in_progress',
    createdAt: '2026-03-07T09:00:00.000Z',
    updates: [
      { id: 'u1', message: 'Complaint submitted.', createdAt: '2026-03-07T09:00:00.000Z' },
      { id: 'u2', message: 'Assigned to Roads team.', createdAt: '2026-03-07T10:10:00.000Z' },
      { id: 'u3', message: 'Repair work started.', createdAt: '2026-03-07T16:40:00.000Z' },
    ],
  },
  {
    id: 'CIV-1002',
    category: 'garbage',
    location: 'Lake View Colony Gate',
    description: 'Garbage not cleared for 2 days.',
    status: 'pending',
    createdAt: '2026-03-08T06:40:00.000Z',
    updates: [{ id: 'u4', message: 'Complaint submitted.', createdAt: '2026-03-08T06:40:00.000Z' }],
  },
];

export const initialNotifications: AppNotification[] = [
  {
    id: 'n1',
    complaintId: 'CIV-1001',
    title: 'Work started',
    message: 'Road repair team has started work on your complaint.',
    createdAt: '2026-03-07T16:45:00.000Z',
    read: false,
  },
  {
    id: 'n2',
    complaintId: 'CIV-1002',
    title: 'Issue assigned',
    message: 'Your garbage complaint has been routed to sanitation staff.',
    createdAt: '2026-03-08T07:10:00.000Z',
    read: false,
  },
];

export const initialCommunityIssues: CommunityIssue[] = [
  {
    id: 'PUB-301',
    category: 'garbage',
    title: 'Garbage overflow near market lane',
    imageUrl:
      'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80',
    location: 'Erode Central Market',
    coordinates: { latitude: 11.3428, longitude: 77.7274 },
    timeReported: '2026-03-08T06:15:00.000Z',
    status: 'pending',
    supportCount: 34,
    commentCount: 9,
    isSupported: false,
    isFollowing: false,
  },
  {
    id: 'PUB-302',
    category: 'road_damage',
    title: 'Deep potholes causing traffic slowdown',
    imageUrl:
      'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80',
    location: 'Perundurai Road Junction',
    coordinates: { latitude: 11.3217, longitude: 77.7138 },
    timeReported: '2026-03-08T04:40:00.000Z',
    status: 'in_progress',
    supportCount: 58,
    commentCount: 16,
    isSupported: true,
    isFollowing: true,
  },
  {
    id: 'PUB-303',
    category: 'water_leakage',
    title: 'Water leakage from damaged pipeline',
    imageUrl:
      'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=1200&q=80',
    location: 'Brough Road, Erode',
    coordinates: { latitude: 11.3449, longitude: 77.7336 },
    timeReported: '2026-03-07T21:05:00.000Z',
    status: 'assigned',
    supportCount: 21,
    commentCount: 6,
    isSupported: false,
    isFollowing: true,
  },
  {
    id: 'PUB-304',
    category: 'street_light_failure',
    title: 'Street lights not working at night',
    imageUrl:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
    location: 'Surampatti Main Road',
    coordinates: { latitude: 11.3592, longitude: 77.7068 },
    timeReported: '2026-03-07T18:25:00.000Z',
    status: 'resolved',
    supportCount: 12,
    commentCount: 3,
    isSupported: false,
    isFollowing: false,
  },
  {
    id: 'PUB-305',
    category: 'drainage_blockage',
    title: 'Drainage blockage causing waterlogging',
    imageUrl:
      'https://images.unsplash.com/photo-1451809752338-7e55d4a6b127?auto=format&fit=crop&w=1200&q=80',
    location: 'Sathy Road, Erode',
    coordinates: { latitude: 11.3371, longitude: 77.6994 },
    timeReported: '2026-03-08T02:10:00.000Z',
    status: 'pending',
    supportCount: 41,
    commentCount: 13,
    isSupported: true,
    isFollowing: false,
  },
];

export const statusLabelMap = {
  pending: 'Pending',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  resolved: 'Resolved',
} as const;

export const statusOrder = ['pending', 'assigned', 'in_progress', 'resolved'] as const;
