import { logger } from '../utils/logger';

interface TabState {
  tabId: string;
  currentUrl: string;
  status: 'idle' | 'navigating' | 'processing' | 'ready';
}

export class AutomationStrictTabSyncMode {
  private static profileTabRegistries: Map<string, TabState[]> = new Map();

  /**
   * একটি নির্দিষ্ট প্রোফাইলের অধীনে ট্যাব রেজিস্ট্রি ইনিশিয়ালাইজ করে
   */
  static registerTab(profileId: string, tabId: string): void {
    const currentTabs = this.profileTabRegistries.get(profileId) || [];
    currentTabs.push({ tabId, currentUrl: 'about:blank', status: 'idle' });
    this.profileTabRegistries.set(profileId, currentTabs);
    logger.info(`[Strict Sync] Tab: ${tabId} bound to Profile Matrix: ${profileId}`);
  }

  /**
   * Strict Tab Synchronization Barrier: সমস্ত ট্যাব রেডি না হওয়া পর্যন্ত পরবর্তী অটোমেশন টাস্ক হোল্ড করে রাখে
   */
  static async synchronizeBarrier(profileId: string, targetUrl: string): Promise<boolean> {
    logger.info(`[Strict Sync Barrier] Initiating sync lock for target routing: ${targetUrl}`);
    
    let attempts = 0;
    while (attempts < 30) { // ম্যাক্সিমাম ৩০ সেকেন্ড ওয়েট ব্যারিয়ার
      const tabs = this.profileTabRegistries.get(profileId) || [];
      const allReady = tabs.every(tab => tab.status === 'ready');

      if (allReady) {
        logger.info(`[Strict Sync Barrier] Barrier broken! All tabs synchronized successfully.`);
        return true;
      }

      // ১ সেকেন্ড ডিলে নিয়ে পুনরায় চেক করা
      await new Promise(res => setTimeout(res, 1000));
      attempts++;
    }

    logger.warn(`[Strict Sync Timeout] Sync barrier timed out for Profile: ${profileId}`);
    return false;
  }

  /**
   * একটি নির্দিষ্ট ট্যাবের স্টেট আপডেট মেকানিজম
   */
  static updateTabState(profileId: string, tabId: string, status: TabState['status'], url: string): void {
    const tabs = this.profileTabRegistries.get(profileId) || [];
    const targetTab = tabs.find(t => t.tabId === tabId);
    if (targetTab) {
      targetTab.status = status;
      targetTab.currentUrl = url;
      logger.debug(`[Strict Sync] Tab ${tabId} updated state to -> ${status}`);
    }
  }
}