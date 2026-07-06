import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { useProfileStore } from '../../stores/profileStore';
import {
  X,
  Monitor,
  Globe,
  Shield,
  Wifi,
  Clock,
  Copy,
  Check,
  Info,
  Shuffle,
  RotateCcw,
  Zap,
  Tag,
  Layers,
  Fingerprint,
  Settings,
  FileText,
  ChevronDown,
} from 'lucide-react';

// ============================================
// Constants
// ============================================
const OS_OPTIONS = [
  { value: 'windows', label: 'Windows', short: 'Windows', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36' },
  { value: 'macos', label: 'macOS', short: 'macOS', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36' },
  { value: 'linux', label: 'Linux', short: 'Linux', ua: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36' },
  { value: 'android', label: 'Android', short: 'Android', ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36' },
  { value: 'ios', label: 'iOS', short: 'iOS', ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1' },
];

const BROWSER_OPTIONS = [
  { value: 'chrome', label: 'Chrome 147' },
  { value: 'firefox', label: 'Firefox 136' },
  { value: 'edge', label: 'Edge 147' },
  { value: 'opera', label: 'Opera 133' },
];

// OS-specific screen resolutions — each OS gets its own realistic screen sizes
const OS_SCREEN_RESOLUTIONS = {
  windows: [
    '1920x1080', '2560x1440', '1366x768', '1440x900', '1280x720',
    '1600x900', '1536x864', '2560x1080', '3840x2160', '1280x800',
    '1680x1050', '1920x1200', '3440x1440',
  ],
  macos: [
    '2560x1440', '1920x1080', '1680x1050', '1440x900', '1280x800',
    '2560x1600', '3024x1964', '2880x1800', '3456x2234', '2056x1329',
    '1728x1117', '5120x2880',
  ],
  linux: [
    '1920x1080', '2560x1440', '1366x768', '1440x900', '1280x720',
    '1600x900', '3840x2160', '2560x1080', '1680x1050', '1920x1200',
    '3440x1440', '1280x1024', '1600x1200',
  ],
  android: [
    '360x800', '390x844', '393x873', '412x915', '360x780',
    '414x896', '384x854', '375x812', '1080x2400', '1440x3200',
    '360x760', '393x852', '428x926', '360x640', '1080x2340',
  ],
  ios: [
    '375x812', '390x844', '393x852', '428x926', '320x568',
    '375x667', '414x896', '430x932', '320x693', '390x844',
    '393x873', '414x896', '375x812', '428x926',
  ],
};

// Track used resolutions per OS to avoid duplicates within a batch
const usedResolutions = {};
const LANGUAGES = ['en-US,en;q=0.9', 'en-GB,en;q=0.9', 'de-DE,de;q=0.9', 'fr-FR,fr;q=0.9', 'zh-CN,zh;q=0.9', 'ja-JP,ja;q=0.9', 'ar-SA,ar;q=0.9'];
const TIMEZONES = ['Asia/Dhaka', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Berlin', 'Asia/Tokyo', 'Asia/Dubai', 'Australia/Sydney'];

const SAMPLE_PROXIES = [
  { id: 'none', label: 'None' },
  { id: 'p1', label: 'US - socks5://192.168.1.1:1080' },
  { id: 'p2', label: 'DE - http://10.0.0.1:8080' },
  { id: 'p3', label: 'JP - socks5://172.16.0.1:9050' },
];

const GROUPS = [
  { value: '', label: 'No Group' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'social', label: 'Social Media' },
  { value: 'ecommerce', label: 'E-Commerce' },
  { value: 'testing', label: 'Testing' },
];

const TABS = [
  { value: 'general', label: 'General', icon: FileText },
  { value: 'perProfile', label: 'Per Profile', icon: Layers },
  { value: 'fingerprint', label: 'Fingerprint', icon: Fingerprint },
  { value: 'advanced', label: 'Advanced', icon: Settings },
];

// ============================================
// Helpers
// ============================================
function randomPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateNames(count, prefix) {
  const names = [];
  for (let i = 1; i <= count; i++) {
    names.push(`${prefix} ${i}`);
  }
  return names;
}

function generateUA(os) {
  const chromeVersion = 120 + Math.floor(Math.random() * 30);
  const templates = {
    windows: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chromeVersion}.0.0.0 Safari/537.36`,
    macos: `Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chromeVersion}.0.0.0 Safari/537.36`,
    linux: `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chromeVersion}.0.0.0 Safari/537.36`,
    android: `Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chromeVersion}.0.0.0 Mobile Safari/537.36`,
    ios: `Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1`,
  };
  return templates[os] || templates.windows;
}

// Get unique screen resolution for an OS (no duplicates within batch)
function getUniqueScreenResolution(os) {
  const pool = OS_SCREEN_RESOLUTIONS[os] || OS_SCREEN_RESOLUTIONS.windows;
  if (!usedResolutions[os]) usedResolutions[os] = new Set();
  const available = pool.filter(r => !usedResolutions[os].has(r));
  // If all used, reset and start over
  if (available.length === 0) {
    usedResolutions[os].clear();
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const picked = available[Math.floor(Math.random() * available.length)];
  usedResolutions[os].add(picked);
  return picked;
}

// Reset used resolutions tracking (call before each batch submit)
function resetResolutionTracker() {
  Object.keys(usedResolutions).forEach(k => delete usedResolutions[k]);
}

function truncate(str, maxLen = 60) {
  if (!str || str.length <= maxLen) return str;
  return str.slice(0, maxLen) + '...';
}

// ============================================
// Inline Sub-Components
// ============================================
const Toggle = ({ value, onChange, label, desc }) => (
  <div className="flex items-center justify-between">
    <div>
      <div className="text-xs font-semibold text-text-primary">{label}</div>
      {desc && <div className="text-[10px] text-text-muted mt-0.5">{desc}</div>}
    </div>
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={`relative w-10 h-5 rounded-full transition-colors duration-200 flex-shrink-0 ${
        value ? 'bg-accent' : 'bg-border'
      }`}
    >
      <span
        className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-200 ${
          value ? 'left-5' : 'left-0.5'
        }`}
      />
    </button>
  </div>
);

const ButtonGroup = ({ options, value, onChange, className = '' }) => (
  <div className={`inline-flex items-center bg-input border border-border rounded-lg p-0.5 ${className}`}>
    {options.map((opt) => {
      const isSelected = value === opt.value;
      return (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap ${
            isSelected
              ? 'bg-accent text-white shadow-sm'
              : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
          }`}
        >
          {opt.icon && <span className="mr-1.5 flex-shrink-0">{opt.icon}</span>}
          {opt.label}
        </button>
      );
    })}
  </div>
);

const SectionTitle = ({ children, className = '' }) => (
  <div className={`text-[10px] font-bold tracking-wider text-text-muted uppercase ${className}`}>
    {children}
  </div>
);

const FieldLabel = ({ children, icon: Icon }) => (
  <label className="text-[10px] font-bold tracking-wider text-text-muted uppercase flex items-center gap-1.5">
    {Icon && <Icon className="w-3 h-3" />}
    {children}
  </label>
);

const inputClass = 'w-full bg-input border border-border focus:border-accent px-3 py-2.5 rounded-lg text-sm outline-none font-medium text-text-primary placeholder:text-text-faint transition-colors';
const selectClass = 'w-full bg-input border border-border focus:border-accent px-3 py-2.5 rounded-lg text-sm outline-none font-medium text-text-primary transition-colors appearance-none cursor-pointer';
const textareaClass = 'w-full bg-input border border-border focus:border-accent px-3 py-2.5 rounded-lg text-sm outline-none font-medium text-text-primary placeholder:text-text-faint transition-colors resize-none';

// ============================================
// OS Icon Helper
// ============================================
const getOsIcon = (os) => {
  switch (os) {
    case 'windows': return '🪟';
    case 'macos': return '🍎';
    case 'linux': return '🐧';
    case 'android': return '🤖';
    case 'ios': return '📱';
    default: return '💻';
  }
};

// ============================================
// Main Component
// ============================================
export default function BulkProfileCreate({ onClose, onCreated }) {
  const { createBulkProfiles } = useProfileStore();
  // ---- State ----
  const [activeTab, setActiveTab] = useState('general');
  const [count, setCount] = useState(5);
  const [prefix, setPrefix] = useState('Profile');
  const [submitting, setSubmitting] = useState(false);

  // Template state (General tab)
  const [browser, setBrowser] = useState('chrome');
  // MULTI-OS: support selecting multiple OS types for bulk creation
  const [selectedOsList, setSelectedOsList] = useState(['windows']);
  const os = selectedOsList[0] || 'windows'; // primary OS for template display
  const [ua, setUa] = useState(OS_OPTIONS[0].ua);
  const [startupTabs, setStartupTabs] = useState('');
  const [group, setGroup] = useState('');
  const [proxyId, setProxyId] = useState('none');
  const [remark, setRemark] = useState('');

  // Per-profile state
  const [perProfiles, setPerProfiles] = useState([]);

  // Fingerprint state
  const [webrtc, setWebrtc] = useState('fake');
  const [timezoneMode, setTimezoneMode] = useState('ip');
  const [languageMode, setLanguageMode] = useState('ip');
  const [resolutionMode, setResolutionMode] = useState('predefined');
  const [fonts, setFonts] = useState(false);
  const [canvasNoise, setCanvasNoise] = useState(true);
  const [webglNoise, setWebglNoise] = useState(true);
  const [audioNoise, setAudioNoise] = useState(false);
  const [mediaDevices, setMediaDevices] = useState(false);
  const [clientRects, setClientRects] = useState(false);
  const [speechNoise, setSpeechNoise] = useState(false);
  const [macAddress, setMacAddress] = useState(false);

  // Advanced state
  const [dnt, setDnt] = useState('default');
  const [hardwareAccel, setHardwareAccel] = useState(true);
  const [blockImages, setBlockImages] = useState(false);
  const [blockAudio, setBlockAudio] = useState(false);
  const [autoClose, setAutoClose] = useState(false);

  // Scroll refs for virtualization
  const tableContainerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);
  const ROW_HEIGHT = 60;
  const VISIBLE_BUFFER = 5;

  // ---- Derived ----
  const generatedNames = useMemo(() => generateNames(count, prefix), [count, prefix]);
  const selectedOs = OS_OPTIONS.find(o => o.value === os);
  // Build OS display string for multi-OS selection
  const selectedOsDisplay = selectedOsList.length === 1
    ? OS_OPTIONS.find(o => o.value === selectedOsList[0])?.short || 'Windows'
    : selectedOsList.map(o => OS_OPTIONS.find(op => op.value === o)?.short || o).join(', ');
  const selectedBrowser = BROWSER_OPTIONS.find(b => b.value === browser);
  const selectedProxy = SAMPLE_PROXIES.find(p => p.id === proxyId);

  // ---- Initialize per-profiles when count changes ----
  useEffect(() => {
    setPerProfiles((prev) => {
      const newProfiles = [];
      for (let i = 0; i < count; i++) {
        if (prev[i]) {
          newProfiles.push({
            ...prev[i],
            name: `${prefix} ${i + 1}`,
          });
        } else {
          newProfiles.push({
            name: `${prefix} ${i + 1}`,
            uaMode: 'auto',
            customUA: '',
            proxyId: proxyId,
          });
        }
      }
      return newProfiles;
    });
  }, [count, prefix]);

  // ---- Handlers ----
  // Toggle an OS in the multi-select list
  const handleOsToggle = (val) => {
    setSelectedOsList(prev => {
      const next = prev.includes(val)
        ? prev.filter(v => v !== val)   // remove
        : [...prev, val];               // add
      // Must have at least one OS selected
      if (next.length === 0) return prev;
      // Update primary OS + UA for template display
      const primary = next[0];
      const found = OS_OPTIONS.find(o => o.value === primary);
      if (found) setUa(found.ua);
      return next;
    });
  };

  const handleCountChange = (val) => {
    const num = parseInt(val, 10);
    if (isNaN(num) || num < 1) return;
    if (num > 1000) { setCount(1000); return; }
    setCount(num);
  };

  const handleRandomizeAllUA = () => {
    setPerProfiles((prev) =>
      prev.map((p) => ({
        ...p,
        uaMode: 'auto',
        customUA: '',
        _autoUA: generateUA(os),
      }))
    );
  };

  const handleResetUA = () => {
    setPerProfiles((prev) =>
      prev.map((p) => ({
        ...p,
        uaMode: 'auto',
        customUA: '',
        _autoUA: undefined,
      }))
    );
  };

  const handleApplyGlobalProxy = () => {
    setPerProfiles((prev) =>
      prev.map((p) => ({
        ...p,
        proxyId: proxyId,
      }))
    );
  };

  const handleRandomizeNames = () => {
    const adjectives = ['Swift', 'Silent', 'Dark', 'Hidden', 'Stealth', 'Ghost', 'Shadow', 'Phantom', 'Crypto', 'Neo', 'Ultra', 'Alpha', 'Bravo', 'Delta', 'Echo'];
    const nouns = ['Fox', 'Wolf', 'Hawk', 'Eagle', 'Shark', 'Viper', 'Raven', 'Spider', 'Tiger', 'Bear', 'Lynx', 'Owl', 'Cobra', 'Panther', 'Falcon'];
    setPerProfiles((prev) =>
      prev.map(() => ({
        name: `${randomPick(adjectives)} ${randomPick(nouns)}`,
        uaMode: 'auto',
        customUA: '',
        proxyId: proxyId,
      }))
    );
  };

  const updatePerProfile = useCallback((index, field, value) => {
    setPerProfiles((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  }, []);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      resetResolutionTracker(); // clear unique resolution tracker for new batch
      const profilesData = perProfiles.map((pp, i) => {
        // MULTI-OS: distribute OS types round-robin across profiles
        const profileOs = selectedOsList[i % selectedOsList.length];
        const profileUa = pp.uaMode === 'custom' && pp.customUA
          ? pp.customUA
          : generateUA(profileOs);
        // OS-specific unique screen resolution
        const profileResolution = getUniqueScreenResolution(profileOs);

        return {
          name: pp.name || generatedNames[i] || `${prefix} ${i + 1}`,
          browser,
          os: profileOs,
          userAgent: profileUa,
          group,
          remark,
          startupUrls: startupTabs.split('\n').filter(Boolean),
          proxy: pp.proxyId && pp.proxyId !== 'none' ? { id: pp.proxyId } : null,
          fingerprint: {
            os: profileOs,
            userAgent: profileUa,
            screenResolution: profileResolution,
            webRTC: webrtc,
            timezone: timezoneMode,
            language: languageMode,
            canvasNoise,
            webGLNoise: webglNoise,
            audioNoise,
            mediaDevices,
            clientRects,
            speechNoise,
            macAddress,
            // DNS fraud detection bypass — always masked as N/A
            dnsLeakProtection: true,
            proxyDnsMask: 'N/A',
          },
        };
      });
      await createBulkProfiles(profilesData);
      onCreated?.(profilesData);
      onClose();
    } catch (err) {
      console.error('Bulk creation failed:', err);
    }
    setSubmitting(false);
  };

  // ---- Virtualized table calculation ----
  const totalHeight = perProfiles.length * ROW_HEIGHT;
  const startIdx = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - VISIBLE_BUFFER);
  const visibleCount = Math.ceil(400 / ROW_HEIGHT) + VISIBLE_BUFFER * 2;
  const endIdx = Math.min(perProfiles.length, startIdx + visibleCount);
  const visibleProfiles = perProfiles.slice(startIdx, endIdx);

  const handleScroll = (e) => {
    setScrollTop(e.target.scrollTop);
  };

  // ---- Noise summary for overview ----
  const noiseSummary = useMemo(() => {
    const parts = [];
    if (canvasNoise) parts.push('Canvas: On');
    if (webglNoise) parts.push('WebGL: On');
    if (audioNoise) parts.push('Audio: On');
    if (mediaDevices) parts.push('Media: On');
    if (clientRects) parts.push('Rects: On');
    if (speechNoise) parts.push('Speech: On');
    if (macAddress) parts.push('MAC: On');
    return parts.length > 0 ? parts.join(', ') : 'All Off';
  }, [canvasNoise, webglNoise, audioNoise, mediaDevices, clientRects, speechNoise, macAddress]);

  // ---- WebRTC label ----
  const webrtcLabel = useMemo(() => {
    switch (webrtc) {
      case 'disabled': return 'Disabled';
      case 'real': return 'Real IP';
      case 'fake': return 'Proxy IP';
      default: return 'Proxy IP';
    }
  }, [webrtc]);

  // ---- Timezone label ----
  const tzLabel = useMemo(() => {
    switch (timezoneMode) {
      case 'ip': return 'Based on IP';
      case 'real': return 'Real';
      case 'custom': return 'Custom';
      default: return 'Based on IP';
    }
  }, [timezoneMode]);

  // ---- Copied state for UA ----
  const [uaCopied, setUaCopied] = useState(false);
  const handleCopyUA = () => {
    navigator.clipboard?.writeText(ua);
    setUaCopied(true);
    setTimeout(() => setUaCopied(false), 1500);
  };

  // ---- Render Tabs ----
  const renderTabs = () => (
    <div className="flex items-center border-b border-border px-6 flex-shrink-0">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => setActiveTab(tab.value)}
            className={`relative inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors ${
              isActive
                ? 'text-accent-light'
                : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            <Icon className="w-4 h-4" />
            {tab.label}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />
            )}
          </button>
        );
      })}
    </div>
  );

  // ---- Render General Tab ----
  const renderGeneralTab = () => (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      {/* BATCH SETTINGS */}
      <div className="space-y-4">
        <SectionTitle>Batch Settings</SectionTitle>

        <div className="grid grid-cols-2 gap-4">
          {/* Count */}
          <div className="space-y-1.5">
            <FieldLabel>Count</FieldLabel>
            <div className="relative">
              <input
                type="number"
                min={1}
                max={1000}
                value={count}
                onChange={(e) => handleCountChange(e.target.value)}
                className={inputClass + ' pr-24'}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-text-muted font-medium">
                profiles (max 1000)
              </span>
            </div>
          </div>

          {/* Name Prefix */}
          <div className="space-y-1.5">
            <FieldLabel>Name Prefix</FieldLabel>
            <div className="relative">
              <input
                type="text"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                className={inputClass + ' pr-16'}
                placeholder="Profile"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-text-muted font-mono">
                {prefix.length}/30
              </span>
            </div>
          </div>
        </div>

        {/* Live Preview */}
        <div className="bg-input/60 border border-border/60 rounded-lg p-3">
          <div className="text-[10px] font-bold tracking-wider text-text-muted uppercase mb-2">Live Preview</div>
          <div className="text-xs text-text-secondary font-mono">
            {count <= 10 ? (
              generatedNames.join(', ')
            ) : (
              <>
                {generatedNames.slice(0, 3).join(', ')}, ... , {generatedNames[generatedNames.length - 1]}
              </>
            )}
          </div>
        </div>
      </div>

      {/* PROFILE TEMPLATE */}
      <div className="space-y-4">
        <SectionTitle>Profile Template</SectionTitle>
        <p className="text-[11px] text-text-muted -mt-2">Settings below will be applied to all generated profiles as defaults.</p>

        {/* Browser + OS Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <FieldLabel icon={Globe}>Browser</FieldLabel>
            <div className="relative">
              <select
                value={browser}
                onChange={(e) => setBrowser(e.target.value)}
                className={selectClass}
              >
                {BROWSER_OPTIONS.map((b) => (
                  <option key={b.value} value={b.value}>{b.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
            </div>
          </div>
          <div className="space-y-1.5">
            <FieldLabel icon={Monitor}>Operating System</FieldLabel>
            <p className="text-[10px] text-accent/80 mb-1.5">Select one or more OS — profiles will be distributed across selected OS types</p>
            <div className="flex flex-wrap gap-2">
              {OS_OPTIONS.map((o) => {
                const isSelected = selectedOsList.includes(o.value);
                return (
                  <button
                    key={o.value}
                    type="button"
                    onClick={() => handleOsToggle(o.value)}
                    className={`inline-flex items-center justify-center px-3 py-2 text-xs font-medium rounded-lg transition-all duration-150 border ${
                      isSelected
                        ? 'bg-accent/20 border-accent/60 text-accent-light shadow-glow-accent'
                        : 'bg-input border-border text-text-secondary hover:text-text-primary hover:bg-white/5 hover:border-border-light'
                    }`}
                  >
                    {getOsIcon(o.value)}
                    <span className="ml-1.5">{o.label}</span>
                    {isSelected && (
                      <span className="ml-1.5 w-4 h-4 rounded-full bg-accent text-white text-[9px] font-bold flex items-center justify-center">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {selectedOsList.length > 1 && (
              <div className="text-[10px] text-text-muted mt-1.5">
                Profiles will be distributed: {selectedOsList.map(o => OS_OPTIONS.find(op => op.value === o)?.label).join(', ')}
                {` — each with its own OS-specific screen size`}
              </div>
            )}
          </div>
        </div>

        {/* User Agent */}
        <div className="space-y-1.5">
          <FieldLabel icon={Shield} className="gap-2">
            User Agent
            <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-accent/10 text-accent-light ml-1">
              <Info className="w-2.5 h-2.5" />
            </span>
          </FieldLabel>
          <div className="relative">
            <input
              type="text"
              value={ua}
              onChange={(e) => setUa(e.target.value)}
              className={inputClass + ' pr-10 text-xs font-mono'}
            />
            <button
              type="button"
              onClick={handleCopyUA}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-white/5 transition-colors"
              title="Copy User Agent"
            >
              {uaCopied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Startup Tabs */}
        <div className="space-y-1.5">
          <FieldLabel>Startup Tabs</FieldLabel>
          <textarea
            value={startupTabs}
            onChange={(e) => setStartupTabs(e.target.value)}
            placeholder="One URL per line"
            rows={3}
            className={textareaClass}
          />
        </div>

        {/* Group + Proxy Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <FieldLabel icon={Layers}>Group</FieldLabel>
            <div className="relative">
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                className={selectClass}
              >
                {GROUPS.map((g) => (
                  <option key={g.value} value={g.value}>{g.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
            </div>
          </div>
          <div className="space-y-1.5">
            <FieldLabel icon={Wifi}>Proxy</FieldLabel>
            <div className="relative">
              <select
                value={proxyId}
                onChange={(e) => setProxyId(e.target.value)}
                className={selectClass}
              >
                {SAMPLE_PROXIES.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Remark */}
        <div className="space-y-1.5">
          <FieldLabel icon={FileText}>Remark</FieldLabel>
          <input
            type="text"
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="Optional note for this batch"
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );

  // ---- Render Per Profile Tab ----
  const renderPerProfileTab = () => (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-6 py-3 border-b border-border flex-shrink-0 flex-wrap">
        <button
          type="button"
          onClick={handleRandomizeAllUA}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-accent text-white rounded-lg hover:bg-accent-hover transition-colors"
        >
          <Shuffle className="w-3 h-3" />
          Randomize All UA
        </button>
        <button
          type="button"
          onClick={handleResetUA}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-text-secondary border border-border rounded-lg hover:bg-white/5 hover:text-text-primary transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Reset UA
        </button>
        <button
          type="button"
          onClick={handleApplyGlobalProxy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-text-secondary border border-border rounded-lg hover:bg-white/5 hover:text-text-primary transition-colors"
        >
          <Wifi className="w-3 h-3" />
          Apply Global Proxy to All
        </button>
        <button
          type="button"
          onClick={handleRandomizeNames}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-text-secondary border border-border rounded-lg hover:bg-white/5 hover:text-text-primary transition-colors"
        >
          <Tag className="w-3 h-3" />
          Randomize Names
        </button>
      </div>

      {/* Table Header */}
      <div className="flex items-center px-6 py-2 bg-background-secondary border-b border-border text-[10px] font-bold tracking-wider text-text-muted uppercase flex-shrink-0">
        <div className="w-8 text-center">#</div>
        <div className="flex-1 min-w-0 pl-3">Profile Name</div>
        <div className="flex-1 min-w-0 pl-3">User-Agent</div>
        <div className="w-48 pl-3">Proxy</div>
      </div>

      {/* Virtualized Table Body */}
      <div
        ref={tableContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto overflow-x-hidden"
        style={{ maxHeight: 400 }}
      >
        <div style={{ height: totalHeight, position: 'relative' }}>
          {visibleProfiles.map((profile, localIdx) => {
            const globalIdx = startIdx + localIdx;
            const autoUA = profile._autoUA || generateUA(os);
            const displayUA = profile.uaMode === 'custom' ? profile.customUA : autoUA;

            return (
              <div
                key={globalIdx}
                className="absolute left-0 right-0 flex items-center px-6 border-b border-border/40 hover:bg-white/[0.02] transition-colors"
                style={{ top: globalIdx * ROW_HEIGHT, height: ROW_HEIGHT }}
              >
                {/* Row Number */}
                <div className="w-8 text-center text-xs text-text-faint font-mono">
                  {globalIdx + 1}
                </div>

                {/* Profile Name */}
                <div className="flex-1 min-w-0 pl-3 pr-2">
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => updatePerProfile(globalIdx, 'name', e.target.value)}
                    className="w-full bg-transparent border border-transparent hover:border-border focus:border-accent focus:bg-input px-2 py-1.5 rounded-md text-xs font-medium text-text-primary outline-none transition-colors"
                  />
                </div>

                {/* User-Agent */}
                <div className="flex-1 min-w-0 pl-3 pr-2">
                  {profile.uaMode === 'custom' ? (
                    <input
                      type="text"
                      value={profile.customUA}
                      onChange={(e) => updatePerProfile(globalIdx, 'customUA', e.target.value)}
                      placeholder="Enter custom UA..."
                      className="w-full bg-transparent border border-accent/30 focus:border-accent px-2 py-1.5 rounded-md text-[11px] font-mono text-text-secondary outline-none transition-colors"
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-text-muted truncate flex-1" title={displayUA}>
                        {truncate(displayUA, 50)}
                      </span>
                    </div>
                  )}
                  {/* Toggle Auto/Custom */}
                  <div className="flex items-center gap-1 mt-0.5">
                    <button
                      type="button"
                      onClick={() => updatePerProfile(globalIdx, 'uaMode', 'auto')}
                      className={`px-1.5 py-0.5 text-[9px] font-bold rounded transition-colors ${
                        profile.uaMode === 'auto'
                          ? 'bg-accent/20 text-accent-light'
                          : 'text-text-faint hover:text-text-muted'
                      }`}
                    >
                      Auto
                    </button>
                    <button
                      type="button"
                      onClick={() => updatePerProfile(globalIdx, 'uaMode', 'custom')}
                      className={`px-1.5 py-0.5 text-[9px] font-bold rounded transition-colors ${
                        profile.uaMode === 'custom'
                          ? 'bg-accent/20 text-accent-light'
                          : 'text-text-faint hover:text-text-muted'
                      }`}
                    >
                      Custom
                    </button>
                  </div>
                </div>

                {/* Proxy */}
                <div className="w-48 pl-3">
                  <div className="relative">
                    <select
                      value={profile.proxyId || 'none'}
                      onChange={(e) => updatePerProfile(globalIdx, 'proxyId', e.target.value)}
                      className="w-full bg-transparent border border-transparent hover:border-border focus:border-accent focus:bg-input px-2 py-1.5 rounded-md text-xs text-text-secondary outline-none transition-colors appearance-none cursor-pointer pr-6"
                    >
                      {SAMPLE_PROXIES.map((p) => (
                        <option key={p.id} value={p.id}>{p.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 text-text-muted pointer-events-none" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Table Footer */}
      <div className="px-6 py-2 border-t border-border text-[10px] text-text-muted flex-shrink-0">
        Showing {Math.min(endIdx, perProfiles.length)} of {perProfiles.length} profiles
      </div>
    </div>
  );

  // ---- Render Fingerprint Tab ----
  const renderFingerprintTab = () => (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      {/* GLOBAL FINGERPRINT */}
      <div className="space-y-4">
        <SectionTitle>Global Fingerprint</SectionTitle>
        <p className="text-[11px] text-text-muted -mt-2">These settings apply to ALL created profiles in this batch.</p>

        {/* WebRTC */}
        <div className="space-y-2">
          <FieldLabel icon={Wifi}>WebRTC</FieldLabel>
          <ButtonGroup
            options={[
              { value: 'disabled', label: 'Disabled' },
              { value: 'real', label: 'Real IP' },
              { value: 'fake', label: 'Proxy IP' },
            ]}
            value={webrtc}
            onChange={setWebrtc}
          />
        </div>

        {/* Timezone */}
        <div className="space-y-2">
          <FieldLabel icon={Clock}>Timezone</FieldLabel>
          <ButtonGroup
            options={[
              { value: 'ip', label: 'Based on IP' },
              { value: 'real', label: 'Real' },
              { value: 'custom', label: 'Custom' },
            ]}
            value={timezoneMode}
            onChange={setTimezoneMode}
          />
        </div>

        {/* Language */}
        <div className="space-y-2">
          <FieldLabel icon={Globe}>Language</FieldLabel>
          <ButtonGroup
            options={[
              { value: 'ip', label: 'Based on IP' },
            ]}
            value={languageMode}
            onChange={setLanguageMode}
          />
        </div>

        {/* Resolution */}
        <div className="space-y-2">
          <FieldLabel icon={Monitor}>Resolution</FieldLabel>
          <ButtonGroup
            options={[
              { value: 'predefined', label: 'Predefined' },
              { value: 'ua', label: 'Based on UA' },
            ]}
            value={resolutionMode}
            onChange={setResolutionMode}
          />
        </div>

        {/* Fonts Toggle */}
        <Toggle value={fonts} onChange={setFonts} label="Randomize Fonts" desc="Shuffle available font list for each profile" />
      </div>

      {/* NOISE INJECTION */}
      <div className="space-y-4">
        <SectionTitle className="pt-4 border-t border-border">Noise Injection</SectionTitle>
        <p className="text-[11px] text-text-muted -mt-2">Inject controlled noise into browser APIs to prevent fingerprinting.</p>

        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
          <Toggle value={canvasNoise} onChange={setCanvasNoise} label="Canvas Noise" desc="Randomize canvas pixel output" />
          <Toggle value={webglNoise} onChange={setWebglNoise} label="WebGL Noise" desc="Spoof GPU renderer fingerprint" />
          <Toggle value={audioNoise} onChange={setAudioNoise} label="Audio Noise" desc="Randomize audio fingerprint" />
          <Toggle value={mediaDevices} onChange={setMediaDevices} label="Media Devices" desc="Spoof media device enumeration" />
          <Toggle value={clientRects} onChange={setClientRects} label="Client Rects" desc="Add noise to getClientRects" />
          <Toggle value={speechNoise} onChange={setSpeechNoise} label="Speech" desc="Randomize speech synthesis voice" />
          <Toggle value={macAddress} onChange={setMacAddress} label="MAC Address" desc="Spoof network interface MAC" />
        </div>
      </div>
    </div>
  );

  // ---- Render Advanced Tab ----
  const renderAdvancedTab = () => (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      <SectionTitle>Advanced Settings</SectionTitle>
      <p className="text-[11px] text-text-muted -mt-2">Fine-tune browser behavior for all profiles in this batch.</p>

      <div className="space-y-4">
        {/* Do Not Track */}
        <div className="space-y-1.5">
          <FieldLabel>Do Not Track</FieldLabel>
          <ButtonGroup
            options={[
              { value: 'default', label: 'Default' },
              { value: 'enabled', label: 'Enabled' },
              { value: 'disabled', label: 'Disabled' },
            ]}
            value={dnt}
            onChange={setDnt}
          />
        </div>

        <div className="h-px bg-border" />

        {/* Toggles */}
        <div className="space-y-4">
          <Toggle
            value={hardwareAccel}
            onChange={setHardwareAccel}
            label="Hardware Acceleration"
            desc="Use GPU for rendering. Disable for better compatibility."
          />
          <Toggle
            value={blockImages}
            onChange={setBlockImages}
            label="Block Images"
            desc="Prevent loading of images to save bandwidth"
          />
          <Toggle
            value={blockAudio}
            onChange={setBlockAudio}
            label="Block Audio"
            desc="Mute and block audio playback"
          />
          <Toggle
            value={autoClose}
            onChange={setAutoClose}
            label="Auto Close"
            desc="Automatically close browser after session ends"
          />
        </div>
      </div>
    </div>
  );

  // ---- Render Overview Panel ----
  const renderOverviewPanel = () => (
    <div className="w-72 bg-[#151C28] border-l border-border flex flex-col flex-shrink-0">
      <div className="px-4 py-3 border-b border-border">
        <div className="text-[10px] font-bold tracking-wider text-text-muted uppercase">Overview</div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* OS */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-input flex items-center justify-center text-base flex-shrink-0">
            {selectedOsList.length === 1 ? getOsIcon(selectedOsList[0]) : '💻'}
          </div>
          <div>
            <div className="text-xs font-semibold text-text-primary">{selectedOsDisplay}</div>
            <div className="text-[10px] text-text-muted">
              {selectedOsList.length === 1 ? 'Operating System' : `${selectedOsList.length} OS selected`}
            </div>
          </div>
        </div>

        {/* Browser */}
        <OverviewRow label="Browser" value={selectedBrowser?.label || 'Chrome 147'} />

        {/* Count */}
        <OverviewRow label="Count" value={String(count)} />

        {/* Generated Names */}
        <div>
          <div className="text-[10px] text-text-muted mb-1">Generated Names</div>
          <div className="text-[11px] font-mono text-text-secondary leading-relaxed">
            {count <= 5 ? (
              generatedNames.join('\n')
            ) : (
              <>
                <div>{generatedNames[0]}</div>
                <div>{generatedNames[1]}</div>
                <div className="text-text-faint">... {count - 3} more ...</div>
                <div>{generatedNames[generatedNames.length - 1]}</div>
              </>
            )}
          </div>
        </div>

        <div className="h-px bg-border" />

        {/* User-Agent */}
        <div>
          <div className="text-[10px] text-text-muted mb-1">User-Agent</div>
          <div className="text-[10px] font-mono text-text-muted leading-relaxed break-all">
            {truncate(ua, 80)}
          </div>
        </div>

        <div className="h-px bg-border" />

        {/* WebRTC */}
        <OverviewRow label="WebRTC" value={webrtcLabel} />

        {/* Timezone */}
        <OverviewRow label="Timezone" value={tzLabel} />

        <div className="h-px bg-border" />

        {/* Noise Summary */}
        <div>
          <div className="text-[10px] text-text-muted mb-1">Noise Injection</div>
          <div className="text-[10px] text-text-secondary leading-relaxed">
            {noiseSummary}
          </div>
        </div>

        <div className="h-px bg-border" />

        {/* Proxy DNS */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-text-muted">DNS Leak</span>
          <span className="text-xs font-medium text-success">N/A (Protected)</span>
        </div>

        {/* Proxy */}
        <OverviewRow
          label="Proxy"
          value={selectedProxy?.id === 'none' ? 'None' : selectedProxy?.label || 'None'}
        />

        {/* Group */}
        {group && <OverviewRow label="Group" value={GROUPS.find(g => g.value === group)?.label || group} />}
      </div>
    </div>
  );

  // ---- Main Render ----
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex flex-col animate-fade-in">
      {/* Full-screen container */}
      <div className="flex-1 flex flex-col bg-[#121826] overflow-hidden">

        {/* Main area: tabs + content (left) + overview (right) */}
        <div className="flex-1 flex overflow-hidden">

          {/* Left Panel */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Tab Bar */}
            {renderTabs()}

            {/* Tab Content */}
            <div className="flex-1 overflow-hidden flex flex-col">
              {activeTab === 'general' && renderGeneralTab()}
              {activeTab === 'perProfile' && renderPerProfileTab()}
              {activeTab === 'fingerprint' && renderFingerprintTab()}
              {activeTab === 'advanced' && renderAdvancedTab()}
            </div>
          </div>

          {/* Right Overview Panel */}
          {renderOverviewPanel()}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#151C28] border-t border-border flex-shrink-0">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#6366F1] hover:bg-[#7577F5] text-white text-sm font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.97]"
          >
            {submitting ? (
              <>
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Creating...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                Create {count} Profiles
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-[#1E2532] hover:bg-card text-[#94A3B8] hover:text-text-primary text-sm font-medium rounded-lg border border-border transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// OverviewRow Sub-component
// ============================================
function OverviewRow({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] text-text-muted">{label}</span>
      <span className="text-xs font-medium text-text-secondary">{value}</span>
    </div>
  );
}