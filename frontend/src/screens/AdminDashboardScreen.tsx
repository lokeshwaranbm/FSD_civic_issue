import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  FileText,
  Users,
  Tag,
  Clock,
  MapPin,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock3,
  User,
  Plus,
  Search,
  Filter,
  Download,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Award,
  Calendar,
  Mail,
  Phone,
  Edit,
  Trash2,
  UserPlus,
  Navigation,
  AlertCircle,
  LogOut,
} from 'lucide-react';
import { CommunityIssuesMap } from '../components/CommunityIssuesMap';
import { StatusBadge } from '../components/StatusBadge';
import { IssueCategoryIcon } from '../components/IssueCategoryIcon';
import {
  Complaint,
  ComplaintStatus,
  IssueCategory,
  StaffMember,
  CategoryStats,
  AreaStats,
  MonthlyTrend,
  SLAComplaint,
} from '../types';

type AdminPage =
  | 'dashboard'
  | 'complaints'
  | 'staff'
  | 'categories'
  | 'sla'
  | 'map';

interface AdminDashboardScreenProps {
  onLogout: () => void;
}

export function AdminDashboardScreen({ onLogout }: AdminDashboardScreenProps) {
  const [currentPage, setCurrentPage] = useState<AdminPage>('dashboard');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'all'>('all');

  // Mock admin data
  const [complaints] = useState<Complaint[]>([
    {
      id: 'C001',
      category: 'garbage',
      location: 'Erode Central Market',
      address: 'Market Main Road, Erode - 638001',
      description: 'Garbage bins overflowing near vegetable section',
      status: 'pending',
      createdAt: '2026-03-07T09:30:00',
      updates: [],
    },
    {
      id: 'C002',
      category: 'road_damage',
      location: 'Perundurai Road',
      address: 'Perundurai Main Road, Near Bus Stand',
      description: 'Large pothole causing traffic issues',
      status: 'in_progress',
      createdAt: '2026-03-06T14:20:00',
      updates: [],
    },
    {
      id: 'C003',
      category: 'water_leakage',
      location: 'Brough Road',
      address: 'Brough Road Junction, Erode',
      description: 'Water pipeline burst, continuous leakage',
      status: 'assigned',
      createdAt: '2026-03-07T11:15:00',
      updates: [],
    },
    {
      id: 'C004',
      category: 'street_light_failure',
      location: 'Surampatti',
      address: 'Surampatti Main Road',
      description: 'Street lights not working for 3 days',
      status: 'resolved',
      createdAt: '2026-03-05T08:00:00',
      updates: [],
    },
    {
      id: 'C005',
      category: 'drainage_blockage',
      location: 'Sathy Road',
      address: 'Sathy Road, Near Railway Gate',
      description: 'Drainage blocked causing water stagnation',
      status: 'pending',
      createdAt: '2026-03-07T16:45:00',
      updates: [],
    },
  ]);

  const [staffMembers] = useState<StaffMember[]>([
    {
      id: 'S001',
      name: 'Rajesh Kumar',
      email: 'rajesh.k@erode.gov.in',
      phone: '+91 98765 43210',
      department: ['garbage', 'drainage_blockage'],
      assignedCount: 8,
      resolvedCount: 45,
      avgResolutionTime: 18,
      status: 'active',
      joinedDate: '2025-06-15',
    },
    {
      id: 'S002',
      name: 'Priya Selvam',
      email: 'priya.s@erode.gov.in',
      phone: '+91 98765 43211',
      department: ['road_damage'],
      assignedCount: 5,
      resolvedCount: 32,
      avgResolutionTime: 24,
      status: 'active',
      joinedDate: '2025-08-20',
    },
    {
      id: 'S003',
      name: 'Murugan A',
      email: 'murugan.a@erode.gov.in',
      phone: '+91 98765 43212',
      department: ['water_leakage'],
      assignedCount: 3,
      resolvedCount: 28,
      avgResolutionTime: 12,
      status: 'active',
      joinedDate: '2025-07-10',
    },
    {
      id: 'S004',
      name: 'Lakshmi Devi',
      email: 'lakshmi.d@erode.gov.in',
      phone: '+91 98765 43213',
      department: ['street_light_failure'],
      assignedCount: 6,
      resolvedCount: 52,
      avgResolutionTime: 8,
      status: 'active',
      joinedDate: '2025-05-01',
    },
  ]);

  const [categories] = useState<CategoryStats[]>([
    {
      category: 'garbage',
      total: 45,
      pending: 12,
      inProgress: 8,
      resolved: 25,
    },
    {
      category: 'road_damage',
      total: 38,
      pending: 9,
      inProgress: 11,
      resolved: 18,
    },
    {
      category: 'water_leakage',
      total: 29,
      pending: 5,
      inProgress: 6,
      resolved: 18,
    },
    {
      category: 'street_light_failure',
      total: 52,
      pending: 8,
      inProgress: 9,
      resolved: 35,
    },
    {
      category: 'drainage_blockage',
      total: 33,
      pending: 10,
      inProgress: 7,
      resolved: 16,
    },
  ]);

  const [monthlyTrends] = useState<MonthlyTrend[]>([
    { month: 'Oct', total: 42, resolved: 28, pending: 14 },
    { month: 'Nov', total: 55, resolved: 38, pending: 17 },
    { month: 'Dec', total: 48, resolved: 32, pending: 16 },
    { month: 'Jan', total: 61, resolved: 45, pending: 16 },
    { month: 'Feb', total: 58, resolved: 41, pending: 17 },
    { month: 'Mar', total: 39, resolved: 18, pending: 21 },
  ]);

  const [areaStats] = useState<AreaStats[]>([
    {
      area: 'Erode Central',
      coordinates: { latitude: 11.3410, longitude: 77.7172 },
      complaintCount: 45,
      pendingCount: 12,
      avgResolutionTime: 22,
    },
    {
      area: 'Perundurai',
      coordinates: { latitude: 11.2756, longitude: 77.5877 },
      complaintCount: 32,
      pendingCount: 8,
      avgResolutionTime: 18,
    },
    {
      area: 'Surampatti',
      coordinates: { latitude: 11.3634, longitude: 77.6689 },
      complaintCount: 28,
      pendingCount: 6,
      avgResolutionTime: 15,
    },
    {
      area: 'Sathy Road',
      coordinates: { latitude: 11.3567, longitude: 77.7089 },
      complaintCount: 38,
      pendingCount: 11,
      avgResolutionTime: 20,
    },
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Analytics calculations
  const totalComplaints = complaints.length;
  const pendingComplaints = complaints.filter((c) => c.status === 'pending').length;
  const inProgressComplaints = complaints.filter((c) => c.status === 'in_progress').length;
  const resolvedComplaints = complaints.filter((c) => c.status === 'resolved').length;
  const assignedComplaints = complaints.filter((c) => c.status === 'assigned').length;

  const resolutionRate = totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(1) : '0';
  const avgResolutionTime = '16.5'; // Mock calculation
  const activeStaff = staffMembers.filter((s) => s.status === 'active').length;

  // Filter complaints
  const filteredComplaints = complaints.filter((complaint) => {
    const matchesSearch =
      searchQuery === '' ||
      complaint.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      complaint.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || complaint.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || complaint.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  // SLA monitoring data
  const slaComplaints: SLAComplaint[] = complaints.map((c) => {
    const createdTime = new Date(c.createdAt);
    const currentTimeMs = currentTime.getTime();
    
    let slaHours = 48; // Default SLA
    let priority: 'critical' | 'high' | 'medium' | 'low' = 'medium';
    
    if (c.category === 'water_leakage') {
      slaHours = 12;
      priority = 'critical';
    } else if (c.category === 'drainage_blockage') {
      slaHours = 24;
      priority = 'high';
    } else if (c.category === 'road_damage') {
      slaHours = 72;
      priority = 'medium';
    } else {
      slaHours = 48;
      priority = 'medium';
    }

    const slaDeadline = new Date(createdTime.getTime() + slaHours * 60 * 60 * 1000);
    const remainingHours = (slaDeadline.getTime() - currentTimeMs) / (1000 * 60 * 60);
    const isOverdue = remainingHours < 0 && c.status !== 'resolved';

    return {
      ...c,
      assignedStaff: c.status !== 'pending' ? staffMembers[Math.floor(Math.random() * staffMembers.length)].name : undefined,
      priorityLevel: priority,
      slaDeadline: slaDeadline.toISOString(),
      remainingHours: Math.max(0, remainingHours),
      isOverdue,
    };
  });

  const overdueComplaints = slaComplaints.filter((c) => c.isOverdue);
  const criticalComplaints = slaComplaints.filter(
    (c) => c.priorityLevel === 'critical' && c.status !== 'resolved'
  );

  // Navigation
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'complaints', label: 'Complaints', icon: FileText },
    { id: 'staff', label: 'Staff Management', icon: Users },
    { id: 'categories', label: 'Categories', icon: Tag },
    { id: 'sla', label: 'SLA Monitor', icon: Clock },
    { id: 'map', label: 'Map View', icon: MapPin },
  ] as const;

  return (
    <div className="admin-container">
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div className="admin-logo">
            <LayoutDashboard size={32} className="admin-logo-icon" />
            <div className="admin-logo-text">
              <h1>Admin Panel</h1>
              <p>Erode Municipal</p>
            </div>
          </div>
        </div>

        <nav className="admin-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`admin-nav-item ${currentPage === item.id ? 'active' : ''}`}
                onClick={() => setCurrentPage(item.id as AdminPage)}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-info">
            <div className="admin-user-avatar">
              <User size={20} />
            </div>
            <div className="admin-user-details">
              <p className="admin-user-name">Admin User</p>
              <p className="admin-user-role">System Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        {/* Header */}
        <header className="admin-header">
          <div className="admin-header-left">
            <h2 className="admin-page-title">
              {navItems.find((item) => item.id === currentPage)?.label}
            </h2>
            <p className="admin-page-subtitle">
              {currentTime.toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}{' '}
              • {currentTime.toLocaleTimeString('en-IN')}
            </p>
          </div>
          <div className="admin-header-right">
            <button className="admin-btn-icon">
              <Download size={20} />
            </button>
            <button className="admin-btn-icon">
              <Activity size={20} />
            </button>
            <button className="admin-btn-secondary" onClick={onLogout}>
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="admin-content">
          {currentPage === 'dashboard' && renderDashboard()}
          {currentPage === 'complaints' && renderComplaints()}
          {currentPage === 'staff' && renderStaff()}
          {currentPage === 'categories' && renderCategories()}
          {currentPage === 'sla' && renderSLA()}
          {currentPage === 'map' && renderMap()}
        </div>
      </main>
    </div>
  );

  function renderDashboard() {
    return (
      <>
        {/* KPI Cards */}
        <section className="admin-kpi-grid">
          <article className="admin-kpi-card kpi-total">
            <div className="admin-kpi-icon">
              <FileText size={24} />
            </div>
            <div className="admin-kpi-content">
              <p className="admin-kpi-label">Total Complaints</p>
              <h3 className="admin-kpi-value">{totalComplaints}</h3>
              <p className="admin-kpi-trend positive">
                <TrendingUp size={16} />
                <span>+12% from last month</span>
              </p>
            </div>
          </article>

          <article className="admin-kpi-card kpi-pending">
            <div className="admin-kpi-icon">
              <Clock3 size={24} />
            </div>
            <div className="admin-kpi-content">
              <p className="admin-kpi-label">Pending</p>
              <h3 className="admin-kpi-value">{pendingComplaints}</h3>
              <p className="admin-kpi-trend">
                <AlertTriangle size={16} />
                <span>Requires attention</span>
              </p>
            </div>
          </article>

          <article className="admin-kpi-card kpi-progress">
            <div className="admin-kpi-icon">
              <Activity size={24} />
            </div>
            <div className="admin-kpi-content">
              <p className="admin-kpi-label">In Progress</p>
              <h3 className="admin-kpi-value">{inProgressComplaints + assignedComplaints}</h3>
              <p className="admin-kpi-trend">
                <Target size={16} />
                <span>{activeStaff} staff working</span>
              </p>
            </div>
          </article>

          <article className="admin-kpi-card kpi-resolved">
            <div className="admin-kpi-icon">
              <CheckCircle2 size={24} />
            </div>
            <div className="admin-kpi-content">
              <p className="admin-kpi-label">Resolved</p>
              <h3 className="admin-kpi-value">{resolvedComplaints}</h3>
              <p className="admin-kpi-trend positive">
                <Award size={16} />
                <span>{resolutionRate}% resolution rate</span>
              </p>
            </div>
          </article>
        </section>

        {/* Analytics Charts */}
        <section className="admin-charts-grid">
          {/* Monthly Trends */}
          <article className="card admin-chart-card">
            <div className="admin-chart-header">
              <div>
                <h3 className="admin-chart-title">Monthly Complaint Trends</h3>
                <p className="admin-chart-subtitle">Last 6 months overview</p>
              </div>
              <BarChart3 size={20} className="text-muted" />
            </div>
            <div className="admin-chart-content">
              <div className="admin-bar-chart">
                {monthlyTrends.map((trend) => {
                  const maxValue = Math.max(...monthlyTrends.map((t) => t.total));
                  const totalHeight = (trend.total / maxValue) * 100;

                  return (
                    <div key={trend.month} className="admin-bar-group">
                      <div className="admin-bar-stack" style={{ height: `${totalHeight}%` }}>
                        <div
                          className="admin-bar-segment resolved"
                          style={{ height: `${(trend.resolved / trend.total) * 100}%` }}
                          title={`Resolved: ${trend.resolved}`}
                        />
                        <div
                          className="admin-bar-segment pending"
                          style={{ height: `${(trend.pending / trend.total) * 100}%` }}
                          title={`Pending: ${trend.pending}`}
                        />
                      </div>
                      <span className="admin-bar-label">{trend.month}</span>
                      <span className="admin-bar-value">{trend.total}</span>
                    </div>
                  );
                })}
              </div>
              <div className="admin-chart-legend">
                <div className="admin-legend-item">
                  <span className="admin-legend-color resolved"></span>
                  <span>Resolved</span>
                </div>
                <div className="admin-legend-item">
                  <span className="admin-legend-color pending"></span>
                  <span>Pending</span>
                </div>
              </div>
            </div>
          </article>

          {/* Category Distribution */}
          <article className="card admin-chart-card">
            <div className="admin-chart-header">
              <div>
                <h3 className="admin-chart-title">Complaints by Category</h3>
                <p className="admin-chart-subtitle">Distribution across categories</p>
              </div>
              <PieChart size={20} className="text-muted" />
            </div>
            <div className="admin-chart-content">
              <div className="admin-category-chart">
                {categories.map((cat) => {
                  const percentage = ((cat.total / totalComplaints) * 100).toFixed(1);
                  return (
                    <div key={cat.category} className="admin-category-bar">
                      <div className="admin-category-info">
                        <IssueCategoryIcon category={cat.category} size={18} />
                        <span className="admin-category-name">
                          {cat.category.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <div className="admin-category-progress">
                        <div
                          className="admin-category-progress-bar"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="admin-category-count">
                        {cat.total} ({percentage}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </article>
        </section>

        {/* Staff Performance and Area Stats */}
        <section className="admin-stats-grid">
          {/* Top Performing Staff */}
          <article className="card admin-stat-card">
            <div className="admin-stat-header">
              <h3 className="admin-stat-title">Top Performing Staff</h3>
              <Award size={18} className="text-muted" />
            </div>
            <div className="admin-stat-list">
              {staffMembers
                .sort((a, b) => b.resolvedCount - a.resolvedCount)
                .slice(0, 3)
                .map((staff, index) => (
                  <div key={staff.id} className="admin-staff-item">
                    <div className="admin-staff-rank">{index + 1}</div>
                    <div className="admin-staff-info">
                      <p className="admin-staff-name">{staff.name}</p>
                      <p className="admin-staff-dept">
                        {staff.department.map((d) => d.replace(/_/g, ' ')).join(', ')}
                      </p>
                    </div>
                    <div className="admin-staff-stats">
                      <span className="admin-staff-resolved">{staff.resolvedCount} resolved</span>
                      <span className="admin-staff-time">{staff.avgResolutionTime}h avg</span>
                    </div>
                  </div>
                ))}
            </div>
          </article>

          {/* Area Distribution */}
          <article className="card admin-stat-card">
            <div className="admin-stat-header">
              <h3 className="admin-stat-title">Area-wise Distribution</h3>
              <MapPin size={18} className="text-muted" />
            </div>
            <div className="admin-stat-list">
              {areaStats
                .sort((a, b) => b.complaintCount - a.complaintCount)
                .map((area) => (
                  <div key={area.area} className="admin-area-item">
                    <div className="admin-area-info">
                      <p className="admin-area-name">{area.area}</p>
                      <p className="admin-area-pending">{area.pendingCount} pending</p>
                    </div>
                    <div className="admin-area-stats">
                      <span className="admin-area-count">{area.complaintCount} total</span>
                      <span className="admin-area-time">{area.avgResolutionTime}h avg</span>
                    </div>
                  </div>
                ))}
            </div>
          </article>
        </section>

        {/* Recent Complaints */}
        <section className="admin-section">
          <article className="card">
            <div className="admin-section-header">
              <h3 className="admin-section-title">Recent Complaints</h3>
              <button
                className="admin-btn-secondary"
                onClick={() => setCurrentPage('complaints')}
              >
                View All
              </button>
            </div>
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.slice(0, 5).map((complaint) => (
                    <tr key={complaint.id}>
                      <td className="admin-table-id">{complaint.id}</td>
                      <td>
                        <div className="admin-table-category">
                          <IssueCategoryIcon category={complaint.category} size={18} />
                          <span>{complaint.category.replace(/_/g, ' ')}</span>
                        </div>
                      </td>
                      <td>{complaint.location}</td>
                      <td>
                        <StatusBadge status={complaint.status} />
                      </td>
                      <td className="admin-table-date">
                        {new Date(complaint.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td>
                        <button className="admin-btn-action">View</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      </>
    );
  }

  function renderComplaints() {
    return (
      <>
        {/* Filters */}
        <section className="admin-filters">
          <div className="admin-search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search by ID or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="admin-search-input"
            />
          </div>

          <div className="admin-filter-group">
            <div className="admin-filter-item">
              <Filter size={18} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as ComplaintStatus | 'all')}
                className="admin-select"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="assigned">Assigned</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            <div className="admin-filter-item">
              <Tag size={18} />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as IssueCategory | 'all')}
                className="admin-select"
              >
                <option value="all">All Categories</option>
                <option value="garbage">Garbage</option>
                <option value="road_damage">Road Damage</option>
                <option value="water_leakage">Water Leakage</option>
                <option value="street_light_failure">Street Light</option>
                <option value="drainage_blockage">Drainage</option>
              </select>
            </div>
          </div>
        </section>

        {/* Complaints Table */}
        <section className="admin-section">
          <article className="card">
            <div className="admin-section-header">
              <div>
                <h3 className="admin-section-title">All Complaints</h3>
                <p className="admin-section-subtitle">
                  {filteredComplaints.length} complaints found
                </p>
              </div>
              <button className="admin-btn-primary">
                <Download size={18} />
                Export
              </button>
            </div>
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComplaints.map((complaint) => (
                    <tr key={complaint.id}>
                      <td className="admin-table-id">{complaint.id}</td>
                      <td>
                        <div className="admin-table-category">
                          <IssueCategoryIcon category={complaint.category} size={18} />
                          <span>{complaint.category.replace(/_/g, ' ')}</span>
                        </div>
                      </td>
                      <td>{complaint.location}</td>
                      <td className="admin-table-description">{complaint.description}</td>
                      <td>
                        <StatusBadge status={complaint.status} />
                      </td>
                      <td className="admin-table-date">
                        {new Date(complaint.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td>
                        <div className="admin-table-actions">
                          {complaint.status === 'pending' && (
                            <button className="admin-btn-action assign">Assign</button>
                          )}
                          <button className="admin-btn-action">View</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      </>
    );
  }

  function renderStaff() {
    return (
      <>
        {/* Staff Actions */}
        <section className="admin-actions">
          <button className="admin-btn-primary">
            <UserPlus size={18} />
            Add New Staff
          </button>
          <button className="admin-btn-secondary">
            <Download size={18} />
            Export List
          </button>
        </section>

        {/* Staff Cards */}
        <section className="admin-staff-grid">
          {staffMembers.map((staff) => (
            <article key={staff.id} className="card admin-staff-card">
              <div className="admin-staff-card-header">
                <div className="admin-staff-avatar">
                  <User size={32} />
                </div>
                <div className="admin-staff-status-badge active">Active</div>
              </div>

              <div className="admin-staff-card-body">
                <h3 className="admin-staff-card-name">{staff.name}</h3>
                <p className="admin-staff-card-id">ID: {staff.id}</p>

                <div className="admin-staff-contact">
                  <div className="admin-contact-item">
                    <Mail size={16} />
                    <span>{staff.email}</span>
                  </div>
                  <div className="admin-contact-item">
                    <Phone size={16} />
                    <span>{staff.phone}</span>
                  </div>
                </div>

                <div className="admin-staff-departments">
                  <p className="admin-label">Departments:</p>
                  <div className="admin-dept-tags">
                    {staff.department.map((dept) => (
                      <span key={dept} className="admin-dept-tag">
                        <IssueCategoryIcon category={dept} size={14} />
                        {dept.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="admin-staff-metrics">
                  <div className="admin-metric">
                    <span className="admin-metric-value">{staff.assignedCount}</span>
                    <span className="admin-metric-label">Assigned</span>
                  </div>
                  <div className="admin-metric">
                    <span className="admin-metric-value">{staff.resolvedCount}</span>
                    <span className="admin-metric-label">Resolved</span>
                  </div>
                  <div className="admin-metric">
                    <span className="admin-metric-value">{staff.avgResolutionTime}h</span>
                    <span className="admin-metric-label">Avg Time</span>
                  </div>
                </div>

                <div className="admin-staff-joined">
                  <Calendar size={14} />
                  <span>
                    Joined {new Date(staff.joinedDate).toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="admin-staff-card-footer">
                <button className="admin-btn-action">
                  <Edit size={16} />
                  Edit
                </button>
                <button className="admin-btn-action danger">
                  <Trash2 size={16} />
                  Remove
                </button>
              </div>
            </article>
          ))}
        </section>
      </>
    );
  }

  function renderCategories() {
    return (
      <>
        {/* Category Actions */}
        <section className="admin-actions">
          <button className="admin-btn-primary">
            <Plus size={18} />
            Add New Category
          </button>
        </section>

        {/* Category Stats */}
        <section className="admin-category-grid">
          {categories.map((cat) => {
            const resolvedPercentage = (cat.resolved / cat.total) * 100;
            const inProgressPercentage = (cat.inProgress / cat.total) * 100;
            const pendingPercentage = (cat.pending / cat.total) * 100;

            return (
              <article key={cat.category} className="card admin-category-card">
                <div className="admin-category-card-header">
                  <div className="admin-category-icon">
                    <IssueCategoryIcon category={cat.category} size={32} />
                  </div>
                  <h3 className="admin-category-card-title">
                    {cat.category.replace(/_/g, ' ')}
                  </h3>
                </div>

                <div className="admin-category-card-body">
                  <div className="admin-category-total">
                    <span className="admin-category-total-value">{cat.total}</span>
                    <span className="admin-category-total-label">Total Complaints</span>
                  </div>

                  <div className="admin-category-breakdown">
                    <div className="admin-breakdown-item">
                      <div className="admin-breakdown-dot resolved"></div>
                      <span className="admin-breakdown-label">Resolved</span>
                      <span className="admin-breakdown-value">{cat.resolved}</span>
                    </div>
                    <div className="admin-breakdown-item">
                      <div className="admin-breakdown-dot in-progress"></div>
                      <span className="admin-breakdown-label">In Progress</span>
                      <span className="admin-breakdown-value">{cat.inProgress}</span>
                    </div>
                    <div className="admin-breakdown-item">
                      <div className="admin-breakdown-dot pending"></div>
                      <span className="admin-breakdown-label">Pending</span>
                      <span className="admin-breakdown-value">{cat.pending}</span>
                    </div>
                  </div>

                  <div className="admin-category-progress-stack">
                    <div
                      className="admin-progress-segment resolved"
                      style={{ width: `${resolvedPercentage}%` }}
                    ></div>
                    <div
                      className="admin-progress-segment in-progress"
                      style={{ width: `${inProgressPercentage}%` }}
                    ></div>
                    <div
                      className="admin-progress-segment pending"
                      style={{ width: `${pendingPercentage}%` }}
                    ></div>
                  </div>
                </div>

                <div className="admin-category-card-footer">
                  <button className="admin-btn-action">
                    <Edit size={16} />
                    Edit
                  </button>
                  <button className="admin-btn-action danger">
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      </>
    );
  }

  function renderSLA() {
    return (
      <>
        {/* SLA Overview */}
        <section className="admin-sla-overview">
          <article className="card admin-sla-card critical">
            <div className="admin-sla-icon">
              <XCircle size={24} />
            </div>
            <div className="admin-sla-content">
              <h3 className="admin-sla-value">{overdueComplaints.length}</h3>
              <p className="admin-sla-label">Overdue Complaints</p>
            </div>
          </article>

          <article className="card admin-sla-card warning">
            <div className="admin-sla-icon">
              <AlertCircle size={24} />
            </div>
            <div className="admin-sla-content">
              <h3 className="admin-sla-value">{criticalComplaints.length}</h3>
              <p className="admin-sla-label">Critical Priority</p>
            </div>
          </article>

          <article className="card admin-sla-card info">
            <div className="admin-sla-icon">
              <Clock size={24} />
            </div>
            <div className="admin-sla-content">
              <h3 className="admin-sla-value">{avgResolutionTime}h</h3>
              <p className="admin-sla-label">Avg Resolution Time</p>
            </div>
          </article>

          <article className="card admin-sla-card success">
            <div className="admin-sla-icon">
              <CheckCircle2 size={24} />
            </div>
            <div className="admin-sla-content">
              <h3 className="admin-sla-value">{resolutionRate}%</h3>
              <p className="admin-sla-label">On-Time Resolution</p>
            </div>
          </article>
        </section>

        {/* SLA Monitoring Table */}
        <section className="admin-section">
          <article className="card">
            <div className="admin-section-header">
              <div>
                <h3 className="admin-section-title">SLA Monitoring</h3>
                <p className="admin-section-subtitle">Track complaint resolution deadlines</p>
              </div>
            </div>
            <div className="admin-table-container">
              <table className="admin-table admin-sla-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Location</th>
                    <th>Assigned To</th>
                    <th>Status</th>
                    <th>SLA Deadline</th>
                    <th>Time Remaining</th>
                  </tr>
                </thead>
                <tbody>
                  {slaComplaints
                    .sort((a, b) => {
                      if (a.isOverdue && !b.isOverdue) return -1;
                      if (!a.isOverdue && b.isOverdue) return 1;
                      return a.remainingHours - b.remainingHours;
                    })
                    .map((complaint) => {
                      const hoursRemaining = Math.floor(complaint.remainingHours);
                      const minutesRemaining = Math.floor(
                        (complaint.remainingHours - hoursRemaining) * 60
                      );

                      return (
                        <tr
                          key={complaint.id}
                          className={complaint.isOverdue ? 'admin-sla-overdue' : ''}
                        >
                          <td className="admin-table-id">{complaint.id}</td>
                          <td>
                            <div className="admin-table-category">
                              <IssueCategoryIcon category={complaint.category} size={18} />
                              <span>{complaint.category.replace(/_/g, ' ')}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`admin-priority-badge ${complaint.priorityLevel}`}>
                              {complaint.priorityLevel}
                            </span>
                          </td>
                          <td>{complaint.location}</td>
                          <td>{complaint.assignedStaff || '-'}</td>
                          <td>
                            <StatusBadge status={complaint.status} />
                          </td>
                          <td className="admin-table-date">
                            {new Date(complaint.slaDeadline).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td>
                            {complaint.isOverdue ? (
                              <span className="admin-time-overdue">
                                <XCircle size={16} />
                                Overdue
                              </span>
                            ) : complaint.status === 'resolved' ? (
                              <span className="admin-time-completed">
                                <CheckCircle2 size={16} />
                                Completed
                              </span>
                            ) : (
                              <span
                                className={`admin-time-remaining ${
                                  hoursRemaining < 6 ? 'critical' : ''
                                }`}
                              >
                                {hoursRemaining}h {minutesRemaining}m
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      </>
    );
  }

  function renderMap() {
    return (
      <>
        {/* Map Stats */}
        <section className="admin-map-stats">
          {areaStats
            .sort((a, b) => b.complaintCount - a.complaintCount)
            .map((area) => (
              <article key={area.area} className="card admin-map-stat-card">
                <MapPin size={20} className="admin-map-stat-icon" />
                <div className="admin-map-stat-content">
                  <h4 className="admin-map-stat-title">{area.area}</h4>
                  <p className="admin-map-stat-value">{area.complaintCount} complaints</p>
                  <p className="admin-map-stat-pending">{area.pendingCount} pending</p>
                </div>
              </article>
            ))}
        </section>

        {/* Map View */}
        <section className="admin-section">
          <article className="card">
            <div className="admin-section-header">
              <div>
                <h3 className="admin-section-title">City Complaint Hotspots</h3>
                <p className="admin-section-subtitle">
                  Visual representation of issue distribution across Erode
                </p>
              </div>
            </div>
            <div className="admin-map-container">
              <CommunityIssuesMap
                issues={complaints.map((c) => {
                  const area = areaStats.find((a) =>
                    c.location.toLowerCase().includes(a.area.toLowerCase())
                  );
                  return {
                    id: c.id,
                    category: c.category,
                    title: c.location,
                    imageUrl: '',
                    location: c.location,
                    coordinates: area?.coordinates || { latitude: 11.3410, longitude: 77.7172 },
                    timeReported: c.createdAt,
                    status: c.status,
                    supportCount: 0,
                    commentCount: 0,
                    isSupported: false,
                    isFollowing: false,
                  };
                })}
                userCoordinates={{ latitude: 11.3410, longitude: 77.7172 }}
                onSelectIssue={(issueId) => {
                  window.alert(`Opening complaint: ${issueId}`);
                }}
              />
            </div>
          </article>
        </section>

        {/* Area Details */}
        <section className="admin-section">
          <article className="card">
            <div className="admin-section-header">
              <h3 className="admin-section-title">Area Analysis</h3>
            </div>
            <div className="admin-area-analysis">
              {areaStats.map((area) => {
                const resolutionRate = (
                  ((area.complaintCount - area.pendingCount) / area.complaintCount) *
                  100
                ).toFixed(1);

                return (
                  <div key={area.area} className="admin-area-detail">
                    <div className="admin-area-detail-header">
                      <h4>{area.area}</h4>
                      <button className="admin-btn-action">
                        <Navigation size={16} />
                        Navigate
                      </button>
                    </div>
                    <div className="admin-area-detail-stats">
                      <div className="admin-area-stat">
                        <span className="admin-area-stat-label">Total Complaints</span>
                        <span className="admin-area-stat-value">{area.complaintCount}</span>
                      </div>
                      <div className="admin-area-stat">
                        <span className="admin-area-stat-label">Pending</span>
                        <span className="admin-area-stat-value pending">
                          {area.pendingCount}
                        </span>
                      </div>
                      <div className="admin-area-stat">
                        <span className="admin-area-stat-label">Resolution Rate</span>
                        <span className="admin-area-stat-value">{resolutionRate}%</span>
                      </div>
                      <div className="admin-area-stat">
                        <span className="admin-area-stat-label">Avg Resolution</span>
                        <span className="admin-area-stat-value">{area.avgResolutionTime}h</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        </section>
      </>
    );
  }
}
