import { useState, useEffect } from "react";

import {
  adminLogin,
  getAdminProfile,
  getGrievances,
  updateGrievanceStatus,
  adminLogout,
} from "./api";

import {
  LayoutDashboard,
  ClipboardList,
  Building2,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  ArrowUpRight,
  Clock3,
  Users,
  TrendingUp,
  FileText,
  Filter,
  Eye,
  MapPin,
  CalendarDays,
  UserRound,
  Check,
  BellRing,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import "./App.css";

/* =========================================
   INITIAL DATA
========================================= */

const initialGrievances = [
  {
    id: "CIV-2026-001",
    citizen: "Arun Kumar",
    subject: "Damaged road near bus stand",
    department: "Public Works",
    date: "28 Dec 2026",
    status: "Pending",
    priority: "High",
    location: "Anna Nagar",
    description:
      "The road near the main bus stand has been damaged and requires maintenance.",
  },
  {
    id: "CIV-2026-002",
    citizen: "Priya Sharma",
    subject: "Water supply interruption",
    department: "Water Supply",
    date: "27 Dec 2026",
    status: "In Progress",
    priority: "Medium",
    location: "Velachery",
    description:
      "Residents have reported an interruption in the regular water supply.",
  },
  {
    id: "CIV-2026-003",
    citizen: "Rahul Raj",
    subject: "Streetlight not working",
    department: "Electricity",
    date: "26 Dec 2026",
    status: "Resolved",
    priority: "Low",
    location: "T Nagar",
    description:
      "A streetlight in the residential area was reported as not working.",
    resolvedDate: "30 Dec 2026",
  },
  {
    id: "CIV-2026-004",
    citizen: "Meena Devi",
    subject: "Garbage collection issue",
    department: "Sanitation",
    date: "25 Dec 2026",
    status: "Under Review",
    priority: "Medium",
    location: "Adyar",
    description:
      "Garbage collection has not been carried out regularly in the locality.",
  },
  {
    id: "CIV-2026-005",
    citizen: "Karthik S",
    subject: "Drainage blockage",
    department: "Public Works",
    date: "24 Dec 2026",
    status: "Pending",
    priority: "High",
    location: "Tambaram",
    description:
      "A blocked drainage line has been reported in the residential street.",
  },
  {
    id: "CIV-2026-006",
    citizen: "Divya R",
    subject: "Public transport delay",
    department: "Transport",
    date: "23 Dec 2026",
    status: "In Progress",
    priority: "Low",
    location: "Guindy",
    description:
      "Residents have reported frequent delays in local public transport.",
  },
];

const statusData = [
  { name: "Resolved", value: 42 },
  { name: "In Progress", value: 28 },
  { name: "Pending", value: 20 },
  { name: "Under Review", value: 10 },
];

const departmentData = [
  { name: "Public Works", total: 45 },
  { name: "Water", total: 32 },
  { name: "Electricity", total: 28 },
  { name: "Sanitation", total: 20 },
  { name: "Transport", total: 15 },
];

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "All Grievances", icon: ClipboardList },
  { label: "Departments", icon: Building2 },
  { label: "Escalations", icon: AlertTriangle },
  { label: "Resolutions", icon: CheckCircle2 },
  { label: "Analytics & Reports", icon: BarChart3 },
  { label: "Settings", icon: Settings },
];

/* =========================================
   DATE HELPER
========================================= */

function parseGrievanceDate(value) {
  if (!value) return null;

  const months = {
    Jan: 0,
    Feb: 1,
    Mar: 2,
    Apr: 3,
    May: 4,
    Jun: 5,
    Jul: 6,
    Aug: 7,
    Sep: 8,
    Oct: 9,
    Nov: 10,
    Dec: 11,
  };

  const parts = value.trim().split(/\s+/);

  if (parts.length !== 3) return null;

  const day = Number(parts[0]);
  const month = months[parts[1]];
  const year = Number(parts[2]);

  if (
    !Number.isInteger(day) ||
    month === undefined ||
    !Number.isInteger(year)
  ) {
    return null;
  }

  const date = new Date(year, month, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

/* =========================================
   MAIN APP
========================================= */

function App() {
    const [admin, setAdmin] = useState(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const loadGrievances = async () => {
    try {
      const data = await getGrievances();

      const formatted = data.map((g) => ({
        mongoId: g._id,
        id: g.grievanceId,
        citizen: g.user?.name || "Unknown",
        subject: g.title,
        department: g.assignedDepartment?.name || "Unassigned",
        date: g.createdAt
          ? new Date(g.createdAt).toLocaleDateString("en-IN")
          : "N/A",
        status: g.status,
        priority: g.priority || "Medium",
        location: g.user?.address || "Not provided",
        description: g.description || "",
        resolvedDate: g.resolvedAt
          ? new Date(g.resolvedAt).toLocaleDateString("en-IN")
          : "",
      }));

      setGrievances(formatted);
    } catch (error) {
      setApiError(error.message);
    }
  };

  useEffect(() => {
    const token = sessionStorage.getItem("adminToken");
    if (!token) return;

    getAdminProfile()
      .then((user) => {
        setAdmin(user);
        loadGrievances();
      })
      .catch(() => {
        adminLogout();
        setAdmin(null);
      });
  }, []);

  const handleAdminLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setLoginError("");

    try {
      const user = await adminLogin(loginEmail, loginPassword);
      setAdmin(user);
      await loadGrievances();
    } catch (error) {
      setLoginError(error.message);
    } finally {
      setLoading(false);
    }
  };
  const [active, setActive] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [grievances, setGrievances] = useState(initialGrievances);

  const [statusFilter, setStatusFilter] = useState("All Status");
  const [priorityFilter, setPriorityFilter] = useState("All Priorities");
  const [departmentFilter, setDepartmentFilter] =
    useState("All Departments");

  const [selectedGrievance, setSelectedGrievance] = useState(null);

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      grievanceId: "CIV-2026-001",
      title: "New grievance requires attention",
      message: "Damaged road near bus stand has been submitted.",
      time: "Recently",
      read: false,
    },
    {
      id: 2,
      grievanceId: "CIV-2026-002",
      title: "Grievance is in progress",
      message: "Water supply interruption is being processed.",
      time: "Recently",
      read: false,
    },
    {
      id: 3,
      grievanceId: "CIV-2026-004",
      title: "Grievance under review",
      message: "Garbage collection issue is awaiting review.",
      time: "Recently",
      read: false,
    },
  ]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  /* FILTER GRIEVANCES */

  const filteredGrievances = grievances.filter((item) => {
    const term = search.toLowerCase().trim();

    const matchesSearch =
      item.id.toLowerCase().includes(term) ||
      item.citizen.toLowerCase().includes(term) ||
      item.subject.toLowerCase().includes(term);

    const matchesStatus =
      statusFilter === "All Status" || item.status === statusFilter;

    const matchesPriority =
      priorityFilter === "All Priorities" ||
      item.priority === priorityFilter;

    const matchesDepartment =
      departmentFilter === "All Departments" ||
      item.department === departmentFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesDepartment
    );
  });

  /* UPDATE STATUS AND CREATE NOTIFICATION */

  const updateStatus = async (id, newStatus) => {
  const grievance = grievances.find((item) => item.id === id);

  if (!grievance || !grievance.mongoId) return;

  try {
    await updateGrievanceStatus(grievance.mongoId, newStatus);

    setGrievances((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    );

    setSelectedGrievance((previous) =>
      previous?.id === id
        ? { ...previous, status: newStatus }
        : previous
    );

    setApiError("");
  } catch (error) {
    setApiError(error.message);
    alert(error.message);
  }
};

  /* NOTIFICATION FUNCTIONS */

  const markNotificationRead = (id) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  };

  const openNotification = (notification) => {
    const grievance = grievances.find(
      (item) => item.id === notification.grievanceId
    );

    markNotificationRead(notification.id);
    setNotificationOpen(false);

    setActive("All Grievances");

    if (grievance) {
      setSelectedGrievance(grievance);
    }
  };

  /* RESET FILTERS */

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All Status");
    setPriorityFilter("All Priorities");
    setDepartmentFilter("All Departments");
  };
  if (!admin) {
  return (
    <div className="admin-layout">
      <form
        onSubmit={handleAdminLogin}
        style={{
  display: "block",
  width: "100%",
  padding: "12px",
  margin: "15px 0",
  color: "#111827",
  background: "#ffffff",
  border: "1px solid #cbd5e1",
  borderRadius: "7px",
  outline: "none",
}}
      >
        <h2 style={{
  color: "#0f172a",
  fontSize: "25px",
  fontWeight: "700",
  marginBottom: "25px"
}}>
  CivicFlow Admin Login
</h2>

        <input
          type="email"
          placeholder="Admin email"
          value={loginEmail}
          onChange={(e) => setLoginEmail(e.target.value)}
          required
          style={{ display: "block", width: "100%", padding: "12px", margin: "15px 0" }}
        />

        <input
          type="password"
          placeholder="Password"
          value={loginPassword}
          onChange={(e) => setLoginPassword(e.target.value)}
          required
          style={{ display: "block", width: "100%", padding: "12px", margin: "15px 0" }}
        />

        {loginError && <p style={{ color: "red" }}>{loginError}</p>}

        <button
  type="submit"
  disabled={loading}
  style={{
    width: "100%",
    padding: "12px",
    marginTop: "10px",
    background: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "7px",
    fontWeight: "600",
    cursor: "pointer",
  }}
>
  {loading ? "Signing in..." : "Sign In"}
</button>
      </form>
    </div>
  );
}

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <ShieldIcon />
          </div>

          <div>
            <h2>CivicFlow</h2>
            <span>ADMINISTRATION</span>
          </div>

          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`nav-item ${
                  active === item.label ? "active" : ""
                }`}
                onClick={() => {
                  setActive(item.label);
                  setSidebarOpen(false);
                  setSelectedGrievance(null);
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {item.label === "Escalations" && (
                  <span className="nav-count">8</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-mini-profile">
            <div className="admin-avatar">AD</div>
            <div>
              <strong>Admin User</strong>
              <span>Super Administrator</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>

            <div>
              <h1>{active}</h1>
              <p>Manage and monitor civic grievance activities</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="top-search">
              <Search size={17} />
              <input
                placeholder="Search grievances..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* NOTIFICATIONS */}

            <div className="notification-wrapper">
              <button
                className="notification-button"
                onClick={() =>
                  setNotificationOpen((previous) => !previous)
                }
                aria-label="Notifications"
              >
                <Bell size={20} />

                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div className="notification-panel">
                  <div className="notification-panel-header">
                    <div>
                      <h3>Notifications</h3>
                      <p>
                        {unreadCount} unread notification
                        {unreadCount !== 1 ? "s" : ""}
                      </p>
                    </div>

                    <button
                      className="notification-close"
                      onClick={() => setNotificationOpen(false)}
                      aria-label="Close notifications"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="notification-actions">
                    <button onClick={markAllNotificationsRead}>
                      <Check size={15} />
                      Mark all as read
                    </button>
                  </div>

                  <div className="notification-list">
                    {notifications.length > 0 ? (
                      notifications.map((notification) => (
                        <button
                          key={notification.id}
                          className={`notification-item ${
                            !notification.read ? "unread" : ""
                          }`}
                          onClick={() => openNotification(notification)}
                        >
                          <div className="notification-icon">
                            <BellRing size={18} />
                          </div>

                          <div className="notification-content">
                            <strong>{notification.title}</strong>
                            <p>{notification.message}</p>
                            <span>{notification.time}</span>
                          </div>

                          {!notification.read && (
                            <span className="unread-dot" />
                          )}
                        </button>
                      ))
                    ) : (
                      <div className="notification-empty">
                        <Bell size={28} />
                        <strong>No notifications</strong>
                        <span>You're all caught up.</span>
                      </div>
                    )}
                  </div>

                  <div className="notification-footer">
                    Notifications are based on grievance activity.
                  </div>
                </div>
              )}
            </div>

            <div className="top-admin">
              <div className="admin-avatar">AD</div>
              <div>
                <strong>Admin</strong>
                <span>Administrator</span>
              </div>
            </div>
          </div>
        </header>

        {/* PAGE ROUTING */}

        {active === "Dashboard" ? (
          <Dashboard grievances={grievances} />
        ) : active === "All Grievances" ? (
          <section className="page-content">
            <div className="page-heading">
              <div>
                <h2>Grievance Management</h2>
                <p>
                  Review, filter and manage citizen complaints from one place.
                </p>
              </div>

              <div className="total-records">
                <ClipboardList size={18} />
                {grievances.length} Records
              </div>
            </div>

            <div className="grievance-summary">
              <SummaryCard
                title="Total Grievances"
                value={grievances.length}
                icon={<FileText size={20} />}
                color="blue"
              />

              <SummaryCard
                title="Pending"
                value={
                  grievances.filter((g) => g.status === "Pending").length
                }
                icon={<Clock3 size={20} />}
                color="orange"
              />

              <SummaryCard
                title="In Progress"
                value={
                  grievances.filter((g) => g.status === "In Progress").length
                }
                icon={<TrendingUp size={20} />}
                color="purple"
              />

              <SummaryCard
                title="Resolved"
                value={
                  grievances.filter((g) => g.status === "Resolved").length
                }
                icon={<CheckCircle2 size={20} />}
                color="green"
              />
            </div>

            <div className="filter-panel">
              <div className="filter-title">
                <Filter size={18} />
                <strong>Filter Grievances</strong>
              </div>

              <div className="filter-controls">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option>All Status</option>
                  <option>Submitted</option>
                  <option>Under Review</option>
                  <option>Assigned</option>
                  <option>In Progress</option>
                  <option>Escalated</option>
                  <option>Resolved</option>
                  <option>Rejected</option>
                  <option>Under Review</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                </select>

                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option>All Priorities</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>

                <select
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                >
                  <option>All Departments</option>
                  <option>Public Works</option>
                  <option>Water Supply</option>
                  <option>Electricity</option>
                  <option>Sanitation</option>
                  <option>Transport</option>
                </select>

                <button className="reset-button" onClick={resetFilters}>
                  Reset Filters
                </button>
              </div>
            </div>

            <div className="grievance-table-card">
              <div className="table-heading">
                <div>
                  <h3>All Grievances</h3>
                  <p>Citizen complaints and their current status</p>
                </div>

                <span className="result-count">
                  Showing {filteredGrievances.length} records
                </span>
              </div>

              <div className="table-scroll">
                <table className="grievance-table">
                  <thead>
                    <tr>
                      <th>GRIEVANCE ID</th>
                      <th>CITIZEN</th>
                      <th>SUBJECT</th>
                      <th>DEPARTMENT</th>
                      <th>DATE</th>
                      <th>PRIORITY</th>
                      <th>STATUS</th>
                      <th>ACTION</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredGrievances.length > 0 ? (
                      filteredGrievances.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <strong className="grievance-id">
                              {item.id}
                            </strong>
                          </td>

                          <td>
                            <div className="citizen-cell">
                              <div className="citizen-avatar">
                                {item.citizen.charAt(0)}
                              </div>
                              <span>{item.citizen}</span>
                            </div>
                          </td>

                          <td className="subject-cell">{item.subject}</td>
                          <td>{item.department}</td>
                          <td>{item.date}</td>

                          <td>
                            <span
                              className={`priority-badge ${item.priority.toLowerCase()}`}
                            >
                              {item.priority}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`status-badge ${item.status
                                .toLowerCase()
                                .replace(" ", "-")}`}
                            >
                              {item.status}
                            </span>
                          </td>

                          <td>
                            <button
                              className="view-button"
                              onClick={() => setSelectedGrievance(item)}
                            >
                              <Eye size={16} />
                              View
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="empty-state">
                          <Search size={28} />
                          <strong>No grievances found</strong>
                          <span>
                            Try changing your search or filters.
                          </span>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        ) : active === "Resolutions" ? (
          <Resolutions grievances={grievances} />
        ) : active === "Escalations" ? (
          <Escalations />
        ) : active === "Analytics & Reports" ? (
          <Analytics grievances={grievances} />
        ) : active === "Departments" ? (
          <Departments />
        ) : (
          <section className="placeholder-page">
            <div className="placeholder-icon">
              <Settings size={30} />
            </div>
            <h2>{active}</h2>
            <p>This module is ready for the next development stage.</p>
          </section>
        )}
      </main>

      {/* GRIEVANCE DETAILS MODAL */}

      {selectedGrievance && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedGrievance(null)}
        >
          <div
            className="grievance-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span>GRIEVANCE DETAILS</span>
                <h2>{selectedGrievance.id}</h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setSelectedGrievance(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="modal-body">
              <h3>{selectedGrievance.subject}</h3>

              <p className="modal-description">
                {selectedGrievance.description}
              </p>

              <div className="detail-grid">
                <Detail
                  icon={<UserRound size={17} />}
                  label="Citizen"
                  value={selectedGrievance.citizen}
                />

                <Detail
                  icon={<Building2 size={17} />}
                  label="Department"
                  value={selectedGrievance.department}
                />

                <Detail
                  icon={<CalendarDays size={17} />}
                  label="Submitted Date"
                  value={selectedGrievance.date}
                />

                <Detail
                  icon={<MapPin size={17} />}
                  label="Location"
                  value={selectedGrievance.location}
                />
              </div>

              <div className="modal-status-row">
                <div>
                  <label>Priority</label>
                  <span
                    className={`priority-badge ${selectedGrievance.priority.toLowerCase()}`}
                  >
                    {selectedGrievance.priority}
                  </span>
                </div>

                <div>
                  <label>Current Status</label>
                  <span
                    className={`status-badge ${selectedGrievance.status
                      .toLowerCase()
                      .replace(" ", "-")}`}
                  >
                    {selectedGrievance.status}
                  </span>
                </div>
              </div>

              <div className="status-update">
                <label>Update Grievance Status</label>

                <select
                  value={selectedGrievance.status}
                  onChange={(e) =>
                    updateStatus(selectedGrievance.id, e.target.value)
                  }
                >
                  <option>Pending</option>
                  <option>Under Review</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="modal-done"
                onClick={() => setSelectedGrievance(null)}
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================
   RESOLUTIONS MANAGEMENT
========================================= */

function Resolutions({ grievances }) {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] =
    useState("All Departments");
  const [selected, setSelected] = useState(null);

  const resolvedGrievances = grievances.filter(
    (item) => item.status === "Resolved"
  );

  const filtered = resolvedGrievances.filter((item) => {
    const term = search.toLowerCase().trim();

    const matchesSearch =
      item.id.toLowerCase().includes(term) ||
      item.citizen.toLowerCase().includes(term) ||
      item.subject.toLowerCase().includes(term);

    const matchesDepartment =
      departmentFilter === "All Departments" ||
      item.department === departmentFilter;

    return matchesSearch && matchesDepartment;
  });

  const departments = [
    ...new Set(grievances.map((item) => item.department)),
  ];

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <h2>Resolution Management</h2>
          <p>
            Review completed grievances and their resolution details.
          </p>
        </div>

        <div className="total-records">
          <CheckCircle2 size={18} />
          {resolvedGrievances.length} Resolved
        </div>
      </div>

      <div className="grievance-summary">
        <SummaryCard
          title="Total Grievances"
          value={grievances.length}
          icon={<FileText size={20} />}
          color="blue"
        />

        <SummaryCard
          title="Resolved"
          value={resolvedGrievances.length}
          icon={<CheckCircle2 size={20} />}
          color="green"
        />

        <SummaryCard
          title="Awaiting Resolution"
          value={
            grievances.filter((item) => item.status !== "Resolved").length
          }
          icon={<Clock3 size={20} />}
          color="orange"
        />

        <SummaryCard
          title="Departments"
          value={departments.length}
          icon={<Building2 size={20} />}
          color="purple"
        />
      </div>

      <div className="filter-panel">
        <div className="filter-title">
          <Filter size={18} />
          <strong>Find Resolved Grievances</strong>
        </div>

        <div className="filter-controls">
          <input
            type="text"
            placeholder="Search by ID, citizen or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            <option>All Departments</option>

            {departments.map((department) => (
              <option key={department}>{department}</option>
            ))}
          </select>

          <button
            className="reset-button"
            onClick={() => {
              setSearch("");
              setDepartmentFilter("All Departments");
            }}
          >
            Reset Filters
          </button>
        </div>
      </div>

      <div className="grievance-table-card">
        <div className="table-heading">
          <div>
            <h3>Resolved Grievances</h3>
            <p>Successfully completed citizen complaints.</p>
          </div>

          <span className="result-count">
            Showing {filtered.length} records
          </span>
        </div>

        <div className="table-scroll">
          <table className="grievance-table">
            <thead>
              <tr>
                <th>GRIEVANCE ID</th>
                <th>CITIZEN</th>
                <th>SUBJECT</th>
                <th>DEPARTMENT</th>
                <th>RESOLUTION DATE</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong className="grievance-id">{item.id}</strong>
                    </td>

                    <td>{item.citizen}</td>
                    <td className="subject-cell">{item.subject}</td>
                    <td>{item.department}</td>
                    <td>{item.resolvedDate || "Not recorded"}</td>

                    <td>
                      <span className="status-badge resolved">
                        <CheckCircle2 size={13} />
                        Resolved
                      </span>
                    </td>

                    <td>
                      <button
                        className="view-button"
                        onClick={() => setSelected(item)}
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty-state">
                    <CheckCircle2 size={28} />
                    <strong>No resolved grievances found</strong>
                    <span>
                      Resolved grievances will appear here.
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div
          className="modal-backdrop"
          onClick={() => setSelected(null)}
        >
          <div
            className="grievance-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span>RESOLUTION DETAILS</span>
                <h2>{selected.id}</h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setSelected(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="modal-body">
              <h3>{selected.subject}</h3>

              <p className="modal-description">{selected.description}</p>

              <div className="detail-grid">
                <Detail
                  icon={<UserRound size={17} />}
                  label="Citizen"
                  value={selected.citizen}
                />

                <Detail
                  icon={<Building2 size={17} />}
                  label="Department"
                  value={selected.department}
                />

                <Detail
                  icon={<CalendarDays size={17} />}
                  label="Submitted Date"
                  value={selected.date}
                />

                <Detail
                  icon={<CheckCircle2 size={17} />}
                  label="Resolution Date"
                  value={selected.resolvedDate || "Not recorded"}
                />

                <Detail
                  icon={<MapPin size={17} />}
                  label="Location"
                  value={selected.location}
                />
              </div>

              <div className="modal-status-row">
                <div>
                  <label>Priority</label>
                  <span
                    className={`priority-badge ${selected.priority.toLowerCase()}`}
                  >
                    {selected.priority}
                  </span>
                </div>

                <div>
                  <label>Resolution Status</label>
                  <span className="status-badge resolved">Resolved</span>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="modal-done"
                onClick={() => setSelected(null)}
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* =========================================
   DEPARTMENTS MANAGEMENT
========================================= */

function Departments() {
  const [search, setSearch] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  const departments = [
    {
      name: "Public Works",
      code: "PWD-001",
      head: "Rajesh Kumar",
      total: 145,
      pending: 32,
      progress: 48,
      resolved: 65,
      rate: 79,
      icon: Building2,
      color: "blue",
    },
    {
      name: "Water Supply",
      code: "WSD-002",
      head: "Priya Raman",
      total: 112,
      pending: 24,
      progress: 38,
      resolved: 50,
      rate: 82,
      icon: FileText,
      color: "cyan",
    },
    {
      name: "Electricity",
      code: "ELD-003",
      head: "Arun Prakash",
      total: 98,
      pending: 18,
      progress: 30,
      resolved: 50,
      rate: 85,
      icon: TrendingUp,
      color: "orange",
    },
    {
      name: "Sanitation",
      code: "SND-004",
      head: "Meena Devi",
      total: 86,
      pending: 20,
      progress: 26,
      resolved: 40,
      rate: 76,
      icon: Users,
      color: "green",
    },
    {
      name: "Transport",
      code: "TRD-005",
      head: "Karthik Raj",
      total: 74,
      pending: 14,
      progress: 25,
      resolved: 35,
      rate: 81,
      icon: ClipboardList,
      color: "purple",
    },
  ];

  const filtered = departments.filter((department) =>
    department.name.toLowerCase().includes(search.toLowerCase().trim())
  );

  const total = departments.reduce((sum, d) => sum + d.total, 0);
  const pending = departments.reduce((sum, d) => sum + d.pending, 0);
  const resolved = departments.reduce((sum, d) => sum + d.resolved, 0);

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <h2>Department Management</h2>
          <p>
            Monitor department activities and grievance resolution performance.
          </p>
        </div>

        <div className="total-records">
          <Building2 size={18} />
          {departments.length} Departments
        </div>
      </div>

      <div className="department-stats">
        <div className="department-stat">
          <span>Total Departments</span>
          <h2>{departments.length}</h2>
          <small>Registered departments</small>
        </div>

        <div className="department-stat">
          <span>Total Grievances</span>
          <h2>{total}</h2>
          <small>Across all departments</small>
        </div>

        <div className="department-stat">
          <span>Pending Grievances</span>
          <h2>{pending}</h2>
          <small>Awaiting action</small>
        </div>

        <div className="department-stat">
          <span>Resolved Grievances</span>
          <h2>{resolved}</h2>
          <small>Successfully resolved</small>
        </div>
      </div>

      <div className="department-toolbar">
        <div>
          <h3>Registered Departments</h3>
          <p>Department-wise grievance overview</p>
        </div>

        <div className="department-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search departments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="department-grid">
        {filtered.length > 0 ? (
          filtered.map((department) => {
            const Icon = department.icon;

            return (
              <div className="department-card" key={department.code}>
                <div className="department-card-top">
                  <div className={`department-icon ${department.color}`}>
                    <Icon size={23} />
                  </div>

                  <span className="department-code">
                    {department.code}
                  </span>
                </div>

                <h3>{department.name}</h3>

                <p className="department-head">
                  Department Head: {department.head}
                </p>

                <div className="department-total">
                  <span>Total Grievances</span>
                  <strong>{department.total}</strong>
                </div>

                <div className="department-progress-heading">
                  <span>Resolution Rate</span>
                  <strong>{department.rate}%</strong>
                </div>

                <div className="department-progress">
                  <div style={{ width: `${department.rate}%` }} />
                </div>

                <div className="department-breakdown">
                  <div>
                    <span className="dot pending-dot" />
                    Pending
                    <strong>{department.pending}</strong>
                  </div>

                  <div>
                    <span className="dot progress-dot" />
                    In Progress
                    <strong>{department.progress}</strong>
                  </div>

                  <div>
                    <span className="dot resolved-dot" />
                    Resolved
                    <strong>{department.resolved}</strong>
                  </div>
                </div>

                <button
                  className="department-view-button"
                  onClick={() => setSelectedDepartment(department)}
                >
                  View Department Details
                  <ArrowUpRight size={16} />
                </button>
              </div>
            );
          })
        ) : (
          <div className="department-empty">No departments found.</div>
        )}
      </div>

      {selectedDepartment && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedDepartment(null)}
        >
          <div
            className="grievance-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span>DEPARTMENT INFORMATION</span>
                <h2>{selectedDepartment.name}</h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setSelectedDepartment(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-grid">
                <Detail
                  icon={<Building2 size={17} />}
                  label="Department Code"
                  value={selectedDepartment.code}
                />

                <Detail
                  icon={<UserRound size={17} />}
                  label="Department Head"
                  value={selectedDepartment.head}
                />

                <Detail
                  icon={<FileText size={17} />}
                  label="Total Grievances"
                  value={selectedDepartment.total}
                />

                <Detail
                  icon={<CheckCircle2 size={17} />}
                  label="Resolution Rate"
                  value={`${selectedDepartment.rate}%`}
                />
              </div>

              <div className="department-modal-stats">
                <div>
                  <span>Pending</span>
                  <strong>{selectedDepartment.pending}</strong>
                </div>

                <div>
                  <span>In Progress</span>
                  <strong>{selectedDepartment.progress}</strong>
                </div>

                <div>
                  <span>Resolved</span>
                  <strong>{selectedDepartment.resolved}</strong>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="modal-done"
                onClick={() => setSelectedDepartment(null)}
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* =========================================
   ESCALATIONS MANAGEMENT
========================================= */

function Escalations() {
  const [escalations, setEscalations] = useState([
    {
      id: "CIV-2026-001",
      subject: "Damaged road near bus stand",
      department: "Public Works",
      priority: "High",
      reason: "Resolution deadline exceeded",
      date: "28 Dec 2026",
      status: "Escalated",
    },
    {
      id: "CIV-2026-002",
      subject: "Water supply interruption",
      department: "Water Supply",
      priority: "High",
      reason: "Repeated citizen complaints",
      date: "27 Dec 2026",
      status: "Under Review",
    },
    {
      id: "CIV-2026-004",
      subject: "Garbage collection issue",
      department: "Sanitation",
      priority: "Medium",
      reason: "Delayed department response",
      date: "25 Dec 2026",
      status: "Escalated",
    },
  ]);

  const [selected, setSelected] = useState(null);

  const updateEscalation = (id, newStatus) => {
    setEscalations((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    );
  };

  const highPriority = escalations.filter(
    (item) => item.priority === "High"
  ).length;

  const pending = escalations.filter(
    (item) => item.status === "Escalated"
  ).length;

  const underReview = escalations.filter(
    (item) => item.status === "Under Review"
  ).length;

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <h2>Escalation Management</h2>
          <p>Monitor delayed and high-priority citizen grievances.</p>
        </div>

        <div className="total-records">
          <AlertTriangle size={18} />
          {escalations.length} Escalations
        </div>
      </div>

      <div className="grievance-summary">
        <SummaryCard
          title="Total Escalations"
          value={escalations.length}
          icon={<AlertTriangle size={20} />}
          color="blue"
        />

        <SummaryCard
          title="Awaiting Action"
          value={pending}
          icon={<Clock3 size={20} />}
          color="orange"
        />

        <SummaryCard
          title="Under Review"
          value={underReview}
          icon={<Eye size={20} />}
          color="purple"
        />

        <SummaryCard
          title="High Priority"
          value={highPriority}
          icon={<ShieldCheck size={20} />}
          color="green"
        />
      </div>

      <div className="grievance-table-card">
        <div className="table-heading">
          <div>
            <h3>Escalated Grievances</h3>
            <p>Complaints requiring administrative attention.</p>
          </div>

          <span className="result-count">
            {escalations.length} Records
          </span>
        </div>

        <div className="table-scroll">
          <table className="grievance-table">
            <thead>
              <tr>
                <th>GRIEVANCE ID</th>
                <th>SUBJECT</th>
                <th>DEPARTMENT</th>
                <th>PRIORITY</th>
                <th>ESCALATION REASON</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {escalations.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong className="grievance-id">{item.id}</strong>
                  </td>

                  <td className="subject-cell">{item.subject}</td>
                  <td>{item.department}</td>

                  <td>
                    <span
                      className={`priority-badge ${item.priority.toLowerCase()}`}
                    >
                      {item.priority}
                    </span>
                  </td>

                  <td>{item.reason}</td>

                  <td>
                    <span
                      className={`status-badge ${item.status
                        .toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="view-button"
                      onClick={() => setSelected(item)}
                    >
                      <Eye size={16} />
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div
          className="modal-backdrop"
          onClick={() => setSelected(null)}
        >
          <div
            className="grievance-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span>ESCALATION DETAILS</span>
                <h2>{selected.id}</h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setSelected(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="modal-body">
              <h3>{selected.subject}</h3>

              <div className="detail-grid">
                <Detail
                  icon={<Building2 size={17} />}
                  label="Department"
                  value={selected.department}
                />

                <Detail
                  icon={<AlertTriangle size={17} />}
                  label="Priority"
                  value={selected.priority}
                />

                <Detail
                  icon={<CalendarDays size={17} />}
                  label="Escalation Date"
                  value={selected.date}
                />

                <Detail
                  icon={<FileText size={17} />}
                  label="Reason"
                  value={selected.reason}
                />
              </div>

              <div className="status-update">
                <label>Update Escalation Status</label>

                <select
                  value={selected.status}
                  onChange={(e) => {
                    const newStatus = e.target.value;

                    updateEscalation(selected.id, newStatus);

                    setSelected((previous) => ({
                      ...previous,
                      status: newStatus,
                    }));
                  }}
                >
                  <option>Escalated</option>
                  <option>Under Review</option>
                  <option>Resolved</option>
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="modal-done"
                onClick={() => setSelected(null)}
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* =========================================
   DASHBOARD
========================================= */

function Dashboard({ grievances }) {
  const total = grievances.length;

  const pending = grievances.filter(
    (item) => item.status === "Pending"
  ).length;

  const inProgress = grievances.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolved = grievances.filter(
    (item) => item.status === "Resolved"
  ).length;

  const dashboardStatusData = [
    { name: "Resolved", value: resolved },
    { name: "In Progress", value: inProgress },
    {
      name: "Pending",
      value: pending,
    },
    {
      name: "Under Review",
      value: grievances.filter(
        (item) => item.status === "Under Review"
      ).length,
    },
  ].filter((item) => item.value > 0);

  const dashboardDepartmentData = [
    ...new Set(grievances.map((item) => item.department)),
  ].map((department) => ({
    name: department,
    total: grievances.filter(
      (item) => item.department === department
    ).length,
  }));

  return (
    <section className="page-content">
      <div className="welcome-banner">
        <div>
          <span>ADMINISTRATION OVERVIEW</span>
          <h2>Welcome back, Admin</h2>
          <p>
            Here is what's happening across your grievance system.
          </p>
        </div>

        <div className="welcome-decoration">
          <ShieldIcon />
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Grievances"
          value={total}
          change="Current records"
          icon={<FileText />}
          color="blue"
        />

        <StatCard
          title="Pending"
          value={pending}
          change="Needs attention"
          icon={<Clock3 />}
          color="orange"
        />

        <StatCard
          title="In Progress"
          value={inProgress}
          change="Being processed"
          icon={<TrendingUp />}
          color="purple"
        />

        <StatCard
          title="Resolved"
          value={resolved}
          change="Successfully resolved"
          icon={<CheckCircle2 />}
          color="green"
        />
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <div className="card-heading">
            <div>
              <h3>Grievance Status</h3>
              <p>Current resolution distribution</p>
            </div>
          </div>

          {dashboardStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={dashboardStatusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={4}
                >
                  {dashboardStatusData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={
                        {
                          Resolved: "#22c55e",
                          "In Progress": "#6366f1",
                          Pending: "#f59e0b",
                          "Under Review": "#06b6d4",
                        }[entry.name]
                      }
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No grievance data available.</div>
          )}

          <div className="chart-legend">
            {dashboardStatusData.map((item) => (
              <span key={item.name}>
                <i
                  style={{
                    background:
                      {
                        Resolved: "#22c55e",
                        "In Progress": "#6366f1",
                        Pending: "#f59e0b",
                        "Under Review": "#06b6d4",
                      }[item.name],
                  }}
                />
                {item.name}
              </span>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <div className="card-heading">
            <div>
              <h3>Department Overview</h3>
              <p>Grievances by department</p>
            </div>
          </div>

          {dashboardDepartmentData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={dashboardDepartmentData} layout="vertical">
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                />
                <XAxis type="number" allowDecimals={false} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={95}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip />
                <Bar
                  dataKey="total"
                  fill="#3b82f6"
                  radius={[0, 6, 6, 0]}
                  barSize={17}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No department data available.</div>
          )}
        </div>
      </div>

      <div className="grievance-table-card">
        <div className="table-heading">
          <div>
            <h3>Recent Grievances</h3>
            <p>Latest citizen submissions</p>
          </div>

          <span className="result-count">Latest records</span>
        </div>

        <div className="table-scroll">
          <table className="grievance-table">
            <thead>
              <tr>
                <th>GRIEVANCE ID</th>
                <th>CITIZEN</th>
                <th>SUBJECT</th>
                <th>DEPARTMENT</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {grievances.slice(0, 4).map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong className="grievance-id">{item.id}</strong>
                  </td>
                  <td>{item.citizen}</td>
                  <td>{item.subject}</td>
                  <td>{item.department}</td>
                  <td>
                    <span
                      className={`status-badge ${item.status
                        .toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}

              {grievances.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-state">
                    No grievances available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* =========================================
   REUSABLE COMPONENTS
========================================= */

function StatCard({ title, value, change, icon, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <span>{title}</span>
      <h2>{value}</h2>
      <small>{change}</small>
    </div>
  );
}

function SummaryCard({ title, value, icon, color }) {
  return (
    <div className="summary-card">
      <div className={`summary-icon ${color}`}>{icon}</div>
      <div>
        <span>{title}</span>
        <h3>{value}</h3>
      </div>
    </div>
  );
}

function Detail({ icon, label, value }) {
  return (
    <div className="detail-item">
      <div className="detail-icon">{icon}</div>
      <div>
        <label>{label}</label>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function ShieldIcon() {
  return <ShieldCheck size={25} strokeWidth={2.2} />;
}

/* =========================================
   ANALYTICS & REPORTS
========================================= */

function Analytics({ grievances }) {
  const [departmentFilter, setDepartmentFilter] =
    useState("All Departments");

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const departments = [
    ...new Set(grievances.map((item) => item.department)),
  ];

  /* FILTER DATA */

  const filtered = grievances.filter((item) => {
    const matchesDepartment =
      departmentFilter === "All Departments" ||
      item.department === departmentFilter;

    const itemDate = parseGrievanceDate(item.date);

    const from = fromDate
      ? new Date(`${fromDate}T00:00:00`)
      : null;

    const to = toDate
      ? new Date(`${toDate}T23:59:59.999`)
      : null;

    const matchesFromDate =
      !from || (itemDate && itemDate >= from);

    const matchesToDate =
      !to || (itemDate && itemDate <= to);

    return (
      matchesDepartment &&
      matchesFromDate &&
      matchesToDate
    );
  });

  /* SUMMARY CALCULATIONS */

  const total = filtered.length;

  const resolved = filtered.filter(
    (item) => item.status === "Resolved"
  ).length;

  const pending = filtered.filter(
    (item) => item.status === "Pending"
  ).length;

  const inProgress = filtered.filter(
    (item) => item.status === "In Progress"
  ).length;

  const underReview = filtered.filter(
    (item) => item.status === "Under Review"
  ).length;

  const resolutionRate =
    total > 0 ? Math.round((resolved / total) * 100) : 0;

  /* STATUS CHART */

  const analyticsStatusData = [
    { name: "Resolved", value: resolved },
    { name: "In Progress", value: inProgress },
    { name: "Pending", value: pending },
    { name: "Under Review", value: underReview },
  ].filter((item) => item.value > 0);

  /* DEPARTMENT CHART */

  const analyticsDepartmentData = departments
    .map((department) => ({
      name: department,
      total: filtered.filter(
        (item) => item.department === department
      ).length,
      resolved: filtered.filter(
        (item) =>
          item.department === department &&
          item.status === "Resolved"
      ).length,
    }))
    .filter((item) => item.total > 0);

  /* PRIORITY CHART */

  const priorityData = ["High", "Medium", "Low"].map((priority) => ({
    name: priority,
    value: filtered.filter(
      (item) => item.priority === priority
    ).length,
  }));

  /* CSV EXPORT */

  const downloadReport = () => {
    const headers = [
      "Grievance ID",
      "Citizen",
      "Subject",
      "Department",
      "Submitted Date",
      "Priority",
      "Status",
      "Resolution Date",
      "Location",
    ];

    const rows = filtered.map((item) => [
      item.id,
      item.citizen,
      item.subject,
      item.department,
      item.date,
      item.priority,
      item.status,
      item.resolvedDate || "Not resolved",
      item.location,
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "CivicFlow_Analytics_Report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const resetAnalyticsFilters = () => {
    setDepartmentFilter("All Departments");
    setFromDate("");
    setToDate("");
  };

  return (
    <section className="page-content">
      {/* PAGE HEADING */}

      <div className="page-heading">
        <div>
          <h2>Analytics & Reports</h2>
          <p>
            Analyse grievance performance and monitor resolution trends.
          </p>
        </div>

        <button
          className="modal-done"
          onClick={downloadReport}
        >
          <FileText size={17} />
          Download CSV Report
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="grievance-summary">
        <SummaryCard
          title="Total Grievances"
          value={total}
          icon={<FileText size={20} />}
          color="blue"
        />

        <SummaryCard
          title="Resolved"
          value={resolved}
          icon={<CheckCircle2 size={20} />}
          color="green"
        />

        <SummaryCard
          title="Pending"
          value={pending}
          icon={<Clock3 size={20} />}
          color="orange"
        />

        <SummaryCard
          title="In Progress"
          value={inProgress}
          icon={<TrendingUp size={20} />}
          color="purple"
        />
      </div>

      {/* FILTERS */}

      <div className="filter-panel">
        <div className="filter-title">
          <Filter size={18} />
          <strong>Analytics Filters</strong>
        </div>

        <div className="filter-controls">
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            <option>All Departments</option>

            {departments.map((department) => (
              <option key={department}>{department}</option>
            ))}
          </select>

          <input
            type="date"
            value={fromDate}
            max={toDate || undefined}
            onChange={(e) => setFromDate(e.target.value)}
          />

          <input
            type="date"
            value={toDate}
            min={fromDate || undefined}
            onChange={(e) => setToDate(e.target.value)}
          />

          <button
            className="reset-button"
            onClick={resetAnalyticsFilters}
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* RESOLUTION RATE */}

      <div className="chart-card analytics-rate-card">
        <div className="card-heading">
          <div>
            <h3>Overall Resolution Rate</h3>
            <p>Percentage of grievances successfully resolved</p>
          </div>

          <span className="resolution-rate-value">
            {resolutionRate}%
          </span>
        </div>

        <div className="department-progress analytics-progress">
          <div style={{ width: `${resolutionRate}%` }} />
        </div>

        <p className="analytics-rate-description">
          {resolved} out of {total} grievances resolved.
        </p>
      </div>

      {/* CHARTS */}

      <div className="charts-grid">
        <div className="chart-card">
          <div className="card-heading">
            <div>
              <h3>Grievance Status Distribution</h3>
              <p>Current status breakdown</p>
            </div>
          </div>

          {total > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={analyticsStatusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {analyticsStatusData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={
                        {
                          Resolved: "#22c55e",
                          "In Progress": "#6366f1",
                          Pending: "#f59e0b",
                          "Under Review": "#06b6d4",
                        }[entry.name]
                      }
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">
              No data available.
            </div>
          )}

          <div className="chart-legend">
            {analyticsStatusData.map((item) => (
              <span key={item.name}>
                {item.name}: {item.value}
              </span>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <div className="card-heading">
            <div>
              <h3>Department Performance</h3>
              <p>Grievances received by department</p>
            </div>
          </div>

          {analyticsDepartmentData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analyticsDepartmentData}>
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  angle={-15}
                  textAnchor="end"
                  height={65}
                />

                <YAxis allowDecimals={false} />

                <Tooltip />

                <Bar
                  dataKey="total"
                  fill="#3b82f6"
                  radius={[5, 5, 0, 0]}
                  name="Total Grievances"
                />

                <Bar
                  dataKey="resolved"
                  fill="#22c55e"
                  radius={[5, 5, 0, 0]}
                  name="Resolved"
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">
              No department data available.
            </div>
          )}
        </div>
      </div>

      {/* PRIORITY ANALYSIS */}

      <div className="chart-card">
        <div className="card-heading">
          <div>
            <h3>Priority Analysis</h3>
            <p>Breakdown of grievance priorities</p>
          </div>
        </div>

        {total > 0 ? (
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />

              <Bar
                dataKey="value"
                fill="#6366f1"
                radius={[6, 6, 0, 0]}
                name="Grievances"
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-state">
            No priority data available.
          </div>
        )}
      </div>

      {/* REPORT TABLE */}

      <div className="grievance-table-card">
        <div className="table-heading">
          <div>
            <h3>Grievance Analytics Report</h3>
            <p>Detailed records based on the selected filters.</p>
          </div>

          <span className="result-count">
            {filtered.length} Records
          </span>
        </div>

        <div className="table-scroll">
          <table className="grievance-table">
            <thead>
              <tr>
                <th>GRIEVANCE ID</th>
                <th>SUBJECT</th>
                <th>DEPARTMENT</th>
                <th>PRIORITY</th>
                <th>STATUS</th>
                <th>DATE</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong className="grievance-id">
                        {item.id}
                      </strong>
                    </td>

                    <td className="subject-cell">{item.subject}</td>
                    <td>{item.department}</td>

                    <td>
                      <span
                        className={`priority-badge ${item.priority.toLowerCase()}`}
                      >
                        {item.priority}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${item.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>{item.date}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No records match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* =========================================
   EXPORT
========================================= */

export default App;