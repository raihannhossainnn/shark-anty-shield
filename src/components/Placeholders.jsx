import React from 'react';
import { FileQuestion } from 'lucide-react';

export function PlaceholderPage({ title }) {
  return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center">
        <FileQuestion className="w-12 h-12 text-[#2A3346] mx-auto mb-4" />
        <h2 className="text-lg font-semibold text-[#94A3B8]">{title}</h2>
        <p className="text-sm text-[#475569] mt-1">Coming Soon</p>
      </div>
    </div>
  );
}

export function Groups() { return <PlaceholderPage title="Groups" />; }
export function Extensions() { return <PlaceholderPage title="Extensions" />; }
export function Fingerprints() { return <PlaceholderPage title="Fingerprints" />; }
export function HelpCenter() { return <PlaceholderPage title="Help Center" />; }