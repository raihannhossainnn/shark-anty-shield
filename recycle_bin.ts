import { logger } from '../utils/logger';
import { Profile } from '../types';
import { ProfileService } from '../services/profileService';

/**
 * এই মডিউলটি আগে শুধুমাত্র একটা in-memory Map ব্যবহার করত (RAM এ রাখা হতো),
 * যার ফলে সার্ভার রিস্টার্ট বা রিফ্রেশ হলে ট্র্যাশ ডেটা হারিয়ে যেত এবং সবচেয়ে বড় সমস্যা —
 * ডিলিট করা প্রোফাইল আসল ডাটাবেজে "is_deleted" ফ্ল্যাগ কখনো আপডেট হতো না, তাই GET /profiles
 * কল করলে ডিলিট করা প্রোফাইলগুলো বারবার ফিরে আসতো।
 *
 * এখন সব কিছু সরাসরি SQLite ডাটাবেজে (isDeleted কলাম) পার্সিস্ট করা হয়, তাই এটাই একমাত্র
 * সোর্স অফ ট্রুথ — একবার ডিলিট হলে সেটা আর ফিরে আসবে না, রিস্টোর না করা পর্যন্ত।
 */
export class RecycleBinComponent {
  static async moveToTrash(profileId: string): Promise<Profile | null> {
    const result = await ProfileService.softDeleteProfile(profileId);
    if (result) {
      logger.info(`[Recycle Bin] Profile "${result.name}" moved to Trash Bin.`);
    }
    return result as any;
  }

  static async moveManyToTrash(profileIds: string[]): Promise<Profile[]> {
    const result = await ProfileService.softDeleteMany(profileIds);
    logger.info(`[Recycle Bin] ${result.length} profile(s) moved to Trash Bin.`);
    return result as any;
  }

  static async restoreFromTrash(profileId: string): Promise<Profile | null> {
    const restored = await ProfileService.restoreProfile(profileId);
    if (!restored) {
      logger.warn(`[Recycle Bin] Profile ID ${profileId} not found in Trash.`);
      return null;
    }
    logger.info(`[Recycle Bin] Profile "${restored.name}" restored successfully.`);
    return restored as any;
  }

  static async restoreManyFromTrash(profileIds: string[]): Promise<Profile[]> {
    const restored = await ProfileService.restoreMany(profileIds);
    logger.info(`[Recycle Bin] ${restored.length} profile(s) restored successfully.`);
    return restored as any;
  }

  static async restoreAllFromTrash(): Promise<Profile[]> {
    const trashed = await ProfileService.fetchTrashedProfiles();
    const ids = trashed.map((p: any) => p.id);
    return this.restoreManyFromTrash(ids);
  }

  static async getTrashManifest() {
    const trashed = await ProfileService.fetchTrashedProfiles();
    return trashed.map((profile: any) => ({
      profile: { ...profile, status: 'trashed' },
      trashedAt: profile.updatedAt ? new Date(profile.updatedAt).getTime() : Date.now(),
    }));
  }

  static async permanentDelete(profileId: string): Promise<boolean> {
    const deleted = await ProfileService.permanentDeleteProfile(profileId);
    if (deleted) {
      logger.warn(`[Recycle Bin] Permanently wiped data for Profile ID: ${profileId}`);
    }
    return !!deleted;
  }

  static async permanentDeleteMany(profileIds: string[]): Promise<number> {
    const deleted = await ProfileService.permanentDeleteMany(profileIds);
    logger.warn(`[Recycle Bin] Permanently wiped ${deleted.length} profile(s).`);
    return deleted.length;
  }

  static async permanentDeleteAll(): Promise<number> {
    const trashed = await ProfileService.fetchTrashedProfiles();
    const ids = trashed.map((p: any) => p.id);
    return this.permanentDeleteMany(ids);
  }
}
