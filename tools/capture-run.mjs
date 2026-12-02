// Capture real STARFALL gameplay with chrome-headless-shell over CDP.
// Written by the operator in this session after the full-chrome path proved
// blocked in this VM (sandbox FATAL). Serves the game locally, drives the
// seeded demo + MediaRecorder upload, and verifies the recording landed.
import { spawn } from 'node:child_process';
import { writeFile, stat } from 'node:fs/promises';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HOME = process.env.HOME;
const SHELL = `${HOME}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`;

const server = spawn(process.execPath, ['tools/capture-server.mjs'], { stdio: ['ignore', 'pipe', 'pipe'] });
let serverLog = '';
server.stdout.on('data', (d) => (serverLog += d));
server.stderr.on('data', (d) => (serverLog += d));

const chrome = spawn(SHELL, [
  '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--no-proxy-server',
  '--window-size=1280,720', '--remote-debugging-port=9223',
  '--user-data-dir=' + process.cwd() + '/video/shell-profile', 'about:blank',
], { stdio: 'ignore' });

const errors = [];
let ws;
let id = 0;
const pending = new Map();
try {
  let pages;
  for (let i = 0; i < 60; i++) {
    try { pages = await (await fetch('http://127.0.0.1:9223/json')).json(); break; } catch { await sleep(250); }
  }
  if (!pages) throw Error('chrome-headless-shell CDP did not start');
  const page = pages.find((p) => p.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id) {
      const p = pending.get(m.id); pending.delete(m.id);
      m.error ? p.reject(Error(JSON.stringify(m.error))) : p.resolve(m.result);
    }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args);
  });
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = (expression) => call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    .then((r) => r.result.value);
  const screenshot = async (path) => {
    const r = await call('Page.captureScreenshot', { format: 'png' });
    await writeFile(path, Buffer.from(r.data, 'base64'));
  };
  await call('Runtime.enable');
  await call('Page.enable');
  // 1. Human-playable load check.
  await call('Page.navigate', { url: 'http://127.0.0.1:8900/game/index.html' });
  await sleep(1000);
  await screenshot('video/check-start.png');
  await call('Input.dispatchKeyEvent', { type: 'keyDown', code: 'Space', key: ' ' });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', code: 'Space', key: ' ' });
  const before = await evaluate('starfallState()');
  await call('Input.dispatchKeyEvent', { type: 'keyDown', code: 'ArrowRight', key: 'ArrowRight' });
  await sleep(400);
  await call('Input.dispatchKeyEvent', { type: 'keyUp', code: 'ArrowRight', key: 'ArrowRight' });
  const after = await evaluate('starfallState()');
  if (after.x <= before.x + 50) throw Error('Human keyboard movement failed');
  await sleep(2000);
  const manual = await evaluate('starfallState()');
  await screenshot('video/check-manual.png');
  console.log(JSON.stringify({ keyboardBefore: before, keyboardAfter: after, manual }));
  // 2. Seeded demo + in-page MediaRecorder upload.
  await call('Page.navigate', { url: 'http://127.0.0.1:8900/game/index.html?demo=1&record=1&seed=7' });
  await sleep(3000);
  await screenshot('video/check-demo.png');
  const mid = await evaluate('starfallState()');
  console.log('demo mid-state', JSON.stringify(mid));
  let recording = null;
  for (let i = 0; i < 60; i++) {
    await sleep(500);
    try { const s = await stat('video/gameplay.webm'); if (s.size > 100000) { recording = s; break; } } catch {}
  }
  await sleep(1000);
  if (!recording) recording = await stat('video/gameplay.webm').catch(() => null);
  if (!recording || recording.size < 100000) throw Error('Recording missing or unexpectedly small');
  const report = { keyboardBefore: before, keyboardAfter: after, manual, mid, consoleErrors: errors, recordingBytes: recording.size };
  await writeFile('video/browser-report.json', JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
  if (errors.length) throw Error('Browser console errors detected');
} finally {
  if (ws) ws.close();
  chrome.kill();
  server.kill();
  await writeFile('video/server-run.log', serverLog);
  console.log('--- server log ---');
  console.log(serverLog);
}
