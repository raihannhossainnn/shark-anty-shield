import React, { useState, useEffect } from 'react';
import Layout from './components/Layout/Layout';
import BrowserProfiles from './components/Dashboard/BrowserProfiles';
import ProxiesDashboard from './components/Proxies/ProxiesDashboard';
import UserAgentsDashboard from './components/UserAgents/UserAgentsDashboard';
import AutomationManager from './components/Automation/AutomationManager';
import Settings from './components/Settings/Settings';
import SecurityPanel from './components/Security/SecurityPanel';
import { SharkRecycleBin } from './components/RecycleBin/SharkRecycleBin';
import { Groups, Extensions, Fingerprints, HelpCenter } from './components/Placeholders';
import { ToastProvider } from './components/UI/Toast';
import { useLicenseStore } from './stores/licenseStore';

export default function App() {
  const [activeTab, setActiveTab] = useState('profiles');
  const { init } = useLicenseStore();

  useEffect(() => {
    init(); // Check license on startup
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'profiles':     return <BrowserProfiles />;
      case 'groups':       return <Groups />;
      case 'proxies':      return <ProxiesDashboard />;
      case 'userAgents':   return <UserAgentsDashboard />;
      case 'extensions':   return <Extensions />;
      case 'automation':   return <AutomationManager />;
      case 'security':     return <SecurityPanel />;
      case 'fingerprints': return <Fingerprints />;
      case 'recycle':      return <SharkRecycleBin />;
      case 'settings':     return <Settings />;
      case 'help':         return <HelpCenter />;
      default:             return <BrowserProfiles />;
    }
  };

  return (
    <ToastProvider>
      <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
        {renderContent()}
      </Layout>
    </ToastProvider>
  );
}
