const { app, BrowserWindow, ipcMain } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const http = require('http');

let mainWindow = null;
let splashWindow = null;
let backendProcess = null;
const API_PORT = 8080;

// ========================================
// 🔧 ফিক্স #1: পরিবেশ মোড সনাক্তকরণ
// ========================================
const isDev = process.env.NODE_ENV === 'development';

function startBackendServer() {
  const scriptPath = path.join(__dirname, '../../backend/dist/index.js');
  backendProcess = spawn('node', [scriptPath], {
    env: { ...process.env, PORT: API_PORT, NODE_ENV: 'production' }
  });

  backendProcess.stdout.on('data', (data) => console.log(`[Backend]: ${data}`));
  backendProcess.stderr.on('data', (data) => console.error(`[Backend-Err]: ${data}`));
}

function createWindows() {
  splashWindow = new BrowserWindow({
    width: 500, height: 350,
    frame: false, transparent: true,
    alwaysOnTop: true, resizable: false,
    webPreferences: { nodeIntegration: false }
  });
  splashWindow.loadFile(path.join(__dirname, 'splash.html'));

  mainWindow = new BrowserWindow({
    width: 1280, height: 800,
    show: false,
    backgroundColor: '#090a0f',
    webPreferences: {
      preload: path.join(__dirname, '../preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // ========================================
  // 🔧 ফিক্স #2: ডেভেলপমেন্ট এবং প্রোডাকশন মোড হ্যান্ডলিং
  // ========================================
  
  if (isDev) {
    // 💻 উন্নয়ন মোড: Vite dev সার্ভার থেকে লোড করুন
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    // 📦 প্রোডাকশন মোড: বিল্ট ফাইল থেকে লোড করুন
    const indexPath = path.join(__dirname, '../dist/index.html');
    mainWindow.loadFile(indexPath);
  }

  mainWindow.once('ready-to-show', () => {
    setTimeout(() => {
      if (splashWindow) splashWindow.close();
      mainWindow.show();
    }, 2500);
  });
}

app.whenReady().then(() => {
  startBackendServer();
  createWindows();
});

ipcMain.on('window-minimize', () => mainWindow?.minimize());
ipcMain.on('window-maximize', () => {
  if (mainWindow?.isMaximized()) mainWindow.unmaximize();
  else mainWindow?.maximize();
});
ipcMain.on('window-close', () => app.quit());

app.on('window-all-closed', () => {
  if (backendProcess) backendProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});
