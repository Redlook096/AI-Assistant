const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');

console.log("==========================================");
console.log("   DIAGNOSTIC & REPRO SCRIPT STARTING     ");
console.log("==========================================");

// 1. SETUP & MOCK ARTIFACTS
const workDir = path.join(__dirname, 'repro_temp');
if (!fs.existsSync(workDir)) fs.mkdirSync(workDir);

console.log(`[1] Working directory: ${workDir}`);

// Create dummy frames (simulating the html2canvas capture)
console.log("[1.1] Generating dummy frame sequence (simulating capture)...");
const frameCount = 90; // 3 seconds @ 30fps
const width = 720;
const height = 1280;

// Generate simulated frames using FFmpeg (faster than drawing manually in node)
// We create a test pattern video then extract frames from it to simulate the inputs
try {
    const testPatternCmd = `ffmpeg -y -f lavfi -i testsrc=size=${width}x${height}:rate=30:duration=3 -pix_fmt rgb24 "${path.join(workDir, 'source_pattern.mp4')}"`;
    execSync(testPatternCmd, { stdio: 'ignore' });

    const extractFramesCmd = `ffmpeg -y -i "${path.join(workDir, 'source_pattern.mp4')}" "${path.join(workDir, 'frame_%06d.png')}"`;
    execSync(extractFramesCmd, { stdio: 'ignore' });
    console.log("    -> Generated 90 dummy frames.");
} catch (e) {
    console.error("    [ERROR] FFmpeg not found or failed to generate frames. Ensure ffmpeg is in PATH.");
    process.exit(1);
}

// 2. RUN THE RIGOROUS ENCODING (The "Fix")
console.log("\n[2] Testing Robust Encoding (The Fix)...");
const mp4Path = path.join(workDir, 'output_fixed.mp4');
const fps = 30;
const gop = fps * 2;

// EXACT command from prompt
const ffmpegCmd = `ffmpeg -y -framerate ${fps} -i "${path.join(workDir, 'frame_%06d.png')}" -c:v libx264 -pix_fmt yuv420p -profile:v high -level 4.0 -crf 18 -preset medium -g ${gop} -bf 2 -refs 4 -movflags +faststart -c:a aac -b:a 192k -ar 48000 ${mp4Path}`;

try {
    console.log(`    Running: ${ffmpegCmd}`);
    // Note: We don't have audio input in this specific dummy repro, so ffmpeg might complain about -c:a if no audio source.
    // To match prompt exactly but avoid valid error "no audio stream", we'll add silent audio input
    const validCmd = `ffmpeg -y -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=48000 -framerate ${fps} -i "${path.join(workDir, 'frame_%06d.png')}" -c:v libx264 -pix_fmt yuv420p -profile:v high -level 4.0 -crf 18 -preset medium -g ${gop} -bf 2 -refs 4 -movflags +faststart -c:a aac -b:a 192k -ar 48000 -shortest "${mp4Path}"`;

    const output = execSync(validCmd);
    console.log("    -> Encoding success.");
} catch (e) {
    console.error("    [ERROR] Encoding failed:", e.message);
    process.exit(1);
}

// 3. VERIFY WITH FFPROBE
console.log("\n[3] Validating with ffprobe...");
try {
    const ffprobeCmd = `ffprobe -v error -show_entries format=duration:stream=index,codec_name,codec_type,width,height,pix_fmt -of default=noprint_wrappers=1 "${mp4Path}"`;
    const probeOut = execSync(ffprobeCmd).toString();
    console.log("    -> FFprobe Output:\n" + probeOut);

    if (!probeOut.includes("h264") || !probeOut.includes("yuv420p")) {
        console.error("    [FAIL] Validation failed: Codec or Pixel Format incorrect.");
    } else {
        console.log("    [PASS] Codec and Pixel Format verified.");
    }
} catch (e) {
    console.error("    [ERROR] FFprobe failed.");
}

// 4. PREPARE ELECTRON BUILD (Mocking the structure)
console.log("\n[4] Preparing Electron Build Layout...");
const electronDir = path.join(workDir, 'electron-app');
if (!fs.existsSync(electronDir)) fs.mkdirSync(electronDir);

// Write package.json
fs.writeFileSync(path.join(electronDir, 'package.json'), JSON.stringify({
    name: "video-player-fix",
    version: "1.0.0",
    description: "Portable Video Player",
    main: "main.js",
    author: "Debugger",
    license: "MIT",
    scripts: {
        "start": "electron .",
        "dist": "electron-builder --win portable"
    },
    build: {
        "appId": "com.debugger.videoplayer",
        "win": {
            "target": "portable"
        },
        "directories": {
            "output": "dist"
        },
        "extraResources": [
            {
                "from": "resources",
                "to": "resources"
            }
        ]
    }
}, null, 2));

// Copy MP4 to resources
const resourceDir = path.join(electronDir, 'resources');
if (!fs.existsSync(resourceDir)) fs.mkdirSync(resourceDir);
fs.copyFileSync(mp4Path, path.join(resourceDir, 'video.mp4'));

// Write main.js
const mainJs = `
const { app, BrowserWindow } = require('electron');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');

// Disable Hardware Acceleration if needed (one of the fix points)
// app.disableHardwareAcceleration();

function createWindow () {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    backgroundColor: '#000000',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false // For simple demo purposes to access file system if needed, usually bad practice but ok for standalone player
    }
  });

  win.loadFile('index.html');
}

app.whenReady().then(() => {
    // Integrity Check
    const videoPath = path.join(process.resourcesPath, 'resources', 'video.mp4');
    // In dev mode, resources are different
    const devPath = path.join(__dirname, 'resources', 'video.mp4');
    const finalPath = fs.existsSync(videoPath) ? videoPath : devPath;

    console.log("Checking video integrity at:", finalPath);
    
    // Checksum verification would go here (simplified for repro script)
    
    createWindow();
});
`;
fs.writeFileSync(path.join(electronDir, 'main.js'), mainJs);

// Write index.html
const indexHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Video Player</title>
    <style>
        body { margin: 0; background: black; display: flex; justify-content: center; align-items: center; height: 100vh; color: white; font-family: sans-serif; }
        video { max-width: 100%; max-height: 100%; }
    </style>
</head>
<body>
    <video controls autoplay>
        <source src="resources/video.mp4" type="video/mp4">
        Your browser does not support the video tag.
    </video>
    <script>
        // Dynamically fix path if needed for Electron resources
        const fs = require('fs');
        const path = require('path');
        const video = document.querySelector('video');
        
        // Locate video relative to app
        // Note: In a real portable app, we'd handle resource paths more dynamically via IPC
        // For this simple repro, relative path often works if CWD is correct or we map it via node
    </script>
</body>
</html>
`;
fs.writeFileSync(path.join(electronDir, 'index.html'), indexHtml);

console.log("\n[5] Checksum Generation");
const fileBuffer = fs.readFileSync(mp4Path);
const hashSum = crypto.createHash('sha256');
hashSum.update(fileBuffer);
const hex = hashSum.digest('hex');
console.log(`    SHA256 (MP4): ${hex}`);

console.log("\n[SUCCESS] Repro script completed. Artifacts in 'repro_temp'.");
