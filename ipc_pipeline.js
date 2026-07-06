const { ipcMain, BrowserWindow } = require('electron');

class AdvancedIpcPipeline {
  static initPipeline(backendServerProcess) {
    
    // ফ্রন্টএন্ড থেকে ব্রাউজার লঞ্চ করার হাই-স্পিড ইভেন্ট হ্যান্ডলার
    ipcMain.handle('ipc:launch-profile', async (event, { profileId, config }) => {
      console.log(`[IPC Pipeline] Request received to launch container profile: ${profileId}`);
      // ব্যাকএন্ড ইন্টারফেসে ডাটা রিলে করা
      return { success: true, timestamp: Date.now() };
    });

    // মেমোরি ডাটা বা রিয়েল-টাইম মেকানিজম সিঙ্ক
    ipcMain.on('ipc:sync-telemetry', (event, telemetryData) => {
      const windows = BrowserWindow.getAllWindows();
      windows.forEach(win => {
        // রেন্ডারার প্রসেসে ব্রডকাস্ট করা
        win.webContents.send('render:telemetry-update', telemetryData);
      });
    });

    // ব্যাকএন্ড লাইভ এরর ক্যাচিং অ্যান্ড ব্রডকাস্টিং
    backendServerProcess?.stdout?.on('data', (data) => {
      const msg = data.toString();
      BrowserWindow.getAllWindows().forEach(win => {
        win.webContents.send('backend:live-log', msg);
      });
    });

    console.log('🦈 Shark IPC Advanced Pipeline Registered Successfully.');
  }
}

module.exports = AdvancedIpcPipeline;