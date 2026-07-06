import { VisualDelayCalibrator } from './delay_calibrator';
import { logger } from '../utils/logger';

export class HumanTypingEmulationCore {
  /**
   * ব্রাউজার কনটেক্সটে বা ইনপুট বক্সে হিউম্যান-লাইক টাইপিং এক্সিকিউট করে
   */
  static async typeLikeHuman(pageElement: any, text: string): Promise<void> {
    logger.info(`[Human Typing] Executing natural typing sequence for ${text.length} characters.`);
    
    for (const char of text) {
      // ৯৫% ক্ষেত্রে ঠিক টাইপ হবে, ৫% ক্ষেত্রে র্যান্ডম টাইপো মিসটেক সিমুলেশন করা যেতে পারে
      await pageElement.type(char);
      
      // কী-স্ট্রোকের মাঝে মানুষের মতো র্যান্ডম গতি তৈরি করা (৮০ms থেকে ২৫০ms ডিলে)
      const dynamicDelay = VisualDelayCalibrator.getHumanizedDelay(150);
      await new Promise(resolve => setTimeout(resolve, dynamicDelay));
    }
  }
}