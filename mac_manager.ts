import { executeCommand } from '../utils/mac_utils';
import { logger } from '../utils/logger';

export class MacManager {
  static async getCurrentMac(interfaceName: string): Promise<string> {
    const platform = process.platform;
    try {
      if (platform === 'win32') {
        const out = await executeCommand(`getmac /fo csv /v | findstr "${interfaceName}"`);
        return out.split(',')[2]?.replace(/"/g, '') || 'NOT_FOUND';
      } else if (platform === 'darwin') {
        const out = await executeCommand(`networksetup -getmacaddress ${interfaceName}`);
        return out.split(': ').slice(1).join(':').trim() || 'NOT_FOUND';
      } else {
        const out = await executeCommand(`cat /sys/class/net/${interfaceName}/address`);
        return out.trim();
      }
    } catch (e) {
      logger.error(`Failed to get MAC address for target: ${interfaceName}`);
      return '00:00:00:00:00:00';
    }
  }

  static async spoofMac(interfaceName: string, targetMac: string): Promise<boolean> {
    const platform = process.platform;
    logger.info(`Initiating MAC Spoof Sequence on ${interfaceName} -> Target: ${targetMac}`);
    try {
      if (platform === 'win32') {
        // Windows Registry Modification for Advanced Driver Spoofing
        await executeCommand(`reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e972-e325-11ce-bfc1-08002be10318}\\0001" /v NetworkAddress /t REG_SZ /d ${targetMac.replace(/:/g, '')} /f`);
        await executeCommand(`netsh interface set interface name="${interfaceName}" admin=disabled`);
        await executeCommand(`netsh interface set interface name="${interfaceName}" admin=enabled`);
      } else if (platform === 'darwin') {
        await executeCommand(`sudo ifconfig ${interfaceName} ether ${targetMac}`);
      } else {
        await executeCommand(`sudo ip link set dev ${interfaceName} down`);
        await executeCommand(`sudo ip link set dev ${interfaceName} address ${targetMac}`);
        await executeCommand(`sudo ip link set dev ${interfaceName} up`);
      }
      return true;
    } catch (err) {
      logger.error(`Critical error during Adapter Spoof routine`);
      return false;
    }
  }
}