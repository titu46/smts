import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Smartphone,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  User,
  Phone,
  CreditCard,
  Tag,
  DollarSign,
  FileText,
  Printer,
  PlusCircle,
  ArrowLeft
} from 'lucide-react';
import { validateImei } from '../utils/luhn';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import toast from 'react-hot-toast';

export default function ShopNewEntry() {
  const { t, lang, isRTL } = useLanguage();

  const [formData, setFormData] = useState({
    imei1: '',
    imei2: '',
    brand: 'Samsung',
    model: '',
    color: 'Black',
    type: 'BUY_FROM_PERSON',
    personName: '',
    personCnic: '',
    personPhone: '',
    price: '',
    notes: ''
  });

  const [loading, setLoading] = useState(false);
  const [successEntry, setSuccessEntry] = useState(null);

  // Live Luhn validation
  const imei1Validation = validateImei(formData.imei1);
  const imei2Validation = formData.imei2 ? validateImei(formData.imei2) : null;

  // Auto-format CNIC as XXXXX-XXXXXXX-X
  const handleCnicChange = (e) => {
    let val = e.target.value.replace(/\D/g, ''); // keep only numbers
    if (val.length > 13) val = val.slice(0, 13);

    let formatted = val;
    if (val.length > 5 && val.length <= 12) {
      formatted = `${val.slice(0, 5)}-${val.slice(5)}`;
    } else if (val.length > 12) {
      formatted = `${val.slice(0, 5)}-${val.slice(5, 12)}-${val.slice(12)}`;
    }

    setFormData((prev) => ({ ...prev, personCnic: formatted }));
  };

  // Auto-format Phone as 03XX-XXXXXXX
  const handlePhoneChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 11) val = val.slice(0, 11);

    let formatted = val;
    if (val.length > 4) {
      formatted = `${val.slice(0, 4)}-${val.slice(4)}`;
    }
    setFormData((prev) => ({ ...prev, personPhone: formatted }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!imei1Validation.isValid) {
      toast.error('Invalid Primary IMEI number, please recheck.');
      return;
    }

    if (formData.imei2 && imei2Validation && !imei2Validation.isValid) {
      toast.error('Invalid Secondary IMEI number, please recheck.');
      return;
    }

    // CNIC validation (must be 13 digits: 5-7-1)
    const digitsOnlyCnic = formData.personCnic.replace(/\D/g, '');
    if (digitsOnlyCnic.length !== 13) {
      toast.error('CNIC must be 13 digits (format: XXXXX-XXXXXXX-X)');
      return;
    }

    // Phone validation (03XX-XXXXXXX)
    const digitsOnlyPhone = formData.personPhone.replace(/\D/g, '');
    if (digitsOnlyPhone.length !== 11 || !digitsOnlyPhone.startsWith('03')) {
      toast.error('Mobile phone must be valid Pakistani number (e.g. 0300-1234567)');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/shop/entries', formData);
      if (res.data?.success) {
        toast.success(res.data.message || 'Entry saved successfully.');
        setSuccessEntry({
          entryId: res.data.entryId,
          timestamp: res.data.timestamp,
          ...formData
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save entry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      imei1: '',
      imei2: '',
      brand: 'Samsung',
      model: '',
      color: 'Black',
      type: 'BUY_FROM_PERSON',
      personName: '',
      personCnic: '',
      personPhone: '',
      price: '',
      notes: ''
    });
    setSuccessEntry(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-xs">
      {/* Back button */}
      <div>
        <Link
          to="/shop/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
          <span>{lang === 'ur' ? 'ڈیش بورڈ پر واپس' : 'Back to Dashboard'}</span>
        </Link>
      </div>

      {/* Success Receipt View (NEUTRAL - NEVER REVEALS MATCH) */}
      {successEntry ? (
        <div className="p-8 rounded-2xl bg-slate-900 border-2 border-emerald-500/40 shadow-2xl text-center space-y-6 animate-scaleUp">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white">
              {lang === 'ur' ? 'اندراج کامیابی سے محفوظ ہو گیا' : 'Entry Saved Successfully'}
            </h2>
            <p className="text-slate-400 text-xs">
              Official Police Mobile Registration Reference ID:{' '}
              <span className="font-mono font-bold text-cyan-400">{successEntry.entryId}</span>
            </p>
          </div>

          {/* Receipt slip */}
          <div className="p-5 bg-slate-950 rounded-xl border border-slate-800 text-left space-y-3 font-mono text-xs max-w-lg mx-auto print:border-black print:text-black">
            <div className="flex justify-between border-b border-slate-800 pb-2 font-bold text-white">
              <span>DEVICE REGISTRATION RECEIPT</span>
              <span className="text-emerald-400">STATUS: RECORDED</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="text-slate-500">Device:</span>{' '}
                <span className="text-slate-200">{successEntry.brand} {successEntry.model}</span>
              </div>
              <div>
                <span className="text-slate-500">Color:</span>{' '}
                <span className="text-slate-200">{successEntry.color}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500">Primary IMEI:</span>{' '}
                <span className="text-cyan-300 font-bold">{successEntry.imei1}</span>
              </div>
              <div>
                <span className="text-slate-500">Citizen:</span>{' '}
                <span className="text-slate-200">{successEntry.personName}</span>
              </div>
              <div>
                <span className="text-slate-500">CNIC:</span>{' '}
                <span className="text-slate-200">{successEntry.personCnic}</span>
              </div>
              <div>
                <span className="text-slate-500">Phone:</span>{' '}
                <span className="text-slate-200">{successEntry.personPhone}</span>
              </div>
              <div>
                <span className="text-slate-500">Type:</span>{' '}
                <span className="text-slate-200">{successEntry.type.replace(/_/g, ' ')}</span>
              </div>
            </div>
            <div className="text-[10px] text-slate-500 border-t border-slate-800 pt-2 text-center">
              Recorded at {new Date(successEntry.timestamp || Date.now()).toLocaleString()}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs flex items-center gap-2 transition"
            >
              <Printer className="w-4 h-4" />
              <span>Print Customer Receipt</span>
            </button>

            <button
              onClick={resetForm}
              className="px-6 py-2.5 bg-gradient-to-r from-teal-500 to-cyan-400 hover:from-teal-400 hover:to-cyan-300 text-slate-950 font-black rounded-xl text-xs flex items-center gap-2 shadow-lg transition"
            >
              <PlusCircle className="w-4 h-4 text-slate-950" />
              <span>Register Another Mobile</span>
            </button>
          </div>
        </div>
      ) : (
        /* The New Entry Form */
        <div className="p-6 sm:p-8 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h1 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-teal-400" />
              <span>{t('newEntry')}</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Required legal compliance record. Enter accurate customer and mobile device details.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: IMEI Identifiers */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
              <div className="font-semibold text-cyan-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Device IMEI & Luhn Hardware Checksum</span>
              </div>

              <div className="space-y-3">
                {/* Primary IMEI */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-slate-300 font-semibold">{t('imei1Label')} *</label>
                    {formData.imei1 && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                          imei1Validation.isValid
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {imei1Validation.isValid ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" /> Valid Luhn Checksum
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-3 h-3" /> {imei1Validation.message}
                          </>
                        )}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    name="imei1"
                    maxLength={15}
                    required
                    placeholder="Enter 15 numeric digits (dial *#06# on device)"
                    value={formData.imei1}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono text-sm tracking-wider focus:outline-none focus:border-teal-400"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Tip: Dial *#06# on mobile keypad to reveal hardware IMEI.
                  </p>
                </div>

                {/* Secondary IMEI */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-slate-300 font-medium">{t('imei2Label')}</label>
                    {formData.imei2 && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                          imei2Validation?.isValid
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {imei2Validation?.isValid ? 'Valid Checksum' : 'Invalid IMEI'}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    name="imei2"
                    maxLength={15}
                    placeholder="Optional 15 digits for Dual-SIM device"
                    value={formData.imei2}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-teal-400"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Device Details */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
              <div className="font-semibold text-teal-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Smartphone className="w-4 h-4" />
                <span>Mobile Specifications</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">{t('brandLabel')} *</label>
                  <select
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-400 text-xs"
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
                  <label className="block text-slate-300 font-medium mb-1">{t('modelLabel')} *</label>
                  <input
                    type="text"
                    name="model"
                    required
                    placeholder="e.g. Galaxy S24, iPhone 15"
                    value={formData.model}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-400 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">{t('colorLabel')}</label>
                  <input
                    type="text"
                    name="color"
                    placeholder="e.g. Black, Blue, Gold"
                    value={formData.color}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-400 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Transaction Type */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
              <label className="block font-semibold text-slate-200 text-xs">{t('typeLabel')} *</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: 'BUY_FROM_PERSON', label: t('buyFromPerson') },
                  { id: 'SELL_TO_PERSON', label: t('sellToPerson') },
                  { id: 'NEW_STOCK', label: t('newStock') },
                  { id: 'REPAIR_RECEIVED', label: t('repairReceived') }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, type: item.id }))}
                    className={`p-3 rounded-xl border text-center transition font-semibold text-xs ${
                      formData.type === item.id
                        ? 'bg-teal-500/20 border-teal-400 text-teal-300 shadow-md'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-850'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: Citizen / Customer Details */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
              <div className="font-semibold text-amber-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <User className="w-4 h-4" />
                <span>Citizen / Customer Particulars</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    {t('personNameLabel')} *
                  </label>
                  <input
                    type="text"
                    name="personName"
                    required
                    placeholder="e.g. Muhammad Ali"
                    value={formData.personName}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-400 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    {t('personCnicLabel')} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="42101-1234567-1"
                    value={formData.personCnic}
                    onChange={handleCnicChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono focus:outline-none focus:border-teal-400 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    {t('personPhoneLabel')} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="0300-1234567"
                    value={formData.personPhone}
                    onChange={handlePhoneChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono focus:outline-none focus:border-teal-400 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Step 5: Price & Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">{t('priceLabel')}</label>
                <input
                  type="number"
                  name="price"
                  placeholder="e.g. 85000"
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-400 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">{t('notesLabel')}</label>
                <input
                  type="text"
                  name="notes"
                  placeholder="e.g. With original box & bill"
                  value={formData.notes}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-400 text-xs"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading || !imei1Validation.isValid}
                className="w-full py-3.5 bg-gradient-to-r from-teal-500 to-cyan-400 hover:from-teal-400 hover:to-cyan-300 disabled:opacity-50 text-slate-950 font-black text-sm rounded-xl shadow-xl shadow-teal-500/20 transition-transform active:scale-[0.99] flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5 text-slate-950" />
                <span>{loading ? t('submitting') : t('submitButton')}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
