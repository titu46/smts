import React, { useState } from 'react';
import { X, ShieldAlert, CheckCircle, AlertCircle } from 'lucide-react';
import { validateImei } from '../../utils/luhn';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function NewStolenReportModal({ onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    imei1: '',
    imei2: '',
    brand: 'Samsung',
    model: '',
    ownerName: '',
    ownerPhone: '',
    ownerCnic: '',
    firNumber: '',
    policeStation: 'Saddar Police Station',
    city: 'Karachi',
    dateStolen: new Date().toISOString().slice(0, 10)
  });

  const [loading, setLoading] = useState(false);

  const imeiValidation = validateImei(formData.imei1);
  const imei2Validation = formData.imei2 ? validateImei(formData.imei2) : null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!imeiValidation.isValid) {
      toast.error('Primary IMEI is invalid (must be 15 digits passing Luhn checksum).');
      return;
    }

    if (formData.imei2 && imei2Validation && !imei2Validation.isValid) {
      toast.error('Secondary IMEI is invalid.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/police/stolen-reports', formData);
      if (res.data?.success) {
        toast.success(`Stolen report registered under FIR #${res.data.report.firNumber}`);
        if (onSuccess) onSuccess(res.data.report);
        onClose();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to file stolen report.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl text-slate-100 shadow-2xl overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-500/20 text-rose-400 rounded-lg">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">File New Stolen Mobile Report</h3>
              <p className="text-xs text-slate-400">Registers phone in central stolen registry</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {/* FIR Details */}
          <div className="p-3.5 bg-slate-800/40 border border-slate-800 rounded-xl space-y-3">
            <div className="font-semibold text-rose-400 uppercase tracking-wider text-[11px]">
              FIR & Police Jurisdiction
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">FIR Number *</label>
                <input
                  type="text"
                  name="firNumber"
                  placeholder="e.g. FIR-2026-KHI-4050"
                  required
                  value={formData.firNumber}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono uppercase focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Police Station *</label>
                <input
                  type="text"
                  name="policeStation"
                  required
                  value={formData.policeStation}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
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
                  <option value="Faisalabad">Faisalabad</option>
                  <option value="Peshawar">Peshawar</option>
                  <option value="Quetta">Quetta</option>
                </select>
              </div>
            </div>
          </div>

          {/* IMEI & Device */}
          <div className="p-3.5 bg-slate-800/40 border border-slate-800 rounded-xl space-y-3">
            <div className="font-semibold text-cyan-400 uppercase tracking-wider text-[11px]">
              Device Identifiers
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-slate-300 font-medium">Primary IMEI 1 *</label>
                  {formData.imei1 && (
                    <span
                      className={`text-[10px] font-semibold flex items-center gap-1 ${
                        imeiValidation.isValid ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {imeiValidation.isValid ? (
                        <>
                          <CheckCircle className="w-3 h-3" /> Valid Luhn Checksum
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3 h-3" /> {imeiValidation.message}
                        </>
                      )}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  name="imei1"
                  maxLength={15}
                  placeholder="15-digit IMEI number"
                  required
                  value={formData.imei1}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Secondary IMEI 2 (Optional)
                </label>
                <input
                  type="text"
                  name="imei2"
                  maxLength={15}
                  placeholder="Optional 15-digit dual SIM IMEI"
                  value={formData.imei2}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Brand *</label>
                <select
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                >
                  <option value="Samsung">Samsung</option>
                  <option value="Apple">Apple</option>
                  <option value="Xiaomi">Xiaomi</option>
                  <option value="Infinix">Infinix</option>
                  <option value="Tecno">Tecno</option>
                  <option value="Oppo">Oppo</option>
                  <option value="Vivo">Vivo</option>
                  <option value="Realme">Realme</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Model Name *</label>
                <input
                  type="text"
                  name="model"
                  placeholder="e.g. Galaxy S24 / iPhone 15"
                  required
                  value={formData.model}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Victim / Complainant Details */}
          <div className="p-3.5 bg-slate-800/40 border border-slate-800 rounded-xl space-y-3">
            <div className="font-semibold text-teal-400 uppercase tracking-wider text-[11px]">
              Complainant Information
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Owner Full Name *</label>
                <input
                  type="text"
                  name="ownerName"
                  placeholder="Citizen Name"
                  required
                  value={formData.ownerName}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Contact Phone *</label>
                <input
                  type="text"
                  name="ownerPhone"
                  placeholder="0300-1234567"
                  required
                  value={formData.ownerPhone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Date Stolen *</label>
                <input
                  type="date"
                  name="dateStolen"
                  required
                  value={formData.dateStolen}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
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
              disabled={loading || !imeiValidation.isValid}
              className="px-5 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white rounded-lg font-semibold shadow-lg transition"
            >
              {loading ? 'Filing FIR...' : 'Record Stolen Device'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
