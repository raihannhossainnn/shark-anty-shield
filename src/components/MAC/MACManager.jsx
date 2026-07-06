import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Cpu, RefreshCw, CheckCircle, XCircle, Zap } from 'lucide-react';

// Generate random MAC address locally (matches mac_spoof.ts format)
function generateRandomMac() {
  const hex = () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase();
  return `02:${hex()}:${hex()}:${hex()}:${hex()}:${hex()}`;
}

const COMMON_INTERFACES = ['Ethernet', 'Ethernet0', 'Wi-Fi', 'eth0', 'wlan0', 'en0'];

export default function MACManager() {
  const [adapter, setAdapter] = useState('Ethernet');
  const [mac, setMac] = useState('02:A1:B2:C3:D4:E5');
  const [currentMac, setCurrentMac] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchingCurrent, setFetchingCurrent] = useState(false);
  const [status, setStatus] = useState(null);
  const [statusType, setStatusType] = useState('success');

  const fetchCurrentMac = async () => {
    setFetchingCurrent(true);
    try {
      const res = await api.get(`/mac/current?interface=${adapter}`);
      setCurrentMac(res.data.mac || 'N/A');
    } catch (e) {
      setCurrentMac('Could not read');
    }
    setFetchingCurrent(false);
  };

  const randomizeMac = () => {
    setMac(generateRandomMac());
    setStatus(null);
  };

  const triggerSpoof = async () => {
    setLoading(true);
    setStatus(null);
    try {
      const res = await api.post('/mac/spoof', { interfaceName: adapter, targetMac: mac });
      if (res.data.success) {
        setStatus('MAC Address successfully mutated. Adapter recycled.');
        setStatusType('success');
        setCurrentMac(mac);
      } else {
        setStatus('Spoof rejected by OS kernel parameters. Run as Administrator.');
        setStatusType('error');
      }
    } catch (e) {
      setStatus('Hardware driver boundary execution violation. Check admin privileges.');
      setStatusType('error');
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-black tracking-tight flex items-center gap-3">
          <Cpu className="w-6 h-6 text-primary" /> MAC Address Changer
        </h1>
        <p className="text-sm text-muted mt-1">Mutate hardware physical addresses to avoid local router fingerprint mapping.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spoof Panel */}
        <div className="bg-card border border-border p-6 rounded-2xl flex flex-col gap-5">
          <h2 className="font-bold text-sm tracking-wider uppercase text-muted flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" /> Hardware Layer Mutation
          </h2>

          {/* Interface Selector */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold tracking-wider text-muted uppercase">Network Interface</label>
            <div className="flex gap-2">
              <select
                value={adapter}
                onChange={(e) => { setAdapter(e.target.value); setCurrentMac(null); }}
                className="flex-1 bg-background border border-border focus:border-primary px-4 py-3 rounded-xl text-sm outline-none font-mono"
              >
                {COMMON_INTERFACES.map(iface => (
                  <option key={iface} value={iface}>{iface}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Custom..."
                value={COMMON_INTERFACES.includes(adapter) ? '' : adapter}
                onChange={(e) => setAdapter(e.target.value)}
                className="w-28 bg-background border border-border focus:border-primary px-3 py-3 rounded-xl text-sm outline-none font-mono placeholder:text-muted/40"
              />
            </div>
          </div>

          {/* Current MAC */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-bold tracking-wider text-muted uppercase">Current MAC Address</label>
              <button
                onClick={fetchCurrentMac}
                disabled={fetchingCurrent}
                className="text-[10px] text-primary hover:underline flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${fetchingCurrent ? 'animate-spin' : ''}`} /> Read Live
              </button>
            </div>
            <div className="px-4 py-3 bg-background border border-border rounded-xl text-sm font-mono text-muted">
              {currentMac ?? '—'}
            </div>
          </div>

          {/* Target MAC */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold tracking-wider text-muted uppercase">Target MAC Vector</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={mac}
                onChange={(e) => setMac(e.target.value)}
                className="flex-1 bg-background border border-border focus:border-primary px-4 py-3 rounded-xl text-sm outline-none font-mono"
                placeholder="02:XX:XX:XX:XX:XX"
              />
              <button
                onClick={randomizeMac}
                title="Generate Random MAC"
                className="px-4 py-3 bg-accent/10 text-accent border border-accent/30 rounded-xl text-xs font-bold hover:bg-accent/20 transition-all whitespace-nowrap flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Random
              </button>
            </div>
            <p className="text-[10px] text-muted">Format: XX:XX:XX:XX:XX:XX — Locally Administered bit set (02:...)</p>
          </div>

          <button
            onClick={triggerSpoof}
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-primary to-secondary text-black text-sm font-black tracking-wide rounded-xl shadow-neon transition-all hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'MUTATING HARDWARE PARAMETERS...' : 'INJECT PHYSICAL MAC ADDRESS'}
          </button>

          {status && (
            <div className={`p-4 border rounded-xl text-xs font-mono font-bold flex items-center gap-2 ${
              statusType === 'success'
                ? 'bg-success/10 border-success/30 text-success'
                : 'bg-destructive/10 border-destructive/30 text-destructive'
            }`}>
              {statusType === 'success'
                ? <CheckCircle className="w-4 h-4 flex-shrink-0" />
                : <XCircle className="w-4 h-4 flex-shrink-0" />
              }
              {status}
            </div>
          )}
        </div>

        {/* Info Panel */}
        <div className="bg-card border border-border p-6 rounded-2xl flex flex-col gap-4">
          <h2 className="font-bold text-sm tracking-wider uppercase text-muted">MAC Spoof Info</h2>
          <div className="flex flex-col gap-3 text-xs text-muted font-mono">
            <div className="p-3 bg-background rounded-xl border border-border">
              <span className="text-primary font-bold block mb-1">Windows</span>
              Registry modification via HKLM driver key. Requires Administrator privileges.
            </div>
            <div className="p-3 bg-background rounded-xl border border-border">
              <span className="text-secondary font-bold block mb-1">macOS</span>
              Uses <code>ifconfig ether</code> command. Requires sudo.
            </div>
            <div className="p-3 bg-background rounded-xl border border-border">
              <span className="text-accent font-bold block mb-1">Linux</span>
              Uses <code>ip link set address</code>. Requires sudo/root.
            </div>
            <div className="p-3 bg-background/60 rounded-xl border border-border/40 text-muted/60">
              ⚠ Changes are temporary and reset on system reboot unless permanently applied via driver settings.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
