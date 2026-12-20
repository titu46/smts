import React, { useState, useEffect } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Store,
  Smartphone,
  ShieldAlert,
  BellRing,
  CheckCircle2,
  TrendingUp,
  MapPin,
  PlusCircle,
  ArrowRight,
  Radio
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import api from '../services/api';
import NewStolenReportModal from '../components/police/NewStolenReportModal';
import RegisterShopModal from '../components/police/RegisterShopModal';

export default function PoliceDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showStolenModal, setShowStolenModal] = useState(false);
  const [showShopModal, setShowShopModal] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await api.get('/police/stats');
      if (res.data?.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load stats:', err);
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
          <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          <span>Loading Police Intelligence Dashboard...</span>
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const charts = data?.charts || {};
  const recentAlerts = data?.recentAlerts || [];

  return (
    <div className="space-y-6">
      {/* Top Welcome & Actions Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white">Police Command & Surveillance Center</h1>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live Telemetry
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time automated tracking across registered mobile shops, FIR registries, and recovery logs.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowStolenModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold shadow-lg transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>File Stolen Mobile</span>
          </button>

          <button
            onClick={() => setShowShopModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 rounded-xl text-xs font-semibold transition"
          >
            <Store className="w-4 h-4" />
            <span>Register New Shop</span>
          </button>
        </div>
      </div>

      {/* 5 KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Card 1 */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Enrolled Shops</span>
            <Store className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">{stats.totalShops || 0}</div>
          <div className="text-[10px] text-cyan-400 mt-0.5 font-medium">Licensed Retailers</div>
        </div>

        {/* Card 2 */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Citizen Entries</span>
            <Smartphone className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">{stats.totalEntries || 0}</div>
          <div className="text-[10px] text-teal-400 mt-0.5 font-medium">Logged Mobile Devices</div>
        </div>

        {/* Card 3 */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Active Stolen FIRs</span>
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">{stats.activeStolenReports || 0}</div>
          <div className="text-[10px] text-amber-400 mt-0.5 font-medium">Under Investigation</div>
        </div>

        {/* Card 4 */}
        <div className="p-4 rounded-xl bg-slate-900 border border-rose-500/30 shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-rose-500/10 rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between text-rose-300 text-xs font-medium">
            <span>Active Hits</span>
            <BellRing className="w-4 h-4 text-rose-500 animate-pulse" />
          </div>
          <div className="text-2xl font-black text-rose-400 mt-2">{stats.newAlertsCount || 0}</div>
          <div className="text-[10px] text-rose-400 mt-0.5 font-bold uppercase">Pending Response</div>
        </div>

        {/* Card 5 */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Recovered Mobiles</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-2">{stats.recoveredAlertsCount || 0}</div>
          <div className="text-[10px] text-emerald-400 mt-0.5 font-medium">Returned to Citizens</div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: 30-Day Activity */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <span>Shop Registration Volume (Last 30 Days)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Daily IMEI registrations across all licensed shops</p>
            </div>
          </div>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.entriesChart || []}>
                <defs>
                  <linearGradient id="colorEntries" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#fff'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="entries"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorEntries)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Alerts by City */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-teal-400" />
                <span>Police Alerts by City / Jurisdiction</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Distribution of stolen hits and suspicious incidents</p>
            </div>
          </div>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.alertsByCityChart || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="city" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#fff'
                  }}
                />
                <Bar dataKey="count" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Live Alerts Feed Table Preview */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-rose-500 animate-pulse" />
            <h3 className="text-sm font-bold text-white">Recent High Severity Alerts & Incidents</h3>
          </div>
          <Link
            to="/police/alerts"
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition"
          >
            <span>View All Live Alerts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Severity</th>
                <th className="py-2.5 px-3">Device</th>
                <th className="py-2.5 px-3">Shop Location</th>
                <th className="py-2.5 px-3">FIR Number</th>
                <th className="py-2.5 px-3">Trigger Time</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {recentAlerts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    No active alerts recorded.
                  </td>
                </tr>
              ) : (
                recentAlerts.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          a.status === 'NEW'
                            ? 'bg-rose-500 text-white'
                            : a.status === 'INVESTIGATING'
                            ? 'bg-amber-500 text-slate-950'
                            : a.status === 'RECOVERED'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-rose-400">{a.severity}</td>
                    <td className="py-3 px-3 font-medium text-white">{a.device}</td>
                    <td className="py-3 px-3 text-slate-300">
                      {a.shopName} ({a.city})
                    </td>
                    <td className="py-3 px-3 font-mono text-cyan-300">{a.firNumber}</td>
                    <td className="py-3 px-3 text-slate-400">
                      {new Date(a.createdAt).toLocaleTimeString()}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Link
                        to="/police/alerts"
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded text-[11px] font-semibold transition"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {showStolenModal && (
        <NewStolenReportModal
          onClose={() => setShowStolenModal(false)}
          onSuccess={() => fetchStats()}
        />
      )}

      {showShopModal && (
        <RegisterShopModal
          onClose={() => setShowShopModal(false)}
          onSuccess={() => fetchStats()}
        />
      )}
    </div>
  );
}
