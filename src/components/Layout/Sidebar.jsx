import React, { useState, useEffect } from 'react';
import {
  Globe, FolderOpen, Shield, Monitor, Puzzle, Cpu,
  Fingerprint, Trash2, Settings, HelpCircle, KeyRound,
  CheckCircle, AlertTriangle, Clock, ShieldCheck
} from 'lucide-react';
import { useLicenseStore } from '../../stores/licenseStore';
import LicenseModal from '../License/LicenseModal';

const MAIN_NAV = [
  { id: 'profiles', name: 'Browser Profiles', icon: Globe },
  { id: 'groups', name: 'Groups', icon: FolderOpen },
  { id: 'proxies', name: 'Proxies', icon: Shield },
  { id: 'userAgents', name: 'User Agents', icon: Monitor },
  { id: 'extensions', name: 'Extensions', icon: Puzzle },
  { id: 'automation', name: 'Automation', icon: Cpu },
];

const TOOLS_NAV = [
  { id: 'security', name: 'Security Shield', icon: ShieldCheck },
  { id: 'fingerprints', name: 'Fingerprints', icon: Fingerprint },
  { id: 'recycle', name: 'Recycle Bin', icon: Trash2 },
  { id: 'settings', name: 'Settings', icon: Settings },
  { id: 'help', name: 'Help Center', icon: HelpCircle },
];

export default function Sidebar({ activeTab, setActiveTab }) {
  const { isLicensed, isExpired, daysLeft, init } = useLicenseStore();
  const [showLicenseModal, setShowLicenseModal] = useState(false);

  useEffect(() => { init(); }, []);

  const renderItem = (item) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <button
        key={item.id}
        onClick={() => setActiveTab(item.id)}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
          isActive
            ? 'text-white'
            : 'text-[#3E4C66] hover:text-[#94A3B8] hover:bg-[#0D1420]/60'
        }`}
        style={isActive ? {
          background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.10) 100%)',
          borderLeft: '2px solid #6366F1',
        } : { borderLeft: '2px solid transparent' }}
      >
        <Icon className={`w-4 h-4 flex-shrink-0 transition-colors ${isActive ? 'text-[#6366F1]' : 'text-[#2A3346] group-hover:text-[#64748B]'}`} />
        <span>{item.name}</span>
        {item.id === 'profiles' && (
          <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#6366F1]/20 text-[#818CF8]">
            {isActive ? '●' : ''}
          </span>
        )}
      </button>
    );
  };

  const licenseStatus = isLicensed && !isExpired ? 'active' : isExpired ? 'expired' : 'none';

  return (
    <>
      <div className="w-60 h-full flex flex-col border-r border-[#0D1420]"
        style={{ background: 'linear-gradient(180deg, #080D18 0%, #0A1020 50%, #080C17 100%)' }}>

        {/* Logo */}
        <div className="px-5 py-5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-lg"
            style={{ background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)' }}>
            S
          </div>
          <div>
            <div className="text-white font-black text-sm tracking-tight">Shark Anty</div>
            <div className="text-[9px] text-[#2A3346] font-semibold uppercase tracking-widest">Anti-Detect Browser</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 flex flex-col gap-0.5">
          <div className="text-[9px] font-bold text-[#1E2D40] uppercase tracking-widest px-3 mb-2">Main</div>
          {MAIN_NAV.map(renderItem)}

          <div className="my-3 mx-2 border-t border-[#0D1420]" />

          <div className="text-[9px] font-bold text-[#1E2D40] uppercase tracking-widest px-3 mb-2">Tools</div>
          {TOOLS_NAV.map(renderItem)}
        </nav>

        {/* License Status Card */}
        <div className="px-3 pb-4 flex flex-col gap-2">
          {/* Status indicator */}
          <div
            className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 ${
              licenseStatus === 'active'
                ? 'bg-[#10B981]/5 border-[#10B981]/20'
                : licenseStatus === 'expired'
                ? 'bg-[#EF4444]/5 border-[#EF4444]/20'
                : 'bg-[#0D1420] border-[#1E2D40]'
            }`}
          >
            {licenseStatus === 'active' ? (
              <CheckCircle className="w-4 h-4 text-[#10B981] flex-shrink-0" />
            ) : licenseStatus === 'expired' ? (
              <AlertTriangle className="w-4 h-4 text-[#EF4444] flex-shrink-0" />
            ) : (
              <KeyRound className="w-4 h-4 text-[#3E4C66] flex-shrink-0" />
            )}
            <div>
              <div className={`font-semibold ${
                licenseStatus === 'active' ? 'text-[#10B981]' :
                licenseStatus === 'expired' ? 'text-[#EF4444]' : 'text-[#3E4C66]'
              }`}>
                {licenseStatus === 'active' ? 'Licensed' : licenseStatus === 'expired' ? 'Expired' : 'No License'}
              </div>
              {licenseStatus === 'active' && daysLeft > 0 && (
                <div className="text-[#2A3346] text-[10px]">{daysLeft} day{daysLeft !== 1 ? 's' : ''} left</div>
              )}
              {licenseStatus === 'none' && (
                <div className="text-[#2A3346] text-[10px]">Premium required</div>
              )}
            </div>
          </div>

          {/* Manage License Button */}
          <button
            onClick={() => setShowLicenseModal(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-white text-sm font-semibold rounded-xl transition-all duration-150 shadow-lg shadow-[#6366F1]/20 hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #6366F1 0%, #7C3AED 100%)' }}
          >
            <KeyRound className="w-4 h-4" />
            Manage License
          </button>
          <div className="text-center text-[9px] text-[#1A2540] font-semibold tracking-widest uppercase">v1.0.0</div>
        </div>
      </div>

      {showLicenseModal && <LicenseModal onClose={() => setShowLicenseModal(false)} />}
    </>
  );
}
