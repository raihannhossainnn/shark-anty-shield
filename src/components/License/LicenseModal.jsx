import React, { useState } from 'react';
import { KeyRound, Copy, CheckCircle, XCircle, AlertTriangle, Shield, X } from 'lucide-react';
import { useLicenseStore } from '../../stores/licenseStore';

export default function LicenseModal({ onClose }) {
  const { hardwareId, licenseKey, isLicensed, isExpired, expiresAt, daysLeft, isChecking, error, activateLicense, clearLicense } = useLicenseStore();
  const [inputKey, setInputKey] = useState(licenseKey || '');
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState(null);

  const copyHWID = () => {
    navigator.clipboard?.writeText(hardwareId).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleActivate = async () => {
    if (!inputKey.trim()) return;
    const res = await activateLicense(inputKey.trim().toUpperCase());
    setResult(res);
  };

  const formatDate = (d) => {
    if (!d) return 'N/A';
    return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#0F1623] border border-[#1E293B] rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#1E293B]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#6366F1]/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-[#6366F1]" />
            </div>
            <div>
              <h2 className="text-white font-bold text-base">License Manager</h2>
              <p className="text-xs text-[#475569]">Shark Anty Anti-Detect Browser</p>
            </div>
          </div>
          {onClose && (
            <button onClick={onClose} className="p-1.5 rounded-lg text-[#475569] hover:text-white hover:bg-[#1E2532] transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="p-6 flex flex-col gap-5">
          {isLicensed && !isExpired && (
            <div className="flex items-center gap-3 p-4 bg-[#10B981]/10 border border-[#10B981]/20 rounded-xl">
              <CheckCircle className="w-5 h-5 text-[#10B981] flex-shrink-0" />
              <div>
                <div className="text-[#10B981] font-semibold text-sm">License Active</div>
                <div className="text-xs text-[#64748B] mt-0.5">Expires: {formatDate(expiresAt)} ({daysLeft} day{daysLeft !== 1 ? 's' : ''} left)</div>
              </div>
            </div>
          )}

          {isExpired && (
            <div className="flex items-center gap-3 p-4 bg-[#EF4444]/10 border border-[#EF4444]/20 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-[#EF4444] flex-shrink-0" />
              <div>
                <div className="text-[#EF4444] font-semibold text-sm">License Expired</div>
                <div className="text-xs text-[#64748B] mt-0.5">Expired on {formatDate(expiresAt)}. Activate a new key.</div>
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-[#64748B] uppercase tracking-wider block mb-2">Your Hardware ID</label>
            <div className="flex items-center gap-2 p-3 bg-[#0D1117] border border-[#1E293B] rounded-xl">
              <code className="flex-1 text-xs text-[#A78BFA] font-mono tracking-wide select-all break-all">{hardwareId || 'Loading...'}</code>
              <button onClick={copyHWID} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1E2532] hover:bg-[#2A3346] text-xs text-[#94A3B8] hover:text-white rounded-lg transition-colors flex-shrink-0">
                {copied ? <CheckCircle className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <p className="text-xs text-[#475569] mt-1.5">Send this Hardware ID to admin to get your license key.</p>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#64748B] uppercase tracking-wider block mb-2">License Key</label>
            <input
              type="text"
              value={inputKey}
              onChange={(e) => { setInputKey(e.target.value.toUpperCase()); setResult(null); }}
              placeholder="SHARK-XXXXX-XXXXX-XXXXX-XXXXX"
              className="w-full bg-[#0D1117] border border-[#1E293B] focus:border-[#6366F1] text-sm text-white rounded-xl px-4 py-3 outline-none transition-colors font-mono placeholder:text-[#2A3346] tracking-widest"
              onKeyDown={(e) => e.key === 'Enter' && handleActivate()}
            />
            {error && !result?.success && (
              <p className="text-xs text-[#EF4444] mt-1.5 flex items-center gap-1.5">
                <XCircle className="w-3.5 h-3.5" /> {error}
              </p>
            )}
            {result?.success && (
              <p className="text-xs text-[#10B981] mt-1.5 flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5" /> License activated successfully!
              </p>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-[#64748B] uppercase tracking-wider block mb-2">Available Plans</label>
            <div className="grid grid-cols-5 gap-1.5">
              {['1 Day', '3 Days', '7 Days', '15 Days', '30 Days'].map(plan => (
                <div key={plan} className="p-2.5 bg-[#0D1117] border border-[#1E293B] rounded-xl text-center">
                  <div className="text-white font-bold text-sm">{plan.split(' ')[0]}</div>
                  <div className="text-[#475569] text-[10px] mt-0.5">{plan.split(' ')[1]}</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#475569] mt-2">Contact admin with your Hardware ID to purchase.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 px-6 py-4 border-t border-[#1E293B]">
          <button
            onClick={handleActivate}
            disabled={isChecking || !inputKey.trim()}
            className="flex-1 bg-[#6366F1] hover:bg-[#5558E6] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold py-2.5 rounded-xl transition-colors"
          >
            {isChecking ? 'Activating...' : 'Activate License'}
          </button>
          {isLicensed && (
            <button
              onClick={() => { clearLicense(); setInputKey(''); setResult(null); }}
              className="px-4 py-2.5 bg-[#1E2532] hover:bg-[#EF4444]/10 text-[#94A3B8] hover:text-[#EF4444] text-sm rounded-xl transition-colors"
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
