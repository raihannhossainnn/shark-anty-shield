import React from 'react';
import Sidebar from './Sidebar';

export default function Layout({ children, activeTab, setActiveTab }) {
  return (
    <div className="w-screen h-screen flex text-white overflow-hidden sa-dot-grid">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 h-full overflow-y-auto" style={{ background: 'transparent' }}>
        {children}
      </main>
    </div>
  );
}
