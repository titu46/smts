import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Smartphone, Lock, User, ArrowLeft, AlertCircle, KeyRound, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Footer from '../components/common/Footer';
import toast from 'react-hot-toast';

export default function ShopLogin() {
  const navigate = useNavigate();
  const { loginShop } = useAuth();
  const { lang, toggleLanguage, t, isRTL } = useLanguage();

  const [username, setUsername] = useState('shop001');
  const [password, setPassword] = useState('Shop@12345');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const res = await loginShop(username, password);
    setLoading(false);

    if (res.success) {
      if (res.mustChangePassword) {
        toast('Initial login detected. Please choose a new secure password.', { icon: '🔐' });
        navigate('/shop/change-password');
      } else {
        navigate('/shop/dashboard');
      }
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleQuickFill = (u, p) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-teal-500 selection:text-slate-950"
    >
      {/* Top Navbar */}
      <div className="p-4 sm:p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
          <span>{lang === 'ur' ? 'مرکزی صفحہ پر واپس جائیں' : 'Back to Home'}</span>
        </Link>

        <button
          onClick={toggleLanguage}
          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-semibold text-cyan-400 transition flex items-center gap-1.5"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{lang === 'en' ? 'اردو میں دیکھیں' : 'English'}</span>
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="p-6 bg-slate-950/80 border-b border-slate-800 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-teal-500 to-cyan-400 flex items-center justify-center text-slate-950 shadow-xl shadow-teal-500/20">
              <Smartphone className="w-8 h-8 text-slate-950" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">
                {lang === 'ur' ? 'موبائل شاپ پورٹل لاگ ان' : 'Retailer & Shop Portal'}
              </h2>
              <p className="text-xs text-teal-400 font-medium mt-0.5">
                {lang === 'ur'
                  ? 'موبائل رجسٹریشن اور پولیس ریکارڈ تصدیق'
                  : 'Customer IMEI Registration & Anti-Theft Verification'}
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                {lang === 'ur' ? 'شاپ یوزر نیم (Username)' : 'Shopkeeper Username'}
              </label>
              <div className="relative">
                <User className={`w-4 h-4 text-slate-500 absolute ${isRTL ? 'right-3' : 'left-3'} top-2.5`} />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. shop001"
                  className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-400 text-xs font-mono`}
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                {lang === 'ur' ? 'پاس ورڈ (Password)' : 'Password'}
              </label>
              <div className="relative">
                <Lock className={`w-4 h-4 text-slate-500 absolute ${isRTL ? 'right-3' : 'left-3'} top-2.5`} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className={`w-full ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-teal-400 text-xs font-mono`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-teal-500 to-cyan-400 hover:from-teal-400 hover:to-cyan-300 text-slate-950 font-black rounded-lg shadow-lg shadow-teal-500/20 transition disabled:opacity-50 text-sm"
            >
              {loading
                ? lang === 'ur' ? 'لاگ ان ہو رہا ہے...' : 'Signing In...'
                : lang === 'ur' ? 'لاگ ان کریں' : 'Sign In to Shop'}
            </button>

            {/* Demo Helper */}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                <KeyRound className="w-3 h-3 text-teal-400" />
                <span>Quick Demo Retailer Logins:</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickFill('shop001', 'Shop@12345')}
                  className="flex-1 py-1.5 px-2 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 text-[11px] text-teal-300 font-mono text-center transition"
                >
                  shop001 (Saddar Star)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('shop002', 'Shop@12345')}
                  className="flex-1 py-1.5 px-2 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 text-[11px] text-cyan-300 font-mono text-center transition"
                >
                  shop002 (Al-Madina)
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
}
