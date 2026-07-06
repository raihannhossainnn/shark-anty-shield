import React, { useEffect, useState } from 'react';
import { useProfileStore } from '../../stores/profileStore';
import ProfileCard from './ProfileCard';
import ProfileCreate from './ProfileCreate';
import { Plus, RefreshCw } from 'lucide-react';

export default function ProfileList() {
  const { profiles, isLoading, fetchProfiles } = useProfileStore();
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    fetchProfiles();
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Isolated Web Domains</h1>
          <p className="text-sm text-muted">Manage independent hardware fingerprint allocation sets.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchProfiles()}
            className="p-3 bg-card border border-border hover:border-border/80 rounded-xl text-muted hover:text-white transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-primary' : ''}`} />
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-5 py-3 bg-primary text-black font-extrabold text-sm rounded-xl hover:opacity-90 transition-all shadow-neon"
          >
            <Plus className="w-4 h-4 stroke-[3px]" /> CREATE NODE
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-sm text-muted font-medium tracking-widest animate-pulse">
          LOADING ANTIDETECT SUBSYSTEM METRICS...
        </div>
      ) : profiles.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border rounded-2xl bg-card/20 text-sm text-muted font-medium">
          No virtual anti-detection instances found. Click "Create Node" to initialize.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((profile) => (
            <ProfileCard key={profile.id} profile={profile} />
          ))}
        </div>
      )}

      {showCreate && <ProfileCreate onClose={() => setShowCreate(false)} />}
    </div>
  );
}