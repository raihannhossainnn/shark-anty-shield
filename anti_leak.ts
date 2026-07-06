import crypto from 'crypto';
import { logger } from '../utils/logger';
import { Profile } from '../types';

export class AntiLeakTrackingEngine {
  private static activeHardwareHashes: Map<string, string> = new Map();

  /**
   * প্রোফাইলের জন্য একটি ইউনিক ক্রিপ্টোগ্রাফিক সীল তৈরি করে লিক ট্র্যাক করার জন্য
   */
  static generateProfileSeal(profile: Profile, hwid: string): string {
    const fp = profile.fingerprint;
    const rawPayload = `${profile.id}-${fp.userAgent}-${hwid}-${fp.screenResolution}-${fp.timezone}-${fp.os}`;
    return crypto.createHmac('sha512', 'SharkLeakProtection2026').update(rawPayload).digest('hex');
  }

  /**
   * ব্রাউজার সেশনের রিয়েল-টাইম মেমোরি এবং রানটাইম কনফিগারেশন লিক ভেরিফাই করে
   */
  static verifyIntegrity(profile: Profile, currentHwid: string, expectedSeal: string): boolean {
    const generatedSeal = this.generateProfileSeal(profile, currentHwid);
    
    if (generatedSeal !== expectedSeal) {
      logger.error(`[CRITICAL] Anti-Leak Triggered! Profile Fingerprint mismatch detected for ID: ${profile.id}`);
      return false;
    }

    // Double-check: verify no active seal exists for this profile (prevent duplicate launch)
    if (this.activeHardwareHashes.has(profile.id)) {
      logger.error(`[CRITICAL] Anti-Leak Triggered! Duplicate profile launch detected for ID: ${profile.id}`);
      return false;
    }

    // মেমোরি ট্র্যাকিং এন্ট্রি লক করা
    this.activeHardwareHashes.set(profile.id, generatedSeal);
    logger.info(`[Anti-Leak] Integrity Verified Successfully for Profile: ${profile.name}`);
    return true;
  }

  /**
   * সেশন শেষ হলে ট্র্যাকিং লক রিলিজ করে
   */
  static releaseTracking(profileId: string): void {
    this.activeHardwareHashes.delete(profileId);
    logger.info(`[Anti-Leak] Tracking seal destroyed safely for Profile ID: ${profileId}`);
  }

  /**
   * Get count of currently active protected sessions
   */
  static getActiveSessionCount(): number {
    return this.activeHardwareHashes.size;
  }

  /**
   * Check if a profile is currently protected
   */
  static isProfileProtected(profileId: string): boolean {
    return this.activeHardwareHashes.has(profileId);
  }

  /**
   * Generate a session-unique fingerprint noise seed
   * This ensures each browser session has different noise patterns
   */
  static generateNoiseSeed(profileId: string): string {
    const raw = `${profileId}-${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
    return crypto.createHash('sha256').update(raw).digest('hex').substring(0, 16);
  }
}