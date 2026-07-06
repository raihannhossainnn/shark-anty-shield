import crypto from 'crypto';
import { FingerprintConfig } from '../types';

export const generateSystemSeed = (id: string, key: string): number => {
  const hash = crypto.createHmac('sha256', key).update(id).digest('hex');
  return parseInt(hash.substring(0, 8), 16);
};

export const generateRandomFingerprint = (os: 'windows' | 'macos' | 'linux' | 'android' | 'ios'): FingerprintConfig => {
  const uaPool = {
    windows: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    macos: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    linux: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    android: 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
    ios: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.0.0 Mobile/15E148 Safari/537.36',
  };

  const resolutions = ['1920x1080', '1440x900', '1536x864', '1366x768', '2560x1440'];
  const timezones = ['America/New_York', 'Europe/London', 'Asia/Dhaka', 'Asia/Dubai', 'Europe/Paris'];

  return {
    os,
    userAgent: uaPool[os],
    language: 'en-US,en;q=0.9',
    timezone: timezones[Math.floor(Math.random() * timezones.length)],
    screenResolution: resolutions[Math.floor(Math.random() * resolutions.length)],
    webRTC: 'spoofed',
    canvasNoise: true,
    webGLNoise: true,
    audioNoise: true,
    hardwareConcurrency: [4, 8, 12, 16][Math.floor(Math.random() * 4)],
    deviceMemory: [4, 8, 16][Math.floor(Math.random() * 3)],
  };
};