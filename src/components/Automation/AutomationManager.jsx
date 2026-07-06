import React, { useState } from 'react';
import api from '../../services/api';
import { Play, Square, ShieldAlert } from 'lucide-react';

export default function AutomationManager() {
  const [profileId, setProfileId] = useState('');
  const [urls, setUrls] = useState('https://google.com\nhttps://github.com');
  const [active, setActive] = useState(false);

  const startCampaign = async () => {
    const targets = urls.split('\n').filter(u => u.trim());
    await api.post('/automation/start', { profileId, targets });
    setActive(true);
  };

  const stopCampaign = async () => {
    await api.post('/automation/stop', { profileId });
    setActive(false);
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-black tracking-tight">Infinite Automation Runner</h1>
        <p className="text-sm text-muted">Initialize continuous human-like background traffic sequences.</p>
      </div>

      <div className="max-w-xl bg-card border border-border p-6 rounded-2xl flex flex-col gap-5">
        <h2 className="font-bold text-base flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-accent" /> Campaign Deployment Parameters
        </h2>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold tracking-wider text-muted uppercase">Sandbox Profile Target ID</label>
            <input
              type="text"
              placeholder="Paste Profile UUID here"
              value={profileId}
              onChange={(e) => setProfileId(e.target.value)}
              className="w-full bg-background border border-border focus:border-primary px-4 py-3 rounded-xl text-sm outline-none font-mono"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold tracking-wider text-muted uppercase">Navigation Link Matrix (One per line)</label>
            <textarea
              rows={4}
              value={urls}
              onChange={(e) => setUrls(e.target.value)}
              className="w-full bg-background border border-border focus:border-primary px-4 py-3 rounded-xl text-sm outline-none font-mono resize-none"
            />
          </div>

          {active ? (
            <button
              onClick={stopCampaign}
              className="w-full py-3 bg-destructive text-white text-sm font-bold tracking-wide rounded-xl shadow-sm flex items-center justify-center gap-2 hover:bg-destructive/90 transition-all"
            >
              <Square className="w-4 h-4 fill-current" /> STOP ACTIVE UNSTOPPABLE RUNNER
            </button>
          ) : (
            <button
              onClick={startCampaign}
              className="w-full py-3 bg-accent text-white text-sm font-bold tracking-wide rounded-xl shadow-accentNeon flex items-center justify-center gap-2 hover:bg-accent/90 transition-all"
            >
              <Play className="w-4 h-4 fill-current" /> EXECUTE CAMPAIGN IN sandbox MODE
            </button>
          )}
        </div>
      </div>
    </div>
  );
}