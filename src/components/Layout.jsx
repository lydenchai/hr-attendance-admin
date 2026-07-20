import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, ClipboardList, Clock, FileDown } from 'lucide-react';

export default function Layout() {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/employees', label: 'Employees', icon: Users },
    { to: '/attendance', label: 'Attendance Log', icon: ClipboardList },
    { to: '/reports', label: 'Reports', icon: FileDown }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-transparent">
      {/* Dynamic Top Navigation Bar */}
      <nav className="sticky top-0 z-40 glass-panel border-b border-white/5 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Elegant Logo Design */}
            <div className="flex items-center gap-2.5">
              <div className="bg-indigo-600/20 p-2 rounded-xl border border-indigo-500/20 shadow-[0_0_15px_-3px_rgba(99,102,241,0.4)]">
                <Clock className="w-5 h-5 text-indigo-400 animate-pulse" />
              </div>
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-400 via-indigo-200 to-purple-400 bg-clip-text text-transparent">
                Chronos<span className="text-indigo-400">HR</span>
              </span>
            </div>

            {/* Premium Navigation Menu */}
            <div className="flex gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
                        isActive
                          ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/20 shadow-[0_0_20px_-5px_rgba(99,102,241,0.3)]'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>

          </div>
        </div>
      </nav>

      {/* Main Pages Outlet */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Modern Low-key Footer */}
      <footer className="py-6 text-center text-xs text-slate-500 border-t border-white/5 bg-slate-950/40">
        <p>© {new Date().getFullYear()} ChronosHR attendance suite. Designed for extreme scale.</p>
      </footer>
    </div>
  );
}
