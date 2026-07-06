import React, { useState } from 'react';
import { X, Share2 } from 'lucide-react';
import { useProxyStore } from '../../stores/proxyStore';

export default function BulkDistributeModal({ selectedIds, onClose, onApply }) {
  const { proxies } = useProxyStore();
  const [strategy, setStrategy] = useState('roundrobin');
  const [countryFilter, setCountryFilter] = useState('all');
  const [skipExisting, setSkipExisting] = useState(false);

  const countries = [...new Set(proxies.map(p => p.country).filter(Boolean))];

  const filteredProxies = countryFilter === 'all' ? proxies :
    proxies.filter(p => p.country === countryFilter);

  const handleDistribute = () => {
    if (filteredProxies.length === 0) return;
    let pool = [...filteredProxies];
    if (strategy === 'shuffle') pool = pool.sort(() => Math.random() - 0.5);

    const updates = selectedIds.map((id, i) => ({
      id,
      proxy: pool[i % pool.length],
    }));
    onApply(updates);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#0D1420] border border-[#1E2D40] rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6">
        <button onClick={onClose} className="absolute top-4 right-4 text-[#475569] hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-[#6366F1]/20 flex items-center justify-center">
            <Share2 className="w-4 h-4 text-[#6366F1]" />
          </div>
          <div>
            <h2 className="text-white font-bold text-base">Distribute Proxies</h2>
            <p className="text-[#475569] text-xs">Assign one proxy per selected profile. Existing proxies on those profiles will be replaced.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-[#060A12] border border-[#1E2D40] rounded-xl p-3">
            <div className="text-[#475569] text-xs font-bold uppercase tracking-wider mb-1">Profiles</div>
            <div className="text-white text-2xl font-black">{selectedIds.length}</div>
          </div>
          <div className="bg-[#060A12] border border-[#1E2D40] rounded-xl p-3">
            <div className="text-[#475569] text-xs font-bold uppercase tracking-wider mb-1">Proxies in Pool</div>
            <div className="text-white text-2xl font-black">{filteredProxies.length}</div>
          </div>
        </div>

        {/* Country Filter */}
        <div className="mb-4">
          <label className="text-xs font-bold text-[#475569] uppercase tracking-wider block mb-2">Country Filter</label>
          <select
            value={countryFilter}
            onChange={e => setCountryFilter(e.target.value)}
            className="w-full bg-[#060A12] border border-[#1E2D40] rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-[#6366F1]"
          >
            <option value="all">All countries ({proxies.length} proxies)</option>
            {countries.map(c => (
              <option key={c} value={c}>{c} ({proxies.filter(p => p.country === c).length} proxies)</option>
            ))}
          </select>
        </div>

        {/* Strategy */}
        <div className="mb-4">
          <label className="text-xs font-bold text-[#475569] uppercase tracking-wider block mb-2">Strategy</label>
          <div className="flex flex-col gap-2">
            {[
              { value: 'roundrobin', label: 'Round-robin', desc: 'Cycle through proxies if there aren\'t enough' },
              { value: 'shuffle', label: 'Shuffle + cycle', desc: 'Randomise proxy order, then cycle' },
              { value: 'strict', label: 'Strict 1-to-1', desc: 'Stop after the proxy pool runs out' },
            ].map(opt => (
              <label key={opt.value}
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                  strategy === opt.value ? 'border-[#6366F1] bg-[#6366F1]/10' : 'border-[#1E2D40] hover:border-[#2A3346]'
                }`}>
                <input type="radio" name="strategy" value={opt.value} checked={strategy === opt.value}
                  onChange={() => setStrategy(opt.value)} className="accent-[#6366F1] mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-white">{opt.label}</div>
                  <div className="text-xs text-[#475569]">{opt.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer mb-4">
          <input type="checkbox" checked={skipExisting} onChange={e => setSkipExisting(e.target.checked)} className="accent-[#6366F1] w-4 h-4" />
          <span className="text-sm text-[#94A3B8]">Skip profiles that already have a proxy</span>
        </label>

        <p className="text-xs text-[#475569] mb-5">
          Will assign proxies to <strong className="text-white">{selectedIds.length}</strong> profile(s)
        </p>

        <div className="flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-[#64748B] hover:text-white transition-colors">Cancel</button>
          <button onClick={handleDistribute}
            disabled={filteredProxies.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold transition-all disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)' }}>
            <Share2 className="w-4 h-4" /> Distribute
          </button>
        </div>
      </div>
    </div>
  );
}
