import { BrowserClusterManager } from '../core/cluster';
import { Profile } from '../types';

export class BrowserLauncherService {
  static async startSession(profile: Profile, customPath: string): Promise<number> {
    return await BrowserClusterManager.spawnProfileInstance(profile, customPath);
  }

  static stopSession(profileId: string): boolean {
    return BrowserClusterManager.terminateInstance(profileId);
  }
}