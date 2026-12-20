import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Smartphone,
  Calendar,
  Clock,
  PlusCircle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Store
} from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ShopDashboard() {
  const { t, lang } = useLanguage();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await api.get('/shop/stats');
      if (res.data?.success) {
        setData(res.data);
      }
    } catch (err) {
      toast.error('Failed to load shop statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center text-slate-400 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" />
          <span>{lang === 'ur' ? 'ڈیش بورڈ لوڈ ہو رہا ہے...' : 'Loading Shop Dashboard...'}</span>
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const recent = data?.recentEntries || [];
  const shop = data?.shop || {};

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-black text-white">{shop.shopName || user?.fullName}</h1>
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
              {shop.shopCode}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {t('statusActive')}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {shop.area ? `${shop.area}, ${shop.city}` : shop.city} &bull; Registered Mobile Retailer
          </p>
        </div>

        {/* Big New Entry Button */}
        <Link
          to="/shop/entries/new"
          className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-teal-500 to-cyan-400 hover:from-teal-400 hover:to-cyan-300 text-slate-950 font-black text-sm rounded-xl shadow-xl shadow-cyan-500/20 transition-transform active:scale-95"
        >
          <PlusCircle className="w-5 h-5 text-slate-950" />
          <span>{t('newEntry')}</span>
        </Link>
      </div>

      {/* 3 Large Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Today */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>{t('todayEntries')}</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-black text-white mt-3">{stats.todayCount || 0}</div>
          <div className="text-[11px] text-cyan-400 mt-1 font-medium">Logged today</div>
        </div>

        {/* This Month */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>{t('monthEntries')}</span>
            <Calendar className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-3xl font-black text-white mt-3">{stats.monthCount || 0}</div>
          <div className="text-[11px] text-teal-400 mt-1 font-medium">Current calendar month</div>
        </div>

        {/* Total */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>{t('totalEntries')}</span>
            <Smartphone className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white mt-3">{stats.totalCount || 0}</div>
          <div className="text-[11px] text-emerald-400 mt-1 font-medium">Lifetime shop registrations</div>
        </div>
      </div>

      {/* Recent Entries Table */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-white text-sm">{t('recentEntries')}</h3>
          <Link
            to="/shop/entries"
            className="text-xs font-semibold text-teal-400 hover:text-teal-300 flex items-center gap-1 transition"
          >
            <span>{t('myEntries')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Device Model</th>
                <th className="py-2.5 px-3">Primary IMEI</th>
                <th className="py-2.5 px-3">Citizen Name</th>
                <th className="py-2.5 px-3">Contact Phone</th>
                <th className="py-2.5 px-3">Registered By</th>
                <th className="py-2.5 px-3 text-right">Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {recent.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No recent entries. Click "New Mobile Registration" to log a device.
                  </td>
                </tr>
              ) : (
                recent.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-3">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-teal-300">
                        {entry.type.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-white">
                      {entry.brand} {entry.model}
                    </td>
                    <td className="py-3 px-3 font-mono text-cyan-300 text-[11px]">
                      {entry.imei1}
                    </td>
                    <td className="py-3 px-3 text-slate-200">{entry.personName}</td>
                    <td className="py-3 px-3 font-mono text-slate-400 text-[11px]">
                      {entry.personPhone}
                    </td>
                    <td className="py-3 px-3 text-slate-400">{entry.enteredBy || 'Staff'}</td>
                    <td className="py-3 px-3 text-slate-400 text-right text-[11px]">
                      {new Date(entry.createdAt).toLocaleDateString()}{' '}
                      {new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
