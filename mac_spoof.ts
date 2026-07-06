import crypto from 'crypto';
import { logger } from '../utils/logger';

export class MacSpoofEngine {
  /**
   * প্রতিটি প্রোফাইলের জন্য একটি ইউনিক এবং ভ্যালিড কাস্টম MAC এড্রেস তৈরি করে
   */
  static generateMacForProfile(profileId: string): string {
    const hash = crypto.createHash('md5').update(profileId).digest('hex');
    
    // লোকাললি অ্যাডমিনিস্টারড ইউনিকাস্ট ম্যাক এড্রেস ফরম্যাট (প্রথম অক্টেট ২, ৬, A, বা E দিয়ে শেষ হওয়া ভালো)
    const macParts = [
      "02",
      hash.substring(0, 2),
      hash.substring(2, 4),
      hash.substring(4, 6),
      hash.substring(6, 8),
      hash.substring(8, 10)
    ];
    
    const spoofedMac = macParts.join(':').toUpperCase();
    logger.debug(`[MAC Spoof] Generated Network MAC for ${profileId} -> ${spoofedMac}`);
    return spoofedMac;
  }

  /**
   * ক্রোমিয়াম কমান্ড ফ্ল্যাগ যা নেটওয়ার্ক ইন্টারফেস ট্র্যাক বাইপাস করতে সাহায্য করে
   */
  static getMacNetworkFlags(profileId: string): string[] {
    const virtualMac = this.generateMacForProfile(profileId);
    return [
      `--host-resolver-rules=MAP * 127.0.0.1, EXCLUDE localhost`,
      `--device-mac-address=${virtualMac}` // কাস্টম কার্নেল ফ্ল্যাগ সাপোর্ট
    ];
  }
}