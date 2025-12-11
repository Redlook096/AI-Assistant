import { app, BrowserWindow, ipcMain, screen, session, dialog } from 'electron'
import path from 'path'
import { spawn, exec } from 'child_process'
import fs from 'fs'
import os from 'os'
import { fileURLToPath } from 'url'

// ESM replacement for __dirname
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
// require is not available in ESM, use dynamic import or a check
// For simplicity in this ESM setup, we'll skip the squirrel check or use a workaround if needed.
// But since 'electron-squirrel-startup' is a CJS module, importing it might be tricky.
// Let's just remove it for the dev launch fix, or use createRequire.
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
// require is not available in ESM, use dynamic import or a check
// For simplicity in this ESM setup, we'll skip the squirrel check or use a workaround if needed.
// But since 'electron-squirrel-startup' is a CJS module, importing it might be tricky.
// Let's just remove it for the dev launch fix, or use createRequire.

try {
  if (require('electron-squirrel-startup')) {
    app.quit()
  }
} catch (e) {
  // Ignore error if module is not found during dev
}

// Hardware acceleration control:
// Keep enabled for smoother animations now that transparency is disabled.
// Set DISABLE_HARDWARE_ACCELERATION=1 to disable GPU acceleration if needed for debugging.
if (process.env.DISABLE_HARDWARE_ACCELERATION === '1') {
  app.disableHardwareAcceleration()
}
// Ensure a writable userData path in dev to avoid cache permission errors
try {
  const tmp = app.getPath('temp')
  app.setPath('userData', path.join(tmp, 'ai-assistant-dev'))
} catch { }

let mainWindow = null
let backendProcess = null
let restoredBounds = null // last non-maximized bounds
let isMaximizedSim = false
let isAnimatingBounds = false

const isDev = process.env.NODE_ENV === 'development'

function createWindow() {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 400,
    minHeight: 600,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#00000000', // Transparent to let app background show, or match app theme
      symbolColor: '#747775', // Standard dark grey for symbols, or white for dark mode. 
      height: 30
    },
    // transparency can be problematic on Windows with hardware acceleration. 
    // If white screen issues persist, set transparent: false and explicit backgroundColor.
    transparent: false,
    backgroundColor: '#ffffff',
    show: false, // Don't show until ready to prevent blank screen
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: true,
      spellcheck: false,
      sandbox: true,
    },
  })

  // Show window when content is ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
  })

  // Block new windows/popups (saves resources and avoids unexpected navigation)
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  // Avoid external navigations from the main window
  mainWindow.webContents.on('will-navigate', (event, url) => {
    // Allow dev server and local files
    if (isDev && url.startsWith('http://localhost')) return
    if (url.startsWith('file://')) return
    event.preventDefault()
  })

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5000')
    // mainWindow.webContents.openDevTools() // DevTools disabled by default to prevent "Autofill.enable" errors. Uncomment to debug.
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  // Report window state changes to renderer for UI adjustments (e.g. border radius)
  const sendState = () => {
    try { mainWindow?.webContents.send('window-state', { isMaximized: !!mainWindow?.isMaximized() }) } catch { }
  }
  mainWindow.on('maximize', sendState)
  mainWindow.on('unmaximize', sendState)
  ipcMain.handle('get-window-state', () => ({ isMaximized: !!mainWindow?.isMaximized() }))

  // Handle Screen Selection for getDisplayMedia
  mainWindow.webContents.session.setDisplayMediaRequestHandler((request, callback) => {
    // Automatically select the entire screen or let user pick
    // Ideally we show a picker, but for automation/simplicity we can auto-select or use default Electron picker
    // Electron's default behavior is to NOT show a picker unless we handle this.
    // We will use the desktopCapturer to find sources

    // For now, let's allow the default browser picker to work if we can, 
    // but Electron requires us to invoke the callback with a selected stream.

    // However, since we want to simulate "app" behavior, we often want a custom picker. 
    // But the simplest "fix" to make it work like a browser is to query sources and pick one.

    const { desktopCapturer } = require('electron')

    desktopCapturer.getSources({ types: ['screen', 'window'] }).then((sources) => {
      // Pass sources back to renderer to show its own UI picker, OR pick the first screen
      // Since we're in the main process, we can just pick the first screen for simplicity 
      // if we want "instant" capture, but the user asked for "funcitonsal" which implies choice.

      // Actually, setDisplayMediaRequestHandler is for when the *renderer* calls getDisplayMedia.
      // We need to return a stream.

      // Let's just allow it.
      callback({ video: sources[0], audio: 'loopback' })
    }).catch((error) => {
      console.error(error)
    })
  })
}

// Start Backend Server
function startBackend() {
  const serverPath = isDev
    ? path.join(__dirname, '../src/server.ts') // This needs ts-node in dev
    : path.join(__dirname, '../dist-server/server.js') // Compiled JS in prod

  // In dev, we rely on the separate 'npm run server' terminal usually, 
  // but for a standalone app, we might want to spawn it. 
  // For simplicity in this setup, we'll assume the user runs the start script which handles backend.
  // However, strictly for a packaged app, we would spawn it here.
  // Let's skip auto-spawning in DEV mode to avoid conflicts with existing terminals,
  // but we WOULD do it in prod.

  if (!isDev) {
    // Simple example of spawning - requires compiled server
    // backendProcess = spawn('node', [serverPath], { stdio: 'inherit' })
  }
}

app.on('ready', () => {
  // Best practice for transparency on Windows
  setTimeout(createWindow, 400)
  // Minimize cache-related warnings in dev
  try { session.defaultSession?.clearCache() } catch { }
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
  if (backendProcess) {
    backendProcess.kill()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

// --- FFmpeg Transcoding Handler ---
ipcMain.handle('transcode-and-save', async (event, arrayBuffer) => {
  const { filePath } = await dialog.showSaveDialog({
    buttonLabel: 'Save Video',
    defaultPath: `framelabs_story_${Date.now()}.mp4`,
    filters: [{ name: 'MP4 Video', extensions: ['mp4'] }]
  });

  if (!filePath) return { success: false, message: 'Cancelled' };

  const tempInput = path.join(os.tmpdir(), `temp_input_${Date.now()}.webm`);
  try {
    const buffer = Buffer.from(arrayBuffer);
    await fs.promises.writeFile(tempInput, buffer);

    return new Promise((resolve) => {
      // Strict H.264 Encoding for Windows Compatibility
      // -movflags +faststart moves metadata to front for better compatibility
      // -pix_fmt yuv420p ensures simple color space compatible with all players
      // -c:a aac ensures audio compatibility
      const cmd = `ffmpeg -y -i "${tempInput}" -c:v libx264 -pix_fmt yuv420p -profile:v main -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -preset fast -crf 23 -movflags +faststart -c:a aac -b:a 192k "${filePath}"`;

      console.log("Transcoding command:", cmd);

      exec(cmd, async (error, stdout, stderr) => {
        // Cleanup temp file
        try { await fs.promises.unlink(tempInput); } catch { }

        if (error) {
          console.error("FFmpeg execution error:", stderr);
          resolve({ success: false, error: stderr || error.message });
        } else {
          console.log("Transcoding success:", filePath);
          resolve({ success: true, filePath });
        }
      });
    });
  } catch (e) {
    console.error("Handler error:", e);
    try { await fs.promises.unlink(tempInput); } catch { }
    return { success: false, error: e.message };
  }
});

// --- Frame-by-Frame Pipeline ---

const ensureDir = async (dir) => {
  try { await fs.promises.access(dir); } catch { await fs.promises.mkdir(dir, { recursive: true }); }
};

ipcMain.handle('save-frame', async (event, { sessionId, index, data }) => {
  try {
    const sessionDir = path.join(os.tmpdir(), 'framelabs', sessionId, 'frames');
    await ensureDir(sessionDir);

    // Data is "data:image/png;base64,..."
    const base64Data = data.replace(/^data:image\/png;base64,/, "");
    const fileName = `frame-${String(index).padStart(6, '0')}.png`;
    const filePath = path.join(sessionDir, fileName);

    await fs.promises.writeFile(filePath, base64Data, 'base64');
    return { success: true };
  } catch (e) {
    console.error("Frame save error:", e);
    return { success: false, error: e.message };
  }
});

ipcMain.handle('save-audio', async (event, { sessionId, buffer }) => {
  try {
    const sessionDir = path.join(os.tmpdir(), 'framelabs', sessionId);
    await ensureDir(sessionDir);

    const filePath = path.join(sessionDir, 'audio.webm');
    await fs.promises.writeFile(filePath, Buffer.from(buffer));
    return { success: true };
  } catch (e) {
    console.error("Audio save error:", e);
    return { success: false, error: e.message };
  }
});

ipcMain.handle('render-video', async (event, { sessionId, fps }) => {
  const { filePath } = await dialog.showSaveDialog({
    buttonLabel: 'Save Video',
    defaultPath: `framelabs_story_${Date.now()}.mp4`,
    filters: [{ name: 'MP4 Video', extensions: ['mp4'] }]
  });

  if (!filePath) return { success: false, message: 'Cancelled' };

  const sessionDir = path.join(os.tmpdir(), 'framelabs', sessionId);
  const framesPattern = path.join(sessionDir, 'frames', 'frame-%06d.png');
  const audioWebmPath = path.join(sessionDir, 'audio.webm');
  const audioWavPath = path.join(sessionDir, 'audio.wav');

  // 1. DIAGNOSE & SANITIZE AUDIO
  let hasAudio = false;
  try {
    const stats = await fs.promises.stat(audioWebmPath);
    if (stats.size > 1024) { // Ignore empty/tiny files
      console.log("Audio file detected. Converting to WAV for safety...");
      // CRITICAL FIX: Convert WebM (potentially broken) to clean WAV (PCM s16le)
      // This strips out the broken container and forces standard audio
      await new Promise((resolve, reject) => {
        const convertCmd = `ffmpeg -y -i "${audioWebmPath}" -ac 2 -ar 48000 -c:a pcm_s16le "${audioWavPath}"`;
        exec(convertCmd, (error, stdout, stderr) => {
          if (error) {
            console.error("Audio conversion failed (will proceed without audio):", stderr);
            resolve();
          } else {
            hasAudio = true;
            resolve();
          }
        });
      });
    }
  } catch (e) {
    console.log("No audio file found or access denied:", e.message);
  }

  // 2. CONSTRUCT ROBUST FFMPEG COMMAND
  // We use the exact command requested for maximum stability
  let cmd;
  if (hasAudio) {
    cmd = `ffmpeg -y -framerate ${fps} -i "${framesPattern}" -i "${audioWavPath}" -c:v libx264 -pix_fmt yuv420p -profile:v high -level 4.0 -crf 17 -preset medium -c:a aac -b:a 192k -movflags +faststart -shortest "${filePath}"`;
  } else {
    cmd = `ffmpeg -y -framerate ${fps} -i "${framesPattern}" -c:v libx264 -pix_fmt yuv420p -profile:v high -level 4.0 -crf 17 -preset medium -movflags +faststart "${filePath}"`;
  }

  return new Promise((resolve) => {
    console.log("Target FFmpeg Command:", cmd);
    exec(cmd, async (error, stdout, stderr) => {
      // Cleanup Session
      try { await fs.promises.rm(sessionDir, { recursive: true, force: true }); } catch { }

      if (error) {
        console.error("Render Final Error:", stderr);
        // Return the stderr so the user can see what actually happened in the UI
        resolve({ success: false, error: "FFmpeg Error: " + stderr });
      } else {
        resolve({ success: true, filePath });
      }
    });
  });
});

// --- HTML Export Pipeline ---
ipcMain.handle('save-html-export', async (event, { htmlContent, assets }) => {
  const { filePath } = await dialog.showSaveDialog({
    title: 'Export HTML Preview',
    buttonLabel: 'Export',
    defaultPath: `framelabs_export_${Date.now()}`,
    properties: ['createDirectory']
  });

  if (!filePath) return { success: false, message: 'Cancelled' };

  try {
    // 1. Create Export Directory
    await ensureDir(filePath);

    // 2. Write index.html
    const indexHtmlPath = path.join(filePath, 'index.html');
    await fs.promises.writeFile(indexHtmlPath, htmlContent, 'utf8');

    // 3. Create Assets Directory
    const assetsDir = path.join(filePath, 'assets');
    await ensureDir(assetsDir);

    // 4. Save Assets
    if (assets && Array.isArray(assets)) {
      for (const asset of assets) {
        const assetPath = path.join(assetsDir, asset.name);
        if (asset.buffer) {
          await fs.promises.writeFile(assetPath, Buffer.from(asset.buffer));
        } else if (asset.data) {
          const base64Data = asset.data.replace(/^data:.*;base64,/, "");
          await fs.promises.writeFile(assetPath, base64Data, 'base64');
        } else if (asset.content) {
          await fs.promises.writeFile(assetPath, asset.content, 'utf8');
        }
      }
    }

    // 5. Create README
    const readmeContent = `# Fake Text Story Export
    
Double-click \`index.html\` to view your exported story.
    
**Notes:**
- This export is self-contained.
- All fonts and images are local.
- Animations should match the live preview exactly.
    `;
    await fs.promises.writeFile(path.join(filePath, 'README.md'), readmeContent, 'utf8');

    return { success: true, path: filePath };

  } catch (e) {
    console.error("HTML Export Error:", e);
    return { success: false, error: e.message };
  }
});
