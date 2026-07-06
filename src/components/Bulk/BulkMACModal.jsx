import React, { useState } from 'react';
import { X, Wifi } from 'lucide-react';

function generateRandomMac() {
  const hex = () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase();
  return `02:${hex()}:${hex()}:${hex()}:${hex()}:${hex()}`;
}

export default function BulkMACModal({ selectedIds, profiles, onClose, onApply }) {
  const [skipExisting, setSkipExisting] = useState(false);

  const handleAssign = () => {
    const updates = selectedIds.map(id => ({
      id,
      mac: generateRandomMac(),
    }));
    onApply(updates);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#0D1420] border border-[#1E2D40] rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6">
        <button onClick={onClose} className="absolute top-4 right-4 text-[#475569] hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-[#6366F1]/20 flex items-center justify-center">
            <Wifi className="w-4 h-4 text-[#6366F1]" />
          </div>
          <div>
            <h2 className="text-white font-bold text-base">Distribute MAC Addresses</h2>
            <p className="text-[#475569] text-xs">Assign a unique random MAC address to each selected profile. Each profile gets a different address.</p>
          </div>
        </div>

        <div className="mt-5 bg-[#060A12] border border-[#1E2D40] rounded-xl p-4">
          <div className="text-[#475569] text-xs font-bold uppercase tracking-wider mb-1">Selected Profiles</div>
          <div className="text-white text-2xl font-black">{selectedIds.length}</div>
        </div>

        <label className="flex items-center gap-2.5 mt-4 cursor-pointer">
          <input
            type="checkbox"
            checked={skipExisting}
            onChange={e => setSkipExisting(e.target.checked)}
            className="accent-[#6366F1] w-4 h-4"
          />
          <span className="text-sm text-[#94A3B8]">Skip profiles that already have a MAC address</span>
        </label>

        <p className="text-xs text-[#475569] mt-3">
          Will generate <strong className="text-white">{selectedIds.length}</strong> unique random MAC address(es)
        </p>

        <div className="flex items-center justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm text-[#64748B] hover:text-white transition-colors">Cancel</button>
          <button
            onClick={handleAssign}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold transition-all"
            style={{ background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)' }}
          >
            <Wifi className="w-4 h-4" /> Assign MACs
          </button>
        </div>
      </div>
    </div>
  );
}
