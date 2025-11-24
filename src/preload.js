const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('overlay', {
  onVoiceState: (callback) => ipcRenderer.on('overlay:voice-state', (_event, payload) => callback(payload)),
  onNotification: (callback) => ipcRenderer.on('overlay:notification', (_event, payload) => callback(payload)),
  onConnection: (callback) => ipcRenderer.on('overlay:connection', (_event, payload) => callback(payload)),
  onVisibility: (callback) => ipcRenderer.on('overlay:visibility', (_event, payload) => callback(payload)),
  toggleClickthrough: (enabled) => ipcRenderer.send('overlay:toggle-clickthrough', enabled),
  toggleVisibility: () => ipcRenderer.send('overlay:toggle-visibility'),
  setTheme: (theme) => ipcRenderer.send('overlay:theme', theme),
  toggleMute: () => ipcRenderer.send('overlay:toggle-mute'),
  toggleDeafen: () => ipcRenderer.send('overlay:toggle-deafen')
});
