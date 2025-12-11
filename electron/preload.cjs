const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  minimize: () => ipcRenderer.send('minimize-window'),
  maximize: () => ipcRenderer.send('maximize-window'),
  toggleMaximizeAnimated: () => ipcRenderer.send('toggle-maximize-animated'),
  close: () => ipcRenderer.send('close-window'),
  getWindowState: () => ipcRenderer.invoke('get-window-state'),
  onWindowState: (callback) => {
    const handler = (_event, state) => callback && callback(state)
    ipcRenderer.on('window-state', handler)
    return () => ipcRenderer.removeListener('window-state', handler)
  },
  minimizeAnimated: () => ipcRenderer.send('minimize-animated'),
  setCompactMode: (isCompact) => ipcRenderer.send('set-compact-mode', isCompact),
  setSnipMode: (isSnapping) => ipcRenderer.send('set-snip-mode', isSnapping),
  transcodeAndSave: (buffer) => ipcRenderer.invoke('transcode-and-save', buffer),
  // New Frame-by-Frame Pipeline
  saveFrame: (data) => ipcRenderer.invoke('save-frame', data),
  saveAudio: (buffer) => ipcRenderer.invoke('save-audio', buffer),
  saveAudio: (buffer) => ipcRenderer.invoke('save-audio', buffer),
  renderVideo: (config) => ipcRenderer.invoke('render-video', config),
  saveHtmlExport: (data) => ipcRenderer.invoke('save-html-export', data)
})

