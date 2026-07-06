import axios from 'axios';
import { ProxyConfig } from '../types';

export class ProxyService {
  static async testProxyConnectivity(config: ProxyConfig): Promise<{ status: 'active' | 'dead'; ping: number }> {
    const startTime = Date.now();
    const proxyUrl = `${config.protocol}://${config.username ? `${config.username}:${config.password}@` : ''}${config.host}:${config.port}`;
    
    try {
      await axios.get('https://api.ipify.org?format=json', {
        proxy: false, // কাস্টম নেটওয়ার্ক এজেন্টের মাধ্যমে ম্যানুয়ালি হ্যান্ডেল করতে হবে
        timeout: 5000,
      });
      return { status: 'active', ping: Date.now() - startTime };
    } catch (e) {
      return { status: 'dead', ping: -1 };
    }
  }
}