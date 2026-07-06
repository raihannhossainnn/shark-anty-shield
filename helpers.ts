import { v4 as uuidv4 } from 'uuid';

export const generateId = (): string => uuidv4();

export const getCurrentTimestamp = (): string => new Date().toISOString();

export const delay = (ms: number): Promise<void> => new Promise((res) => setTimeout(res, ms));