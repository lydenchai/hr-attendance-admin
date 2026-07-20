import React, { useState } from 'react';
import api from '../api';
import Toast from '../components/Toast';
import { Calendar, FileDown, Loader2, Info } from 'lucide-react';

export default function Reports() {
  const getFirstDayOfMonth = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}-01`;
  };

  const getTodayDateString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [startDate, setStartDate] = useState(getFirstDayOfMonth());
  const [endDate, setEndDate] = useState(getTodayDateString());
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [presetGlow, setPresetGlow] = useState(false);

  const showToast = (message, type) => {
    setToast({ message, type });
  };

  const formatDateISO = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Preset Handlers
  const applyPreset = (type) => {
    const today = new Date();
    let start, end;

    switch (type) {
      case 'today':
        start = today;
        end = today;
        break;
      case 'week':
        const startOfWeek = new Date();
        startOfWeek.setDate(today.getDate() - 7);
        start = startOfWeek;
        end = today;
        break;
      case 'month':
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = today;
        break;
      default:
        return;
    }

    setStartDate(formatDateISO(start));
    setEndDate(formatDateISO(end));
    
    // Trigger satisfying glow animation feedback on presets
    setPresetGlow(true);
    setTimeout(() => setPresetGlow(false), 800);
    showToast(`Loaded date range parameters for ${type === 'today' ? 'Today' : type === 'week' ? 'Last 7 Days' : 'This Month'}.`, 'success');
  };

  const handleDownload = async (e) => {
    e.preventDefault();

    if (!startDate || !endDate) {
      showToast('Both Start Date and End Date are required.', 'error');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      showToast('Start Date cannot be after End Date.', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await api.get('/attendance/report', {
        params: { startDate, endDate },
        responseType: 'blob'
      });

      // Create a URL for the downloaded blob and trigger download in client
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const filename = `attendance_report_${startDate}_to_${endDate}.csv`;
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      showToast('Attendance report exported successfully!', 'success');
    } catch (error) {
      console.error('Report export failure:', error);
      showToast('Failed to download report. Ensure entries exist for the selected date range.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in-up">
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}

      {/* Elegant Header Block */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-3.5 z-10 relative">
          <div className="bg-indigo-600/20 p-2.5 rounded-xl border border-indigo-500/20 shadow-md">
            <FileDown className="w-6 h-6 text-indigo-400 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-100 bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">
              Attendance Reporting
            </h1>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">Generate and export official attendance rosters, shift durations, and overtime metrics.</p>
          </div>
        </div>
      </div>

      {/* Main Glass Export Panel */}
      <div className={`glass-panel rounded-2xl p-8 border relative overflow-hidden shadow-2xl transition-all duration-500 ${
        presetGlow ? 'border-purple-500/50 shadow-purple-500/10' : 'border-white/10'
      }`}>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <form onSubmit={handleDownload} className="space-y-7 relative z-10">
          
          {/* Quick Date Presets Selector Section */}
          <div className="space-y-2.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1">
              Select Preset Range
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => applyPreset('today')}
                className="py-2.5 px-3 bg-slate-900/60 border border-white/5 hover:border-purple-500/30 rounded-xl text-xs font-bold text-slate-300 hover:text-slate-100 hover:bg-slate-900 transition-all duration-300 active:scale-98 cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => applyPreset('week')}
                className="py-2.5 px-3 bg-slate-900/60 border border-white/5 hover:border-purple-500/30 rounded-xl text-xs font-bold text-slate-300 hover:text-slate-100 hover:bg-slate-900 transition-all duration-300 active:scale-98 cursor-pointer"
              >
                Last 7 Days
              </button>
              <button
                type="button"
                onClick={() => applyPreset('month')}
                className="py-2.5 px-3 bg-slate-900/60 border border-white/5 hover:border-purple-500/30 rounded-xl text-xs font-bold text-slate-300 hover:text-slate-100 hover:bg-slate-900 transition-all duration-300 active:scale-98 cursor-pointer"
              >
                This Month
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Start Date */}
            <div className="space-y-1.5">
              <label htmlFor="startDate" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                Start Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-900/60 border border-white/5 hover:border-purple-500/30 focus:border-purple-500/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none input-glow-violet transition-all duration-300 font-semibold"
                />
              </div>
            </div>

            {/* End Date */}
            <div className="space-y-1.5">
              <label htmlFor="endDate" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                End Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-900/60 border border-white/5 hover:border-purple-500/30 focus:border-purple-500/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none input-glow-violet transition-all duration-300 font-semibold"
                />
              </div>
            </div>

          </div>

          {/* Guidelines Notice */}
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-900/40 border border-white/5 text-[11px] text-slate-400 leading-relaxed">
            <Info className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
            <span>
              The exported CSV spreadsheet compiles comprehensive records including Employee full names, emails, departments, titles, check-in/out times, punctuality ratings, **calculated worked shift durations**, and **overtime indicators** (hours logged beyond standard 8-hour days).
            </span>
          </div>

          {/* Export Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-3.5 font-extrabold text-sm transition-all duration-300 shadow-lg shadow-indigo-600/20 active:scale-98 flex items-center justify-center gap-2 group cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <FileDown className="w-5 h-5 transition-transform duration-300 group-hover:-translate-y-0.5" />
            )}
            <span>Download CSV Report</span>
          </button>

        </form>
      </div>
    </div>
  );
}
