import React from 'react';
import { ToggleLeft, Globe, ShieldCheck } from 'lucide-react';

export default function StatsCards({ profilesCount }) {
  const cards = [
    { title: 'Total Profiles', value: profilesCount, icon: ToggleLeft, color: 'text-primary' },
    { title: 'Active Proxies', value: '12 / 14', icon: Globe, color: 'text-accent' },
    { title: 'System Security', value: 'Secure', icon: ShieldCheck, color: 'text-success' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div key={i} className="bg-card border border-border p-6 rounded-2xl flex items-center justify-between shadow-sm hover:border-border/80 transition-all">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium text-muted tracking-wide">{card.title}</span>
              <span className="text-3xl font-black tracking-tight">{card.value}</span>
            </div>
            <div className={`p-4 bg-background border border-border rounded-xl ${card.color}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}