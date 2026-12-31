import { useEffect, useState } from "react";
import Auth from "./Auth";
import { getCurrentUser, logoutUser } from "./api";

import {
  LayoutDashboard,
  FilePlus2,
  ClipboardList,
  MessageSquare,
  UserRound,
  Settings,
  Menu,
  X,
  Bell,
  Search,
  ShieldCheck,
  Clock3,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";

import SubmitGrievance from "./SubmitGrievance";
import TrackComplaints from "./TrackComplaints";
import Feedback from "./Feedback";
import Profile from "./Profile";
import SettingsPage from "./SettingsPage";

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Submit Grievance", icon: FilePlus2 },
  { name: "Track Complaints", icon: ClipboardList },
  { name: "Feedback", icon: MessageSquare },
];

const preferences = [
  { name: "My Profile", icon: UserRound },
  { name: "Settings", icon: Settings },
];

function Sidebar({
  active,
  setActive,
  menuOpen,
  setMenuOpen,
  profileName,
}) {
  const handleNavigation = (name) => {
    setActive(name);
    setMenuOpen(false);
  };

  const profileInitial = (profileName || "Citizen User")
    .charAt(0)
    .toUpperCase();

  return (
    <>
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[260px] flex-col border-r border-[#2B405E] bg-[#0D192B] transition-transform duration-300 lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-[#2B405E] px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#568BFF]">
              <ShieldCheck size={23} className="text-white" />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-wide text-white">
                CivicFlow
              </h1>
              <p className="text-[10px] tracking-[2px] text-[#91A3BC]">
                CITIZEN PORTAL
              </p>
            </div>
          </div>

          <button
            onClick={() => setMenuOpen(false)}
            className="text-[#91A3BC] lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        <div className="px-5 pt-8">
          <p className="mb-4 px-3 text-[10px] font-bold tracking-[2px] text-[#71849F]">
            MAIN MENU
          </p>

          <div className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const selected = active === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.name)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                    selected
                      ? "bg-[#244575] text-white shadow-lg shadow-blue-950/30"
                      : "text-[#91A3BC] hover:bg-[#162740] hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  <span>{item.name}</span>

                  {selected && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-[#43C6DB]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-5 pt-9">
          <p className="mb-4 px-3 text-[10px] font-bold tracking-[2px] text-[#71849F]">
            PREFERENCES
          </p>

          <div className="space-y-2">
            {preferences.map((item) => {
              const Icon = item.icon;
              const selected = active === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.name)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                    selected
                      ? "bg-[#244575] text-white"
                      : "text-[#91A3BC] hover:bg-[#162740] hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-auto border-t border-[#2B405E] p-5">
          <div className="mb-4 rounded-xl border border-[#2B405E] bg-[#111F34] p-4">
            <div className="mb-2 flex items-center gap-2">
              <ShieldCheck size={17} className="text-[#43C6DB]" />
              <span className="text-xs font-semibold text-white">
                Your voice matters
              </span>
            </div>

            <p className="text-xs leading-5 text-[#91A3BC]">
              Track your grievances and stay updated on their progress.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#244575] text-sm font-bold text-white">
              {profileInitial}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {profileName || "Citizen User"}
              </p>
              <p className="text-xs text-[#91A3BC]">User Account</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function Dashboard({ setActive, refreshKey }) {
  const [grievances, setGrievances] = useState([]);

  useEffect(() => {
    const loadGrievances = () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem("civicflow_grievances") || "[]"
        );

        setGrievances(Array.isArray(saved) ? saved : []);
      } catch {
        setGrievances([]);
      }
    };

    loadGrievances();
    window.addEventListener("storage", loadGrievances);

    return () => {
      window.removeEventListener("storage", loadGrievances);
    };
  }, [refreshKey]);

  const total = grievances.length;

  const resolved = grievances.filter(
    (g) => g.status?.toLowerCase() === "resolved"
  ).length;

  const underReview = grievances.filter((g) =>
    ["in progress", "under review"].includes(g.status?.toLowerCase())
  ).length;

  const pending = grievances.filter((g) =>
    ["submitted", "pending"].includes(g.status?.toLowerCase())
  ).length;

  const stats = [
    {
      label: "Total Grievances",
      value: total,
      icon: ClipboardList,
      color: "text-[#568BFF]",
      note: "Your submitted complaints",
    },
    {
      label: "Under Review",
      value: underReview,
      icon: Clock3,
      color: "text-[#E9B65B]",
      note: "Awaiting resolution",
    },
    {
      label: "Resolved",
      value: resolved,
      icon: CheckCircle2,
      color: "text-[#43C6A5]",
      note: "Successfully completed",
    },
    {
      label: "Pending",
      value: pending,
      icon: AlertCircle,
      color: "text-[#E78B8B]",
      note: "Requiring attention",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-2 text-sm font-medium text-[#43C6DB]">
          CITIZEN DASHBOARD
        </p>

        <h2 className="text-2xl font-bold text-white md:text-3xl">
          Welcome to CivicFlow
        </h2>

        <p className="mt-2 text-sm text-[#91A3BC]">
          Submit, monitor and manage your grievances in one place.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#2B405E] bg-[#162740] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#91A3BC]">{stat.label}</p>
                <Icon size={21} className={stat.color} />
              </div>

              <h3 className="mt-5 text-3xl font-bold text-white">
                {stat.value}
              </h3>

              <p className="mt-2 text-xs text-[#71849F]">
                {stat.note}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[#2B405E] bg-[#162740] p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Recent Grievance Activity
            </h3>
            <p className="mt-1 text-sm text-[#91A3BC]">
              Your latest submitted complaints
            </p>
          </div>

          <button
            onClick={() => setActive("Track Complaints")}
            className="text-sm font-semibold text-[#568BFF] hover:text-[#43C6DB]"
          >
            View All →
          </button>
        </div>

        {grievances.length === 0 ? (
          <div className="py-8 text-center">
            <ClipboardList
              size={35}
              className="mx-auto mb-3 text-[#71849F]"
            />
            <p className="text-sm text-[#91A3BC]">
              No grievances submitted yet.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {[...grievances]
              .sort(
                (a, b) =>
                  new Date(b.createdAt || 0) -
                  new Date(a.createdAt || 0)
              )
              .slice(0, 5)
              .map((grievance) => (
                <div
                  key={grievance.id}
                  className="flex flex-col gap-3 rounded-xl border border-[#2B405E] bg-[#111F34] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-semibold text-white">
                      {grievance.title}
                    </h4>

                    <p className="mt-1 text-xs text-[#91A3BC]">
                      {grievance.id}
                    </p>

                    <p className="mt-1 text-xs text-[#71849F]">
                      {grievance.category}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-[#244575] px-3 py-1.5 text-xs font-medium text-[#BBD0FF]">
                      {grievance.status || "Submitted"}
                    </span>

                    <span className="text-xs text-[#91A3BC]">
                      {grievance.createdAt
                        ? new Date(grievance.createdAt).toLocaleDateString()
                        : "Recently"}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-[#2B405E] bg-[#162740] p-6">
          <h3 className="text-lg font-semibold text-white">
            Quick Actions
          </h3>

          <p className="mt-1 text-sm text-[#91A3BC]">
            Choose what you would like to do.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <button
              onClick={() => setActive("Submit Grievance")}
              className="rounded-xl border border-[#2B405E] bg-[#111F34] p-5 text-left transition hover:border-[#568BFF] hover:bg-[#1C3150]"
            >
              <FilePlus2 size={22} className="mb-4 text-[#8CB1FF]" />
              <h4 className="font-semibold text-white">
                Submit Grievance
              </h4>
              <p className="mt-2 text-xs leading-5 text-[#91A3BC]">
                Register a new complaint or report an issue.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#568BFF]">
                Get started <ArrowUpRight size={15} />
              </div>
            </button>

            <button
              onClick={() => setActive("Track Complaints")}
              className="rounded-xl border border-[#2B405E] bg-[#111F34] p-5 text-left transition hover:border-[#43C6DB] hover:bg-[#1C3150]"
            >
              <ClipboardList size={22} className="mb-4 text-[#43C6DB]" />
              <h4 className="font-semibold text-white">
                Track Complaints
              </h4>
              <p className="mt-2 text-xs leading-5 text-[#91A3BC]">
                Check the status of your submitted grievances.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#43C6DB]">
                View status <ArrowUpRight size={15} />
              </div>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#2B405E] bg-[#162740] p-6">
          <h3 className="text-lg font-semibold text-white">
            How CivicFlow Works
          </h3>

          <p className="mt-1 text-sm text-[#91A3BC]">
            A simple process for grievance management.
          </p>

          <div className="mt-6 space-y-5">
            {[
              ["01", "Submit your grievance", "Provide details about your issue."],
              ["02", "Track your complaint", "Monitor the progress of your submission."],
              ["03", "Receive resolution", "Check updates and provide feedback."],
            ].map(([number, title, description]) => (
              <div key={number} className="flex gap-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#244575] text-xs font-bold text-[#8CB1FF]">
                  {number}
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-white">
                    {title}
                  </h4>
                  <p className="mt-1 text-xs leading-5 text-[#91A3BC]">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#2B405E] bg-[#111F34] p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-1 shrink-0 text-[#43C6DB]" size={21} />

          <div>
            <h3 className="text-sm font-semibold text-white">
              Transparent grievance management
            </h3>

            <p className="mt-1 text-xs leading-5 text-[#91A3BC]">
              Track your complaints and monitor their progress.
              Your grievance information is currently stored in
              this browser until backend integration is completed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Placeholder({ title, setActive }) {
  return (
    <div className="flex min-h-[55vh] items-center justify-center">
      <div className="max-w-md rounded-2xl border border-[#2B405E] bg-[#162740] p-8 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#244575]">
          <Settings size={26} className="text-[#8CB1FF]" />
        </div>

        <h2 className="text-xl font-bold text-white">{title}</h2>

        <p className="mt-3 text-sm leading-6 text-[#91A3BC]">
          This section is not implemented yet.
        </p>

        <button
          onClick={() => setActive("Overview")}
          className="mt-6 rounded-xl bg-[#568BFF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          Back to Overview
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Authentication state
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Search state
  const [search, setSearch] = useState("");

  // Search grievance records
  const searchResults = (() => {
    if (!search.trim()) return [];

    try {
      const grievances = JSON.parse(
        localStorage.getItem("civicflow_grievances") || "[]"
      );

      const query = search.trim().toLowerCase();

      return grievances
        .filter((item) =>
          [
            item.id,
            item.reference,
            item.title,
            item.category,
            item.department,
            item.status,
          ]
            .filter(Boolean)
            .some((value) =>
              String(value).toLowerCase().includes(query)
            )
        )
        .slice(0, 6);
    } catch {
      return [];
    }
  })();

  // Notification states
  const [notifications, setNotifications] = useState([]);

  const [readNotificationIds, setReadNotificationIds] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("civicflow_read_notifications") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [notificationOpen, setNotificationOpen] = useState(false);

  // Load grievance notifications
  useEffect(() => {
    try {
      const savedGrievances = JSON.parse(
        localStorage.getItem("civicflow_grievances") || "[]"
      );

      const dismissed = JSON.parse(
        localStorage.getItem("civicflow_dismissed_notifications") || "[]"
      );

      const loadedNotifications = savedGrievances
        .filter(
          (grievance) =>
            !dismissed.includes(String(grievance.id))
        )
        .map((grievance) => ({
          id: String(grievance.id),
          title: grievance.title || "Untitled grievance",
          reference: grievance.id,
          status: grievance.status || "Submitted",
          date: grievance.createdAt,
        }))
        .reverse();

      setNotifications(loadedNotifications);
    } catch {
      setNotifications([]);
    }
  }, [refreshKey]);

  // Unread notification count
  const unreadCount = notifications.filter(
    (item) => !readNotificationIds.includes(item.id)
  ).length;

  // Mark individual notification as read
  const markNotificationAsRead = (id) => {
    const updated = [
      ...new Set([...readNotificationIds, id]),
    ];

    setReadNotificationIds(updated);

    localStorage.setItem(
      "civicflow_read_notifications",
      JSON.stringify(updated)
    );
  };

  // Mark all notifications as read
  const markAllNotificationsAsRead = () => {
    const updated = [
      ...new Set([
        ...readNotificationIds,
        ...notifications.map((item) => item.id),
      ]),
    ];

    setReadNotificationIds(updated);

    localStorage.setItem(
      "civicflow_read_notifications",
      JSON.stringify(updated)
    );
  };

  // Clear all notifications without deleting grievances
  const clearAllNotifications = () => {
    const existingDismissed = JSON.parse(
      localStorage.getItem("civicflow_dismissed_notifications") || "[]"
    );

    const updatedDismissed = [
      ...new Set([
        ...existingDismissed,
        ...notifications.map((item) => item.id),
      ]),
    ];

    localStorage.setItem(
      "civicflow_dismissed_notifications",
      JSON.stringify(updatedDismissed)
    );

    setNotifications([]);
    setNotificationOpen(false);
  };

  // Profile information
  const [profileName, setProfileName] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("civicflow_profile") || "{}"
      );

      return saved.fullName || "Citizen User";
    } catch {
      return "Citizen User";
    }
  });

  // Verify the saved login token with the backend
  useEffect(() => {
    const verifyUser = async () => {
      try {
        const user = await getCurrentUser();

        setCurrentUser(user);
        setProfileName(user.name || "Citizen User");
      } catch {
        logoutUser();
        setCurrentUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    verifyUser();
  }, []);

  useEffect(() => {
    const updateProfile = (event) => {
      setProfileName(event.detail?.fullName || "Citizen User");
    };

    window.addEventListener("civicflow-profile-updated", updateProfile);

    return () => {
      window.removeEventListener("civicflow-profile-updated", updateProfile);
    };
  }, []);

  // Show loading screen while checking authentication
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080F1D] text-white">
        Loading CivicFlow...
      </div>
    );
  }

  // Show login/register screen if the citizen is not authenticated
  if (!currentUser) {
    return (
      <Auth
        onAuthenticated={(user) => {
          setCurrentUser(user);
          setProfileName(user.name || "Citizen User");
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#080F1D] text-[#F4F7FC]">
      <Sidebar
        active={active}
        setActive={setActive}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        profileName={profileName}
      />

      <div className="min-h-screen lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-[#2B405E] bg-[#111F34]/95 px-5 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMenuOpen(true)}
              className="text-[#91A3BC] hover:text-white lg:hidden"
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="text-base font-semibold text-white">
                {active}
              </h2>

              <p className="hidden text-xs text-[#71849F] sm:block">
                CivicFlow / {active}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">

            {/* Search */}
            <div
              className="relative hidden md:block"
              style={{ width: "280px" }}
            >
              <div
                className="flex items-center gap-2 rounded-xl border border-[#2B405E] bg-[#0D192B] px-3"
              >
                <Search size={17} className="shrink-0 text-[#91A3BC]" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search grievances..."
                  className="w-full bg-transparent py-3 text-xs text-white outline-none placeholder:text-[#71849F]"
                />
              </div>

              {search.trim() && (
                <div className="absolute left-0 right-0 top-14 z-50 overflow-hidden rounded-xl border border-[#2B405E] bg-[#162740] shadow-2xl">

                  {searchResults.length > 0 ? (
                    searchResults.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActive("Track Complaints");
                          setSearch("");
                        }}
                        className="w-full border-b border-[#2B405E] p-3 text-left transition hover:bg-[#1C3150]"
                      >
                        <p className="text-sm font-semibold text-white">
                          {item.title || "Untitled grievance"}
                        </p>

                        <p className="mt-1 text-[11px] text-[#91A3BC]">
                          {item.id || item.reference}
                        </p>

                        <p className="mt-1 text-[11px] text-[#71849F]">
                          {item.category || "Uncategorized"} ·{" "}
                          {item.status || "Submitted"}
                        </p>
                      </button>
                    ))
                  ) : (
                    <div className="p-4 text-center text-xs text-[#91A3BC]">
                      No matching grievances found.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notification button and panel */}
            <div className="relative">
              <button
                onClick={() =>
                  setNotificationOpen((previous) => !previous)
                }
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#2B405E] bg-[#162740] text-[#91A3BC] transition hover:bg-[#1C3150] hover:text-white"
                title="Notifications"
              >
                <Bell size={19} />

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#43C6DB] px-1 text-[10px] font-bold text-[#080F1D]">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div className="absolute right-0 top-14 z-50 w-[340px] max-w-[calc(100vw-30px)] overflow-hidden rounded-2xl border border-[#2B405E] bg-[#111F34] shadow-2xl">

                  <div className="flex items-center justify-between border-b border-[#2B405E] px-4 py-4">
                    <div>
                      <h3 className="font-semibold text-white">
                        Notifications
                      </h3>

                      <p className="mt-1 text-xs text-[#91A3BC]">
                        {unreadCount} unread notifications
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={markAllNotificationsAsRead}
                        disabled={unreadCount === 0}
                        className="text-xs font-medium text-[#568BFF] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Mark all read
                      </button>

                      <button
                        onClick={clearAllNotifications}
                        disabled={notifications.length === 0}
                        className="text-xs font-medium text-red-400 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Clear all
                      </button>
                    </div>
                  </div>

                  <div className="max-h-[350px] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-5 py-10 text-center">
                        <Bell
                          className="mx-auto mb-3 text-[#91A3BC]"
                          size={26}
                        />

                        <p className="text-sm font-medium text-white">
                          No notifications
                        </p>

                        <p className="mt-1 text-xs text-[#91A3BC]">
                          Your grievance notifications will appear here.
                        </p>
                      </div>
                    ) : (
                      notifications.slice(0, 10).map((item) => {
                        const isUnread = !readNotificationIds.includes(
                          item.id
                        );

                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              markNotificationAsRead(item.id);
                              setNotificationOpen(false);
                              setActive("Track Complaints");
                            }}
                            className={`flex w-full gap-3 border-b border-[#2B405E] px-4 py-4 text-left transition hover:bg-[#162740] ${
                              isUnread ? "bg-[#162740]/50" : ""
                            }`}
                          >
                            <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1C3150] text-[#43C6DB]">
                              <ClipboardList size={17} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-sm font-semibold text-white">
                                  Grievance recorded
                                </p>

                                {isUnread && (
                                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#43C6DB]" />
                                )}
                              </div>

                              <p className="mt-1 truncate text-xs text-[#91A3BC]">
                                {item.title}
                              </p>

                              <p className="mt-1 text-xs text-[#568BFF]">
                                {item.reference}
                              </p>

                              <p className="mt-1 text-xs text-[#91A3BC]">
                                Current status: {item.status}
                              </p>

                              <p className="mt-2 text-[11px] text-[#71849F]">
                                {item.date &&
                                !Number.isNaN(new Date(item.date).getTime())
                                  ? new Date(item.date).toLocaleString()
                                  : "Date unavailable"}
                              </p>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setNotificationOpen(false);
                      setActive("Track Complaints");
                    }}
                    className="w-full bg-[#162740] px-4 py-3 text-center text-sm font-medium text-[#568BFF] hover:bg-[#1C3150]"
                  >
                    View All Complaints
                  </button>
                </div>
              )}
            </div>

            {/* Profile shortcut */}
            <button
              onClick={() => setActive("My Profile")}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#568BFF] bg-[#244575] text-sm font-bold text-white"
              title="My Profile"
            >
              {(profileName || "C").charAt(0).toUpperCase()}
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] p-5 md:p-8">
          {active === "Overview" ? (
            <Dashboard setActive={setActive} refreshKey={refreshKey} />
          ) : active === "Submit Grievance" ? (
            <SubmitGrievance
              onGrievanceSaved={() =>
                setRefreshKey((previous) => previous + 1)
              }
            />
          ) : active === "Track Complaints" ? (
            <TrackComplaints key={refreshKey} />
          ) : active === "Feedback" ? (
            <Feedback />
          ) : active === "My Profile" ? (
            <Profile />
          ) : active === "Settings" ? (
            <SettingsPage />
          ) : (
            <Placeholder title={active} setActive={setActive} />
          )}
        </main>

        <footer className="border-t border-[#2B405E] px-5 py-5 text-center text-xs text-[#71849F] md:px-8">
          © 2026 CivicFlow. Digital Grievance Resolution Platform.
        </footer>
      </div>
    </div>
  );
}