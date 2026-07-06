import { ChildProcess, spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { logger } from '../utils/logger';
import { Profile, ShieldConfig } from '../types';

// অ্যাডভান্সড সিকিউরিটি ও কোর মডিউলসমূহের ইম্পোর্ট
import { InjectFlagsEngine } from './inject_flags';
import { AntiLeakTrackingEngine } from './anti_leak';
import { ProxySystemIntegration } from './proxy_tunnel';
import { AutomationStrictTabSyncMode } from './strict_sync';
import { CliTerminalMonitor } from '../utils/cli_monitor';

// এন্টারপ্রাইজ কম্পোনেন্টসমূহের ইম্পোর্ট
import { MacSpoofEngine } from './mac_spoof';
import { ExtensionManager } from './extension_manager';
import { ShieldConfigManager } from './shield_engine';

export class BrowserClusterManager {
  private static activeProcesses: Map<string, ChildProcess> = new Map();

  static async spawnProfileInstance(profile: Profile, executablePath: string): Promise<number> {
    if (this.activeProcesses.has(profile.id)) {
      CliTerminalMonitor.warn(`Instance already operational for profile ID: ${profile.id}`);
      return 0;
    }

    //---------------------------------------------------------
    // ১. ANTI-LEAK PROFILE TRACKING INTEGRATION
    //---------------------------------------------------------
    const currentHwid = process.env.SYSTEM_HWID || "SHARK_SECURE_HWID_2026"; 
    const expectedSeal = AntiLeakTrackingEngine.generateProfileSeal(profile, currentHwid);
    
    const isIntegritySafe = AntiLeakTrackingEngine.verifyIntegrity(profile, currentHwid, expectedSeal);
    if (!isIntegritySafe) {
      CliTerminalMonitor.error(`[SECURITY ALERT] Fingerprint mismatch or leak detected for profile: ${profile.name}`);
      throw new Error(`Anti-Leak Security Blocked Process Initialization.`);
    }

    //---------------------------------------------------------
    // ২. BASE ARGS ASSEMBLY (আপনার অরিজিনাল ফ্ল্যাগস স্ট্রাকচার)
    //---------------------------------------------------------
    const userDataDir = `./browser_profiles/${profile.id}`;
    
    let args: string[] = [
      `--user-data-dir=${userDataDir}`,
      `--user-agent=${profile.fingerprint.userAgent}`,
      `--lang=${profile.fingerprint.language}`,
      `--disable-blink-features=AutomationControlled`,
      `--no-first-run`,
      `--no-default-browser-check`,
    ];

    //---------------------------------------------------------
    // ৩. DYNAMIC MAC SPOOFING INTEGRATION
    //---------------------------------------------------------
    // প্রতিটি প্রোফাইলের জন্য একদম আলাদা ও ইউনিক ভার্চুয়াল ম্যাক অ্যাড্রেস ফ্ল্যাগস ইনজেক্ট করা হচ্ছে
    const macFlags = MacSpoofEngine.getMacNetworkFlags(profile.id);
    args.push(...macFlags);

    //---------------------------------------------------------
    // ৪. SHARK-TYPING + SHARK-SHIELD EXTENSION INTEGRATION
    //---------------------------------------------------------
    const sharkTypingPath = path.resolve(process.cwd(), 'shark-typing');
    const sharkShieldPath = path.resolve(process.cwd(), 'shark-shield');
    let extensionPaths: string[] = [sharkTypingPath];

    // Shark Shield anti-fraud plugin — always loaded
    if (fs.existsSync(sharkShieldPath)) {
      extensionPaths.push(sharkShieldPath);
    }

    // প্রোফাইলে অন্য কোনো কাস্টম এক্সটেনশন আইডি অ্যাসাইন করা থাকলে তাও মার্জ করা হচ্ছে
    if (profile.extensions && profile.extensions.length > 0) {
      profile.extensions.forEach(extId => {
        const extPath = path.resolve(process.cwd(), 'user_extensions', extId);
        extensionPaths.push(extPath);
      });
    }

    // একসাথে কম্বাইন করে ক্রোমিয়ামের এক্সটেনশন লোডার ফ্ল্যাগে পুশ করা হচ্ছে
    args.push(`--load-extension=${extensionPaths.join(',')}`);

    //---------------------------------------------------------
    // ৪b. SHARK SHIELD CONFIG INJECTION
    //---------------------------------------------------------
    // Write shield config to profile dir so the extension reads it on startup
    const shieldConfig = ShieldConfigManager.buildConfig(profile);
    const profileDir = path.resolve(process.cwd(), 'browser_profiles', profile.id);
    if (!fs.existsSync(profileDir)) {
      fs.mkdirSync(profileDir, { recursive: true });
    }
    try {
      fs.writeFileSync(
        path.join(profileDir, 'shield_config.json'),
        JSON.stringify(shieldConfig, null, 2)
      );
    } catch (e) {
      logger.warn(`[Shield] Could not write config to profile dir: ${(e as Error).message}`);
    }

    //---------------------------------------------------------
    // ৫. DYNAMIC INJECT FLAGS & PROXY SYSTEM INTEGRATION
    //---------------------------------------------------------
    const extendedFlags = InjectFlagsEngine.compileChromiumFlags(profile.fingerprint);
    
    extendedFlags.forEach(flag => {
      const baseFlag = flag.split('=')[0];
      if (!args.some(existingArg => existingArg.startsWith(baseFlag))) {
        args.push(flag);
      }
    });

    if (profile.proxy) {
      const proxyArgs = ProxySystemIntegration.buildProxyArgs(profile.proxy);
      args.push(...proxyArgs);
    }

    //---------------------------------------------------------
    // ৬. BROWSER PROCESS SPAWN
    //---------------------------------------------------------
    logger.info(`Spawning secure sandbox process via: ${executablePath}`);
    
    const browserProcess = spawn(executablePath, args, {
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    //---------------------------------------------------------
    // ৭. AUTOMATION STRICT TAB SYNC INITIALIZATION
    //---------------------------------------------------------
    const initialTabId = `tab_${profile.id}_root`;
    AutomationStrictTabSyncMode.registerTab(profile.id, initialTabId);

    //---------------------------------------------------------
    // ৮. PROCESS REGISTRATION & CLI MONITORING
    //---------------------------------------------------------
    browserProcess.unref();
    this.activeProcesses.set(profile.id, browserProcess);

    CliTerminalMonitor.logDashboard(
      this.activeProcesses.size, 
      profile.proxy ? 1 : 0, 
      (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)
    );
    CliTerminalMonitor.success(`Profile "${profile.name}" [ID: ${profile.id}] spawned with MAC Spoof + Typing Engine + Shark Shield v2.0 Anti-Fraud.`);

    return browserProcess.pid || 1;
  }

  static terminateInstance(profileId: string): boolean {
    const proc = this.activeProcesses.get(profileId);
    if (!proc) return false;
    
    try {
      proc.kill('SIGKILL');
      this.activeProcesses.delete(profileId);

      //---------------------------------------------------------
      // ৯. CLEANUP RELEASES
      //---------------------------------------------------------
      AntiLeakTrackingEngine.releaseTracking(profileId);
      
      CliTerminalMonitor.warn(`Successfully terminated browser cluster instance for profile: ${profileId}`);
      return true;
    } catch (e) {
      CliTerminalMonitor.error(`Failed to kill process instance safely for profile: ${profileId}`);
      return false;
    }
  }

  static isRunning(profileId: string): boolean {
    return this.activeProcesses.has(profileId);
  }
}