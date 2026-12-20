import React, { useState } from 'react';
import {
  Search,
  Smartphone,
  ShieldAlert,
  Store,
  Clock,
  User,
  Phone,
  FileText,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function PoliceSearchCenter() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim() || query.trim().length < 3) {
      toast.error('Search query must be at least 3 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.get(`/police/search?q=${encodeURIComponent(query.trim())}`);
      if (res.data?.success) {
        setResults(res.data.results);
        setSearched(true);
      }
    } catch (err) {
      toast.error('Search request failed.');
    } finally {
      setLoading(false);
    }
  };

  const devices = results?.devices || [];
  const stolenReports = results?.stolenReports || [];
  const transactions = results?.transactions || [];
  const shops = results?.shops || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Search className="w-5 h-5 text-cyan-400" />
          <span>Unified Police Forensic Search Center</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Perform cross-network queries by IMEI number, citizen CNIC, phone number, or FIR case number.
        </p>
      </div>

      {/* Main Search Input Box */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-500 absolute left-4 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter 15-digit IMEI, CNIC (e.g. 42101-...), Phone (0300-...), or FIR #..."
              className="w-full pl-12 pr-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-slate-950 font-bold text-sm rounded-xl shadow-lg transition disabled:opacity-50"
          >
            {loading ? 'Scanning Records...' : 'Execute Search'}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-3 text-[11px] text-slate-400">
          <span className="font-semibold text-slate-300">Quick Test Searches:</span>
          <button
            type="button"
            onClick={() => setQuery('863452041234567')}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 font-mono text-cyan-400 transition"
          >
            IMEI: 863452041234567
          </button>
          <button
            type="button"
            onClick={() => setQuery('FIR-2026-KHI-9999')}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 font-mono text-rose-400 transition"
          >
            FIR: FIR-2026-KHI-9999
          </button>
          <button
            type="button"
            onClick={() => setQuery('Saddar Star')}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
          >
            Shop: Saddar Star
          </button>
        </div>
      </div>

      {/* Results Section */}
      {searched && (
        <div className="space-y-6">
          {/* Summary Banner */}
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>
              Search query <span className="font-bold text-white">"{query}"</span> returned{' '}
              <span className="text-cyan-400 font-semibold">{devices.length}</span> devices,{' '}
              <span className="text-rose-400 font-semibold">{stolenReports.length}</span> stolen reports,{' '}
              <span className="text-teal-400 font-semibold">{transactions.length}</span> transactions, and{' '}
              <span className="text-amber-400 font-semibold">{shops.length}</span> shops.
            </span>
          </div>

          {/* Stolen Reports Match Card */}
          {stolenReports.length > 0 && (
            <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-3">
              <div className="flex items-center gap-2 font-bold text-rose-400 text-sm">
                <ShieldAlert className="w-4 h-4" />
                <span>Active Stolen Mobile FIR Record(s)</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {stolenReports.map((report) => (
                  <div
                    key={report.id}
                    className="p-3.5 bg-slate-900 border border-rose-500/20 rounded-xl space-y-1.5"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-bold text-rose-400 text-sm">
                        {report.firNumber}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-rose-500 text-white text-[10px] font-bold">
                        {report.status}
                      </span>
                    </div>
                    <div className="text-white font-medium">
                      {report.brand} {report.model}
                    </div>
                    <div className="font-mono text-cyan-300 text-[11px]">IMEI: {report.imei1}</div>
                    <div className="text-slate-400 text-[11px]">
                      {report.policeStation} &bull; {report.city}
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      Owner: {report.ownerName} ({report.ownerPhone})
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Device Cross-Shop History Timeline */}
          {devices.length > 0 && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 font-bold text-white text-sm">
                <Smartphone className="w-4 h-4 text-cyan-400" />
                <span>Device Footprint & Retailer Chain of Custody</span>
              </div>

              {devices.map((device) => (
                <div
                  key={device.id}
                  className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-white text-base">
                        {device.brand} {device.model}
                      </h4>
                      <div className="font-mono text-cyan-400 text-xs">IMEI 1: {device.imei1}</div>
                      {device.imei2 && (
                        <div className="font-mono text-slate-400 text-xs">IMEI 2: {device.imei2}</div>
                      )}
                    </div>
                    <span className="text-[11px] px-2.5 py-1 rounded bg-slate-800 text-slate-300 font-mono">
                      {device.transactions?.length || 0} recorded movements
                    </span>
                  </div>

                  {/* Transactions timeline */}
                  <div className="border-l-2 border-cyan-500/30 pl-4 ml-2 space-y-3 text-xs pt-1">
                    {device.transactions?.map((tx) => (
                      <div key={tx.id} className="relative space-y-1">
                        <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-cyan-400" />
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white uppercase text-[11px]">
                            {tx.type.replace(/_/g, ' ')}
                          </span>
                          <span className="text-slate-400 text-[11px]">
                            {new Date(tx.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-slate-300">
                          Retailer: <span className="font-semibold text-cyan-300">{tx.shop?.shopName}</span> ({tx.shop?.city})
                        </div>
                        <div className="text-slate-400 text-[11px]">
                          Citizen: {tx.personName} &bull; Phone: {tx.personPhone}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Additional Transactions */}
          {transactions.length > 0 && devices.length === 0 && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="font-bold text-white text-sm">Matching Transactions</div>
              <div className="space-y-2 text-xs">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center"
                  >
                    <div>
                      <div className="font-bold text-white">
                        {tx.device?.brand} {tx.device?.model}
                      </div>
                      <div className="font-mono text-cyan-300 text-[11px]">IMEI: {tx.device?.imei1}</div>
                      <div className="text-slate-400 text-[11px]">
                        Citizen: {tx.personName} ({tx.personPhone})
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white font-medium">{tx.shop?.shopName}</div>
                      <div className="text-slate-400 text-[11px]">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {devices.length === 0 && stolenReports.length === 0 && transactions.length === 0 && shops.length === 0 && (
            <div className="p-12 text-center text-slate-500 bg-slate-900 border border-slate-800 rounded-2xl">
              No surveillance or FIR matches found for query "{query}".
            </div>
          )}
        </div>
      )}
    </div>
  );
}
