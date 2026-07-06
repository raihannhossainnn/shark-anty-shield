import { exec } from 'child_process';
import { logger } from './logger';

export const executeCommand = (command: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        logger.error(`Command execution failed: ${command} | Error: ${error.message}`);
        return reject(error);
      }
      if (stderr) {
        return resolve(stderr.toString());
      }
      resolve(stdout.toString());
    });
  });
};