import React, { useState, useEffect } from "react";
import api from "../api";
import Toast from "../components/Toast";
import {
  Search,
  Calendar,
  Filter,
  Clock,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Loader2,
  Hourglass,
} from "lucide-react";

export default function AttendanceLog() {
  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [records, searchTerm, statusFilter]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await api.get("/attendance");
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setRecords(data);
    } catch (error) {
      showToast("Failed to fetch attendance logs.", "error");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
  };

  const applyFilters = () => {
    let result = [...records];

    if (searchTerm.trim() !== "") {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter((rec) => {
        const fullName =
          `${rec.employee?.first_name || ""} ${rec.employee?.last_name || ""}`.toLowerCase();
        return (
          fullName.includes(lowerSearch) ||
          rec.employee?.department?.toLowerCase().includes(lowerSearch) ||
          rec.employee?.position?.toLowerCase().includes(lowerSearch) ||
          rec.date?.toLowerCase().includes(lowerSearch)
        );
      });
    }

    if (statusFilter !== "") {
      result = result.filter((rec) => rec.status === statusFilter);
    }

    setFilteredRecords(result);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Present":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 shadow-sm">
            <CheckCircle2 className="w-3 h-3" />
            <span>Present</span>
          </span>
        );
      case "Late":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold bg-rose-950/40 text-rose-400 border border-rose-500/20 shadow-sm animate-pulse">
            <AlertTriangle className="w-3 h-3" />
            <span>Late</span>
          </span>
        );
      case "Absent":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold bg-slate-900 text-slate-400 border border-slate-500/20 shadow-sm">
            <AlertCircle className="w-3 h-3" />
            <span>Absent</span>
          </span>
        );
      default:
        return null;
    }
  };

  const getInitials = (first, last) => {
    return `${first ? first.charAt(0) : ""}${last ? last.charAt(0) : ""}`.toUpperCase();
  };

  // Compute key summary indicators across all logs
  const presentCount = records.filter((r) => r.status === "Present").length;
  const lateCount = records.filter((r) => r.status === "Late").length;
  const totalOvertime = records.reduce((acc, r) => acc + (r.overtime || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in-up">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header and Summary stats */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 p-6 rounded-2xl glass-card border border-white/5 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

        <div>
          <h1 className="text-xl font-extrabold text-slate-100 flex items-center gap-2.5">
            <Calendar className="w-5 h-5 text-indigo-400 animate-pulse" />
            <span>Attendance Log Center</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-semibold">
            Review clock-in histories, shift durations, and overtime metrics.
          </p>
        </div>

        {/* Dynamic Metric Accents Panel */}
        <div className="grid grid-cols-3 gap-3 self-stretch md:self-auto min-w-[280px]">
          <div className="bg-slate-950/50 p-3 rounded-xl border border-white/5 text-center flex flex-col justify-center">
            <div className="text-md font-extrabold text-emerald-400 font-mono">
              {presentCount}
            </div>
            <div className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider mt-0.5">
              Present
            </div>
          </div>
          <div className="bg-slate-950/50 p-3 rounded-xl border border-white/5 text-center flex flex-col justify-center">
            <div className="text-md font-extrabold text-rose-400 font-mono">
              {lateCount}
            </div>
            <div className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider mt-0.5">
              Late
            </div>
          </div>
          <div className="bg-slate-950/50 p-3 rounded-xl border border-white/5 text-center flex flex-col justify-center">
            <div className="text-md font-extrabold text-indigo-400 font-mono">
              {totalOvertime.toFixed(1)}h
            </div>
            <div className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider mt-0.5">
              Overtime
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search */}
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search records by employee name, department, role, or date (YYYY-MM-DD)..."
            className="w-full bg-slate-900/60 border border-white/5 hover:border-indigo-500/30 focus:border-indigo-500/80 rounded-xl pl-10 pr-4 py-3 text-xs text-slate-200 focus:outline-none input-glow transition-all duration-300 font-semibold"
          />
        </div>

        {/* Dropdown status filter */}
        <div className="relative">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-slate-900/60 border border-white/5 hover:border-indigo-500/30 focus:border-indigo-500/80 rounded-xl pl-10 pr-4 py-3 text-xs text-slate-200 focus:outline-none input-glow transition-all duration-300 font-bold appearance-none cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="Absent">Absent</option>
          </select>
        </div>
      </div>

      {/* Table Log Sheet */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 relative overflow-hidden flex flex-col min-h-[350px]">
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-slate-950/40 backdrop-blur-sm z-10">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
            <p className="text-sm font-semibold text-slate-300">
              Synchronizing database log files...
            </p>
          </div>
        ) : null}

        {filteredRecords.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-center border border-dashed border-white/5 rounded-xl bg-slate-950/10">
            <Clock className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
            <h3 className="text-base font-bold text-slate-300">
              No Records Discovered
            </h3>
            <p className="text-xs text-slate-500 max-w-xs mt-1 font-semibold">
              Either the attendance log is clear or your query filter parameters
              returned zero records.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-950/15">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/60 border-b border-white/5">
                  <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Employee Card
                  </th>
                  <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Department / Role
                  </th>
                  <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Date Logged
                  </th>
                  <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">
                    Clock In
                  </th>
                  <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">
                    Clock Out
                  </th>
                  <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">
                    Duration
                  </th>
                  <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">
                    Overtime
                  </th>
                  <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">
                    Punctuality
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredRecords.map((rec, index) => (
                  <tr
                    key={rec._id}
                    className="hover:bg-white/5 transition-colors group"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {/* Dynamic Gradient Avatar */}
                        <div
                          className={`w-8.5 h-8.5 rounded-full avatar-gradient-${index % 5} flex items-center justify-center text-xs font-black text-white shadow-inner flex-shrink-0`}
                        >
                          {getInitials(
                            rec.employee?.first_name,
                            rec.employee?.last_name,
                          )}
                        </div>
                        <div>
                          <div className="font-extrabold text-slate-200">
                            {rec.employee
                              ? `${rec.employee.first_name} ${rec.employee.last_name}`
                              : "Unknown Employee"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-sm font-semibold text-slate-400">
                      <div>{rec.employee?.department || "--"}</div>
                      <div className="text-[9px] font-bold text-slate-500 mt-0.5">
                        {rec.employee?.position || "--"}
                      </div>
                    </td>
                    <td className="p-4 text-sm font-extrabold text-slate-300 font-mono">
                      {rec.date}
                    </td>
                    <td className="p-4 text-center text-sm font-bold text-indigo-300 font-mono">
                      {rec.clock_in || "--:--:--"}
                    </td>
                    <td className="p-4 text-center text-sm font-bold text-purple-300 font-mono">
                      {rec.clock_out || "--:--:--"}
                    </td>
                    {/* Worked Hours Duration */}
                    <td className="p-4 text-center text-sm font-extrabold text-teal-300 font-mono">
                      <div className="flex items-center justify-center gap-1">
                        <Clock className="w-3 h-3 text-teal-400" />
                        <span>{rec.duration || "--"}</span>
                      </div>
                    </td>
                    {/* Overtime hours calculated dynamically */}
                    <td className="p-4 text-center text-sm font-black text-amber-400 font-mono">
                      <div className="flex items-center justify-center gap-1">
                        <Hourglass className="w-3 h-3 text-amber-500" />
                        <span>{rec.overtime ? `${rec.overtime}h` : "0h"}</span>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      {getStatusBadge(rec.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
