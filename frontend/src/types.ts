export type ComplaintStatus = 'pending' | 'assigned' | 'in_progress' | 'resolved';

export type UserRole = 'citizen' | 'staff' | 'admin';

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type IssueCategory =
  | 'garbage'
  | 'road_damage'
  | 'water_leakage'
  | 'street_light_failure'
  | 'drainage_blockage';

export interface ComplaintUpdate {
  id: string;
  message: string;
  createdAt: string;
}

export interface Complaint {
  id: string;
  category: IssueCategory;
  location: string;
  address?: string;
  description?: string;
  photoName?: string;
  status: ComplaintStatus;
  createdAt: string;
  updates: ComplaintUpdate[];
}

export interface CommunityIssue {
  id: string;
  category: IssueCategory;
  title: string;
  imageUrl: string;
  location: string;
  coordinates: Coordinates;
  timeReported: string;
  status: ComplaintStatus;
  supportCount: number;
  commentCount: number;
  isSupported: boolean;
  isFollowing: boolean;
}

export interface AppNotification {
  id: string;
  complaintId: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface CategoryOption {
  value: IssueCategory;
  label: string;
}

// Admin-specific types
export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: IssueCategory[];
  assignedCount: number;
  resolvedCount: number;
  avgResolutionTime: number; // in hours
  status: 'active' | 'inactive';
  joinedDate: string;
}

export interface CategoryStats {
  category: IssueCategory;
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
}

export interface AreaStats {
  area: string;
  coordinates: Coordinates;
  complaintCount: number;
  pendingCount: number;
  avgResolutionTime: number;
}

export interface MonthlyTrend {
  month: string;
  total: number;
  resolved: number;
  pending: number;
}

export interface SLAComplaint extends Complaint {
  assignedTo?: string;
  assignedStaff?: string;
  priorityLevel: 'critical' | 'high' | 'medium' | 'low';
  slaDeadline: string;
  remainingHours: number;
  isOverdue: boolean;
}
