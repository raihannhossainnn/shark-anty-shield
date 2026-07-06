import { Request, Response, NextFunction } from 'express';
import { checkLicense } from '../services/licenseService';

/**
 * আগে এই মিডলওয়্যারটা শুধু হেডার এক্সিস্ট করে কিনা এবং "SHARK-" দিয়ে শুরু হয় কিনা সেটাই
 * চেক করত — কোনো আসল লাইসেন্স ভ্যালিডেশন হতো না, এবং এটা কোনো রুটে ব্যবহারও করা হতো না।
 * ফলে ব্যাকএন্ডে লাইসেন্স ছাড়াই সব অ্যাকশন (যেমন প্রোফাইল লঞ্চ/ওপেন করা) কাজ করত।
 *
 * এখন এটা আসল লাইসেন্স ডাটাবেজের বিপরীতে key + hardwareId + expiry ভেরিফাই করে,
 * এবং সংবেদনশীল রুটগুলোতে (profile create/bulk-create/launch) সরাসরি লাগানো আছে।
 */
export const requireValidLicense = (req: Request, res: Response, next: NextFunction) => {
  const key = (req.headers['x-shark-license'] as string) || '';
  const hardwareId = (req.headers['x-shark-hwid'] as string) || '';

  const result = checkLicense(key, hardwareId);

  if (!result.valid) {
    return res.status(403).json({
      success: false,
      error: 'A valid license is required to perform this action.',
      reason: result.reason,
      licenseRequired: true,
    });
  }

  next();
};

// রাখা হলো ব্যাকওয়ার্ড কম্প্যাটিবিলিটির জন্য, তবে এখন আর কোথাও ব্যবহার হচ্ছে না
export const validateLicenseKey = requireValidLicense;
