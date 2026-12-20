import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Smartphone,
  LayoutDashboard,
  ListFilter,
  Users,
  PlusCircle,
  LogOut,
  Moon,
  Sun,
  Globe
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

export default function ShopNavbar() {
  const { user, logout, isShopOwner } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLanguage, t } = useLanguage();

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand & Shop Info */}
        <div className="flex items-center gap-3">
          <Link to="/shop/dashboard" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-400 flex items-center justify-center text-slate-950 font-black shadow-md shadow-teal-500/20">
              <Smartphone className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white flex items-center gap-2">
                <span>SMTS</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-mono">
                  {t('shopPortal')}
                </span>
              </div>
              <div className="text-xs text-slate-400 truncate max-w-[200px] sm:max-w-xs">
                {user?.shop?.shopName || user?.fullName}
              </div>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 ml-6 text-sm">
            <NavLink
              to="/shop/dashboard"
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg font-medium transition ${
                  isActive ? 'bg-cyan-500/15 text-cyan-400' : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`
              }
            >
              {t('dashboard')}
            </NavLink>

            <NavLink
              to="/shop/entries"
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg font-medium transition ${
                  isActive ? 'bg-cyan-500/15 text-cyan-400' : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`
              }
            >
              {t('myEntries')}
            </NavLink>

            {isShopOwner && (
              <NavLink
                to="/shop/employees"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg font-medium transition ${
                    isActive ? 'bg-cyan-500/15 text-cyan-400' : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`
                }
              >
                {t('myEmployees')}
              </NavLink>
            )}
          </nav>
        </div>

        {/* Right: Quick New Entry Button + Tools */}
        <div className="flex items-center gap-2.5">
          {/* Big New Entry Button */}
          <Link
            to="/shop/entries/new"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/20 transition-transform active:scale-95"
          >
            <PlusCircle className="w-4 h-4 text-slate-950" />
            <span>{t('newEntry')}</span>
          </Link>

          {/* English / Urdu Toggle */}
          <button
            onClick={toggleLanguage}
            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-semibold text-slate-200 transition flex items-center gap-1.5"
            title="Toggle English / اردو"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>{lang === 'en' ? 'اردو' : 'EN'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Logout */}
          <button
            onClick={() => logout(false)}
            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
            title={t('logout')}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
