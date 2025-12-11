import { spawn } from 'node:child_process'
import net from 'node:net'
import http from 'node:http'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname, '..')

function findFreePort(start = 3001, attempts = 20) {
  return new Promise((resolve) => {
    const tryPort = (port, left) => {
      if (left <= 0) return resolve(start)
      const srv = net.createServer()
      srv.once('error', () => {
        tryPort(port + 1, left - 1)
      })
      srv.once('listening', () => {
        srv.close(() => resolve(port))
      })
      srv.listen(port, '0.0.0.0')
    }
    tryPort(start, attempts)
  })
}

function waitForUrl(url, timeoutMs = 30000, intervalMs = 300) {
  return new Promise((resolve, reject) => {
    const started = Date.now()
    const poll = () => {
      http.get(url, (res) => {
        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 500) return resolve(true)
        if (Date.now() - started > timeoutMs) return reject(new Error('Timeout waiting for ' + url))
        setTimeout(poll, intervalMs)
      }).on('error', () => {
        if (Date.now() - started > timeoutMs) return reject(new Error('Timeout waiting for ' + url))
        setTimeout(poll, intervalMs)
      })
    }
    poll()
  })
}

function run(cmd, args, extraEnv = {}, opts = {}) {
  const child = spawn(cmd, args, {
    cwd: projectRoot,
    env: { ...process.env, ...extraEnv },
    stdio: 'inherit',
    shell: process.platform === 'win32',
    ...opts
  })
  return child
}

const procs = []
function cleanup() {
  while (procs.length) {
    const p = procs.pop()
    try { p.kill('SIGTERM') } catch {}
  }
}
process.on('SIGINT', cleanup)
process.on('SIGTERM', cleanup)
process.on('exit', cleanup)

;(async () => {
  const backendPort = await findFreePort(3001, 20)
  console.log(`[dev:auto] Using backend port ${backendPort}`)

  const server = run('npm', ['run', 'server'], { PORT: String(backendPort) })
  procs.push(server)

  const vite = run('npm', ['run', 'dev'], { BACKEND_PORT: String(backendPort), BROWSER: 'none' })
  procs.push(vite)

  await waitForUrl('http://localhost:5000').catch((e) => {
    console.error('[dev:auto] Dev server did not start:', e.message)
    cleanup()
    process.exit(1)
  })

  const electron = run('npx', ['--yes', 'electron', '.'], { NODE_ENV: 'development' })
  procs.push(electron)

  const onExit = (code) => {
    console.log('[dev:auto] Process exited with code', code)
    cleanup()
    process.exit(code ?? 0)
  }
  server.on('exit', onExit)
  vite.on('exit', onExit)
  electron.on('exit', onExit)
})()









