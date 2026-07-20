import React, { useState, useEffect } from "react";
import api from "../api";
import Toast from "../components/Toast";
import {
  Sun,
  Moon,
  LogIn,
  LogOut,
  Loader2,
  Send,
  Users,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Search,
  Briefcase,
} from "lucide-react";

export default function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [employeeSearchTerm, setEmployeeSearchTerm] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  // Track successful clock-in to display Telegram subscribe button
  const [showSubscription, setShowSubscription] = useState(false);
  const [lastClockedEmployeeId, setLastClockedEmployeeId] = useState("");

  useEffect(() => {
    fetchEmployees();
    fetchAttendance();
    const clockTimer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clockTimer);
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await api.get("/employees");
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setEmployees(data);
    } catch (error) {
      showToast(
        "Failed to fetch employee list. Make sure database is configured.",
        "error",
      );
    }
  };

  const fetchAttendance = async () => {
    try {
      const response = await api.get("/attendance");
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setAttendanceRecords(data);
    } catch (error) {
      console.error("Failed to fetch attendance logs:", error);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
  };

  const handleClockIn = async () => {
    if (!selectedEmployeeId) {
      showToast("Please select your profile first.", "error");
      return;
    }
    setLoading(true);
    setShowSubscription(false);
    try {
      const response = await api.post("/attendance/clock-in", {
        employee_id: selectedEmployeeId,
      });
      showToast(response.data.message || "Clocked in successfully!", "success");

      // Save state to display Telegram subscription button (only if not already subscribed)
      setLastClockedEmployeeId(selectedEmployeeId);
      const clockedEmployee = employees.find((emp) => emp._id === selectedEmployeeId);
      if (clockedEmployee && !clockedEmployee.telegram_chat_id) {
        setShowSubscription(true);
      }

      // Update statistics and duty boards
      fetchAttendance();
      fetchEmployees();
    } catch (error) {
      const errMsg =
        error.response?.data?.error || "Connection error. Please try again.";
      showToast(errMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleClockOut = async () => {
    if (!selectedEmployeeId) {
      showToast("Please select your profile first.", "error");
      return;
    }
    setLoading(true);
    setShowSubscription(false);
    try {
      const response = await api.put("/attendance/clock-out", {
        employee_id: selectedEmployeeId,
      });
      showToast(
        response.data.message || "Clocked out successfully!",
        "success",
      );

      // Update statistics and duty boards
      fetchAttendance();
      fetchEmployees();
    } catch (error) {
      const errMsg =
        error.response?.data?.error || "Connection error. Please try again.";
      showToast(errMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  // Reset subscription prompt when employee selection changes
  const handleEmployeeChange = (e) => {
    setSelectedEmployeeId(e.target.value);
    setShowSubscription(false);
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString([], {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getGreeting = () => {
    const hours = currentTime.getHours();
    if (hours < 12)
      return {
        text: "Good Morning",
        icon: Sun,
        color:
          "text-amber-400 bg-amber-500/10 border-amber-500/20 shadow-amber-500/5",
      };
    if (hours < 18)
      return {
        text: "Good Afternoon",
        icon: Sun,
        color:
          "text-indigo-400 bg-indigo-500/10 border-indigo-500/20 shadow-indigo-500/5",
      };
    return {
      text: "Good Evening",
      icon: Moon,
      color:
        "text-purple-400 bg-purple-500/10 border-purple-500/20 shadow-purple-500/5",
    };
  };

  const greeting = getGreeting();
  const GreetingIcon = greeting.icon;

  // Retrieve Telegram Bot Username from Vite Env (Defaults to ChronosHR_Bot)
  const botUsername = import.meta.env.VITE_BOT_USERNAME || "ChronosHR_Bot";

  // Standardized Date format matching native SQL database formatting (YYYY-MM-DD)
  const getTodayDateString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const todayStr = getTodayDateString();
  const todayRecords = attendanceRecords.filter((r) => r.date === todayStr);

  const stats = {
    totalEmployees: employees.length,
    presentCount: todayRecords.filter((r) => r.status === "Present").length,
    lateCount: todayRecords.filter((r) => r.status === "Late").length,
    activeShifts: todayRecords.filter((r) => !r.clock_out).length,
  };

  // Filter employees for the searchable profile selector
  const filteredEmployeesForSelect = employees.filter((emp) => {
    const fullName = `${emp.first_name} ${emp.last_name}`.toLowerCase();
    return (
      fullName.includes(employeeSearchTerm.toLowerCase()) ||
      emp.department.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
      emp.position.toLowerCase().includes(employeeSearchTerm.toLowerCase())
    );
  });

  // Map employee list into a hybrid live duty state (On Duty vs Off Duty today)
  const dutyRoster = employees.map((emp) => {
    const todayRecord = todayRecords.find((r) => r.employee_id === emp._id);
    const isOnDuty = todayRecord && !todayRecord.clock_out;
    const completedShift = todayRecord && todayRecord.clock_out;
    return {
      employee: emp,
      todayRecord,
      isOnDuty,
      completedShift,
    };
  });

  const onDutyList = dutyRoster.filter((item) => item.isOnDuty);
  const offDutyList = dutyRoster.filter((item) => !item.isOnDuty);

  const getInitials = (first, last) => {
    return `${first ? first.charAt(0) : ""}${last ? last.charAt(0) : ""}`.toUpperCase();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Greeting Header widget */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-6 rounded-2xl glass-card relative overflow-hidden border-white/8 shadow-xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center gap-4 z-10">
          <div className={`p-3 rounded-xl border ${greeting.color} shadow-lg`}>
            <GreetingIcon className="w-6 h-6 animate-pulse" />
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-100 bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">
              {greeting.text}
            </h1>
            <p className="text-sm text-slate-400 font-semibold mt-0.5">
              {formatDate(currentTime)}
            </p>
          </div>
        </div>

        {/* Futuristic Glowing Clock widget */}
        <div className="text-center sm:text-right border border-white/5 bg-slate-950/60 backdrop-blur-md px-5 py-2.5 rounded-2xl shadow-inner z-10 relative group">
          <div className="absolute inset-0 bg-indigo-500/5 rounded-2xl blur-md group-hover:bg-indigo-500/10 transition-colors" />
          <div className="text-3xl font-black text-indigo-400 tracking-widest font-mono shadow-sm bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent relative">
            {formatTime(currentTime)}
          </div>
          <span className="text-[9px] text-slate-500 font-extrabold tracking-widest uppercase relative mt-0.5 block">
            Portal Terminal Live Time
          </span>
        </div>
      </div>

      {/* Live Corporate Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Metric 1: Total Staff */}
        <div className="glass-card rounded-2xl p-5 border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-indigo-500/10 transition-colors duration-300" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Total Staff
            </span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-100 mt-2 font-mono">
            {stats.totalEmployees}
          </div>
          <div className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            <span>Active roster accounts</span>
          </div>
        </div>

        {/* Metric 2: Present Today */}
        <div className="glass-card rounded-2xl p-5 border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-emerald-500/10 transition-colors duration-300" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Present Today
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 mt-2 font-mono">
            {stats.presentCount}
          </div>
          <div className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>On-time attendance</span>
          </div>
        </div>

        {/* Metric 3: Late Arrivals */}
        <div className="glass-card rounded-2xl p-5 border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-rose-500/10 transition-colors duration-300" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Late Arrivals
            </span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-extrabold text-rose-400 mt-2 font-mono">
            {stats.lateCount}
          </div>
          <div className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>Requires evaluation</span>
          </div>
        </div>

        {/* Metric 4: Currently Working */}
        <div className="glass-card rounded-2xl p-5 border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-purple-500/10 transition-colors duration-300" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Active Shifts
            </span>
            <Activity className="w-4 h-4 text-purple-400 animate-pulse" />
          </div>
          <div className="text-2xl font-extrabold text-purple-400 mt-2 font-mono">
            {stats.activeShifts}
          </div>
          <div className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-ping" />
            <span>Live check-in shifts</span>
          </div>
        </div>
      </div>

      {/* Two Column Grid: Left for clock action terminal, Right for Who's in today duty log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Clock terminal Panel */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden border border-white/10 flex flex-col justify-center">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

          <div className="max-w-md mx-auto w-full space-y-7 text-center relative z-10">
            <div className="space-y-2">
              <h2 className="text-2xl font-black tracking-tight text-slate-100">
                Daily Shift Terminal
              </h2>
              <p className="text-sm text-slate-400 font-medium">
                Identify your credentials below to record clock-in/out
                timestamps.
              </p>
            </div>

            {/* Profile select card with Directory Roster Search bar */}
            <div className="space-y-3.5 text-left border border-white/5 bg-slate-950/40 p-5 rounded-2xl">
              {/* Search filter input */}
              <div className="space-y-1">
                <label
                  htmlFor="roster-search"
                  className="text-[9px] font-bold uppercase tracking-wider text-slate-500 px-1 block"
                >
                  Quick Search Directory
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                  <input
                    id="roster-search"
                    type="text"
                    value={employeeSearchTerm}
                    onChange={(e) => setEmployeeSearchTerm(e.target.value)}
                    placeholder="Search by name, department, role..."
                    className="w-full bg-slate-900/60 border border-white/5 hover:border-indigo-500/30 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none input-glow transition-all duration-300"
                  />
                </div>
              </div>

              {/* Roster Selection Select */}
              <div className="space-y-1">
                <label
                  htmlFor="employee-directory"
                  className="text-[9px] font-bold uppercase tracking-wider text-slate-500 px-1 block"
                >
                  Confirm Profile Name
                </label>
                <select
                  id="employee-directory"
                  value={selectedEmployeeId}
                  onChange={handleEmployeeChange}
                  className="w-full bg-slate-900 border border-white/10 hover:border-indigo-500/40 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none input-glow transition-all duration-300 font-semibold"
                >
                  <option value="" className="px-2">
                    -- Select your account name --
                  </option>
                  {filteredEmployeesForSelect.map((emp) => (
                    <option
                      key={emp._id}
                      value={emp._id}
                      className="px-2 bg-slate-900"
                    >
                      {emp.first_name} {emp.last_name} ({emp.department})
                    </option>
                  ))}
                </select>
                {employeeSearchTerm &&
                  filteredEmployeesForSelect.length === 0 && (
                    <span className="text-[10px] text-rose-400 mt-1 block">
                      No results match your search term. Clear search to see
                      all.
                    </span>
                  )}
              </div>
            </div>

            {/* Dual Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Clock In */}
              <button
                onClick={handleClockIn}
                disabled={loading || !selectedEmployeeId}
                className={`flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl font-bold text-sm border transition-all duration-300 shadow-lg group ${
                  selectedEmployeeId
                    ? "bg-emerald-600/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-600/20 active:scale-95 hover:shadow-emerald-500/10 cursor-pointer"
                    : "bg-slate-900/40 text-slate-600 border-white/5 cursor-not-allowed"
                }`}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <LogIn className="w-5 h-5 transition-transform duration-300 group-hover:-translate-x-1" />
                )}
                <span>Clock In</span>
              </button>

              {/* Clock Out */}
              <button
                onClick={handleClockOut}
                disabled={loading || !selectedEmployeeId}
                className={`flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl font-bold text-sm border transition-all duration-300 shadow-lg group ${
                  selectedEmployeeId
                    ? "bg-rose-600/10 text-rose-300 border-rose-500/30 hover:bg-rose-600/20 active:scale-95 hover:shadow-rose-500/10 cursor-pointer"
                    : "bg-slate-900/40 text-slate-600 border-white/5 cursor-not-allowed"
                }`}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <LogOut className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                )}
                <span>Clock Out</span>
              </button>
            </div>

            {/* Telegram Deep-Link Subscription Alert Prompt */}
            {showSubscription && (
              <div className="p-5 rounded-2xl bg-indigo-950/40 border border-indigo-500/20 shadow-xl space-y-4 animate-bounce-short">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-indigo-300">
                    Sync with Telegram Bot
                  </h3>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    Get instant shift alerts and run attendance commands directly in Telegram.
                  </p>
                </div>

                {/* QR Code and Direct Click Dual-Interface Panel */}
                <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-950/45 p-4 rounded-xl border border-white/5">
                  <div className="flex-shrink-0 bg-slate-950 p-2 rounded-lg border border-indigo-500/25 shadow-inner">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(`https://t.me/${botUsername}?start=${lastClockedEmployeeId}`)}&color=6366f1&bgcolor=030712`}
                      alt="Telegram Subscription QR Code"
                      className="w-[110px] h-[110px] block"
                      loading="lazy"
                    />
                  </div>
                  <div className="text-left space-y-2 flex-1">
                    <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400 block">
                      Sync Mobile Camera
                    </span>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      Scan this QR code with your phone camera to instantly synchronize your employee profile on Telegram.
                    </p>
                    <a
                      href={`https://t.me/${botUsername}?start=${lastClockedEmployeeId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-indigo-600/20 hover:bg-indigo-600/35 border border-indigo-500/30 text-indigo-200 rounded-lg px-3 py-1.5 font-bold text-[10px] tracking-wide transition-all duration-300 shadow-md shadow-indigo-500/5 active:scale-98 cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>Open Telegram Desktop</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Shift Rules Notice */}
            <div className="text-[10px] text-slate-500 border-t border-white/5 pt-6 leading-relaxed flex items-center justify-center gap-1.5">
              <span>Shift Threshold: Standard 8 Hours</span>
              <span>•</span>
              <span>Late Limit:</span>
              <span className="font-semibold text-rose-400">09:00:00 AM</span>
            </div>
          </div>
        </div>

        {/* Right Column: "Who's In Today" Hybrid Duty Board */}
        <div className="lg:col-span-1 glass-panel rounded-3xl p-6 border border-white/10 shadow-2xl relative overflow-hidden flex flex-col min-h-[450px]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />

          <div className="mb-4">
            <h3 className="text-md font-extrabold text-slate-200 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Who's In Today</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Real-time attendance board status.
            </p>
          </div>

          {employees.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border border-dashed border-white/5 rounded-2xl bg-slate-950/20">
              <Users className="w-8 h-8 text-slate-700 mb-2" />
              <span className="text-xs text-slate-500 font-semibold">
                No Employee Records
              </span>
            </div>
          ) : (
            <div className="flex-1 space-y-5 overflow-y-auto max-h-[480px] pr-1">
              {/* Category 1: On Duty shifts (Currently Clocked-in) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-500 px-1">
                  <span>Currently On Duty</span>
                  <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    {onDutyList.length} Active
                  </span>
                </div>

                {onDutyList.length === 0 ? (
                  <div className="text-center py-5 border border-dashed border-white/5 rounded-2xl text-[11px] text-slate-500 bg-slate-950/15">
                    No active on-duty personnel
                  </div>
                ) : (
                  <div className="space-y-2">
                    {onDutyList.map(({ employee, todayRecord }) => (
                      <div
                        key={employee._id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/40 border border-white/5 hover:border-emerald-500/25 transition-all duration-300"
                      >
                        {/* Gradient Avatar */}
                        <div className="w-8 h-8 rounded-full avatar-gradient-0 flex items-center justify-center text-xs font-black text-white shadow-inner flex-shrink-0">
                          {getInitials(employee.first_name, employee.last_name)}
                        </div>

                        {/* Name and position info */}
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-slate-200 truncate leading-none">
                            {employee.first_name} {employee.last_name}
                          </div>
                          <div className="text-[9px] text-slate-400 mt-1 truncate flex items-center gap-1.5">
                            <Briefcase className="w-2.5 h-2.5 flex-shrink-0 text-slate-500" />
                            <span>{employee.position}</span>
                          </div>
                        </div>

                        {/* Status tag */}
                        <div className="text-right flex-shrink-0">
                          <span className="inline-flex items-center gap-1 text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 pulsing-glow-green">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span>
                              In: {todayRecord.clock_in.substring(0, 5)}
                            </span>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Category 2: Off Duty shifts (Yet to check in, or completed shifts today) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-500 px-1">
                  <span>Off Duty / Completed</span>
                  <span className="text-slate-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full">
                    {offDutyList.length} Inactive
                  </span>
                </div>

                {offDutyList.map(
                  ({ employee, todayRecord, completedShift }) => (
                    <div
                      key={employee._id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/20 border border-white/5 hover:border-slate-800 transition-all duration-300 opacity-70 hover:opacity-100"
                    >
                      {/* Gradient Avatar */}
                      <div className="w-8 h-8 rounded-full avatar-gradient-1 flex items-center justify-center text-xs font-black text-white shadow-inner flex-shrink-0">
                        {getInitials(employee.first_name, employee.last_name)}
                      </div>

                      {/* Name and position info */}
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-300 truncate leading-none">
                          {employee.first_name} {employee.last_name}
                        </div>
                        <div className="text-[9px] text-slate-400 mt-1 truncate flex items-center gap-1.5">
                          <Briefcase className="w-2.5 h-2.5 flex-shrink-0 text-slate-500" />
                          <span>{employee.position}</span>
                        </div>
                      </div>

                      {/* Clock state */}
                      <div className="text-right flex-shrink-0">
                        {completedShift ? (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full bg-purple-950/30 text-purple-400 border border-purple-500/20">
                            <span>
                              Out: {todayRecord.clock_out.substring(0, 5)}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[9px] font-semibold px-2 py-0.5 rounded-full bg-slate-900 text-slate-500 border border-white/5">
                            <span>Yet to Clock</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
