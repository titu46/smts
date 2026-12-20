import React, { useState } from 'react';
import { X, Store, KeyRound, Copy, Check, Printer, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function RegisterShopModal({ onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    shopName: '',
    ownerName: '',
    ownerCnic: '',
    phone: '',
    city: 'Karachi',
    area: '',
    address: '',
    licenseNo: '',
    customUsername: '',
    customPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/police/shops', formData);
      if (res.data?.success) {
        toast.success(`Shop ${res.data.shop.shopName} registered!`);
        setCreatedCredentials({
          shop: res.data.shop,
          credentials: res.data.credentials
        });
        if (onSuccess) onSuccess(res.data.shop);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register shop account.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCredentials = () => {
    if (!createdCredentials) return;
    const text = `SMTS SHOP CREDENTIALS\nShop: ${createdCredentials.shop.shopName} (${createdCredentials.shop.shopCode})\nPortal: http://localhost:5173/shop/login\nUsername: ${createdCredentials.credentials.username}\nTemporary Password: ${createdCredentials.credentials.temporaryPassword}\n\nNote: Change password immediately on first login.`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Credentials copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrintSlip = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl text-slate-100 shadow-2xl overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/20 text-cyan-400 rounded-lg">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">
                {createdCredentials ? 'Shop Account Credentials' : 'Register New Mobile Shop'}
              </h3>
              <p className="text-xs text-slate-400">
                {createdCredentials
                  ? 'Print or securely share temporary login credentials with the shopkeeper'
                  : 'Enrolls shop into SMTS police tracking surveillance network'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Credentials Slip View (Shown after creation) */}
        {createdCredentials ? (
          <div className="p-6 space-y-5 text-xs">
            <div className="p-5 bg-gradient-to-br from-slate-950 to-slate-900 border-2 border-cyan-500/40 rounded-xl space-y-4 print:border-black print:text-black">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-cyan-400" />
                  <span className="font-bold text-white uppercase tracking-wider text-sm">
                    SMTS Official Registration Slip
                  </span>
                </div>
                <span className="font-mono text-cyan-400 font-bold bg-cyan-950/60 px-2.5 py-1 rounded border border-cyan-800">
                  {createdCredentials.shop.shopCode}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400">Shop Name:</span>
                  <div className="font-bold text-white text-sm">{createdCredentials.shop.shopName}</div>
                </div>
                <div>
                  <span className="text-slate-400">City / Jurisdiction:</span>
                  <div className="text-white font-medium">{createdCredentials.shop.city}</div>
                </div>
                <div>
                  <span className="text-slate-400">Owner Name:</span>
                  <div className="text-white font-medium">{createdCredentials.shop.ownerName}</div>
                </div>
                <div>
                  <span className="text-slate-400">Shop License #:</span>
                  <div className="font-mono text-white">{createdCredentials.shop.licenseNo}</div>
                </div>
              </div>

              <div className="p-4 bg-slate-900 rounded-lg border border-cyan-500/20 space-y-2">
                <div className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider">
                  Initial Portal Login Credentials
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400">Portal URL:</span>
                    <div className="font-mono text-slate-300">/shop/login</div>
                  </div>
                  <div>
                    <span className="text-slate-400">Assigned Username:</span>
                    <div className="font-mono font-bold text-white text-sm">
                      {createdCredentials.credentials.username}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400">Temporary Password:</span>
                    <div className="font-mono font-bold text-emerald-400 text-sm bg-slate-950 p-2 rounded border border-slate-800 tracking-wider">
                      {createdCredentials.credentials.temporaryPassword}
                    </div>
                  </div>
                </div>
                <div className="text-[10px] text-amber-400 font-medium pt-1">
                  * Note: The shopkeeper will be forced to change this password on first login.
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-between items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handlePrintSlip}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium transition flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>Print Credentials Slip</span>
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopyCredentials}
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-semibold shadow transition flex items-center gap-2"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied!' : 'Copy Credentials'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Registration Input Form */
          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Shop Name *</label>
                <input
                  type="text"
                  name="shopName"
                  placeholder="e.g. Al-Rehman Mobiles"
                  required
                  value={formData.shopName}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Owner Full Name *</label>
                <input
                  type="text"
                  name="ownerName"
                  placeholder="e.g. Tariq Mehmood"
                  required
                  value={formData.ownerName}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Owner CNIC (13 Digits) *
                </label>
                <input
                  type="text"
                  name="ownerCnic"
                  placeholder="42101-1234567-1"
                  required
                  value={formData.ownerCnic}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Owner Contact Phone *</label>
                <input
                  type="text"
                  name="phone"
                  placeholder="0300-1234567"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">City *</label>
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                >
                  <option value="Karachi">Karachi</option>
                  <option value="Lahore">Lahore</option>
                  <option value="Islamabad">Islamabad</option>
                  <option value="Rawalpindi">Rawalpindi</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Sukkur">Sukkur</option>
                  <option value="Jamshoro">Jamshoro</option>
                  <option value="Faisalabad">Faisalabad</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Area / Market *</label>
                <input
                  type="text"
                  name="area"
                  placeholder="e.g. Saddar Mobile Market"
                  required
                  value={formData.area}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-medium mb-1">Physical Address *</label>
                <input
                  type="text"
                  name="address"
                  placeholder="Shop number, floor, road address..."
                  required
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-medium mb-1">
                  Trade / Police Verification License No. *
                </label>
                <input
                  type="text"
                  name="licenseNo"
                  placeholder="e.g. LIC-PK-2026-9042"
                  required
                  value={formData.licenseNo}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Optional Custom Credentials */}
            <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2">
              <div className="font-semibold text-slate-300 text-[11px] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                <span>Account Credentials (Leave blank to auto-generate)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  name="customUsername"
                  placeholder="Auto-assigned if left blank"
                  value={formData.customUsername}
                  onChange={handleChange}
                  className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                />
                <input
                  type="text"
                  name="customPassword"
                  placeholder="Random 10-char generated if blank"
                  value={formData.customPassword}
                  onChange={handleChange}
                  className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-lg font-semibold shadow-lg transition"
              >
                {loading ? 'Creating Shop...' : 'Register Shop & Generate Login'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
