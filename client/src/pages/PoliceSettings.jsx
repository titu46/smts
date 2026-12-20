import React, { useState } from 'react';
import { Shield, KeyRound, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function PoliceSettings() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/change-password', {
        currentPassword,
        newPassword
      });
      if (res.data?.success) {
        toast.success('Officer password updated successfully.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 text-xs">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Shield className="w-5 h-5 text-cyan-400" />
          <span>Officer Profile & Security Settings</span>
        </h1>
        <p className="text-slate-400 mt-1">
          Manage your police officer session credentials and authentication security.
        </p>
      </div>

      {/* Profile Overview Card */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow space-y-4">
        <div className="font-bold text-white text-sm">Officer Identification</div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-slate-400">Full Name:</span>
            <div className="font-bold text-white text-sm mt-0.5">{user?.fullName}</div>
          </div>
          <div>
            <span className="text-slate-400">Official Username:</span>
            <div className="font-mono text-cyan-400 font-semibold mt-0.5">{user?.username}</div>
          </div>
          <div>
            <span className="text-slate-400">Authorization Level:</span>
            <div className="text-emerald-400 font-semibold mt-0.5">{user?.role}</div>
          </div>
          <div>
            <span className="text-slate-400">Account Status:</span>
            <div className="text-white font-medium mt-0.5">Active &bull; Verified</div>
          </div>
        </div>
      </div>

      {/* Change Password Card */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow space-y-4">
        <div className="flex items-center gap-2 font-bold text-white text-sm">
          <KeyRound className="w-4 h-4 text-cyan-400" />
          <span>Update Security Password</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Current Password *</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">New Security Password *</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 symbol"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Confirm New Password *</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
            />
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <span className="font-semibold text-slate-300">Password Policy Requirements:</span>
            <ul className="list-disc list-inside space-y-0.5">
              <li>Minimum 8 characters in length</li>
              <li>At least one uppercase letter (A-Z) and one lowercase (a-z)</li>
              <li>At least one numeric digit (0-9)</li>
              <li>At least one special character (@, #, $, %, etc.)</li>
            </ul>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg shadow-lg transition"
            >
              {loading ? 'Updating Credentials...' : 'Save New Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
