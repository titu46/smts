import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Lock, User, ArrowLeft, AlertCircle, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/common/Footer';
import toast from 'react-hot-toast';

export default function PoliceLogin() {
  const navigate = useNavigate();
  const { loginPolice } = useAuth();

  const [username, setUsername] = useState('officer1');
  const [password, setPassword] = useState('Police@12345');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const res = await loginPolice(username, password);
    setLoading(false);

    if (res.success) {
      navigate('/police/dashboard');
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleQuickFill = (u, p) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-white">
      {/* Top back navigation */}
      <div className="p-4 sm:p-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
          {/* Card Header with Police Crest */}
          <div className="p-6 bg-slate-950/80 border-b border-slate-800 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-cyan-600 to-teal-400 flex items-center justify-center text-slate-950 shadow-xl shadow-cyan-500/20">
              <Shield className="w-8 h-8 text-slate-950" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-wider">
                Police Department Portal
              </h2>
              <p className="text-xs text-cyan-400 font-medium mt-0.5">
                Stolen Mobile Surveillance & Anti-Theft Dispatch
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
                Police Username / Badge ID
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. officer1 or admin"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Security Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-slate-950 font-bold rounded-lg shadow-lg shadow-cyan-600/20 transition disabled:opacity-50"
            >
              {loading ? 'Authenticating Officer...' : 'Authorize Police Session'}
            </button>

            {/* Quick Demo Logins Helper */}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                <KeyRound className="w-3 h-3 text-cyan-400" />
                <span>Quick Demo Police Credentials:</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickFill('officer1', 'Police@12345')}
                  className="flex-1 py-1.5 px-2 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 text-[11px] text-cyan-300 font-mono text-center transition"
                >
                  officer1 (Police@12345)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('admin', 'Admin@12345')}
                  className="flex-1 py-1.5 px-2 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 text-[11px] text-teal-300 font-mono text-center transition"
                >
                  admin (Admin@12345)
                </button>
              </div>
            </div>

            <div className="text-[11px] text-center text-slate-500 pt-1">
              Authorized law enforcement personnel only. Sessions are monitored and IP-logged.
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
}
