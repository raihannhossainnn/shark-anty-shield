export interface FingerprintConfig {
  os: 'windows' | 'macos' | 'linux' | 'android' | 'ios';
  userAgent: string;
  language: string;
  timezone: string;
  screenResolution: string;
  webRTC: 'alerted' | 'disabled' | 'real_ip' | 'spoofed';
  canvasNoise: boolean;
  webGLNoise: boolean;
  audioNoise: boolean;
  hardwareConcurrency: number;
  deviceMemory: number;
}

export interface ProxyConfig {
  id?: string;
  name: string;
  protocol: 'http' | 'https' | 'socks4' | 'socks5';
  host: string;
  port: number;
  username?: string;
  password?: string;
  status?: 'active' | 'dead' | 'untested';
  lastChecked?: string;
}

export interface Profile {
  id: string;
  name: string;
  groupId?: string | null;
  proxyId?: string | null;
  tags?: string;
  notes?: string;
  status: 'stopped' | 'running' | 'active' | 'trashed';
  fingerprint: FingerprintConfig;
  proxy?: ProxyConfig;
  extensions?: string[];
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface Group {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  profileId: string;
  action: string;
  timestamp: string;
  details?: string;
}

export interface ShieldConfig {
  dnsLeakProtection: boolean;
  proxyDnsMask: string;
  webrtcProtection: 'disabled' | 'spoofed' | 'real_ip';
  canvasProtection: boolean;
  webglProtection: boolean;
  audioProtection: boolean;
  fontProtection: boolean;
  navigatorProtection: boolean;
  propertyProtection: boolean;
  ipBlacklistBypass: boolean;
  cpaTrackerBypass: boolean;
  headerSpoofing: boolean;
  cookieIsolation: boolean;
  timezone: string;
  language: string;
  hardwareConcurrency: number;
  deviceMemory: number;
  platform: string;
  userAgent: string;
  screenResolution: string;
  os: string;
}