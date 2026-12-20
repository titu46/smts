import React, { useState } from 'react';
import {
  X,
  AlertTriangle,
  Smartphone,
  User,
  Store,
  Shield,
  FileText,
  Eye,
  CheckCircle,
  Clock,
  Send,
  Lock,
  Building
} from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function AlertDetailDrawer({ alert, onClose, onUpdate }) {
  if (!alert) return null;

  const [status, setStatus] = useState(alert.status);
  const [assignedTo, setAssignedTo] = useState(alert.assignedTo?.id || '');
  const [policeNotes, setPoliceNotes] = useState(alert.policeNotes || '');
  const [decryptedCnic, setDecryptedCnic] = useState(null);
  const [loadingDecrypt, setLoadingDecrypt] = useState(false);
  const [saving, setSaving] = useState(false);

  // Decrypt CNIC with mandatory audit log
  const handleDecryptCnic = async () => {
    if (!alert.person?.transactionId) return;
    setLoadingDecrypt(true);
    try {
      const res = await api.post('/police/decrypt-cnic', {
        entity: 'TRANSACTION',
        entityId: alert.person.transactionId
      });
      if (res.data?.success) {
        setDecryptedCnic(res.data.cnic);
        toast.success('Citizen CNIC decrypted. Access logged in audit trail.');
      }
    } catch (err) {
      toast.error('Failed to decrypt CNIC.');
    } finally {
      setLoadingDecrypt(false);
    }
  };

  // Save changes
  const handleSaveChanges = async (customStatus = null) => {
    setSaving(true);
    const newStatus = customStatus || status;
    try {
      const res = await api.patch(`/police/alerts/${alert.id}`, {
        status: newStatus,
        assignedToUserId: assignedTo || null,
        policeNotes
      });
      if (res.data?.success) {
        toast.success(`Alert updated successfully.`);
        if (customStatus === 'RECOVERED') {
          toast.success('Mobile and Stolen FIR marked as RECOVERED!');
        }
        if (onUpdate) onUpdate(res.data.alert);
        onClose();
      }
    } catch (err) {
      toast.error('Failed to update alert.');
    } finally {
      setSaving(false);
    }
  };

  const isStolenMatch = alert.severity === 'HIGH' && alert.stolenReport;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end animate-fadeIn">
      <div className="w-full max-w-2xl bg-slate-900 border-l border-slate-800 text-slate-100 h-full overflow-y-auto flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900/95 backdrop-blur z-10">
          <div className="flex items-center gap-3">
            <span
              className={`p-2 rounded-lg ${
                alert.severity === 'HIGH'
                  ? 'bg-rose-500/20 text-rose-400'
                  : 'bg-amber-500/20 text-amber-400'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </span>
            <div>
              <div className="text-base font-bold text-white flex items-center gap-2">
                <span>Alert #{alert.id.slice(0, 8)}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-black uppercase ${
                    alert.status === 'NEW'
                      ? 'bg-rose-500 text-white'
                      : alert.status === 'INVESTIGATING'
                      ? 'bg-amber-500 text-slate-950'
                      : alert.status === 'RECOVERED'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {alert.status}
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Triggered on {new Date(alert.createdAt).toLocaleString()}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-6 space-y-6 flex-1 text-sm">
          {/* Banner */}
          <div
            className={`p-4 rounded-xl border ${
              alert.severity === 'HIGH'
                ? 'bg-rose-950/40 border-rose-500/30 text-rose-200'
                : 'bg-amber-950/40 border-amber-500/30 text-amber-200'
            }`}
          >
            <div className="font-semibold text-xs tracking-wide uppercase mb-1">
              Automated Incident Summary
            </div>
            <p className="text-sm">{alert.policeNotes || 'Live system hit.'}</p>
          </div>

          {/* Quick Actions Bar */}
          {alert.status !== 'RECOVERED' && (
            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-white">Quick Resolution</div>
                <div className="text-[11px] text-slate-400">
                  Marking recovered automatically closes the active FIR.
                </div>
              </div>
              <button
                onClick={() => handleSaveChanges('RECOVERED')}
                disabled={saving}
                className="flex items-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg shadow-lg transition"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Mark Phone Recovered</span>
              </button>
            </div>
          )}

          {/* Device & Citizen Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Device Details */}
            <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 font-semibold text-cyan-400 text-xs uppercase tracking-wider">
                <Smartphone className="w-4 h-4" />
                <span>Logged Mobile Device</span>
              </div>

              <div>
                <div className="text-xs text-slate-400">Device Model</div>
                <div className="font-bold text-white">
                  {alert.device?.brand} {alert.device?.model}
                </div>
                <div className="text-xs text-slate-400">
                  Color: {alert.device?.color || 'N/A'}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-400">Primary IMEI 1</div>
                <div className="font-mono font-bold text-cyan-300 text-xs bg-slate-900/80 p-2 rounded border border-slate-800">
                  {alert.device?.imei1 || 'N/A'}
                </div>
              </div>

              {alert.device?.imei2 && (
                <div>
                  <div className="text-xs text-slate-400">Secondary IMEI 2</div>
                  <div className="font-mono text-slate-300 text-xs bg-slate-900/80 p-2 rounded border border-slate-800">
                    {alert.device?.imei2}
                  </div>
                </div>
              )}
            </div>

            {/* Citizen Details */}
            <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 font-semibold text-teal-400 text-xs uppercase tracking-wider">
                <User className="w-4 h-4" />
                <span>Citizen Presenting Phone</span>
              </div>

              <div>
                <div className="text-xs text-slate-400">Full Name</div>
                <div className="font-bold text-white">{alert.person?.name || 'N/A'}</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Action: <span className="text-slate-300 uppercase font-mono">{alert.person?.type?.replace(/_/g, ' ') || 'N/A'}</span>
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-400">Contact Number</div>
                <div className="font-mono text-white text-xs">{alert.person?.phone || 'N/A'}</div>
              </div>

              <div>
                <div className="text-xs text-slate-400">Citizen CNIC (Encrypted)</div>
                {decryptedCnic ? (
                  <div className="font-mono font-bold text-emerald-400 text-xs bg-emerald-950/40 border border-emerald-500/30 p-2 rounded flex items-center justify-between">
                    <span>{decryptedCnic}</span>
                    <span className="text-[10px] text-emerald-500 font-sans">Decrypted</span>
                  </div>
                ) : (
                  <button
                    onClick={handleDecryptCnic}
                    disabled={loadingDecrypt}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-xs font-semibold text-cyan-400 transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{loadingDecrypt ? 'Decrypting...' : 'View Decrypted CNIC'}</span>
                  </button>
                )}
                <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  <span>AES-256-GCM. Every decryption is logged in the audit trail.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stolen Report / FIR Information */}
          {isStolenMatch && (
            <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 font-semibold text-rose-400 text-xs uppercase tracking-wider">
                <FileText className="w-4 h-4" />
                <span>Matched Police FIR Details</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400">FIR Number:</span>
                  <div className="font-mono font-bold text-white text-sm">
                    {alert.stolenReport?.firNumber}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Police Station:</span>
                  <div className="font-medium text-white">{alert.stolenReport?.policeStation}</div>
                </div>
                <div>
                  <span className="text-slate-400">City / Jurisdiction:</span>
                  <div className="font-medium text-white">{alert.stolenReport?.city}</div>
                </div>
                <div>
                  <span className="text-slate-400">Theft Date:</span>
                  <div className="font-medium text-white">
                    {new Date(alert.stolenReport?.dateStolen).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Complainant / Owner:</span>
                  <div className="font-medium text-white">{alert.stolenReport?.ownerName}</div>
                </div>
                <div>
                  <span className="text-slate-400">Complainant Phone:</span>
                  <div className="font-mono text-white">{alert.stolenReport?.ownerPhone}</div>
                </div>
              </div>
            </div>
          )}

          {/* Shop Information */}
          <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-amber-400 text-xs uppercase tracking-wider">
              <Store className="w-4 h-4" />
              <span>Mobile Shop Location</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400">Shop Name:</span>
                <div className="font-bold text-white">{alert.shop?.shopName}</div>
              </div>
              <div>
                <span className="text-slate-400">Shop Code:</span>
                <div className="font-mono font-semibold text-cyan-400">{alert.shop?.shopCode}</div>
              </div>
              <div>
                <span className="text-slate-400">City / Area:</span>
                <div className="font-medium text-white">
                  {alert.shop?.city} ({alert.shop?.area})
                </div>
              </div>
              <div>
                <span className="text-slate-400">Shop Phone:</span>
                <div className="font-mono text-white">{alert.shop?.phone}</div>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400">Physical Address:</span>
                <div className="text-slate-300">{alert.shop?.address}</div>
              </div>
            </div>
          </div>

          {/* Investigation Updates & Status Form */}
          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80 space-y-4">
            <div className="font-semibold text-white text-xs uppercase tracking-wider">
              Police Case Management
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Alert Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="NEW">NEW</option>
                  <option value="SEEN">SEEN</option>
                  <option value="INVESTIGATING">INVESTIGATING</option>
                  <option value="RECOVERED">RECOVERED</option>
                  <option value="FALSE_ALARM">FALSE_ALARM</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Assigned Investigating Officer
                </label>
                <input
                  type="text"
                  placeholder="Officer Username or ID"
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Investigation Diary / Notes
              </label>
              <textarea
                rows={3}
                value={policeNotes}
                onChange={(e) => setPoliceNotes(e.target.value)}
                placeholder="Log officer dispatch, Section 550 recovery notes, or remarks..."
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-500 resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleSaveChanges()}
                disabled={saving}
                className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded-lg shadow transition flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{saving ? 'Updating...' : 'Save Case Updates'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
