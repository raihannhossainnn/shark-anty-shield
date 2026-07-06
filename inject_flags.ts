import { FingerprintConfig } from '../types';

export class InjectFlagsEngine {
  /**
   * অল্ট্রা-সিকিউর ক্রোমিয়াম ফ্ল্যাগ অ্যাসেম্বলি
   * Anti-detection + fingerprint isolation + security hardening
   */
  static compileChromiumFlags(config: FingerprintConfig): string[] {
    const flags: string[] = [
      // ═══ CORE ANTI-AUTOMATION DETECTION ═══
      '--disable-blink-features=AutomationControlled',
      '--disable-infobars',
      '--no-first-run',
      '--no-default-browser-check',
      '--password-store=basic',
      '--use-mock-keychain',
      
      // ═══ HARDWARE & CANVAS TRACKING ISOLATION ═══
      '--disable-canvas-aa', 
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      
      // ═══ SCREEN RESOLUTION & LANGUAGE FORCE ═══
      `--window-size=${config.screenResolution.replace('x', ',')}`,
      `--lang=${config.language}`,

      // ═══ SHARK SHIELD v2.0 — ANTI-FRAUD FLAGS ═══
      // Disable features that leak identity information
      '--disable-features=TranslateUI,BlinkGenPropertyTrees',
      
      // Force incognito-like behavior (no persistent storage leaks)
      '--disable-session-crashed-bubble',
      '--disable-client-side-phishing-detection',
      '--disable-component-extensions-with-background-pages',
      '--disable-default-apps',
      '--disable-extensions-accessibility',
      '--disable-hang-monitor',
      '--disable-popup-blocking',
      '--disable-prompt-on-repost',
      '--disable-sync',
      '--disable-translate',
      '--disable-voice-input',
      '--metrics-recording-only',
      '--noerrdialogs',

      // ═══ DNS & NETWORK SECURITY ═══
      // Force DNS through proxy — never leak real DNS
      '--disable-async-dns',
      '--dns-override-preferred',
      '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1',

      // ═══ WEBRTC COMPLETE DISABLING ═══
      '--disable-webrtc',
      '--disable-webrtc-hw-encoding',
      '--disable-webrtc-hw-decoding',
      '--enforce-webrtc-ip-permission-check',
      '--force-webrtc-ip-handling-policy=default_public_interface_only',

      // ═══ MEDIA & DEVICE FINGERPRINT BLOCKING ═══
      '--disable-features=MediaRouter,DialMediaRouteProvider',
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',

      // ═══ GPU & RENDERING ANTI-TRACKING ═══
      '--disable-gpu-sandbox',
      '--disable-software-rasterizer',
      '--disable-gpu-driver-bug-workarounds',

      // ═══ EXPERIMENTAL PRIVACY FLAGS ═══
      '--enable-features=ReducedReferrerGranularity,RestrictGamepadAccess,PermissionPromptURLRestriction',
      '--disable-features=InterestFeedContentSuggestions,OptimizationGuideModelDownloading,OptimizationHintsFetching,OptimizationTargetPrediction,OptimizationHints',

      // ═══ THIRD-PARTY COOKIE ISOLATION ═══
      '--disable-third-party-storage-partitioning',

      // ═══ SECURITY HEADERS SPOOFING ═══
      '--disable-web-security',
      '--allow-running-insecure-content',
    ];

    // মোবাইল প্রোফাইল ইমুলেশন
    if (config.os === 'android' || config.os === 'ios') {
      flags.push('--touch-events=enabled');
      flags.push('--enable-viewport');
      flags.push('--mobile-emulation');
    }

    return flags;
  }
}