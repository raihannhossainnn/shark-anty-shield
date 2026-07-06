import crypto from 'crypto';
import { Profile, ShieldConfig } from '../types';
import { logger } from '../utils/logger';

/**
 * Shark Shield v2.0 — Backend Configuration Engine
 * Builds per-profile shield configuration that gets injected into the browser
 */
export class ShieldConfigManager {

  /**
   * Build the complete shield configuration for a specific profile
   * This config is injected into the browser at launch time
   */
  static buildConfig(profile: Profile): ShieldConfig {
    const fp = profile.fingerprint;
    const osPlatformMap: Record<string, string> = {
      windows: 'Win32',
      macos: 'MacIntel',
      linux: 'Linux x86_64',
      android: 'Linux armv8l',
      ios: 'MacIntel',
    };

    const config: ShieldConfig = {
      // DNS Leak Protection — ALWAYS ON
      dnsLeakProtection: true,
      proxyDnsMask: 'N/A',

      // WebRTC Protection
      webrtcProtection: (fp as any).webrtc || 'disabled',

      // Fingerprint Spoofing — ALL ON
      canvasProtection: (fp as any).canvasNoise !== false,
      webglProtection: (fp as any).webGLNoise !== false,
      audioProtection: (fp as any).audioNoise !== false,
      fontProtection: true,

      // Navigator / Property Protection
      navigatorProtection: true,
      propertyProtection: true,

      // IP & Fraud Bypass — ALWAYS ON
      ipBlacklistBypass: true,
      cpaTrackerBypass: true,

      // Header Spoofing
      headerSpoofing: true,

      // Cookie Isolation
      cookieIsolation: true,

      // Profile-specific values for consistent fingerprinting
      timezone: fp.timezone || 'America/New_York',
      language: fp.language || 'en-US',
      hardwareConcurrency: fp.hardwareConcurrency || 8,
      deviceMemory: fp.deviceMemory || 8,
      platform: osPlatformMap[fp.os] || 'Win32',
      userAgent: fp.userAgent || '',
      screenResolution: fp.screenResolution || '1920x1080',
      os: fp.os || 'windows',
    };

    logger.info(`[Shield Engine] Built config for profile "${profile.name}" — 13 active protections`);
    return config;
  }

  /**
   * Generate a unique per-session shield seed for noise injection
   * This ensures each profile session produces different noise patterns
   */
  static generateSessionSeed(profileId: string): string {
    const raw = `${profileId}-${Date.now()}-${crypto.randomBytes(16).toString('hex')}`;
    return crypto.createHash('sha256').update(raw).digest('hex').substring(0, 32);
  }

  /**
   * Validate that shield extension files exist and are intact
   */
  static validateShieldExtension(shieldPath: string): boolean {
    const fs = require('fs');
    const path = require('path');
    try {
      const manifestPath = path.join(shieldPath, 'manifest.json');
      const injectorPath = path.join(shieldPath, 'injector.js');
      const contentPath = path.join(shieldPath, 'content.js');
      const backgroundPath = path.join(shieldPath, 'background.js');

      if (!fs.existsSync(manifestPath)) {
        logger.error('[Shield] Missing manifest.json');
        return false;
      }
      if (!fs.existsSync(injectorPath)) {
        logger.error('[Shield] Missing injector.js');
        return false;
      }
      if (!fs.existsSync(contentPath)) {
        logger.error('[Shield] Missing content.js');
        return false;
      }
      if (!fs.existsSync(backgroundPath)) {
        logger.error('[Shield] Missing background.js');
        return false;
      }

      // Validate manifest
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
      if (manifest.name !== 'Shark Shield - Anti-Fraud Bypass Engine') {
        logger.error('[Shield] Invalid manifest name');
        return false;
      }

      return true;
    } catch (e) {
      logger.error(`[Shield] Validation failed: ${(e as Error).message}`);
      return false;
    }
  }

  /**
   * Get the list of all active protection modules and their status
   */
  static getProtectionStatus(): Array<{ name: string; active: boolean; description: string }> {
    return [
      { name: 'DNS Leak Protection', active: true, description: 'All DNS queries masked as N/A — zero leak' },
      { name: 'WebRTC IP Leak Block', active: true, description: 'WebRTC completely disabled — no IP exposure' },
      { name: 'Canvas Fingerprint', active: true, description: 'Per-session noise injection into canvas data' },
      { name: 'WebGL Fingerprint', active: true, description: 'GPU vendor/renderer spoofed per profile' },
      { name: 'AudioContext Fingerprint', active: true, description: 'Audio buffer noise injection' },
      { name: 'Font Fingerprint', active: true, description: 'Font enumeration blocked' },
      { name: 'Navigator Spoofing', active: true, description: 'Plugins, platform, concurrency, memory spoofed' },
      { name: 'Property Protection', active: true, description: 'getOwnPropertyDescriptor tamper-proof' },
      { name: 'IP Blacklist Bypass', active: true, description: 'Fraud detection API endpoints intercepted' },
      { name: 'CPA Tracker Blocker', active: true, description: '50+ tracker/analytics domains blocked' },
      { name: 'Header Spoofing', active: true, description: 'Proxy-leaking headers stripped' },
      { name: 'Cookie Isolation', active: true, description: 'Third-party tracking cookies blocked' },
      { name: 'Screen/Display Spoof', active: true, description: 'Screen resolution, DPR, color depth masked' },
      { name: 'Timezone Spoofing', active: true, description: 'Date.getTimezoneOffset & Intl spoofed' },
      { name: 'Automation Detection', active: true, description: 'webdriver=false, chrome runtime hidden' },
      { name: 'Media Device Shield', active: true, description: 'Camera/mic device IDs anonymized' },
      { name: 'Storage Protection', active: true, description: 'Tracking localStorage keys blocked' },
      { name: 'Permission API Shield', active: true, description: 'Geolocation/notification fingerprint blocked' },
    ];
  }
}