import React, { useState, useEffect } from "react";
import api from "../api";
import Toast from "../components/Toast";
import {
  UserPlus,
  Mail,
  Briefcase,
  Shield,
  User,
  Loader2,
  Send,
  CheckCircle,
  Search,
  Users,
  Clock,
} from "lucide-react";

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all"); // 'all', 'synced', 'unlinked'
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    department: "",
    position: "",
    standard_hours: "8",
  });
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const response = await api.get("/employees");
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setEmployees(data);
    } catch (error) {
      showToast("Failed to retrieve employee directory.", "error");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const {
      first_name,
      last_name,
      email,
      department,
      position,
      standard_hours,
    } = formData;

    if (!first_name || !last_name || !email || !department || !position) {
      showToast("All fields are required to register an employee.", "error");
      return;
    }

    setSubmitLoading(true);
    try {
      await api.post("/employees", formData);
      showToast(
        `${first_name} ${last_name} registered successfully!`,
        "success",
      );
      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        department: "",
        position: "",
        standard_hours: "8",
      });
      fetchEmployees();
    } catch (error) {
      const errMsg =
        error.response?.data?.error || "Failed to create employee profile.";
      showToast(errMsg, "error");
    } finally {
      setSubmitLoading(false);
    }
  };

  // Perform multi-criteria filter dynamically
  const filteredEmployees = employees.filter((emp) => {
    const fullName = `${emp.first_name} ${emp.last_name}`.toLowerCase();
    const matchesSearch =
      fullName.includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "synced" && emp.telegram_chat_id) ||
      (activeTab === "unlinked" && !emp.telegram_chat_id);

    return matchesSearch && matchesTab;
  });

  const getInitials = (first, last) => {
    return `${first ? first.charAt(0) : ""}${last ? last.charAt(0) : ""}`.toUpperCase();
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Grid Layout: Form on top/side, Directory Table below */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Creation Form Panel */}
        <div className="lg:col-span-1 glass-panel rounded-2xl p-6 border border-white/10 relative overflow-hidden self-start">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

          <h2 className="text-lg font-extrabold text-slate-200 mb-5 flex items-center gap-2.5">
            <UserPlus className="w-5 h-5 text-indigo-400" />
            <span>Add New Employee</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* First Name */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                First Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleInputChange}
                  placeholder="e.g. Lyden"
                  className="w-full bg-slate-900/60 border border-white/5 hover:border-indigo-500/30 focus:border-indigo-500/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none input-glow transition-all duration-300 font-semibold"
                />
              </div>
            </div>

            {/* Last Name */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                Last Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleInputChange}
                  placeholder="e.g. CHAI"
                  className="w-full bg-slate-900/60 border border-white/5 hover:border-indigo-500/30 focus:border-indigo-500/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none input-glow transition-all duration-300 font-semibold"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                Corporate Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="e.g. lyden.chai@gmail.com"
                  className="w-full bg-slate-900/60 border border-white/5 hover:border-indigo-500/30 focus:border-indigo-500/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none input-glow transition-all duration-300 font-semibold"
                />
              </div>
            </div>

            {/* Department */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                Department
              </label>
              <div className="relative">
                <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  placeholder="e.g. Engineering"
                  className="w-full bg-slate-900/60 border border-white/5 hover:border-indigo-500/30 focus:border-indigo-500/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none input-glow transition-all duration-300 font-semibold"
                />
              </div>
            </div>

            {/* Position */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                Position / Title
              </label>
              <div className="relative">
                <Shield className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  name="position"
                  value={formData.position}
                  onChange={handleInputChange}
                  placeholder="e.g. Senior Backend Engineer"
                  className="w-full bg-slate-900/60 border border-white/5 hover:border-indigo-500/30 focus:border-indigo-500/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none input-glow transition-all duration-300 font-semibold"
                />
              </div>
            </div>

            {/* Standard Shift Hours */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                Standard Shift Hours
              </label>
              <div className="relative">
                <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  name="standard_hours"
                  value={formData.standard_hours}
                  onChange={handleInputChange}
                  placeholder="e.g. 8"
                  min="1"
                  max="24"
                  step="0.5"
                  className="w-full bg-slate-900/60 border border-white/5 hover:border-indigo-500/30 focus:border-indigo-500/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none input-glow transition-all duration-300 font-semibold"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitLoading}
              className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-3 font-extrabold text-sm transition-all duration-300 shadow-lg shadow-indigo-600/20 active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              <span>Register Employee</span>
            </button>
          </form>
        </div>

        {/* Directory Listing Table */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-white/10 relative overflow-hidden flex flex-col">
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

          {/* Header section with live counts */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-slate-200 flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-400" />
                <span>Employee Directory</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Manage employee files and Telegram linkage states.
              </p>
            </div>
            <span className="text-xs text-slate-400 bg-white/5 border border-white/10 px-3.5 py-1 rounded-full font-bold self-start sm:self-center">
              {employees.length} Registered Staff
            </span>
          </div>

          {/* Search and Tab Filters section */}
          <div className="mb-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Directory search input */}
              <div className="sm:col-span-2 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter directory by employee name, email, department..."
                  className="w-full bg-slate-900/60 border border-white/5 hover:border-indigo-500/30 focus:border-indigo-500/80 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-200 focus:outline-none input-glow transition-all duration-300 font-semibold"
                />
              </div>

              {/* Status categories tabs */}
              <div className="flex gap-1 bg-slate-950/60 p-1 rounded-xl border border-white/5 select-none">
                <button
                  onClick={() => setActiveTab("all")}
                  className={`flex-1 py-1 px-2.5 rounded-lg text-[10px] font-bold transition-all duration-300 ${
                    activeTab === "all"
                      ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/10"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setActiveTab("synced")}
                  className={`flex-1 py-1 px-2.5 rounded-lg text-[10px] font-bold transition-all duration-300 ${
                    activeTab === "synced"
                      ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/10"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  Synced
                </button>
                <button
                  onClick={() => setActiveTab("unlinked")}
                  className={`flex-1 py-1 px-2.5 rounded-lg text-[10px] font-bold transition-all duration-300 ${
                    activeTab === "unlinked"
                      ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/10"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  Unlinked
                </button>
              </div>
            </div>
          </div>

          {/* Table representation */}
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
              <p className="text-sm font-semibold">
                Syncing active directory...
              </p>
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20 text-center border border-dashed border-white/5 rounded-2xl bg-slate-950/20">
              <User className="w-12 h-12 text-slate-700 mb-3" />
              <h3 className="text-base font-bold text-slate-300">
                No Employee Files Found
              </h3>
              <p className="text-xs text-slate-500 max-w-xs mt-1">
                No active employee records fit the active search criteria or
                sync filter rules.
              </p>
            </div>
          ) : (
            <div className="flex-1 overflow-x-auto rounded-xl border border-white/5 bg-slate-950/20">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/60 border-b border-white/5">
                    <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Employee Card
                    </th>
                    <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Email Address
                    </th>
                    <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Department / Role
                    </th>
                    <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">
                      Telegram Link
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredEmployees.map((emp, index) => (
                    <tr
                      key={emp._id}
                      className="hover:bg-white/5 transition-colors group"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {/* Gradient initials Avatar */}
                          <div
                            className={`w-8.5 h-8.5 rounded-full avatar-gradient-${index % 5} flex items-center justify-center text-xs font-black text-white shadow-inner flex-shrink-0`}
                          >
                            {getInitials(emp.first_name, emp.last_name)}
                          </div>
                          <div>
                            <div className="font-extrabold text-slate-200 group-hover:text-indigo-400 transition-colors">
                              {emp.first_name} {emp.last_name}
                            </div>
                            <div className="text-[9px] font-mono text-slate-500 mt-0.5">
                              ID: {emp._id.substring(0, 8)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm font-semibold text-slate-300">
                        {emp.email}
                      </td>
                      <td className="p-4 text-sm">
                        <div className="text-slate-200 font-extrabold">
                          {emp.department}
                        </div>
                        <div className="text-xs text-slate-400 font-medium mt-0.5">
                          {emp.position}
                        </div>
                        <div className="text-[10px] text-indigo-400 font-extrabold mt-1">
                          Target: {emp.standard_hours || "8.0"}h/shift
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        {emp.telegram_chat_id ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 shadow-sm shadow-emerald-500/5">
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Synced</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold bg-slate-900 text-slate-500 border border-white/5 shadow-sm">
                            <Send className="w-3.5 h-3.5" />
                            <span>Not Linked</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
