import { logger } from '../utils/logger';

export class VisualDelayCalibrator {
  /**
   * একটি নির্দিষ্ট বেস টাইমের উপর ভিত্তি করে হিউম্যান-লাইক র্যান্ডম ডিলে তৈরি করে (গাউসিয়ান ডিস্ট্রিবিউশন সিমুলেশন)
   */
  static getHumanizedDelay(baseDelayMs: number): number {
    // ±৩০% র্যান্ডম ভ্যারিয়েশন জেনারেট করা যাতে অ্যান্টি-বট সিস্টেম প্যাটার্ন না পায়
    const variationPercent = (Math.random() * 60 - 30) / 100; 
    const finalDelay = Math.round(baseDelayMs + (baseDelayMs * variationPercent));
    
    logger.debug(`[Delay Calibrator] Base: ${baseDelayMs}ms -> Humanized to: ${finalDelay}ms`);
    return finalDelay;
  }

  /**
   * পেজ স্ক্রোল বা মাউস মুভমেন্টের জন্য মাইক্রো-ডিলে জেনারেটর
   */
  static async executeHumanMicroDelay(): Promise<void> {
    const microDelay = Math.floor(Math.random() * 150) + 50; // ৫০ms থেকে ২০০ms
    return new Promise(resolve => setTimeout(resolve, microDelay));
  }
}