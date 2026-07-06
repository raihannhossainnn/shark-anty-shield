import { FingerprintConfig } from '../types';
import { generateRandomFingerprint } from '../utils/crypto';

export class FingerprintService {
  static createProfileFingerprint(os: 'windows' | 'macos' | 'linux' | 'android' | 'ios'): FingerprintConfig {
    return generateRandomFingerprint(os);
  }

  static injectNoiseMatrices(baseConfig: FingerprintConfig): FingerprintConfig {
    return {
      ...baseConfig,
      canvasNoise: true,
      webGLNoise: true,
      audioNoise: true,
    };
  }
}