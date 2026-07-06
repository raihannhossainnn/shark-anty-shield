import React from 'react';
import { ShieldAlert } from 'lucide-react';

export default function Logo() {
  return (
    <div className="flex items-center gap-2.5 px-2">
      <div className="bg-gradient-to-tr from-primary to-secondary p-1.5 rounded-lg shadow-neon">
        <ShieldAlert className="w-5 h-5 text-black font-bold" />
      </div>
      <span className="font-extrabold text-lg tracking-wider bg-gradient-to-r from-white to-muted bg-clip-text text-transparent">
        SHARK<span className="text-primary font-medium text-sm ml-1">ANTY</span>
      </span>
    </div>
  );
}