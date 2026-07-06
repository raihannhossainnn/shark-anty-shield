import fs from 'fs';
import path from 'path';
import { logger } from '../utils/logger';

export class ExtensionManager {
  private static extensionsRoot = path.resolve(process.cwd(), 'user_extensions');

  /**
   * নির্দিষ্ট প্রোফাইলের জন্য এক্সটেনশন লোড করার ক্রোমিয়াম ফ্ল্যাগ তৈরি করে
   */
  static getExtensionFlags(profileId: string, enabledExtensionIds: string[]): string[] {
    if (!enabledExtensionIds || enabledExtensionIds.length === 0) return [];

    const loadPaths: string[] = [];
    
    enabledExtensionIds.forEach(extId => {
      const extPath = path.join(this.extensionsRoot, extId);
      if (fs.existsSync(extPath)) {
        loadPaths.push(extPath);
      }
    });

    if (loadPaths.length === 0) return [];

    // একাধিক এক্সটেনশন কমা দিয়ে যুক্ত করে ক্রোম ফ্ল্যাগ রিটার্ন করে
    logger.info(`[Extension Core] Injecting ${loadPaths.length} extensions into Profile: ${profileId}`);
    return [`--load-extension=${loadPaths.join(',')}`];
  }
}