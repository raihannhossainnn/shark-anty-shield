import React, { useState } from 'react';
import { X, Monitor } from 'lucide-react';
import { useProfileStore } from '../../stores/profileStore';

const UA_POOL = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
];

export default function BulkUAModal({ selectedIds, onClose, onApply }) {
  const [strategy, setStrategy] = useState('shuffle');
  const [osFilter, setOsFilter] = useState('all');
  const [skipExisting, setSkipExisting] = useState(false);

  const filteredPool = osFilter === 'all' ? UA_POOL :
    UA_POOL.filter(ua => {
      if (osFilter === 'windows') return ua.includes('Windows');
      if (osFilter === 'mac') return ua.includes('Macintosh');
      if (osFilter === 'linux') return ua.includes('Linux') && !ua.includes('Android');
      if (osFilter === 'android') return ua.includes('Android');
      if (osFilter === 'ios') return ua.includes('iPhone') || ua.includes('iPad');
      return true;
    });

  const handleDistribute = () => {
    let pool = [...filteredPool];
    if (strategy === 'shuffle') pool = pool.sort(() => Math.random() - 0.5);

    const updates = selectedIds.map((id, i) => ({
      id,
      userAgent: pool[i % pool.length],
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
            <Monitor className="w-4 h-4 text-[#6366F1]" />
          </div>
          <div>
            <h2 className="text-white font-bold text-base">Distribute User Agents</h2>
            <p className="text-[#475569] text-xs">Assign one user agent per selected profile. Existing user agents on those profiles will be replaced.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-[#060A12] border border-[#1E2D40] rounded-xl p-3">
            <div className="text-[#475569] text-xs font-bold uppercase tracking-wider mb-1">Profiles</div>
            <div className="text-white text-2xl font-black">{selectedIds.length}</div>
          </div>
          <div className="bg-[#060A12] border border-[#1E2D40] rounded-xl p-3">
            <div className="text-[#475569] text-xs font-bold uppercase tracking-wider mb-1">UAs in Pool</div>
            <div className="text-white text-2xl font-black">{filteredPool.length}</div>
          </div>
        </div>

        {/* OS Filter */}
        <div className="mb-4">
          <label className="text-xs font-bold text-[#475569] uppercase tracking-wider block mb-2">OS Filter</label>
          <select
            value={osFilter}
            onChange={e => setOsFilter(e.target.value)}
            className="w-full bg-[#060A12] border border-[#1E2D40] rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-[#6366F1]"
          >
            <option value="all">All OS ({UA_POOL.length} UAs)</option>
            <option value="windows">Windows</option>
            <option value="mac">macOS</option>
            <option value="linux">Linux</option>
            <option value="android">Android</option>
            <option value="ios">iOS</option>
          </select>
        </div>

        {/* Strategy */}
        <div className="mb-4">
          <label className="text-xs font-bold text-[#475569] uppercase tracking-wider block mb-2">Strategy</label>
          <div className="flex flex-col gap-2">
            {[
              { value: 'roundrobin', label: 'Round-robin', desc: 'Cycle through UAs if there aren\'t enough' },
              { value: 'shuffle', label: 'Shuffle + cycle', desc: 'Randomise UA order, then cycle' },
              { value: 'strict', label: 'Strict 1-to-1', desc: 'Stop after the UA pool runs out' },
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
          <span className="text-sm text-[#94A3B8]">Skip profiles that already have a user agent</span>
        </label>

        <p className="text-xs text-[#475569] mb-5">Will assign UAs to <strong className="text-white">{selectedIds.length}</strong> profile(s)</p>

        <div className="flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-[#64748B] hover:text-white transition-colors">Cancel</button>
          <button onClick={handleDistribute}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold transition-all"
            style={{ background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)' }}>
            <Monitor className="w-4 h-4" /> Distribute
          </button>
        </div>
      </div>
    </div>
  );
}
