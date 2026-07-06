import { db } from '../database';
import { profiles } from '../database/schema';
import { generateId, getCurrentTimestamp } from '../utils/helpers';
import { Profile } from '../types';
import { eq } from 'drizzle-orm';

export class ProfileService {
  static async createNewProfile(data: Partial<Profile>): Promise<any> {
    const id = generateId();
    const time = getCurrentTimestamp();
    const newProfile = {
      id,
      name: data.name || 'Unnamed Profile',
      groupId: data.groupId || null,
      proxyId: data.proxyId || null,
      tags: data.tags || '',
      notes: data.notes || '',
      status: 'stopped',
      fingerprint: data.fingerprint,
      createdAt: time,
      updatedAt: time,
      isDeleted: false,
    };

    await db.insert(profiles).values(newProfile as any);
    return newProfile;
  }

  static async fetchAllActiveProfiles() {
    return await db.select().from(profiles).where(eq(profiles.isDeleted, false));
  }

  /**
   * রিসাইকেল বিনে থাকা (soft-deleted) সব প্রোফাইল রিটার্ন করে
   */
  static async fetchTrashedProfiles() {
    return await db.select().from(profiles).where(eq(profiles.isDeleted, true));
  }

  /**
   * প্রোফাইল সফট-ডিলিট করে (isDeleted = true) — এটাই আসল ফিক্স,
   * আগে শুধু ইন-মেমরি ম্যাপে রাখা হতো যা সার্ভার রিফ্রেশ/রিস্টার্টে হারিয়ে যেত
   * এবং GET /profiles সবসময় প্রোফাইলটা আবার ফেরত দিতো (bug: deleted profile fire ashto)
   */
  static async softDeleteProfile(id: string) {
    const time = getCurrentTimestamp();
    const result = await db
      .update(profiles)
      .set({ isDeleted: true, status: 'stopped', updatedAt: time })
      .where(eq(profiles.id, id))
      .returning();
    return result[0] || null;
  }

  static async softDeleteMany(ids: string[]) {
    const results = [];
    for (const id of ids) {
      const r = await this.softDeleteProfile(id);
      if (r) results.push(r);
    }
    return results;
  }

  static async restoreProfile(id: string) {
    const time = getCurrentTimestamp();
    const result = await db
      .update(profiles)
      .set({ isDeleted: false, updatedAt: time })
      .where(eq(profiles.id, id))
      .returning();
    return result[0] || null;
  }

  static async restoreMany(ids: string[]) {
    const results = [];
    for (const id of ids) {
      const r = await this.restoreProfile(id);
      if (r) results.push(r);
    }
    return results;
  }

  static async permanentDeleteProfile(id: string) {
    const result = await db.delete(profiles).where(eq(profiles.id, id)).returning();
    return result[0] || null;
  }

  static async permanentDeleteMany(ids: string[]) {
    const results = [];
    for (const id of ids) {
      const r = await this.permanentDeleteProfile(id);
      if (r) results.push(r);
    }
    return results;
  }
}