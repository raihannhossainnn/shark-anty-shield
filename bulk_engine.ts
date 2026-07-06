import { Profile, ProxyConfig } from '../types';
import crypto from 'crypto';

export class BulkEngineProcessor {
  /**
   * মাল্টিপল ইউজার এজেন্ট এবং প্রক্সি টেক্সট ব্লক পার্স করে বাল্ক প্রোফাইল ক্রিয়েট করে
   */
  static processBulkCreation(
    baseName: string,
    rawUserAgents: string[],
    rawProxies: string[],
    count: number
  ): Partial<Profile>[] {
    const bulkProfiles: Partial<Profile>[] = [];

    for (let i = 0; i < count; i++) {
      const profileId = `shark_${crypto.randomBytes(5).toString('hex')}`;

      // রাউন্ড-রবিন পদ্ধতিতে UA এবং প্রক্সি বন্টন করা
      const selectedUA = rawUserAgents[i % rawUserAgents.length] || "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";
      const rawProxy = rawProxies[i % rawProxies.length];

      let parsedProxy: ProxyConfig | undefined = undefined;
      if (rawProxy) {
        parsedProxy = this.parseSingleProxyLine(rawProxy);
      }

      const newProfile: Partial<Profile> = {
        id: profileId,
        name: `${baseName}_Bulk_${i + 1}`,
        status: 'stopped',
        fingerprint: {
          userAgent: selectedUA,
          language: 'en-US,en;q=0.9',
          screenResolution: '1920x1080',
          os: 'windows',
          timezone: 'America/New_York',
          webRTC: 'disabled',
          canvasNoise: true,
          webGLNoise: true,
          audioNoise: true,
          hardwareConcurrency: 4,
          deviceMemory: 8
        },
        proxy: parsedProxy,
        extensions: []
      };

      bulkProfiles.push(newProfile);
    }

    return bulkProfiles;
  }

  /**
   * format: ip:port:user:pass OR ip:port
   */
  private static parseSingleProxyLine(line: string): ProxyConfig | undefined {
    const parts = line.trim().split(':');
    if (parts.length < 2) return undefined;

    return {
      name: `Proxy_${parts[0]}_${parts[1]}`,
      protocol: 'http',
      host: parts[0],
      port: parseInt(parts[1], 10),
      username: parts[2] || undefined,
      password: parts[3] || undefined
    };
  }
}
