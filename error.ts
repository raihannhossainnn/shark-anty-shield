import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export const globalErrorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error(`CRITICAL SERVER EXCEPTION BOUNDARY CAPTURED: ${err.message}`);
  res.status(500).json({
    success: false,
    error: 'Internal Hardware Engine Matrix Interruption.',
    details: err.message
  });
};