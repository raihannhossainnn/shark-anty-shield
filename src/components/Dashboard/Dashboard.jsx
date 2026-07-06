import React from 'react';
import StatsCards from './StatsCards';
import { useProfileStore } from '../../stores/profileStore';

export default function Dashboard() {
  const profiles = useProfileStore((state) => state.profiles);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-black tracking-tight">System Matrix Overview</h1>
        <p className="text-sm text-muted">Real-time status updates and operational telemetry parameters.</p>
      </div>
      <StatsCards profilesCount={profiles.length} />
      <div className="bg-card border border-border rounded-2xl p-6">
        <h2 className="font-bold text-lg mb-4">Core Virtuality Node Status</h2>
        <div className="text-sm text-muted py-8 text-center border border-dashed border-border rounded-xl">
          All fingerprint anti-detection subsystems are running optimally in structural sandbox mode.
        </div>
      </div>
    </div>
  );
}