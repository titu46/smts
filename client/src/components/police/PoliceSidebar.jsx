import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BellRing,
  FileText,
  Store,
  Search,
  History,
  Shield,
  Settings,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function PoliceSidebar({ alertCount = 0 }) {
  const { user, logout } = useAuth();

  const links = [
    { to: '/police/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    {
      to: '/police/alerts',
      icon: BellRing,
      label: 'Live Alerts',
      badge: alertCount > 0 ? alertCount : null,
      badgeColor: 'bg-rose-500 text-white animate-pulse'
    },
    { to: '/police/stolen-reports', icon: FileText, label: 'Stolen Reports' },
    { to: '/police/shops', icon: Store, label: 'Registered Shops' },
    { to: '/police/search', icon: Search, label: 'Search Center' },
    { to: '/police/audit-logs', icon: History, label: 'Audit Trail' },
    { to: '/police/settings', icon: Settings, label: 'Profile & Security' },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between select-none shrink-0 min-h-screen text-slate-300">
      <div>
        {/* Top Header Logo */}
        <div className="h-16 flex items-center gap-3 px-5 border-b border-slate-800 bg-slate-950/50">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-cyan-600 to-teal-400 flex items-center justify-center text-slate-950 font-black shadow-md shadow-cyan-500/20">
            <Shield className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-wider text-white">SMTS POLICE</div>
            <div className="text-[10px] text-cyan-400 font-medium uppercase tracking-wider">
              Anti-Vehicle & Theft
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                      : 'hover:bg-slate-800/70 hover:text-white text-slate-400'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{link.label}</span>
                </div>
                {link.badge && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-bold shadow-sm ${link.badgeColor}`}
                  >
                    {link.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Officer Profile & Logout */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/40">
        <div className="p-2.5 rounded-lg bg-slate-800/60 mb-2">
          <div className="text-xs font-semibold text-white truncate">{user?.fullName || 'Police Officer'}</div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-0.5">
            <span className="capitalize">{user?.role?.replace('_', ' ')?.toLowerCase() || 'Officer'}</span>
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
          </div>
        </div>

        <button
          onClick={() => logout(false)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
