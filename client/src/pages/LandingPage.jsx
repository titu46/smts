import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield,
  Smartphone,
  Radio,
  Lock,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Database,
  Building2,
  FileCheck,
  Zap,
  Copy,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/common/Footer';
import toast from 'react-hot-toast';

export default function LandingPage() {
  const navigate = useNavigate();
  const { loginPolice, loginShop } = useAuth();
  const [copiedImei, setCopiedImei] = useState(false);
  const [quickLogging, setQuickLogging] = useState(false);

  const DEMO_STOLEN_IMEI = '863452041234567';

  const handleCopyImei = () => {
    navigator.clipboard.writeText(DEMO_STOLEN_IMEI);
    setCopiedImei(true);
    toast.success('Test Stolen IMEI copied to clipboard!');
    setTimeout(() => setCopiedImei(false), 2500);
  };

  const handleQuickPoliceLogin = async (username, password) => {
    setQuickLogging(true);
    const res = await loginPolice(username, password);
    setQuickLogging(false);
    if (res.success) {
      navigate('/police/dashboard');
    }
  };

  const handleQuickShopLogin = async (username, password) => {
    setQuickLogging(true);
    const res = await loginShop(username, password);
    setQuickLogging(false);
    if (res.success) {
      navigate('/shop/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-white">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-teal-400 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-cyan-500/20">
              <Shield className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                <span>SMTS</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 uppercase font-semibold">
                  Official Portal
                </span>
              </div>
              <div className="text-xs text-slate-400">Stolen Mobile Tracking System</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/police/login"
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
            >
              Police Sign In
            </Link>
            <Link
              to="/shop/login"
              className="px-4 py-2 text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg shadow-lg shadow-cyan-600/20 transition"
            >
              Shopkeeper Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-6 text-center">
        {/* Glow ambient background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-cyan-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[250px] bg-teal-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium text-cyan-400">
            <Radio className="w-3.5 h-3.5 animate-pulse text-rose-500" />
            <span>Anti-Theft Real-Time Police Interception Network</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
            Next-Gen Anti-Theft Tracking for{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
              Mobile Retailers & Police
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Every mobile bought, sold, or repaired across registered shops is instantly verified against police FIR stolen records. Silent real-time dispatch alerts protect citizens and dismantle illicit mobile markets.
          </p>

          {/* Dual Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/police/login"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 border-2 border-cyan-500/40 hover:border-cyan-400 text-cyan-300 font-bold text-sm shadow-xl flex items-center justify-center gap-2 group transition"
            >
              <Shield className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
              <span>Enter Police Portal</span>
              <ArrowRight className="w-4 h-4 text-cyan-400 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/shop/login"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-black text-sm shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-2 transition"
            >
              <Smartphone className="w-4 h-4 text-slate-950" />
              <span>Enter Shopkeeper Portal</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick 1-Click Demo Evaluation Box */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 w-full mb-14">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>1-Click Live Demonstration Helper</span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Quickly sign into test accounts to experience the real-time match scenario.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              <span className="text-xs text-slate-400">Pre-staged Stolen IMEI:</span>
              <span className="font-mono text-xs font-bold text-rose-400">{DEMO_STOLEN_IMEI}</span>
              <button
                onClick={handleCopyImei}
                className="p-1 hover:bg-slate-800 rounded text-slate-300 hover:text-white transition"
                title="Copy Test Stolen IMEI"
              >
                {copiedImei ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={() => handleQuickPoliceLogin('officer1', 'Police@12345')}
              disabled={quickLogging}
              className="p-3 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 rounded-xl text-left transition flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold text-cyan-400 uppercase">Police Station Dispatch</span>
                <div className="font-bold text-white text-xs mt-0.5">Inspector Tariq Malik</div>
                <div className="text-[11px] text-slate-400 font-mono">user: officer1</div>
              </div>
              <div className="text-[10px] text-cyan-300 font-semibold mt-2 flex items-center gap-1">
                <span>Sign in as Officer</span> &rarr;
              </div>
            </button>

            <button
              onClick={() => handleQuickPoliceLogin('admin', 'Admin@12345')}
              disabled={quickLogging}
              className="p-3 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 rounded-xl text-left transition flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold text-teal-400 uppercase">Central Police Admin</span>
                <div className="font-bold text-white text-xs mt-0.5">DIG Operations</div>
                <div className="text-[11px] text-slate-400 font-mono">user: admin</div>
              </div>
              <div className="text-[10px] text-teal-300 font-semibold mt-2 flex items-center gap-1">
                <span>Sign in as Admin</span> &rarr;
              </div>
            </button>

            <button
              onClick={() => handleQuickShopLogin('shop001', 'Shop@12345')}
              disabled={quickLogging}
              className="p-3 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-teal-500/50 rounded-xl text-left transition flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold text-emerald-400 uppercase">Retailer Portal</span>
                <div className="font-bold text-white text-xs mt-0.5">Saddar Star Mobiles</div>
                <div className="text-[11px] text-slate-400 font-mono">user: shop001</div>
              </div>
              <div className="text-[10px] text-emerald-300 font-semibold mt-2 flex items-center gap-1">
                <span>Sign in as Shopkeeper</span> &rarr;
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 3-Step "How It Works" Section */}
      <section className="py-12 bg-slate-900/40 border-y border-slate-800/60 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">How The Tracking Network Works</h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
              Modeled after the hotel guest compliance system to safely identify stolen property without risking shopkeeper safety.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 relative">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 flex items-center justify-center font-black text-sm">
                01
              </div>
              <h3 className="text-base font-bold text-white">Mandatory Shop Registration</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                When a citizen brings a phone to buy, sell, or repair, the shopkeeper registers the 15-digit IMEI, citizen CNIC, name, and phone. Client-side Luhn verification guarantees clean data.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 relative">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center font-black text-sm">
                02
              </div>
              <h3 className="text-base font-bold text-white">Silent Police Cross-Check</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                The backend cross-checks IMEI1 & IMEI2 against active police FIRs and suspicious multi-shop selling patterns. If matched, an instant Socket.io alert fires to the police dispatch.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 relative">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-400 flex items-center justify-center font-black text-sm">
                03
              </div>
              <h3 className="text-base font-bold text-white">Zero Tip-Off Silent Alert</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                The shopkeeper sees only a neutral "Entry saved successfully" confirmation so the seller is never alerted. Police can immediately dispatch an officer to recover the device under Section 550 CrPC.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security Architecture Grid */}
      <section className="py-14 px-4 sm:px-6 max-w-6xl mx-auto w-full">
        <div className="text-center space-y-2 mb-10">
          <div className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
            Enterprise Cybersecurity
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Security & Privacy Architecture</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
            <Lock className="w-5 h-5 text-cyan-400" />
            <div className="font-bold text-white text-sm">AES-256-GCM Encryption</div>
            <p className="text-slate-400">
              Citizen CNICs are encrypted at rest with hardware-accelerated AES-256-GCM. Police officer views are strictly audited.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
            <Database className="w-5 h-5 text-teal-400" />
            <div className="font-bold text-white text-sm">Peppered Search Hashes</div>
            <p className="text-slate-400">
              Deterministic HMAC-SHA256 with server pepper allows fast search without ever decrypting full database tables.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
            <Building2 className="w-5 h-5 text-sky-400" />
            <div className="font-bold text-white text-sm">Strict Portal Isolation</div>
            <p className="text-slate-400">
              Shop users can never access police portals or other shops' transactions. Enforced by server-side tenancy middleware.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
            <FileCheck className="w-5 h-5 text-emerald-400" />
            <div className="font-bold text-white text-sm">Mandatory Audit Trail</div>
            <p className="text-slate-400">
              Every login, report creation, status transition, and CNIC decryption is permanently logged with IP and officer identity.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
