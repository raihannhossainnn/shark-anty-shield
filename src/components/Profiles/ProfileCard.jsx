import React, { useState } from 'react';
import { Play, Square, Chrome, Trash2, Monitor, Globe, Clock, Cpu, ShieldCheck, ShieldAlert } from 'lucide-react';
import { useProfileStore } from '../../stores/profileStore';
import api from '../../services/api';

export default function ProfileCard({ profile }) {
  const { launchProfile, stopProfile, fetchProfiles } = useProfileStore();
  const isRunning = profile.status === 'running';
  const [deletingId, setDeletingId] = useState(null);
  const [showShield, setShowShield] = useState(false);

  const fp = typeof profile.fingerprint === 'string'
    ? JSON.parse(profile.fingerprint)
    : profile.fingerprint || {};

  const moveToTrash = async () => {
    setDeletingId(profile.id);
    try {
      await api.post(`/profiles/${profile.id}/trash`);
      await fetchProfiles();
    } catch (e) {
      console.error('Failed to move to trash', e);
    }
    setDeletingId(null);
  };

  // Shield protection status
  const shieldActive = isRunning;

  return (
    <div className="bg-card border border-border hover:border-primary/30 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all group">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-background border border-border rounded-xl text-primary shadow-neon group-hover:shadow-lg transition-all">
            <Chrome className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold tracking-wide text-sm">{profile.name}</span>
            <span className="text-xs text-muted uppercase tracking-widest font-mono mt-0.5">
              {fp.os || 'unknown'} Node
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Shield Status Badge */}
          {isRunning && (
            <div
              className="px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest flex items-center gap-1 cursor-pointer bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/30"
              onClick={() => setShowShield(!showShield)}
              title="Shark Shield v2.0 Active"
            >
              <ShieldCheck className="w-3 h-3" />
              Shield
            </div>
          )}
          <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest ${
            isRunning
              ? 'bg-success/10 text-success border border-success/30'
              : 'bg-muted/10 text-muted border border-border'
          }`}>
            {profile.status}
          </span>
        </div>
      </div>

      {/* Fingerprint Info Grid */}
      <div className="grid grid-cols-2 gap-2 text-[11px] text-muted border-y border-border/40 py-3">
        <div className="flex items-center gap-1.5">
          <Monitor className="w-3 h-3 text-border" />
          <span className="text-white font-mono">{fp.screenResolution || '—'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Globe className="w-3 h-3 text-border" />
          <span className="text-white font-mono uppercase">{fp.webRTC || fp.webrtc || '—'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-3 h-3 text-border" />
          <span className="text-white truncate">{fp.timezone || '—'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Cpu className="w-3 h-3 text-border" />
          <span className="text-white font-mono">{fp.hardwareConcurrency ? `${fp.hardwareConcurrency} cores` : '—'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3 h-3 text-success" />
          <span className="text-success font-mono">DNS: N/A</span>
        </div>
        {isRunning && (
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3 h-3 text-[#6366F1]" />
            <span className="text-[#818CF8] font-mono">18 Active</span>
          </div>
        )}
      </div>

      {/* Shield Protections Panel (shown when running + clicked) */}
      {showShield && isRunning && (
        <div className="bg-[#0D1420] border border-[#1E293B] rounded-xl p-3 text-[10px] space-y-1.5 max-h-48 overflow-y-auto">
          <div className="text-[9px] font-bold text-[#6366F1] uppercase tracking-widest mb-2">Shark Shield v2.0 Protections</div>
          {[
            { name: 'DNS Leak Protection', on: true },
            { name: 'WebRTC IP Leak Block', on: true },
            { name: 'Canvas Fingerprint Spoof', on: true },
            { name: 'WebGL GPU Spoof', on: true },
            { name: 'AudioContext Noise', on: true },
            { name: 'Font Enumeration Block', on: true },
            { name: 'Navigator Property Spoof', on: true },
            { name: 'Property Descriptor Shield', on: true },
            { name: 'IP Blacklist Bypass', on: true },
            { name: 'CPA Tracker Blocker (50+)', on: true },
            { name: 'Header Referrer Spoof', on: true },
            { name: 'Cookie Isolation', on: true },
            { name: 'Screen/Display Spoof', on: true },
            { name: 'Timezone Spoofing', on: true },
            { name: 'Automation Detection Block', on: true },
            { name: 'Media Device Shield', on: true },
            { name: 'Storage Protection', on: true },
            { name: 'Permission API Shield', on: true },
          ].map((p) => (
            <div key={p.name} className="flex items-center justify-between">
              <span className="text-[#94A3B8]">{p.name}</span>
              <span className={`font-bold uppercase tracking-wider ${p.on ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                {p.on ? 'ON' : 'OFF'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        {isRunning ? (
          <button
            onClick={() => stopProfile(profile.id)}
            className="flex-1 py-2.5 bg-destructive/10 text-destructive border border-destructive/30 rounded-xl text-xs font-bold tracking-wider flex items-center justify-center gap-2 hover:bg-destructive/20 transition-all"
          >
            <Square className="w-3.5 h-3.5 fill-current" /> STOP
          </button>
        ) : (
          <button
            onClick={() => launchProfile(profile.id)}
            className="flex-1 py-2.5 bg-gradient-to-r from-primary to-secondary text-black rounded-xl text-xs font-extrabold tracking-wider flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-neon"
          >
            <Play className="w-3.5 h-3.5 fill-current" /> LAUNCH
          </button>
        )}
        <button
          onClick={moveToTrash}
          disabled={deletingId === profile.id}
          className="p-2.5 bg-card border border-border hover:border-destructive/40 hover:text-destructive text-muted rounded-xl transition-all"
          title="Move to Recycle Bin"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}