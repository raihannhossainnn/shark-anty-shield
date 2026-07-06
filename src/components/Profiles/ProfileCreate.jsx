import React, { useState, useMemo, useCallback } from 'react';
import { useProfileStore } from '../../stores/profileStore';
import {
  X,
  Copy,
  Monitor,
  Smartphone,
  Apple,
  ChevronDown,
  RefreshCw,
  Globe,
  Clock,
  MapPin,
  Shield,
  Cpu,
  Volume2,
  ImageOff,
  VolumeX,
  Timer,
  Server,
  Shuffle,
  Link,
} from 'lucide-react';

// ──────────────────────────────────────────────
// Inline Toggle Component
// ──────────────────────────────────────────────
function Toggle({ value, onChange, label, desc }) {
  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <div className="text-sm text-white">{label}</div>
        {desc && <div className="text-xs text-[#64748B] mt-0.5">{desc}</div>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={`relative w-10 h-5 rounded-full transition-colors duration-200 flex-shrink-0 cursor-pointer ${
          value ? 'bg-[#6366F1]' : 'bg-[#2A3346]'
        }`}
        role="switch"
        aria-checked={value}
        aria-label={label}
      >
        <span
          className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${
            value ? 'left-[22px]' : 'left-[2px]'
          }`}
        />
      </button>
    </div>
  );
}

// ──────────────────────────────────────────────
// Inline ButtonGroup Component
// ──────────────────────────────────────────────
function ButtonGroup({ options, value, onChange, className = '' }) {
  return (
    <div className={`flex gap-1.5 flex-wrap ${className}`}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer ${
            value === opt.value
              ? 'bg-[#6366F1] text-white shadow-sm shadow-[#6366F1]/20'
              : 'bg-[#1A2233] text-[#94A3B8] hover:bg-[#2A3346] hover:text-white'
          }`}
        >
          {opt.icon && <span className="mr-1.5 inline-flex align-middle">{opt.icon}</span>}
          {opt.label}
        </button>
      ))}
    </div>
  );
}

// ──────────────────────────────────────────────
// Inline Select / Dropdown Component
// ──────────────────────────────────────────────
function Select({ value, onChange, options, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none bg-[#1A2233] border border-[#2A3346] focus:border-[#6366F1] text-sm text-white rounded-lg px-3 py-2.5 pr-9 outline-none transition-colors cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-[#1A2233] text-white">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] pointer-events-none" />
    </div>
  );
}

// ──────────────────────────────────────────────
// Inline Input Component
// ──────────────────────────────────────────────
function Input({ value, onChange, placeholder, className = '', type = 'text', ...props }) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full bg-[#1A2233] border border-[#2A3346] focus:border-[#6366F1] text-sm text-white rounded-lg px-3 py-2.5 outline-none transition-colors placeholder:text-[#475569] ${className}`}
      {...props}
    />
  );
}

// ──────────────────────────────────────────────
// Inline Textarea Component
// ──────────────────────────────────────────────
function Textarea({ value, onChange, placeholder, rows = 3, className = '' }) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={`w-full bg-[#1A2233] border border-[#2A3346] focus:border-[#6366F1] text-sm text-white rounded-lg px-3 py-2.5 outline-none transition-colors placeholder:text-[#475569] resize-none ${className}`}
    />
  );
}

// ──────────────────────────────────────────────
// Section Label
// ──────────────────────────────────────────────
function SectionLabel({ children, hint }) {
  return (
    <div className="flex items-center gap-2 mb-2">
      <label className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">{children}</label>
      {hint && <span className="text-[10px] text-[#475569]">{hint}</span>}
    </div>
  );
}

// ──────────────────────────────────────────────
// Constants
// ──────────────────────────────────────────────
const BROWSER_OPTIONS = [
  { value: 'chrome-147', label: 'Chrome 147' },
  { value: 'chrome-146', label: 'Chrome 146' },
  { value: 'firefox-138', label: 'Firefox 138' },
  { value: 'edge-147', label: 'Edge 147' },
  { value: 'safari-18', label: 'Safari 18' },
];

const UA_MAP = {
  'windows': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36',
  'macos': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36',
  'linux': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36',
  'android': 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36',
  'ios': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
};

const OS_OPTIONS = [
  { value: 'windows', label: 'Windows', icon: <Monitor className="w-3.5 h-3.5" /> },
  { value: 'macos', label: 'macOS', icon: <Apple className="w-3.5 h-3.5" /> },
  { value: 'linux', label: 'Linux', icon: <Monitor className="w-3.5 h-3.5" /> },
  { value: 'android', label: 'Android', icon: <Smartphone className="w-3.5 h-3.5" /> },
  { value: 'ios', label: 'iOS', icon: <Smartphone className="w-3.5 h-3.5" /> },
];

// OS-specific screen resolutions — each OS gets its own realistic screen sizes
const OS_SCREEN_RESOLUTIONS = {
  windows: ['1920x1080','2560x1440','1366x768','1440x900','1280x720','1600x900','1536x864','2560x1080','3840x2160','1280x800','1680x1050','1920x1200','3440x1440'],
  macos: ['2560x1440','1920x1080','1680x1050','1440x900','1280x800','2560x1600','3024x1964','2880x1800','3456x2234','2056x1329','1728x1117','5120x2880'],
  linux: ['1920x1080','2560x1440','1366x768','1440x900','1280x720','1600x900','3840x2160','2560x1080','1680x1050','1920x1200','3440x1440','1280x1024','1600x1200'],
  android: ['360x800','390x844','393x873','412x915','360x780','414x896','384x854','375x812','1080x2400','1440x3200','360x760','393x852','428x926','360x640','1080x2340'],
  ios: ['375x812','390x844','393x852','428x926','320x568','375x667','414x896','430x932','320x693','390x844','393x873','414x896','375x812','428x926'],
};

function getOsScreenResolution(os) {
  const pool = OS_SCREEN_RESOLUTIONS[os] || OS_SCREEN_RESOLUTIONS.windows;
  return pool[Math.floor(Math.random() * pool.length)];
}

const GROUP_OPTIONS = [
  { value: '', label: 'No Group' },
  { value: 'group-a', label: 'Group A' },
  { value: 'group-b', label: 'Group B' },
  { value: '__new__', label: '+ Create New' },
];

const PROXY_TYPES = [
  { value: 'http', label: 'HTTP' },
  { value: 'https', label: 'HTTPS' },
  { value: 'socks4', label: 'SOCKS4' },
  { value: 'socks5', label: 'SOCKS5' },
];

const IP_CHECKERS = [
  { value: 'ip-api', label: 'ip-api' },
  { value: 'ipinfo', label: 'ipinfo' },
  { value: 'ip2location', label: 'ip2location' },
  { value: 'ipwhois', label: 'ipwhois' },
  { value: 'proxycheck', label: 'proxycheck' },
];

const PLATFORM_PRESETS = [
  { value: 'none', label: 'None' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'amazon', label: 'Amazon' },
  { value: 'google', label: 'Google' },
  { value: 'twitter', label: 'Twitter/X' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'ebay', label: 'eBay' },
  { value: 'shopify', label: 'Shopify' },
];

const MAIN_TABS = ['General', 'Proxy', 'Platform', 'Fingerprint', 'Advanced'];
const PROXY_SUBTABS = ['Custom', 'Saved Proxies', 'Provider'];

// ──────────────────────────────────────────────
// Main Component
// ──────────────────────────────────────────────
export default function ProfileCreate({ onClose, onCreated }) {
  const { createProfile } = useProfileStore();
  const [isSaving, setIsSaving] = useState(false);

  // Main tab
  const [activeTab, setActiveTab] = useState('General');

  // General
  const [profileName, setProfileName] = useState('');
  const [browser, setBrowser] = useState('chrome-147');
  const [os, setOs] = useState('windows');
  const [userAgent, setUserAgent] = useState(UA_MAP['windows']);
  const [cookies, setCookies] = useState('');
  const [group, setGroup] = useState('');

  // Proxy - Custom
  const [proxySubTab, setProxySubTab] = useState('Custom');
  const [proxyType, setProxyType] = useState('https');
  const [proxyHost, setProxyHost] = useState('');
  const [proxyPort, setProxyPort] = useState('');
  const [proxyUser, setProxyUser] = useState('');
  const [proxyPass, setProxyPass] = useState('');
  const [ipChecker, setIpChecker] = useState('ip-api');

  // Platform
  const [platform, setPlatform] = useState('none');
  const [platformPreset, setPlatformPreset] = useState('none');
  const [startupUrls, setStartupUrls] = useState('');
  const [remark, setRemark] = useState('');

  // Fingerprint
  const [webrtc, setWebrtc] = useState('disabled');
  const [timezone, setTimezone] = useState('based_on_ip');
  const [geolocation, setGeolocation] = useState('based_on_ip');
  const [language, setLanguage] = useState('based_on_ip');
  const [resolution, setResolution] = useState('predefined');
  const [fonts, setFonts] = useState(true);
  const [macAddress, setMacAddress] = useState('');
  const [canvasNoise, setCanvasNoise] = useState(true);
  const [webglNoise, setWebglNoise] = useState(true);
  const [audioNoise, setAudioNoise] = useState(true);
  const [mediaDevices, setMediaDevices] = useState(true);
  const [clientRects, setClientRects] = useState(true);
  const [speechSynthesis, setSpeechSynthesis] = useState(false);

  // Advanced
  const [hardwareAccel, setHardwareAccel] = useState(true);
  const [blockImages, setBlockImages] = useState(false);
  const [blockAudio, setBlockAudio] = useState(false);
  const [autoClose, setAutoClose] = useState(false);
  const [doNotTrack, setDoNotTrack] = useState('default');
  const [executable, setExecutable] = useState('');

  // ── Handlers ──
  const handleOsChange = (val) => {
    setOs(val);
    setUserAgent(UA_MAP[val] || userAgent);
  };

  const generateMac = () => {
    const hex = () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase();
    setMacAddress(`${hex()}:${hex()}:${hex()}:${hex()}:${hex()}:${hex()}`);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard?.writeText(text).catch(() => {});
  };

  // Proxy paste-to-split handler
  const handleProxyPaste = useCallback((pastedText) => {
    if (!pastedText) return;
    const text = pastedText.trim();
    // host:port:user:pass format
    const m1 = text.match(/^([^:]+):(\d+):([^:]+):(.+)$/);
    if (m1) {
      setProxyHost(m1[1]);
      setProxyPort(m1[2]);
      setProxyUser(m1[3]);
      setProxyPass(m1[4]);
      return;
    }
    // user:pass@host:port format
    const m2 = text.match(/^([^:@]+):([^@]+)@([^:]+):(\d+)$/);
    if (m2) {
      setProxyUser(m2[1]);
      setProxyPass(m2[2]);
      setProxyHost(m2[3]);
      setProxyPort(m2[4]);
      return;
    }
    // protocol://user:pass@host:port
    const m3 = text.match(/^(https?|socks[45]):\/\/([^:]+):([^@]+)@([^:]+):(\d+)$/i);
    if (m3) {
      setProxyType(m3[1].toLowerCase());
      setProxyUser(m3[2]);
      setProxyPass(m3[3]);
      setProxyHost(m3[4]);
      setProxyPort(m3[5]);
      return;
    }
    // protocol://host:port
    const m4 = text.match(/^(https?|socks[45]):\/\/([^:]+):(\d+)$/i);
    if (m4) {
      setProxyType(m4[1].toLowerCase());
      setProxyHost(m4[2]);
      setProxyPort(m4[3]);
    }
  }, []);

  const handleOk = async () => {
    if (isSaving) return;
    setIsSaving(true);

    const profileData = {
      name: profileName || `Profile ${Date.now()}`,
      browser,
      os,
      userAgent,
      cookies,
      group,
      proxy: proxyHost ? {
        type: proxyType,
        host: proxyHost,
        port: proxyPort,
        username: proxyUser,
        password: proxyPass,
      } : null,
      platform,
      platformPreset,
      startupUrls: startupUrls.split('\n').filter(Boolean),
      remark,
      fingerprint: {
        os,
        userAgent,
        screenResolution: getOsScreenResolution(os),
        webrtc,
        timezone,
        geolocation,
        language,
        resolution,
        fonts,
        macAddress,
        canvasNoise,
        webglNoise,
        audioNoise,
        mediaDevices,
        clientRects,
        speechSynthesis,
        // DNS fraud detection bypass — always masked as N/A
        dnsLeakProtection: true,
        proxyDnsMask: 'N/A',
      },
      advanced: {
        hardwareAccel,
        blockImages,
        blockAudio,
        autoClose,
        doNotTrack,
        executable,
      },
    };

    const result = await createProfile(profileData);
    setIsSaving(false);
    if (result?.success) {
      onCreated?.(result.profile);
      onClose();
    }
  };

  // ── Overview data ──
  const browserLabel = BROWSER_OPTIONS.find((b) => b.value === browser)?.label || browser;
  const osLabel = OS_OPTIONS.find((o) => o.value === os)?.label || os;
  const webrtcLabel =
    webrtc === 'disabled' ? 'Disabled' : webrtc === 'real_ip' ? 'Real IP' : 'Proxy IP';
  const tzLabel =
    timezone === 'based_on_ip' ? 'Based on IP' : timezone === 'real' ? 'Real' : 'Custom';
  const geoLabel =
    geolocation === 'based_on_ip' ? 'Based on IP' : geolocation === 'real' ? 'Real' : 'Custom';

  // ──────────────────────────────────────────────
  // Tab Content Renderers
  // ──────────────────────────────────────────────

  const renderGeneral = () => (
    <div className="flex flex-col gap-6">
      {/* Profile Name */}
      <div>
        <SectionLabel>Profile Name</SectionLabel>
        <Input value={profileName} onChange={setProfileName} placeholder="Enter profile name" />
      </div>

      {/* Browser */}
      <div>
        <SectionLabel>Browser</SectionLabel>
        <Select value={browser} onChange={setBrowser} options={BROWSER_OPTIONS} className="max-w-xs" />
      </div>

      {/* Operating System */}
      <div>
        <SectionLabel>Operating System</SectionLabel>
        <ButtonGroup options={OS_OPTIONS} value={os} onChange={handleOsChange} />
      </div>

      {/* User Agent */}
      <div>
        <SectionLabel>User Agent</SectionLabel>
        <div className="relative">
          <Input
            value={userAgent}
            onChange={setUserAgent}
            placeholder="User agent string"
            className="pr-10 font-mono text-xs"
          />
          <button
            type="button"
            onClick={() => copyToClipboard(userAgent)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white transition-colors cursor-pointer"
            title="Copy user agent"
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cookies */}
      <div>
        <SectionLabel>Cookies</SectionLabel>
        <Input value={cookies} onChange={setCookies} placeholder="Paste cookies JSON or string" />
      </div>

      {/* Group */}
      <div>
        <SectionLabel>Group</SectionLabel>
        <Select value={group} onChange={setGroup} options={GROUP_OPTIONS} className="max-w-xs" />
      </div>
    </div>
  );

  const renderProxy = () => (
    <div className="flex flex-col gap-6">
      {/* Proxy Sub-tabs */}
      <div className="flex gap-1 border-b border-[#2A3346] pb-0">
        {PROXY_SUBTABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setProxySubTab(tab)}
            className={`px-4 py-2.5 text-xs font-medium transition-all border-b-2 -mb-px cursor-pointer ${
              proxySubTab === tab
                ? 'text-[#6366F1] border-[#6366F1]'
                : 'text-[#64748B] border-transparent hover:text-[#94A3B8]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {proxySubTab === 'Custom' && (
        <div className="flex flex-col gap-6 mt-2">
          {/* Proxy Type */}
          <div>
            <SectionLabel>Proxy Type</SectionLabel>
            <ButtonGroup options={PROXY_TYPES} value={proxyType} onChange={setProxyType} />
          </div>

          {/* Host + Port */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <SectionLabel hint="paste full string to auto-split">Host</SectionLabel>
              <Input
                value={proxyHost}
                onChange={setProxyHost}
                placeholder="e.g. 192.168.1.1 or paste full proxy string"
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData('text');
                  if (pasted.includes(':')) {
                    e.preventDefault();
                    handleProxyPaste(pasted);
                  }
                }}
              />
            </div>
            <div>
              <SectionLabel>Port</SectionLabel>
              <Input value={proxyPort} onChange={setProxyPort} placeholder="e.g. 8080" type="text" />
            </div>
          </div>

          {/* Username + Password */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <SectionLabel>
                Username <span className="normal-case tracking-normal font-normal text-[#475569]">(optional)</span>
              </SectionLabel>
              <Input value={proxyUser} onChange={setProxyUser} placeholder="Username" />
            </div>
            <div>
              <SectionLabel>
                Password <span className="normal-case tracking-normal font-normal text-[#475569]">(optional)</span>
              </SectionLabel>
              <Input value={proxyPass} onChange={setProxyPass} placeholder="Password" type="password" />
            </div>
          </div>

          {/* IP Checker */}
          <div>
            <SectionLabel>IP Checker</SectionLabel>
            <Select value={ipChecker} onChange={setIpChecker} options={IP_CHECKERS} className="max-w-xs" />
          </div>

          {/* Check Proxy Button */}
          <div>
            <button
              type="button"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#6366F1] hover:bg-[#5558E6] text-white text-sm font-medium rounded-lg transition-colors shadow-sm shadow-[#6366F1]/20 cursor-pointer"
            >
              <Globe className="w-4 h-4" />
              Check Proxy
            </button>
          </div>
        </div>
      )}

      {proxySubTab === 'Saved Proxies' && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Server className="w-10 h-10 text-[#2A3346] mb-3" />
          <p className="text-sm text-[#64748B]">No saved proxies yet.</p>
          <p className="text-xs text-[#475569] mt-1">Add proxies in Settings or import a list.</p>
        </div>
      )}

      {proxySubTab === 'Provider' && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Link className="w-10 h-10 text-[#2A3346] mb-3" />
          <p className="text-sm text-[#64748B]">No proxy provider configured.</p>
          <p className="text-xs text-[#475569] mt-1">Connect a provider to auto-assign proxies.</p>
        </div>
      )}
    </div>
  );

  const renderPlatform = () => (
    <div className="flex flex-col gap-6">
      {/* Platform */}
      <div>
        <SectionLabel>Platform</SectionLabel>
        <Select
          value={platform}
          onChange={setPlatform}
          options={[
            { value: 'none', label: 'None' },
            { value: 'custom', label: 'Custom' },
          ]}
          className="max-w-xs"
        />
      </div>

      {/* Platform Presets */}
      <div>
        <SectionLabel>Platform Presets</SectionLabel>
        <ButtonGroup options={PLATFORM_PRESETS} value={platformPreset} onChange={setPlatformPreset} />
      </div>

      {/* Startup URLs */}
      <div>
        <SectionLabel>Startup URLs</SectionLabel>
        <Textarea
          value={startupUrls}
          onChange={setStartupUrls}
          placeholder="One URL per line"
          rows={4}
        />
      </div>

      {/* Remark */}
      <div>
        <SectionLabel>Remark</SectionLabel>
        <Textarea
          value={remark}
          onChange={setRemark}
          placeholder="Add a note for this profile..."
          rows={3}
        />
      </div>
    </div>
  );

  const renderFingerprint = () => (
    <div className="flex flex-col gap-6">
      {/* WebRTC */}
      <div>
        <SectionLabel>WebRTC</SectionLabel>
        <ButtonGroup
          options={[
            { value: 'disabled', label: 'Disabled' },
            { value: 'real_ip', label: 'Real IP' },
            { value: 'proxy_ip', label: 'Proxy IP' },
          ]}
          value={webrtc}
          onChange={setWebrtc}
        />
      </div>

      {/* Timezone */}
      <div>
        <SectionLabel hint="Detect from proxy">Timezone</SectionLabel>
        <ButtonGroup
          options={[
            { value: 'based_on_ip', label: 'Based on IP' },
            { value: 'real', label: 'Real' },
            { value: 'custom', label: 'Custom' },
          ]}
          value={timezone}
          onChange={setTimezone}
        />
      </div>

      {/* Geolocation */}
      <div>
        <SectionLabel hint="Ask permission">Geolocation</SectionLabel>
        <ButtonGroup
          options={[
            { value: 'based_on_ip', label: 'Based on IP' },
            { value: 'real', label: 'Real' },
            { value: 'custom', label: 'Custom' },
          ]}
          value={geolocation}
          onChange={setGeolocation}
        />
      </div>

      {/* Language */}
      <div>
        <SectionLabel>Language</SectionLabel>
        <ButtonGroup
          options={[{ value: 'based_on_ip', label: 'Based on IP' }]}
          value={language}
          onChange={setLanguage}
        />
      </div>

      {/* Resolution */}
      <div>
        <SectionLabel>Resolution</SectionLabel>
        <ButtonGroup
          options={[
            { value: 'predefined', label: 'Predefined' },
            { value: 'based_on_ua', label: 'Based on UA' },
          ]}
          value={resolution}
          onChange={setResolution}
        />
      </div>

      {/* Fonts */}
      <Toggle value={fonts} onChange={setFonts} label="Fonts" />

      {/* MAC Address */}
      <div>
        <SectionLabel>MAC Address</SectionLabel>
        <div className="flex items-center gap-3">
          <Input
            value={macAddress}
            onChange={setMacAddress}
            placeholder="XX:XX:XX:XX:XX:XX"
            className="max-w-xs font-mono uppercase"
          />
          <button
            type="button"
            onClick={generateMac}
            className="text-xs text-[#6366F1] hover:text-[#818CF8] font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            Random
          </button>
        </div>
        <p className="text-xs text-[#475569] mt-1.5">Randomized MAC address for network-level fingerprint isolation</p>
      </div>

      {/* ── Noise Injection Section ── */}
      <div className="border-t border-[#1E293B] pt-5">
        <div className="text-xs font-bold text-[#64748B] uppercase tracking-wider mb-3">
          Noise Injection
        </div>
        <div className="flex flex-col gap-1">
          <Toggle
            value={canvasNoise}
            onChange={setCanvasNoise}
            label="Canvas Noise"
            desc="Unique canvas fingerprint per profile"
          />
          <Toggle
            value={webglNoise}
            onChange={setWebglNoise}
            label="WebGL Noise"
            desc="Unique WebGL fingerprint per profile"
          />
          <Toggle
            value={audioNoise}
            onChange={setAudioNoise}
            label="Audio Noise"
            desc="Unique AudioContext output per profile"
          />
          <Toggle
            value={mediaDevices}
            onChange={setMediaDevices}
            label="Media Devices"
            desc="Unique media device list per profile"
          />
          <Toggle value={clientRects} onChange={setClientRects} label="Client Rects" />
          <Toggle value={speechSynthesis} onChange={setSpeechSynthesis} label="Speech Synthesis" />
        </div>
      </div>
    </div>
  );

  const renderAdvanced = () => (
    <div className="flex flex-col gap-1">
      <Toggle
        value={hardwareAccel}
        onChange={setHardwareAccel}
        label="Hardware Acceleration"
        desc="Use GPU rendering"
      />
      <Toggle
        value={blockImages}
        onChange={setBlockImages}
        label="Block Images"
        desc="Prevent image loading"
      />
      <Toggle
        value={blockAudio}
        onChange={setBlockAudio}
        label="Block Audio"
        desc="Prevent media autoplay"
      />
      <Toggle
        value={autoClose}
        onChange={setAutoClose}
        label="Auto Close"
        desc="Close browser after session ends"
      />

      {/* Do Not Track */}
      <div className="flex items-center justify-between py-3">
        <div>
          <div className="text-sm text-white">Do Not Track</div>
        </div>
        <Select
          value={doNotTrack}
          onChange={setDoNotTrack}
          options={[
            { value: 'default', label: 'Default' },
            { value: 'enabled', label: 'Enabled' },
            { value: 'disabled', label: 'Disabled' },
          ]}
          className="w-36"
        />
      </div>

      {/* Executable */}
      <div className="flex flex-col gap-2 py-3">
        <SectionLabel>Executable</SectionLabel>
        <Input
          value={executable}
          onChange={setExecutable}
          placeholder="Path to browser executable (optional)"
        />
      </div>

      {/* Note */}
      <p className="text-[11px] text-[#475569] mt-4 pt-4 border-t border-[#1E293B]">
        Browser launch is unavailable in web mode
      </p>
    </div>
  );

  // ── Tab content map ──
  const tabContent = {
    General: renderGeneral,
    Proxy: renderProxy,
    Platform: renderPlatform,
    Fingerprint: renderFingerprint,
    Advanced: renderAdvanced,
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50">
      <div className="w-full h-full max-w-full max-h-full bg-[#121826] flex flex-col">
        {/* ── Top Bar: Tabs + Close ── */}
        <div className="flex items-center justify-between border-b border-[#1E293B] px-6 py-0 flex-shrink-0">
          <div className="flex">
            {MAIN_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-3.5 text-sm font-medium transition-all border-b-2 -mb-px cursor-pointer ${
                  activeTab === tab
                    ? 'text-[#6366F1] border-[#6366F1]'
                    : 'text-[#64748B] border-transparent hover:text-[#94A3B8] hover:border-[#2A3346]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#64748B] hover:text-white hover:bg-[#1E2532] transition-colors cursor-pointer mr-1"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Body: Left Content + Right Overview ── */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left Panel */}
          <div className="flex-1 overflow-y-auto px-8 py-6">
            {tabContent[activeTab]?.()}
          </div>

          {/* Right Overview Panel */}
          <div className="w-72 bg-[#151C28] border-l border-[#1E293B] p-4 flex-shrink-0 overflow-y-auto">
            <h3 className="text-xs font-bold text-[#64748B] uppercase tracking-wider mb-5">Overview</h3>

            <div className="flex flex-col gap-4">
              <OverviewRow label="Browser" value={browserLabel} />
              <OverviewRow label="OS" value={osLabel} />
              <OverviewRow label="UA" value={userAgent} truncate />
              <OverviewRow label="WebRTC" value={webrtcLabel} />
              <OverviewRow label="Timezone" value={tzLabel} />
              <OverviewRow label="Location" value={geoLabel} />
            </div>
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="flex items-center justify-between border-t border-[#1E293B] px-8 py-4 flex-shrink-0 bg-[#121826]">
          <button
            type="button"
            onClick={handleOk}
            disabled={isSaving}
            className="bg-[#6366F1] hover:bg-[#5558E6] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg px-6 py-2.5 transition-colors shadow-sm shadow-[#6366F1]/20 cursor-pointer"
          >
            {isSaving ? 'Saving...' : 'OK'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-[#1E2532] hover:bg-[#2A3346] text-[#94A3B8] text-sm font-medium rounded-lg px-6 py-2.5 transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// Overview Row Helper
// ──────────────────────────────────────────────
function OverviewRow({ label, value, truncate = false }) {
  return (
    <div>
      <div className="text-xs text-[#64748B] mb-0.5">{label}</div>
      <div
        className={`text-sm text-white ${
          truncate ? 'truncate max-w-[240px]' : ''
        }`}
        title={truncate ? value : undefined}
      >
        {value || '—'}
      </div>
    </div>
  );
}