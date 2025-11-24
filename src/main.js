const { app, BrowserWindow, globalShortcut, ipcMain, nativeTheme } = require('electron');
const path = require('path');
const DiscordOverlayClient = require('./discord/client');

const isDev = Boolean(process.env.OVERLAY_DEV);

let mainWindow;
let overlayClient;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 420,
    height: 600,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    roundedCorners: true,
    focusable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      devTools: isDev,
      backgroundThrottling: false
    }
  });

  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  mainWindow.setIgnoreMouseEvents(false);
  mainWindow.loadFile(path.join(__dirname, 'renderer/index.html'));
}

function registerShortcuts() {
  globalShortcut.register('CommandOrControl+Shift+O', () => {
    if (!mainWindow) return;
    const visible = mainWindow.isVisible();
    if (visible) {
      mainWindow.hide();
    } else {
      mainWindow.showInactive();
      mainWindow.setAlwaysOnTop(true, 'screen-saver');
    }
    mainWindow.webContents.send('overlay:visibility', !visible);
  });

  globalShortcut.register('CommandOrControl+Shift+M', () => {
    overlayClient?.toggleMute();
  });

  globalShortcut.register('CommandOrControl+Shift+D', () => {
    overlayClient?.toggleDeafen();
  });
}

app.whenReady().then(() => {
  overlayClient = new DiscordOverlayClient();

  createWindow();
  registerShortcuts();

  overlayClient.on('voice-state', (payload) => {
    mainWindow?.webContents.send('overlay:voice-state', payload);
  });

  overlayClient.on('notification', (payload) => {
    mainWindow?.webContents.send('overlay:notification', payload);
  });

  overlayClient.on('connection', (status) => {
    mainWindow?.webContents.send('overlay:connection', status);
  });

  overlayClient.connect();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.on('overlay:toggle-clickthrough', (_event, enabled) => {
  mainWindow?.setIgnoreMouseEvents(enabled, { forward: true });
});

ipcMain.on('overlay:toggle-mute', () => {
  overlayClient?.toggleMute();
});

ipcMain.on('overlay:toggle-deafen', () => {
  overlayClient?.toggleDeafen();
});

ipcMain.on('overlay:toggle-visibility', () => {
  if (!mainWindow) return;
  const visible = mainWindow.isVisible();
  if (visible) {
    mainWindow.hide();
  } else {
    mainWindow.showInactive();
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
  }
  mainWindow.webContents.send('overlay:visibility', !visible);
});

ipcMain.on('overlay:theme', (_event, theme) => {
  if (theme === 'dark') {
    nativeTheme.themeSource = 'dark';
  } else if (theme === 'light') {
    nativeTheme.themeSource = 'light';
  } else {
    nativeTheme.themeSource = 'system';
  }
});
