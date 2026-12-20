import React, { useState, useEffect } from 'react';
import {
  FileText,
  PlusCircle,
  Search,
  Download,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Smartphone,
  Eye,
  Lock
} from 'lucide-react';
import api from '../services/api';
import NewStolenReportModal from '../components/police/NewStolenReportModal';
import toast from 'react-hot-toast';

export default function PoliceStolenReports() {
  const [reports, setReports] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 15,
        ...(statusFilter && { status: statusFilter }),
        ...(searchTerm && { search: searchTerm })
      };
      const res = await api.get('/police/stolen-reports', { params });
      if (res.data?.success) {
        setReports(res.data.reports);
        setTotal(res.data.pagination.total);
        setTotalPages(res.data.pagination.totalPages);
      }
    } catch (err) {
      toast.error('Failed to load stolen reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [page, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchReports();
  };

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      const res = await api.patch(`/police/stolen-reports/${reportId}`, { status: newStatus });
      if (res.data?.success) {
        toast.success(`FIR status updated to ${newStatus}`);
        setReports((prev) =>
          prev.map((r) => (r.id === reportId ? { ...r, status: newStatus } : r))
        );
      }
    } catch (err) {
      toast.error('Failed to update status.');
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await api.get('/police/export/reports', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'smts_stolen_reports.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Stolen reports CSV downloaded.');
    } catch (err) {
      toast.error('Export failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-rose-500" />
            <span>Stolen Mobile FIR Registry</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Central repository of citizen FIR complaints and blacklisted mobile IMEIs.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-rose-600/20 transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Record Stolen Mobile FIR</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search FIR, IMEI, Owner, Station..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
          />
        </form>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="text-slate-400 font-medium">Status:</span>
          {['', 'ACTIVE', 'RECOVERED', 'CLOSED'].map((st) => (
            <button
              key={st}
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                statusFilter === st
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {st === '' ? 'ALL' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Reports Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">FIR Number</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Device Info</th>
                <th className="py-3 px-4">Primary IMEI 1</th>
                <th className="py-3 px-4">Police Station / City</th>
                <th className="py-3 px-4">Complainant</th>
                <th className="py-3 px-4">Date Stolen</th>
                <th className="py-3 px-4 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
                      <span>Loading police FIR registry...</span>
                    </div>
                  </td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No stolen reports found.
                  </td>
                </tr>
              ) : (
                reports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4 font-mono font-bold text-rose-400">
                      {report.firNumber}
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          report.status === 'ACTIVE'
                            ? 'bg-rose-500 text-white animate-pulse'
                            : report.status === 'RECOVERED'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {report.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-white font-medium">
                      {report.brand} {report.model}
                    </td>

                    <td className="py-3 px-4 font-mono text-cyan-300 text-[11px]">
                      {report.imei1}
                      {report.imei2 && (
                        <div className="text-slate-400 text-[10px]">IMEI2: {report.imei2}</div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      <div>{report.policeStation}</div>
                      <div className="text-[11px] text-slate-400">{report.city}</div>
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      <div className="font-medium text-white">{report.ownerName}</div>
                      <div className="font-mono text-slate-400 text-[11px]">{report.ownerPhone}</div>
                    </td>

                    <td className="py-3 px-4 text-slate-400 text-[11px]">
                      {new Date(report.dateStolen).toLocaleDateString()}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <select
                        value={report.status}
                        onChange={(e) => handleStatusChange(report.id, e.target.value)}
                        className="px-2.5 py-1 bg-slate-800 border border-slate-700 text-slate-200 rounded text-xs focus:outline-none focus:border-cyan-500"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="RECOVERED">RECOVERED</option>
                        <option value="CLOSED">CLOSED</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>
              Showing {reports.length} of {total} stolen reports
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

      {showAddModal && (
        <NewStolenReportModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => fetchReports()}
        />
      )}
    </div>
  );
}
