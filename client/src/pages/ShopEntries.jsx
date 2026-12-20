import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Search,
  Filter,
  PlusCircle,
  Calendar,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import toast from 'react-hot-toast';

export default function ShopEntries() {
  const { t, lang } = useLanguage();
  const [entries, setEntries] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 15,
        ...(typeFilter && { type: typeFilter }),
        ...(searchTerm && { search: searchTerm })
      };
      const res = await api.get('/shop/entries', { params });
      if (res.data?.success) {
        setEntries(res.data.entries);
        setTotal(res.data.pagination.total);
        setTotalPages(res.data.pagination.totalPages);
      }
    } catch (err) {
      toast.error('Failed to load registered mobile entries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [page, typeFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchEntries();
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-teal-400" />
            <span>{t('myEntries')}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete verified ledger of mobiles logged at your shop location.
          </p>
        </div>

        <Link
          to="/shop/entries/new"
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-400 hover:from-teal-400 hover:to-cyan-300 text-slate-950 rounded-xl text-xs font-black shadow-lg shadow-teal-500/20 transition"
        >
          <PlusCircle className="w-4 h-4 text-slate-950" />
          <span>{t('newEntry')}</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-400 text-xs"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <span className="text-slate-400 font-medium">{t('typeLabel')}:</span>
          {[
            { id: '', label: 'ALL' },
            { id: 'BUY_FROM_PERSON', label: 'Buy' },
            { id: 'SELL_TO_PERSON', label: 'Sell' },
            { id: 'NEW_STOCK', label: 'Stock' },
            { id: 'REPAIR_RECEIVED', label: 'Repair' }
          ].map((typeItem) => (
            <button
              key={typeItem.id}
              onClick={() => {
                setTypeFilter(typeItem.id);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                typeFilter === typeItem.id
                  ? 'bg-teal-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {typeItem.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Transaction</th>
                <th className="py-3 px-4">Device Model</th>
                <th className="py-3 px-4">Primary IMEI</th>
                <th className="py-3 px-4">Citizen Name</th>
                <th className="py-3 px-4">Protected CNIC</th>
                <th className="py-3 px-4">Phone Number</th>
                <th className="py-3 px-4">Price (PKR)</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" />
                      <span>Loading registration ledger...</span>
                    </div>
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No matching registrations found.
                  </td>
                </tr>
              ) : (
                entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-teal-300">
                        {entry.type.replace(/_/g, ' ')}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-semibold text-white">
                      {entry.device?.brand} {entry.device?.model}
                    </td>

                    <td className="py-3 px-4 font-mono font-bold text-cyan-300 text-[11px]">
                      {entry.device?.imei1}
                      {entry.device?.imei2 && (
                        <div className="text-[10px] text-slate-400 font-normal">
                          IMEI 2: {entry.device.imei2}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-slate-200">{entry.personName}</td>

                    <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                      {entry.personCnicMasked}
                    </td>

                    <td className="py-3 px-4 font-mono text-slate-300 text-[11px]">
                      {entry.personPhone}
                    </td>

                    <td className="py-3 px-4 text-slate-300 font-mono">
                      {entry.price ? `Rs. ${entry.price.toLocaleString()}` : '&mdash;'}
                    </td>

                    <td className="py-3 px-4 text-slate-400 text-right text-[11px]">
                      {new Date(entry.createdAt).toLocaleDateString()}{' '}
                      {new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
              Showing {entries.length} of {total} registered mobiles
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
    </div>
  );
}
