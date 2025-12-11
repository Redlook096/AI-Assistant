
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// Ports to clean up
const PORTS = [3001, 5000];

async function killPort(port) {
  try {
    let command = '';
    if (process.platform === 'win32') {
      // Windows: Find PID by port
      command = `netstat -ano | findstr :${port}`;
    } else {
      // Mac/Linux: Find PID by port
      command = `lsof -i :${port} -t`;
    }

    const { stdout } = await execAsync(command).catch(() => ({ stdout: '' }));
    
    if (!stdout) return;

    if (process.platform === 'win32') {
      const lines = stdout.split('\n');
      const pidsToKill = new Set();

      for (const line of lines) {
        const parts = line.trim().split(/\s+/);
        // In netstat -ano, PID is the last column
        const pid = parts[parts.length - 1];
        if (pid && /^\d+$/.test(pid) && pid !== '0') {
           pidsToKill.add(pid);
        }
      }

      for (const pid of pidsToKill) {
        try {
           // /F = Force, /T = Tree (kill child processes)
           await execAsync(`taskkill /F /PID ${pid} /T`);
           console.log(`Killed process ${pid} using port ${port}`);
        } catch (e) {
           // Process might have already terminated
        }
      }
    } else {
      const pids = stdout.trim().split('\n');
      for (const pid of pids) {
        if (pid) {
          try {
            await execAsync(`kill -9 ${pid}`);
            console.log(`Killed process ${pid} using port ${port}`);
          } catch(e) {}
        }
      }
    }
  } catch (error) {
    // Ignore general errors (e.g. no process found)
  }
}

async function cleanup() {
  console.log('--- Port Cleanup ---');
  await Promise.all(PORTS.map(killPort));
  console.log('--- Cleanup Complete ---');
}

cleanup();





