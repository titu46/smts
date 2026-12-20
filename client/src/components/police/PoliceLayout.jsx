import React, { useState, useEffect } from 'react';
import { Outlet, Link } from 'react-router-dom';
import PoliceSidebar from './PoliceSidebar';
import Footer from '../common/Footer';
import { getSocket } from '../../services/socket';
import { playAlertSound } from '../../utils/sound';
import { useTheme } from '../../context/ThemeContext';
import { Volume2, VolumeX, Moon, Sun, Bell, Radio, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function PoliceLayout() {
  const { theme, toggleTheme } = useTheme();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [socketConnected, setSocketConnected] = useState(false);
  const [newAlertsCount, setNewAlertsCount] = useState(0);

  // Fetch initial count of new alerts
  useEffect(() => {
    async function fetchCount() {
      try {
        const res = await api.get('/police/stats');
        if (res.data?.success) {
          setNewAlertsCount(res.data.stats.newAlertsCount || 0);
        }
      } catch (e) {
        // Ignore
      }
    }
    fetchCount();
  }, []);

  // Socket listener for real-time alerts
  useEffect(() => {
    const socket = getSocket();

    function onConnect() {
      setSocketConnected(true);
      socket.emit('join-police');
    }

    function onDisconnect() {
      setSocketConnected(false);
    }

    function onNewAlert(data) {
      setNewAlertsCount((prev) => prev + 1);

      if (soundEnabled) {
        playAlertSound();
      }

      toast.custom(
        (t) => (
          <div
            className={`${
              t.visible ? 'animate-enter' : 'animate-leave'
            } max-w-md w-full bg-slate-900 border-2 border-rose-500 shadow-2xl rounded-xl pointer-events-auto flex flex-col p-4 text-white ring-1 ring-black/5`}
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-rose-500/20 text-rose-400 rounded-lg shrink-0">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-rose-400 uppercase tracking-wide">
                    {data.severity === 'HIGH' ? 'STOLEN MOBILE MATCH DETECTED' : 'SUSPICIOUS PATTERN DETECTED'}
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500 text-white font-black">
                    LIVE HIT
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  Phone <span className="font-semibold text-white">{data.device?.brand} {data.device?.model}</span> was just logged at{' '}
                  <span className="font-semibold text-cyan-400">{data.shop?.shopName}</span> ({data.shop?.city}).
                </p>
                {data.firNumber && (
                  <p className="text-[11px] text-rose-300 mt-1 font-mono">
                    FIR #{data.firNumber} &bull; IMEI: {data.device?.imei1}
                  </p>
                )}
                <div className="mt-3 flex gap-2">
                  <Link
                    to="/police/alerts"
                    onClick={() => toast.dismiss(t.id)}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded shadow transition"
                  >
                    Open Live Alerts
                  </Link>
                  <button
                    onClick={() => toast.dismiss(t.id)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded transition"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </div>
        ),
        { duration: 9000, position: 'top-right' }
      );
    }

    if (socket.connected) {
      onConnect();
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('new-alert', onNewAlert);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('new-alert', onNewAlert);
      socket.emit('leave-police');
    };
  }, [soundEnabled]);

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <PoliceSidebar alertCount={newAlertsCount} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header */}
        <header className="h-16 px-6 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between sticky top-0 z-30 backdrop-blur">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-400">
              <span
                className={`w-2 h-2 rounded-full ${
                  socketConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
                }`}
              />
              <span className="hidden sm:inline">
                {socketConnected ? 'Real-Time Surveillance Active' : 'Connecting to Live Dispatch...'}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Live alerts counter shortcut */}
            <Link
              to="/police/alerts"
              className="relative p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition"
              title="Live Alerts"
            >
              <Bell className="w-4 h-4" />
              {newAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {newAlertsCount}
                </span>
              )}
            </Link>

            {/* Sound Siren Toggle */}
            <button
              onClick={() => {
                setSoundEnabled((prev) => !prev);
                toast(soundEnabled ? 'Alert siren muted' : 'Alert siren enabled', {
                  icon: soundEnabled ? '🔇' : '🔔'
                });
              }}
              className={`p-2 rounded-lg border transition ${
                soundEnabled
                  ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
              title={soundEnabled ? 'Mute alert siren' : 'Enable alert siren'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition"
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Dynamic page content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet context={{ newAlertsCount, setNewAlertsCount }} />
        </main>

        <Footer />
      </div>
    </div>
  );
}
