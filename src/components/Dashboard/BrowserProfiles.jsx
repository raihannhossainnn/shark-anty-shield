import React, { useState, useMemo, useEffect } from 'react';
import {
  Search, RefreshCw, Plus, Upload, MoreVertical,
  Play, Square, Trash2, Monitor, Globe, Lock,
  Edit, Copy, Cookie, ArrowRightLeft, Eraser,
  Users, Settings2, Sliders, UserCheck, Wifi,
  ChevronDown, X
} from 'lucide-react';
import { useProfileStore } from '../../stores/profileStore';
import { useLicenseStore } from '../../stores/licenseStore';
import ProfileCreate from '../Profiles/ProfileCreate';
import BulkProfileCreate from '../Bulk/BulkProfileCreate';
import LicenseModal from '../License/LicenseModal';
import BulkMACModal from '../Bulk/BulkMACModal';
import BulkUAModal from '../Bulk/BulkUAModal';
import BulkDistributeModal from '../Bulk/BulkDistributeModal';
import StatCard from '../UI/StatCard';

const OS_ICONS = {
  windows: '🪟',
  macos: '🍎',
  linux: '🐧',
  android: '🤖',
  ios: '📱',
};

const BROWSER_ICONS = {
  chrome: '🌐',
  safari: '🧭',
  firefox: '🦊',
  edge: '🔷',
};

const STAT_CARDS = [
  { key: 'total', label: 'Total Profiles', accent: '#22D3EE', icon: Monitor, sub: 'All configured profiles' },
  { key: 'running', label: 'Running', accent: '#10B981', icon: Play, sub: 'Active sessions now' },
  { key: 'stopped', label: 'Stopped', accent: '#6366F1', icon: Square, sub: 'Idle profiles' },
  { key: 'proxies', label: 'Proxies', accent: '#EC4899', icon: Globe, sub: 'Profiles with proxy' },
];

const PROFILE_COLORS = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EF4444', '#06B6D4'];

export default function BrowserProfiles() {
  const { profiles, groups, fetchProfiles, launchProfile, stopProfile, deleteProfile, deleteProfiles } = useProfileStore();
  const { isLicensed, isExpired } = useLicenseStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('All Groups');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showLicenseModal, setShowLicenseModal] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [editingProfile, setEditingProfile] = useState(null);
  const [showMACModal, setShowMACModal] = useState(false);
  const [showUAModal, setShowUAModal] = useState(false);
  const [showDistributeModal, setShowDistributeModal] = useState(false);

  useEffect(() => { fetchProfiles(); }, []);

  const filteredProfiles = useMemo(() => {
    return profiles.filter(p => {
      const matchesSearch = !searchQuery || p.name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGroup = groupFilter === 'All Groups' || p.group === groupFilter;
      const matchesStatus = statusFilter === 'All Status' || p.status === statusFilter.toLowerCase();
      return matchesSearch && matchesGroup && matchesStatus;
    });
  }, [profiles, searchQuery, groupFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: profiles.length,
    running: profiles.filter(p => p.status === 'running').length,
    stopped: profiles.filter(p => p.status !== 'running').length,
    proxies: profiles.filter(p => p.proxy).length,
  }), [profiles]);

  const handleNewProfile = () => {
    if (!isLicensed || isExpired) { setShowLicenseModal(true); return; }
    setShowCreateModal(true);
  };

  const handleBulkCreate = () => {
    if (!isLicensed || isExpired) { setShowLicenseModal(true); return; }
    setShowBulkModal(true);
  };

  // FIX: previously the "Open"/launch button, single Delete, and every bulk action had
  // NO license check at all — an unlicensed user could still open and run profiles.
  // requireLicense() is now called before every meaningful action; it returns false
  // (and pops the license modal) when there's no active license, so callers can bail out.
  const requireLicense = () => {
    if (!isLicensed || isExpired) {
      setShowLicenseModal(true);
      return false;
    }
    return true;
  };

  const toggleSelectAll = () => {
    setSelectedIds(selectedIds.length === filteredProfiles.length ? [] : filteredProfiles.map(p => p.id));
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleBulkDelete = () => {
    if (!requireLicense()) return;
    deleteProfiles(selectedIds);
    setSelectedIds([]);
  };

  const handleBulkStart = () => {
    if (!requireLicense()) return;
    selectedIds.forEach(id => launchProfile(id));
  };

  const handleBulkStop = () => {
    selectedIds.forEach(id => stopProfile(id));
  };

  const getOSLabel = (os) => {
    const map = { windows: 'Win', macos: 'Mac', linux: 'Linux', android: 'Android', ios: 'iOS' };
    return map[os] || os || 'Win';
  };

  const getBrowserLabel = (profile) => {
    const fp = profile.fingerprint || {};
    const br = fp.browser || 'chrome';
    const map = { chrome: 'Chrome', safari: 'Safari', firefox: 'Firefox', edge: 'Edge' };
    return map[br] || 'Chrome';
  };

  const getBrowserIcon = (profile) => {
    const fp = profile.fingerprint || {};
    const br = fp.browser || 'chrome';
    return BROWSER_ICONS[br] || '🌐';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Just now';
    const d = new Date(dateStr);
    const diff = Date.now() - d.getTime();
    const hrs = Math.floor(diff / 3600000);
    if (hrs < 1) return 'Just now';
    if (hrs < 24) return `${hrs} hr ago`;
    const days = Math.floor(hrs / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  return (
    <div className="flex flex-col gap-0 min-h-full h-full overflow-hidden sa-dot-grid"
      style={{ background: 'linear-gradient(160deg, rgba(3,7,10,0.55) 0%, rgba(5,10,14,0.4) 50%, rgba(3,7,10,0.55) 100%)' }}>

      {/* Status Strip */}
      <div className="flex items-center justify-between px-6 pt-5 pb-1">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#10B981]/40 bg-[#10B981]/5 text-[#10B981] text-xs font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shadow-[0_0_6px_#10B981]" />
          System Status: Optimal
        </div>
        <div
          className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold text-white"
          style={{
            background: stats.running > 0 ? 'linear-gradient(135deg, #10B981 0%, #0D9488 100%)' : 'linear-gradient(135deg, #1E2532 0%, #2A3346 100%)',
            boxShadow: stats.running > 0 ? '0 0 14px -2px #10B98180' : 'none',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-white" />
          {stats.running > 0 ? 'Engine Active' : 'Engine Standby'}
        </div>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between px-6 pt-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
            <Monitor className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-xl font-black text-white tracking-tight">Browser Profiles</h1>
          <span className="bg-[#6366F1]/20 text-[#818CF8] text-xs font-bold px-2.5 py-0.5 rounded-full border border-[#6366F1]/30">
            {profiles.length}
          </span>
        </div>
        {(!isLicensed || isExpired) && (
          <button
            onClick={() => setShowLicenseModal(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-xs font-semibold rounded-lg hover:bg-[#EF4444]/20 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            {isExpired ? 'License Expired' : 'No License'}
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-6 pt-4">
        {STAT_CARDS.map(card => (
          <StatCard key={card.key} label={card.label} accent={card.accent} icon={card.icon} value={stats[card.key]} sub={card.sub} />
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5 px-6 pt-4">
        <button
          onClick={handleNewProfile}
          className="flex items-center gap-2 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all duration-150 shadow-lg shadow-[#6366F1]/20"
          style={{ background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)' }}
        >
          {(!isLicensed || isExpired) ? <Lock className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          New Profile
        </button>

        <button
          onClick={handleBulkCreate}
          className="flex items-center gap-2 bg-[#131B2A] border border-[#1E2D40] hover:border-[#6366F1] text-[#94A3B8] hover:text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
        >
          {(!isLicensed || isExpired) && <Lock className="w-3.5 h-3.5 text-[#EF4444]" />}
          Bulk Create
        </button>

        <button className="flex items-center gap-2 bg-[#131B2A] border border-[#1E2D40] hover:border-[#6366F1] text-[#94A3B8] hover:text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          <Upload className="w-4 h-4" />
          Import
        </button>

        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#475569]" />
          <input
            type="text"
            placeholder="Search profiles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#131B2A] border border-[#1E2D40] rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-[#475569] outline-none focus:border-[#6366F1] transition-colors"
          />
        </div>

        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          className="bg-[#131B2A] border border-[#1E2D40] rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-[#6366F1] appearance-none cursor-pointer min-w-[130px]"
        >
          <option value="All Groups">All Groups</option>
          {groups.map(g => <option key={g} value={g}>{g}</option>)}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#131B2A] border border-[#1E2D40] rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-[#6366F1] appearance-none cursor-pointer min-w-[120px]"
        >
          <option value="All Status">All Status</option>
          <option value="Running">Running</option>
          <option value="Stopped">Stopped</option>
        </select>

        <button
          onClick={() => fetchProfiles()}
          className="p-2.5 bg-[#131B2A] border border-[#1E2D40] rounded-xl text-[#475569] hover:text-white hover:border-[#6366F1] transition-colors"
          title="Refresh"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Table */}
      {filteredProfiles.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20 px-6 mt-4">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5"
            style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
            <Monitor className="w-9 h-9 text-[#6366F1]" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">No Profiles Yet</h3>
          <p className="text-sm text-[#475569] text-center max-w-sm mb-6">
            Create your first browser profile to start isolated browsing sessions
          </p>
          <button
            onClick={handleNewProfile}
            className="flex items-center gap-2 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-[#6366F1]/20"
            style={{ background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)' }}
          >
            {(!isLicensed || isExpired) ? <Lock className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            New Profile
          </button>
        </div>
      ) : (
        <div className="flex-1 overflow-hidden mt-4">
          <div className="overflow-x-auto h-full">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#0A1019]">
                  <th className="text-left px-4 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === filteredProfiles.length && filteredProfiles.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-[#2A3346] bg-transparent accent-[#6366F1]"
                    />
                  </th>
                  {['Profile Name', 'OS', 'Browser', 'Status', 'Group', 'Proxy', 'Last Active', 'Actions'].map(col => (
                    <th key={col} className="text-left px-4 py-3 text-xs uppercase text-[#3E4C66] font-semibold tracking-wider">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredProfiles.map((profile, idx) => {
                  const isRunning = profile.status === 'running';
                  const color = PROFILE_COLORS[idx % PROFILE_COLORS.length];
                  const os = profile.fingerprint?.os || profile.os || 'windows';
                  const isSelected = selectedIds.includes(profile.id);
                  return (
                    <tr
                      key={profile.id}
                      className={`border-b border-[#111D2E]/80 transition-colors ${isSelected ? 'bg-[#6366F1]/5' : 'hover:bg-[#0F1929]/60'}`}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(profile.id)}
                          className="rounded border-[#2A3346] bg-transparent accent-[#6366F1]"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                            style={{ background: `linear-gradient(135deg, ${color} 0%, ${color}99 100%)` }}>
                            {idx + 1}
                          </div>
                          <span className="text-white font-semibold">{profile.name || 'Untitled'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[#64748B] text-xs">{OS_ICONS[os] || '💻'} {getOSLabel(os)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[#64748B] text-xs">{getBrowserIcon(profile)} {getBrowserLabel(profile)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                          isRunning ? 'bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20' : 'bg-[#1E2D40] text-[#475569]'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-[#10B981] animate-pulse' : 'bg-[#475569]'}`} />
                          {isRunning ? 'Running' : 'Stopped'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#475569] text-xs">{profile.group || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs ${profile.proxy ? 'text-[#6366F1]' : 'text-[#2A3346]'}`}>
                          {profile.proxy ? '● Proxy' : 'No Proxy'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#3E4C66] text-xs">{formatDate(profile.updatedAt || profile.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              if (!isRunning && !requireLicense()) return;
                              isRunning ? stopProfile(profile.id) : launchProfile(profile.id);
                            }}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                              isRunning
                                ? 'bg-[#EF4444]/10 text-[#EF4444] hover:bg-[#EF4444]/20'
                                : 'text-white hover:opacity-90'
                            }`}
                            style={!isRunning ? { background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)' } : {}}
                          >
                            {isRunning ? <Square className="w-3 h-3" /> : ((!isLicensed || isExpired) ? <Lock className="w-3 h-3" /> : <Play className="w-3 h-3" />)}
                            {isRunning ? 'Stop' : 'Open'}
                          </button>

                          {/* Context Menu */}
                          <div className="relative">
                            <button
                              onClick={() => setOpenMenuId(openMenuId === profile.id ? null : profile.id)}
                              className="p-1.5 rounded-lg text-[#3E4C66] hover:text-white hover:bg-[#1E2D40] transition-colors"
                            >
                              <MoreVertical className="w-3.5 h-3.5" />
                            </button>
                            {openMenuId === profile.id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)} />
                                <div className="absolute right-0 top-full mt-1 bg-[#0D1420] border border-[#1E2D40] rounded-xl shadow-2xl py-1.5 z-20 min-w-[180px]">
                                  
                                  {/* MANAGE section */}
                                  <div className="px-3 py-1 text-[10px] font-bold text-[#3E4C66] uppercase tracking-wider">Manage</div>
                                  <button
                                    onClick={() => { setOpenMenuId(null); setEditingProfile(profile); setShowCreateModal(true); }}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#94A3B8] hover:text-white hover:bg-[#1E2D40] transition-colors"
                                  >
                                    <Edit className="w-3.5 h-3.5" /> Edit
                                  </button>
                                  <button
                                    onClick={() => setOpenMenuId(null)}
                                    className="w-full flex items-center justify-between gap-2.5 px-3 py-2 text-xs text-[#94A3B8] hover:text-white hover:bg-[#1E2D40] transition-colors"
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <Copy className="w-3.5 h-3.5" /> Duplicate
                                    </div>
                                    <span className="text-[10px] bg-[#F59E0B]/20 text-[#F59E0B] px-1.5 py-0.5 rounded font-bold">PRO</span>
                                  </button>

                                  <div className="my-1 border-t border-[#1E2D40]" />

                                  {/* TOOLS section */}
                                  <div className="px-3 py-1 text-[10px] font-bold text-[#3E4C66] uppercase tracking-wider">Tools</div>
                                  <button
                                    onClick={() => setOpenMenuId(null)}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#94A3B8] hover:text-white hover:bg-[#1E2D40] transition-colors"
                                  >
                                    <ArrowRightLeft className="w-3.5 h-3.5" /> Transfer Group
                                  </button>
                                  <button
                                    onClick={() => setOpenMenuId(null)}
                                    className="w-full flex items-center justify-between gap-2.5 px-3 py-2 text-xs text-[#94A3B8] hover:text-white hover:bg-[#1E2D40] transition-colors"
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <Cookie className="w-3.5 h-3.5" /> Cookie Bot
                                    </div>
                                    <span className="text-[10px] bg-[#F59E0B]/20 text-[#F59E0B] px-1.5 py-0.5 rounded font-bold">PRO</span>
                                  </button>
                                  <button
                                    onClick={() => setOpenMenuId(null)}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#94A3B8] hover:text-white hover:bg-[#1E2D40] transition-colors"
                                  >
                                    <Eraser className="w-3.5 h-3.5" /> Clear cache
                                  </button>

                                  <div className="my-1 border-t border-[#1E2D40]" />

                                  {/* DANGER section */}
                                  <div className="px-3 py-1 text-[10px] font-bold text-[#3E4C66] uppercase tracking-wider">Danger</div>
                                  <button
                                    onClick={() => { setOpenMenuId(null); if (!requireLicense()) return; deleteProfile(profile.id); }}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" /> Delete
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-3 border-t border-[#111D2E] flex items-center justify-between">
            <span className="text-xs text-[#3E4C66]">{filteredProfiles.length} entries in all</span>
            <span className="text-xs text-[#3E4C66]">10 / page</span>
          </div>
        </div>
      )}

      {/* ============================================
          BULK ACTION BAR (bottom floating bar)
          Shows when profiles are selected
          ============================================ */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <div className="flex items-center gap-1 px-3 py-2 rounded-2xl shadow-2xl border border-[#1E2D40]"
            style={{ background: 'linear-gradient(135deg, #0D1420 0%, #131B2A 100%)', backdropFilter: 'blur(12px)' }}>
            
            {/* Selected count */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#6366F1]/20 rounded-xl mr-1">
              <span className="text-[#818CF8] text-xs font-bold">{selectedIds.length} selected</span>
            </div>

            <BulkActionBtn icon={Play} label="Start" color="#10B981" onClick={handleBulkStart} />
            <BulkActionBtn icon={Square} label="Stop" color="#F59E0B" onClick={handleBulkStop} />
            <BulkActionBtn icon={Users} label="Group" onClick={() => {}} />
            <BulkActionBtn icon={Sliders} label="Modify" onClick={() => {}} />
            <BulkActionBtn icon={Settings2} label="Distribute" onClick={() => setShowDistributeModal(true)} />
            <BulkActionBtn icon={UserCheck} label="UAs" onClick={() => setShowUAModal(true)} />
            <BulkActionBtn icon={Wifi} label="MAC" onClick={() => setShowMACModal(true)} />

            {/* More dropdown */}
            <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[#64748B] hover:text-white hover:bg-[#1E2D40] transition-colors text-xs font-semibold">
              <MoreVertical className="w-3.5 h-3.5" /> More
            </button>

            <div className="w-px h-6 bg-[#1E2D40] mx-1" />

            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors text-xs font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>

            {/* Close / deselect */}
            <button
              onClick={() => setSelectedIds([])}
              className="p-1.5 ml-1 rounded-lg text-[#3E4C66] hover:text-white hover:bg-[#1E2D40] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {showCreateModal && <ProfileCreate onClose={() => { setShowCreateModal(false); setEditingProfile(null); }} profile={editingProfile} />}
      {showBulkModal && <BulkProfileCreate onClose={() => setShowBulkModal(false)} />}
      {showLicenseModal && <LicenseModal onClose={() => setShowLicenseModal(false)} />}
      {showMACModal && <BulkMACModal selectedIds={selectedIds} profiles={profiles} onClose={() => setShowMACModal(false)} onApply={(updates) => { updates.forEach(u => console.log('MAC assign', u)); }} />}
      {showUAModal && <BulkUAModal selectedIds={selectedIds} onClose={() => setShowUAModal(false)} onApply={(updates) => { updates.forEach(u => console.log('UA assign', u)); }} />}
      {showDistributeModal && <BulkDistributeModal selectedIds={selectedIds} onClose={() => setShowDistributeModal(false)} onApply={(updates) => { updates.forEach(u => console.log('Proxy assign', u)); }} />}
    </div>
  );
}

// Helper: Bulk action button
function BulkActionBtn({ icon: Icon, label, color, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[#64748B] hover:text-white hover:bg-[#1E2D40] transition-colors text-xs font-semibold"
    >
      <Icon className="w-3.5 h-3.5" style={color ? { color } : {}} />
      {label}
    </button>
  );
}
