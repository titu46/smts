import React, { useState, useEffect } from 'react';
import {
  Store,
  PlusCircle,
  Search,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
  Ban,
  PauseCircle,
  CheckCircle,
  Eye,
  X,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import api from '../services/api';
import RegisterShopModal from '../components/police/RegisterShopModal';
import toast from 'react-hot-toast';

export default function PoliceShops() {
  const [shops, setShops] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  // Reset Password State
  const [resetModalShop, setResetModalShop] = useState(null);
  const [newPasswordResult, setNewPasswordResult] = useState(null);
  const [resetLoading, setResetLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // View Shop Entries State
  const [viewShopEntries, setViewShopEntries] = useState(null);
  const [shopEntriesList, setShopEntriesList] = useState([]);
  const [loadingEntries, setLoadingEntries] = useState(false);

  const fetchShops = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 15,
        ...(statusFilter && { status: statusFilter }),
        ...(searchTerm && { search: searchTerm })
      };
      const res = await api.get('/police/shops', { params });
      if (res.data?.success) {
        setShops(res.data.shops);
        setTotal(res.data.pagination.total);
        setTotalPages(res.data.pagination.totalPages);
      }
    } catch (err) {
      toast.error('Failed to load registered shops.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShops();
  }, [page, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchShops();
  };

  const handleStatusChange = async (shopId, newStatus) => {
    try {
      const res = await api.patch(`/police/shops/${shopId}/status`, { status: newStatus });
      if (res.data?.success) {
        toast.success(`Shop status changed to ${newStatus}`);
        setShops((prev) =>
          prev.map((s) => (s.id === shopId ? { ...s, status: newStatus } : s))
        );
      }
    } catch (err) {
      toast.error('Failed to change shop status.');
    }
  };

  const handleConfirmResetPassword = async () => {
    if (!resetModalShop) return;
    setResetLoading(true);
    try {
      const res = await api.post(`/police/shops/${resetModalShop.id}/reset-password`, {});
      if (res.data?.success) {
        setNewPasswordResult(res.data.credentials);
        toast.success('Password reset successfully.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password reset failed.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleViewEntries = async (shop) => {
    setViewShopEntries(shop);
    setLoadingEntries(true);
    try {
      const res = await api.get(`/police/search?q=${shop.shopCode}`);
      if (res.data?.success) {
        // Find shop in search results
        const targetShop = res.data.results.shops.find((s) => s.id === shop.id);
        // Or search transactions for this shop
        const allTransactions = await api.get(`/police/search?q=${shop.shopName}`);
        setShopEntriesList(allTransactions.data?.results?.transactions || []);
      }
    } catch (err) {
      toast.error('Failed to fetch shop entries.');
    } finally {
      setLoadingEntries(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Store className="w-5 h-5 text-cyan-400" />
            <span>Enrolled Mobile Retailers & Surveillance Network</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Supervise registered mobile phone shops, issue credentials, and manage compliance.
          </p>
        </div>

        <button
          onClick={() => setShowRegisterModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 rounded-xl text-xs font-bold shadow-lg shadow-cyan-500/20 transition"
        >
          <PlusCircle className="w-4 h-4 text-slate-950" />
          <span>Register New Shop</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search Shop Name, Code, Owner, License..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
          />
        </form>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="text-slate-400 font-medium">Status:</span>
          {['', 'ACTIVE', 'SUSPENDED', 'BLOCKED'].map((st) => (
            <button
              key={st}
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                statusFilter === st
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {st === '' ? 'ALL' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Shops Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Shop Name</th>
                <th className="py-3 px-4">Owner & Contact</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">License #</th>
                <th className="py-3 px-4">Logged / Alerts</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                      <span>Loading shop directory...</span>
                    </div>
                  </td>
                </tr>
              ) : shops.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No shops found.
                  </td>
                </tr>
              ) : (
                shops.map((shop) => (
                  <tr key={shop.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4 font-mono font-bold text-cyan-400">
                      {shop.shopCode}
                    </td>

                    <td className="py-3 px-4 text-white font-semibold">
                      {shop.shopName}
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      <div className="text-white font-medium">{shop.ownerName}</div>
                      <div className="font-mono text-slate-400 text-[11px]">{shop.phone}</div>
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      <div>{shop.city}</div>
                      <div className="text-[11px] text-slate-400">{shop.area}</div>
                    </td>

                    <td className="py-3 px-4 font-mono text-slate-300 text-[11px]">
                      {shop.licenseNo}
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      <span className="text-white font-bold">{shop._count?.transactions || 0}</span> entries
                      {shop._count?.alerts > 0 && (
                        <span className="ml-2 font-bold text-rose-400">
                          ({shop._count.alerts} hits)
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <select
                        value={shop.status}
                        onChange={(e) => handleStatusChange(shop.id, e.target.value)}
                        className={`text-[11px] font-bold px-2 py-1 rounded border focus:outline-none ${
                          shop.status === 'ACTIVE'
                            ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400'
                            : shop.status === 'SUSPENDED'
                            ? 'bg-amber-950/60 border-amber-500/40 text-amber-400'
                            : 'bg-rose-950/60 border-rose-500/40 text-rose-400'
                        }`}
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="SUSPENDED">SUSPENDED</option>
                        <option value="BLOCKED">BLOCKED</option>
                      </select>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleViewEntries(shop)}
                          title="View Shop Records"
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setResetModalShop(shop);
                            setNewPasswordResult(null);
                          }}
                          title="Reset Password"
                          className="p-1.5 bg-slate-800 hover:bg-cyan-500/20 text-cyan-400 rounded-lg transition"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
              Showing {shops.length} of {total} shops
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

      {/* Password Reset Modal */}
      {resetModalShop && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md text-slate-100 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 font-bold text-white text-sm">
                <KeyRound className="w-4 h-4 text-cyan-400" />
                <span>Reset Shop Password</span>
              </div>
              <button
                onClick={() => setResetModalShop(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {newPasswordResult ? (
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-xl space-y-2">
                  <div className="font-semibold text-emerald-400">New Temporary Password Generated</div>
                  <div className="font-mono text-xs text-slate-300">
                    Username: <span className="font-bold text-white">{newPasswordResult.username}</span>
                  </div>
                  <div className="font-mono text-sm font-bold text-emerald-300 bg-slate-950 p-2.5 rounded border border-slate-800">
                    {newPasswordResult.temporaryPassword}
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `Username: ${newPasswordResult.username}\nPassword: ${newPasswordResult.temporaryPassword}`
                      );
                      setCopied(true);
                      toast.success('Copied!');
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    onClick={() => setResetModalShop(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <p className="text-slate-300">
                  Reset the owner password for{' '}
                  <span className="font-bold text-white">{resetModalShop.shopName}</span> (
                  {resetModalShop.shopCode}). A temporary strong password will be created, and the
                  shopkeeper will be required to change it on next login.
                </p>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setResetModalShop(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmResetPassword}
                    disabled={resetLoading}
                    className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-semibold shadow transition"
                  >
                    {resetLoading ? 'Resetting...' : 'Generate New Password'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Shop Entries Drawer / Modal */}
      {viewShopEntries && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-xl bg-slate-900 border-l border-slate-800 text-slate-100 h-full overflow-y-auto flex flex-col p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base">{viewShopEntries.shopName}</h3>
                <div className="text-xs text-slate-400 font-mono">{viewShopEntries.shopCode}</div>
              </div>
              <button
                onClick={() => setViewShopEntries(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="font-semibold text-slate-300">Logged Devices History:</div>
              {loadingEntries ? (
                <div className="py-12 text-center text-slate-400">Loading entries...</div>
              ) : shopEntriesList.length === 0 ? (
                <div className="p-4 bg-slate-950 rounded-xl text-center text-slate-500">
                  No records found for this retailer.
                </div>
              ) : (
                shopEntriesList.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white">
                        {entry.device?.brand} {entry.device?.model}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-cyan-400 uppercase font-mono">
                        {entry.type?.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="font-mono text-cyan-300 text-[11px]">
                      IMEI: {entry.device?.imei1}
                    </div>
                    <div className="text-[11px] text-slate-400 flex justify-between">
                      <span>Citizen: {entry.personName}</span>
                      <span>{new Date(entry.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {showRegisterModal && (
        <RegisterShopModal
          onClose={() => setShowRegisterModal(false)}
          onSuccess={() => fetchShops()}
        />
      )}
    </div>
  );
}
