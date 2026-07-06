import { ProxyConfig } from '../types';
import { logger } from '../utils/logger';

export class ProxySystemIntegration {
  /**
   * ক্রোমিয়াম কমান্ড-লাইনের জন্য প্রক্সি স্ট্রিং এবং ক্রেডেনশিয়াল আর্গুমেন্ট পার্স করে
   */
  static buildProxyArgs(config: ProxyConfig): string[] {
    if (!config || !config.host || !config.port) {
      return [];
    }

    const args: string[] = [];
    const proxyServerUrl = `${config.protocol}://${config.host}:${config.port}`;
    
    args.push(`--proxy-server=${proxyServerUrl}`);
    
    // বাইপাস লোকালহোস্ট ট্রাফিকের নিরাপত্তা নিশ্চিত করা
    args.push(`--proxy-bypass-list=<-loopback>`);

    logger.info(`[Proxy Core] Built secure tunnel args for endpoint: ${config.host}:${config.port}`);
    return args;
  }

  /**
   * ব্রাউজার সেশনে অথেন্টিকেটেড প্রক্সি প্রম্পট হ্যান্ডেল করার জন্য রিয়েল-টাইম স্ক্রিপ্ট জেনারেটর
   */
  static getProxyAuthExtensionScript(config: ProxyConfig): string {
    if (!config.username || !config.password) return '';

    return `
      chrome.webRequest.onAuthRequired.addListener(
        function(details) {
          return {
            authCredentials: {
              username: "${config.username}",
              password: "${config.password}"
            }
          };
        },
        { urls: ["<all_urls>"] },
        ["blocking"]
      );
    `;
  }
}