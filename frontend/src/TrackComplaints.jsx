import { useState, useEffect } from "react";
import {
  Search,
  ClipboardList,
  Clock3,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  MapPin,
  CalendarDays,
  Building2,
  FileText,
  ChevronDown,
  ChevronUp,
  Circle,
} from "lucide-react";

const STORAGE_KEY = "civicflow_grievances";

export default function TrackComplaints() {
  const [grievances, setGrievances] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [expanded, setExpanded] = useState(null);

  function loadGrievances() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );
      setGrievances(Array.isArray(saved) ? saved : []);
    } catch {
      setGrievances([]);
    }
  }

  useEffect(() => {
    loadGrievances();
  }, []);

  const filteredGrievances = grievances.filter((item) => {
    const matchesSearch = [
      item.referenceId,
      item.id,
      item.title,
      item.category,
      item.department,
    ]
      .filter(Boolean)
      .some((value) =>
        String(value).toLowerCase().includes(search.toLowerCase())
      );

    const matchesFilter =
      filter === "All" || (item.status || "Submitted") === filter;

    return matchesSearch && matchesFilter;
  });

  const submitted = grievances.filter(
    (item) => item.status === "Submitted"
  ).length;

  const inProgress = grievances.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolved = grievances.filter(
    (item) => item.status === "Resolved"
  ).length;

  const stats = [
    {
      label: "Total Complaints",
      value: grievances.length,
      icon: ClipboardList,
      color: "text-[#568BFF]",
    },
    {
      label: "Submitted",
      value: submitted,
      icon: Clock3,
      color: "text-[#E9B65B]",
    },
    {
      label: "In Progress",
      value: inProgress,
      icon: AlertCircle,
      color: "text-[#43C6DB]",
    },
    {
      label: "Resolved",
      value: resolved,
      icon: CheckCircle2,
      color: "text-[#43C6A5]",
    },
  ];

  const statusStyle = (status) => {
    switch (status) {
      case "Resolved":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "In Progress":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "Rejected":
        return "bg-red-500/10 text-red-400 border-red-500/20";
      default:
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    }
  };

  const timelineStages = [
    "Submitted",
    "Under Review",
    "In Progress",
    "Resolved",
  ];

  const getStage = (status) => {
    if (status === "Resolved") return 3;
    if (status === "In Progress") return 2;
    if (status === "Under Review") return 1;
    return 0;
  };

  function ProgressTimeline({ status }) {
    const currentStage = getStage(status);
    const rejected = status === "Rejected";

    return (
      <div className="mt-5 rounded-xl border border-[#2B405E] bg-[#0D192B] p-5">
        <h4 className="mb-5 text-sm font-semibold text-white">
          Complaint Progress
        </h4>

        <div className="relative">
          <div className="absolute left-[13px] top-3 h-[calc(100%-24px)] w-[2px] bg-[#2B405E] sm:left-0 sm:top-[13px] sm:h-[2px] sm:w-full" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:justify-between sm:gap-2">
            {timelineStages.map((stage, index) => {
              const completed = index <= currentStage;
              const active = index === currentStage;

              return (
                <div
                  key={stage}
                  className="flex items-center gap-3 sm:flex-col sm:gap-2"
                >
                  <div
                    className={`z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
                      completed
                        ? "border-[#43C6A5] bg-[#174B43] text-[#43C6A5]"
                        : "border-[#40516B] bg-[#162740] text-[#71849F]"
                    }`}
                  >
                    {completed ? (
                      <CheckCircle2 size={15} />
                    ) : (
                      <Circle size={13} />
                    )}
                  </div>

                  <span
                    className={`text-xs font-medium ${
                      completed ? "text-white" : "text-[#71849F]"
                    } ${active ? "text-[#43C6A5]" : ""}`}
                  >
                    {stage}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {rejected && (
          <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-xs text-red-400">
            This complaint has been marked as rejected.
          </p>
        )}

        <p className="mt-5 border-t border-[#2B405E] pt-4 text-xs text-[#91A3BC]">
          Current status:{" "}
          <span className="font-semibold text-[#43C6DB]">
            {status || "Submitted"}
          </span>
        </p>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-[1200px] space-y-7 p-5 md:p-8">

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-[10px] font-bold tracking-[2px] text-[#568BFF]">
            CITIZEN SERVICES
          </p>

          <h1 className="text-3xl font-semibold text-white">
            Track Your Complaints
          </h1>

          <p className="mt-2 text-sm text-[#91A3BC]">
            Monitor the status and progress of your submitted grievances.
          </p>
        </div>

        <button
          onClick={loadGrievances}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#2B405E] bg-[#162740] px-4 py-3 text-xs font-semibold text-white hover:border-[#568BFF]"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#2B405E] bg-[#162740] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#91A3BC]">
                  {stat.label}
                </p>
                <Icon size={21} className={stat.color} />
              </div>

              <p className="mt-5 text-3xl font-bold text-white">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[#2B405E] bg-[#162740] p-5 md:p-6">

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Complaint Records
            </h2>
            <p className="mt-1 text-xs text-[#91A3BC]">
              Search using reference number or complaint title.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71849F]"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search complaints..."
                className="w-full rounded-lg border border-[#2B405E] bg-[#111F34] py-2.5 pl-9 pr-3 text-xs text-white outline-none focus:border-[#568BFF] sm:w-56"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-[#2B405E] bg-[#111F34] px-3 py-2.5 text-xs text-white outline-none focus:border-[#568BFF]"
            >
              <option value="All">All Status</option>
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {filteredGrievances.length === 0 ? (
          <div className="py-16 text-center">
            <ClipboardList
              size={35}
              className="mx-auto text-[#8CB1FF]"
            />

            <h3 className="mt-5 text-base font-semibold text-white">
              No complaints found
            </h3>

            <p className="mt-2 text-xs text-[#91A3BC]">
              Submit a grievance or change your search filters.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {filteredGrievances.map((item, index) => (
              <div
                key={item.id || index}
                className="rounded-xl border border-[#2B405E] bg-[#111F34] p-5 transition hover:border-[#568BFF]"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold tracking-wider text-[#568BFF]">
                      REFERENCE NUMBER
                    </p>

                    <p className="mt-1 break-all text-sm font-bold text-white">
                      {item.referenceId || item.id || "Not available"}
                    </p>

                    <h3 className="mt-4 text-base font-semibold text-white">
                      {item.title || "Untitled grievance"}
                    </h3>

                    <p className="mt-2 text-xs text-[#91A3BC]">
                      {item.category || "Uncategorized"}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full border px-3 py-1.5 text-[10px] font-semibold ${statusStyle(item.status)}`}
                  >
                    {item.status || "Submitted"}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 border-t border-[#2B405E] pt-4 sm:grid-cols-3">
                  <div className="flex items-center gap-2 text-xs text-[#91A3BC]">
                    <Building2 size={15} className="text-[#568BFF]" />
                    <span>{item.department || "Not assigned"}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#91A3BC]">
                    <MapPin size={15} className="text-[#43C6DB]" />
                    <span>{item.location || "Not provided"}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#91A3BC]">
                    <CalendarDays size={15} className="text-[#E9B65B]" />
                    <span>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : "Date unavailable"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#2B405E] pt-4">
                  <div className="flex items-center gap-2 text-xs text-[#91A3BC]">
                    <FileText size={15} />
                    Priority:
                    <span className="font-semibold text-white">
                      {item.priority || "Medium"}
                    </span>
                  </div>

                  <button
                    onClick={() =>
                      setExpanded(
                        expanded === item.id ? null : item.id
                      )
                    }
                    className="flex items-center gap-2 text-xs font-semibold text-[#568BFF] hover:text-[#43C6DB]"
                  >
                    {expanded === item.id
                      ? "Hide Progress"
                      : "View Progress"}

                    {expanded === item.id ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </button>
                </div>

                {expanded === item.id && (
                  <ProgressTimeline status={item.status || "Submitted"} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-[#2B405E] bg-[#111F34] p-4">
        <p className="text-xs leading-5 text-[#91A3BC]">
          Demonstration mode: complaint records are currently retrieved
          from this browser's local storage. Live department updates
          require backend integration.
        </p>
      </div>
    </section>
  );
}