import React, { useState, useEffect } from 'react';
import {
  BellRing,
  AlertTriangle,
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle2,
  Clock,
  Shield,
  Smartphone,
  Store,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import api from '../services/api';
import AlertDetailDrawer from '../components/police/AlertDetailDrawer';
import { getSocket } from '../services/socket';
import toast from 'react-hot-toast';

export default function PoliceAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 15,
        ...(statusFilter && { status: statusFilter }),
        ...(severityFilter && { severity: severityFilter }),
        ...(searchTerm && { search: searchTerm })
      };
      const res = await api.get('/police/alerts', { params });
      if (res.data?.success) {
        setAlerts(res.data.alerts);
        setTotal(res.data.pagination.total);
        setTotalPages(res.data.pagination.totalPages);
      }
    } catch (err) {
      toast.error('Failed to load alerts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [page, statusFilter, severityFilter]);

  // Real-time socket updates
  useEffect(() => {
    const socket = getSocket();

    function onNewAlert(data) {
      // Add new incoming alert to top of table
      setAlerts((prev) => [data, ...prev]);
      setTotal((prev) => prev + 1);
    }

    function onAlertUpdated(data) {
      setAlerts((prev) =>
        prev.map((a) => (a.id === data.id ? { ...a, status: data.status, policeNotes: data.policeNotes } : a))
      );
      if (selectedAlert && selectedAlert.id === data.id) {
        setSelectedAlert((prev) => ({ ...prev, status: data.status, policeNotes: data.policeNotes }));
      }
    }

    socket.on('new-alert', onNewAlert);
    socket.on('alert-updated', onAlertUpdated);

    return () => {
      socket.off('new-alert', onNewAlert);
      socket.off('alert-updated', onAlertUpdated);
    };
  }, [selectedAlert]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchAlerts();
  };

  const handleExportCsv = async () => {
    try {
      const res = await api.get('/police/export/alerts', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'smts_police_alerts.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Alerts CSV downloaded.');
    } catch (err) {
      toast.error('CSV export failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <BellRing className="w-5 h-5 text-rose-500" />
            <span>Live Alerts & Stolen Mobile Hits</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time silent notifications triggered when registered shops log stolen devices.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition"
        >
          <Download className="w-4 h-4 text-cyan-400" />
          <span>Export Alerts CSV</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search FIR, Shop, IMEI, Citizen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
          />
        </form>

        {/* Status Filter Badges */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <span className="text-slate-400 font-medium">Status:</span>
          {['', 'NEW', 'INVESTIGATING', 'RECOVERED', 'FALSE_ALARM'].map((st) => (
            <button
              key={st}
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                statusFilter === st
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {st === '' ? 'ALL' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Device Details</th>
                <th className="py-3 px-4">FIR Number</th>
                <th className="py-3 px-4">Shop Location</th>
                <th className="py-3 px-4">Citizen Logged</th>
                <th className="py-3 px-4">Trigger Time</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                      <span>Fetching alert dispatches...</span>
                    </div>
                  </td>
                </tr>
              ) : alerts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No matching alerts found.
                  </td>
                </tr>
              ) : (
                alerts.map((alert) => (
                  <tr
                    key={alert.id}
                    className="hover:bg-slate-800/50 transition cursor-pointer"
                    onClick={() => setSelectedAlert(alert)}
                  >
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded text-[10px] ${
                          alert.severity === 'HIGH'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        <AlertTriangle className="w-3 h-3" />
                        <span>{alert.severity}</span>
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          alert.status === 'NEW'
                            ? 'bg-rose-500 text-white'
                            : alert.status === 'INVESTIGATING'
                            ? 'bg-amber-500 text-slate-950'
                            : alert.status === 'RECOVERED'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {alert.status}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">
                        {alert.device?.brand} {alert.device?.model}
                      </div>
                      <div className="font-mono text-cyan-400 text-[11px]">
                        IMEI: {alert.device?.imei1}
                      </div>
                    </td>

                    <td className="py-3 px-4 font-mono font-semibold text-rose-300">
                      {alert.stolenReport?.firNumber || (
                        <span className="text-slate-500 font-sans text-[11px]">Suspicious Flag</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      <div className="font-medium text-white">{alert.shop?.shopName}</div>
                      <div className="text-[11px] text-slate-400">
                        {alert.shop?.city} &bull; {alert.shop?.area}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      <div>{alert.person?.name || 'N/A'}</div>
                      <div className="font-mono text-slate-400 text-[11px]">{alert.person?.phone}</div>
                    </td>

                    <td className="py-3 px-4 text-slate-400 text-[11px]">
                      <div>{new Date(alert.createdAt).toLocaleDateString()}</div>
                      <div>{new Date(alert.createdAt).toLocaleTimeString()}</div>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAlert(alert);
                        }}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-cyan-600 hover:text-white text-cyan-300 border border-slate-700 rounded-lg text-xs font-semibold transition"
                      >
                        Review Hit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>
              Showing {alerts.length} of {total} alerts
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Alert Detail Drawer */}
      {selectedAlert && (
        <AlertDetailDrawer
          alert={selectedAlert}
          onClose={() => setSelectedAlert(null)}
          onUpdate={(updated) => {
            setAlerts((prev) => prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a)));
          }}
        />
      )}
    </div>
  );
}
