#!/usr/bin/env node
// 通过本机 Chromium CDP 与 ffmpeg 录制 site/public/designs/<slug>/demo/index.html 的海报与预览视频。
// 零 npm 外部依赖；要求 Node.js 22+ 与本机 ffmpeg。
import { access, mkdir, mkdtemp, readdir, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises';
import { constants as fsConstants } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { platform, tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { findBrowser } from '../skills/design/plasticine-design/scripts/shoot.mjs';

const execFileAsync = promisify(execFile);
const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));
const DEFAULT_PUBLIC_DIR = join(rootDir, 'site/public');
const DEFAULT_DESIGNS_DIR = join(DEFAULT_PUBLIC_DIR, 'designs');
const DEFAULT_OUT_DIR = join(DEFAULT_PUBLIC_DIR, 'previews');

const VIEWPORT_WIDTH = 1280;
const VIEWPORT_HEIGHT = 720;
const DEFAULT_DIRECTOR_FPS = 30;
const DEFAULT_FPS = 24;
const DEFAULT_DURATION_MS = 7000;
const DEFAULT_DIRECTOR_DURATION_MS = 9000;
const DEFAULT_CRF = 22;
const FONTS_TIMEOUT_MS = 4000;
const VIRTUAL_TIME_TIMEOUT_MS = 10_000;
const DEFAULT_CURSOR_START = { x: 960, y: 120 };
const DEFAULT_PRESS_MS = 90;
const CURSOR_FADE_IN_START_MS = 60;
const CURSOR_FADE_IN_END_MS = 220;
const CURSOR_FADE_OUT_MS = 320;
const CLICK_RING_DURATION_MS = 260;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon',
};

async function findExecutableInPath(name) {
  const pathDirs = (process.env.PATH ?? '').split(':').filter(Boolean);
  for (const dir of pathDirs) {
    const candidate = join(dir, name);
    try {
      await access(candidate, fsConstants.X_OK);
      if ((await stat(candidate)).isFile()) return candidate;
    } catch {
      // continue
    }
  }
  return null;
}

async function detectMediaTools() {
  const ffmpeg = await findExecutableInPath('ffmpeg');
  let hasLibx264 = false;
  let hasLibwebp = false;
  if (ffmpeg) {
    try {
      const { stdout } = await execFileAsync(ffmpeg, ['-hide_banner', '-encoders'], { maxBuffer: 4 * 1024 * 1024 });
      hasLibx264 = /\blibx264\b/.test(stdout);
      hasLibwebp = /\blibwebp\b/.test(stdout);
    } catch {
      // keep false
    }
  }
  const cwebp = await findExecutableInPath('cwebp');
  const webpEncoder = hasLibwebp ? 'ffmpeg:libwebp' : cwebp ? 'cwebp' : 'cdp:webp';
  return { ffmpeg, hasLibx264, hasLibwebp, cwebp, webpEncoder };
}

async function listAvailableSlugs(designsDir) {
  try {
    const info = await stat(designsDir);
    if (!info.isDirectory()) return [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  const entries = await readdir(designsDir, { withFileTypes: true });
  const slugs = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const demoFile = join(designsDir, entry.name, 'demo/index.html');
    try {
      const demoStat = await stat(demoFile);
      if (demoStat.isFile()) slugs.push(entry.name);
    } catch {
      // skip dirs without demo/index.html
    }
  }
  return slugs.sort((a, b) => a.localeCompare(b, 'en'));
}

async function startPublicServer(publicDir) {
  const realRoot = await realpath(publicDir);
  const server = createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(reqUrl.pathname);
      if (pathname === '/') pathname = '/index.html';
      const candidate = resolve(realRoot, pathname.replace(/^\/+/, ''));
      if (candidate !== realRoot && !candidate.startsWith(realRoot + sep)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      const fileStat = await stat(candidate);
      const finalFile = fileStat.isDirectory() ? join(candidate, 'index.html') : candidate;
      const body = await readFile(finalFile);
      const mime = MIME_TYPES[extname(finalFile).toLowerCase()] ?? 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': mime });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  await new Promise((resolveListen, rejectListen) => {
    server.once('error', rejectListen);
    server.listen(0, '127.0.0.1', resolveListen);
  });
  const addr = server.address();
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    close: () => new Promise((done) => server.close(() => done())),
  };
}

class CdpSession {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve: ok, reject: fail } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) fail(new Error(`CDP ${msg.error.code}: ${msg.error.message}`));
        else ok(msg.result);
      } else if (msg.method && this.listeners.has(msg.method)) {
        for (const fn of this.listeners.get(msg.method)) fn(msg.params ?? {});
      }
    });
    ws.addEventListener('close', () => {
      for (const { reject: fail } of this.pending.values()) fail(new Error('CDP socket closed'));
      this.pending.clear();
    });
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, new Set());
    this.listeners.get(method).add(fn);
    return () => this.listeners.get(method)?.delete(fn);
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolveCall, rejectCall) => {
      this.pending.set(id, { resolve: resolveCall, reject: rejectCall });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    this.ws.close();
  }
}

async function openWebSocket(url) {
  return await new Promise((resolveWs, rejectWs) => {
    const ws = new WebSocket(url);
    const timer = setTimeout(() => {
      ws.close();
      rejectWs(new Error(`Timed out connecting to CDP WebSocket: ${url}`));
    }, 10_000);
    ws.addEventListener('open', () => { clearTimeout(timer); resolveWs(ws); }, { once: true });
    ws.addEventListener('error', (err) => {
      clearTimeout(timer);
      rejectWs(new Error(`CDP WebSocket error: ${err.message ?? 'failed'}`));
    }, { once: true });
  });
}

async function launchChromium(browserPath, profileDir) {
  const args = [
    '--headless=new',
    '--remote-debugging-port=0',
    '--remote-debugging-address=127.0.0.1',
    `--user-data-dir=${profileDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows',
    '--disable-breakpad',
    '--disable-crash-reporter',
    '--disable-dev-shm-usage',
    '--disable-extensions',
    '--disable-renderer-backgrounding',
    '--disable-sync',
    '--disable-features=Translate,MediaRouter,OptimizationHints,DeviceBoundSessions',
    '--force-color-profile=srgb',
    '--metrics-recording-only',
    '--mute-audio',
    '--hide-scrollbars',
    '--run-all-compositor-stages-before-draw',
    '--password-store=basic',
    '--use-mock-keychain',
  ];
  if (process.env.CI && platform() === 'linux') {
    args.push('--no-sandbox', '--disable-setuid-sandbox');
  }
  args.push('about:blank');

  const proc = spawn(browserPath, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsBrowserUrl = await new Promise((resolveUrl, rejectUrl) => {
    let stderr = '';
    const timer = setTimeout(() => rejectUrl(new Error(`Timed out waiting for Chromium DevTools port. Stderr:\n${stderr}`)), 15_000);
    proc.stderr.setEncoding('utf8');
    proc.stderr.on('data', (chunk) => {
      stderr += chunk;
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        clearTimeout(timer);
        resolveUrl(match[1]);
      }
    });
    proc.once('exit', (code) => {
      clearTimeout(timer);
      rejectUrl(new Error(`Chromium exited early with code ${code}. Stderr:\n${stderr}`));
    });
    proc.once('error', (err) => {
      clearTimeout(timer);
      rejectUrl(err);
    });
  });

  const parsed = new URL(wsBrowserUrl);
  const targetsRes = await fetch(`http://127.0.0.1:${parsed.port}/json/list`);
  const targets = await targetsRes.json();
  const pageTarget = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
  if (!pageTarget) throw new Error('Could not find an active Chromium page target.');
  return { proc, pageWsUrl: pageTarget.webSocketDebuggerUrl };
}

function runPipeCommand(bin, args, inputBuffer = null) {
  return new Promise((resolveRun, rejectRun) => {
    const proc = spawn(bin, args, { stdio: ['pipe', 'ignore', 'pipe'] });
    let stderr = '';
    proc.stderr.setEncoding('utf8');
    proc.stderr.on('data', (chunk) => { stderr += chunk; });
    proc.once('error', rejectRun);
    proc.once('close', (code) => {
      if (code === 0) resolveRun();
      else rejectRun(new Error(`${bin} exited with code ${code}:\n${stderr}`));
    });
    if (inputBuffer) proc.stdin.end(inputBuffer);
  });
}

async function encodePoster({ pngBuffer, posterPath, tools, cdp }) {
  if (tools.hasLibwebp && tools.ffmpeg) {
    await runPipeCommand(
      tools.ffmpeg,
      ['-y', '-i', '-', '-vf', `scale=${VIEWPORT_WIDTH}:${VIEWPORT_HEIGHT}`, '-c:v', 'libwebp', '-quality', '86', posterPath],
      pngBuffer,
    );
    return;
  }
  if (tools.cwebp && tools.ffmpeg) {
    const tmpDir = await mkdtemp(join(tmpdir(), 'site-poster-'));
    const scaledPng = join(tmpDir, 'poster.png');
    try {
      await runPipeCommand(
        tools.ffmpeg,
        ['-y', '-i', '-', '-vf', `scale=${VIEWPORT_WIDTH}:${VIEWPORT_HEIGHT}`, scaledPng],
        pngBuffer,
      );
      await execFileAsync(tools.cwebp, ['-quiet', '-q', '86', scaledPng, '-o', posterPath]);
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
    return;
  }
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: VIEWPORT_WIDTH,
    height: VIEWPORT_HEIGHT,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await waitTwoRafs(cdp);
  const webpShot = await cdp.send('Page.captureScreenshot', { format: 'webp', quality: 86 });
  await writeFile(posterPath, Buffer.from(webpShot.data, 'base64'));
}

async function waitTwoRafs(cdp) {
  await cdp.send('Runtime.evaluate', {
    expression: 'new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))',
    awaitPromise: true,
  });
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function roundCoord(value) {
  return Math.round(value * 100) / 100;
}

function computeCursorOpacity(t, durationMs) {
  if (durationMs <= 0) return 0;
  const fadeIn = clamp((t - CURSOR_FADE_IN_START_MS) / (CURSOR_FADE_IN_END_MS - CURSOR_FADE_IN_START_MS), 0, 1);
  const fadeOut = clamp((durationMs - t) / CURSOR_FADE_OUT_MS, 0, 1);
  return Math.min(fadeIn, fadeOut);
}

function computeBezierPoint(start, end, p) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) {
    return {
      x: start.x + dx * p,
      y: start.y + dy * p,
    };
  }
  const nx = -dy / dist;
  const ny = dx / dist;
  const bend = Math.min(48, Math.max(10, dist * 0.14)) * (dx >= 0 ? -1 : 1);
  const cx = (start.x + end.x) / 2 + nx * bend;
  const cy = (start.y + end.y) / 2 + ny * bend;
  const omt = 1 - p;
  return {
    x: omt * omt * start.x + 2 * omt * p * cx + p * p * end.x,
    y: omt * omt * start.y + 2 * omt * p * cy + p * p * end.y,
  };
}

function computeRingState(t, ringStartMs) {
  if (ringStartMs === null) return { opacity: 0, scale: 0.35 };
  const elapsed = t - ringStartMs;
  if (elapsed < 0 || elapsed > CLICK_RING_DURATION_MS) return { opacity: 0, scale: 0.35 };
  const u = elapsed / CLICK_RING_DURATION_MS;
  const eased = 1 - Math.pow(1 - u, 3);
  return {
    opacity: (1 - u) * 0.72,
    scale: 0.35 + eased * 1.15,
  };
}

async function injectCaptureCursor(cdp) {
  await cdp.send('Runtime.evaluate', {
    expression: `(() => {
      document.getElementById('__capture-cursor')?.remove();
      document.getElementById('__capture-cursor-ring')?.remove();
      const host = document.body || document.documentElement;
      const ring = document.createElement('div');
      ring.id = '__capture-cursor-ring';
      ring.setAttribute('aria-hidden', 'true');
      ring.style.cssText = 'position:fixed;left:0;top:0;width:30px;height:30px;margin-left:-15px;margin-top:-15px;border-radius:9999px;border:2px solid rgba(15,23,42,0.58);box-shadow:0 0 0 1px rgba(255,255,255,0.72);pointer-events:none;z-index:2147483646;opacity:0;transform:translate3d(-100px,-100px,0) scale(0.35);will-change:transform,opacity;';
      const cursor = document.createElement('div');
      cursor.id = '__capture-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      cursor.style.cssText = 'position:fixed;left:0;top:0;width:24px;height:24px;pointer-events:none;z-index:2147483647;opacity:0;transform-origin:3px 2px;transform:translate3d(-100px,-100px,0);filter:drop-shadow(0 1.5px 2.5px rgba(0,0,0,0.28));will-change:transform,opacity;';
      cursor.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 2L10.2 20.5L12.8 12.8L20.5 10.2L3 2Z" fill="#FFFFFF" stroke="#111827" stroke-width="1.65" stroke-linejoin="round"/></svg>';
      host.appendChild(ring);
      host.appendChild(cursor);
    })()`,
  });
}

async function updateCaptureCursor(cdp, { x, y, opacity, scale, ringX, ringY, ringOpacity, ringScale }) {
  const cx = roundCoord(x - 3);
  const cy = roundCoord(y - 2);
  const op = roundCoord(opacity);
  const sc = roundCoord(scale);
  const rx = roundCoord(ringX);
  const ry = roundCoord(ringY);
  const rop = roundCoord(ringOpacity);
  const rsc = roundCoord(ringScale);
  await cdp.send('Runtime.evaluate', {
    expression: `(() => {
      const cursor = document.getElementById('__capture-cursor');
      if (cursor) {
        cursor.style.opacity = '${op}';
        cursor.style.transform = 'translate3d(${cx}px, ${cy}px, 0) scale(${sc})';
      }
      const ring = document.getElementById('__capture-cursor-ring');
      if (ring) {
        ring.style.opacity = '${rop}';
        ring.style.transform = 'translate3d(${rx}px, ${ry}px, 0) scale(${rsc})';
      }
    })()`,
  });
}

async function resolveElementCenter(cdp, selector, offsetX = 0, offsetY = 0) {
  const res = await cdp.send('Runtime.evaluate', {
    expression: `(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2 + (${Number(offsetX) || 0}), y: r.top + r.height / 2 + (${Number(offsetY) || 0}) };
    })()`,
    returnByValue: true,
  });
  const val = res.result?.value;
  if (!val || !Number.isFinite(val.x) || !Number.isFinite(val.y)) return null;
  return { x: val.x, y: val.y };
}

async function dispatchMouseEvent(cdp, params) {
  await cdp.send('Input.dispatchMouseEvent', {
    ...params,
    x: roundCoord(params.x),
    y: roundCoord(params.y),
  });
}

async function advanceVirtualTime(cdp, budgetMs) {
  const budget = Math.max(0.01, budgetMs);
  let off = () => {};
  let timer = null;
  const expired = new Promise((resolveExpired, rejectExpired) => {
    off = cdp.on('Emulation.virtualTimeBudgetExpired', () => {
      clearTimeout(timer);
      off();
      resolveExpired();
    });
    timer = setTimeout(() => {
      off();
      rejectExpired(new Error(`Timed out waiting for Emulation.virtualTimeBudgetExpired (budget=${budget}ms)`));
    }, VIRTUAL_TIME_TIMEOUT_MS);
  });
  try {
    await cdp.send('Emulation.setVirtualTimePolicy', { policy: 'advance', budget });
    await expired;
  } catch (error) {
    clearTimeout(timer);
    off();
    throw error;
  }
}

async function installAnimationStepper(cdp) {
  await cdp.send('Runtime.evaluate', {
    expression: `(() => {
      const tracked = new WeakMap();
      for (const anim of document.getAnimations({ subtree: true })) {
        if (anim.playState === 'running') {
          const cur = Number(anim.currentTime);
          tracked.set(anim, Number.isFinite(cur) && cur >= 0 ? cur : 0);
          try { anim.pause(); } catch {}
        }
      }
      // 虚拟时间暂停期间 Chromium 的原生 rAF 会按真实 VSync 频率触发并传入墙钟时间戳，
      // 导致 start = performance.now() 的 rAF 缓动在首帧瞬跳终值。
      // 这里将 rAF 改为确定性队列，每视频帧仅触发一次并统一传入虚拟 performance.now()。
      const rafQueue = new Map();
      let nextRafId = 1;
      window.requestAnimationFrame = (cb) => {
        const id = nextRafId++;
        rafQueue.set(id, cb);
        return id;
      };
      window.cancelAnimationFrame = (id) => {
        rafQueue.delete(id);
      };
      window.__captureStepAnimations = (deltaMs) => {
        const now = performance.now();
        if (rafQueue.size > 0) {
          const pending = [...rafQueue.values()];
          rafQueue.clear();
          for (const cb of pending) {
            try { cb(now); } catch (error) { console.error(error); }
          }
        }
        const dt = Number(deltaMs) > 0 ? Number(deltaMs) : 0;
        for (const anim of document.getAnimations({ subtree: true })) {
          if (anim.playState === 'finished' || anim.playState === 'idle') continue;
          let next;
          if (!tracked.has(anim)) {
            if (anim.playState === 'paused') continue;
            next = 0;
            try { anim.pause(); } catch {}
          } else {
            next = tracked.get(anim) + dt;
          }
          tracked.set(anim, next);
          let endTime = Infinity;
          try {
            const timing = anim.effect?.getComputedTiming?.();
            if (timing && Number.isFinite(timing.endTime)) endTime = timing.endTime;
          } catch {}
          if (Number.isFinite(endTime) && next >= endTime) {
            try {
              anim.currentTime = endTime;
              anim.finish();
            } catch {}
          } else {
            try { anim.currentTime = next; } catch {}
          }
        }
      };
    })()`,
  });
}

async function stepTrackedAnimations(cdp, deltaMs) {
  const dt = Math.max(0, roundCoord(deltaMs));
  await cdp.send('Runtime.evaluate', {
    expression: `window.__captureStepAnimations && window.__captureStepAnimations(${dt})`,
  });
}

async function recordDirectorFrames({ cdp, director, fps, durationMs, frames, ffmpegProc, slug }) {
  const startCursor = director.cursorStart
    && Number.isFinite(Number(director.cursorStart.x))
    && Number.isFinite(Number(director.cursorStart.y))
    ? { x: Number(director.cursorStart.x), y: Number(director.cursorStart.y) }
    : { ...DEFAULT_CURSOR_START };

  const rawSteps = Array.isArray(director.steps) ? director.steps : [];
  const steps = rawSteps
    .map((raw, idx) => ({ raw, idx, at: Number(raw?.at) }))
    .filter(({ raw, at }) => {
      if (!raw || typeof raw !== 'object' || !Number.isFinite(at)) {
        console.warn(`[capture-demo:${slug}] 跳过无效导演步骤:`, raw);
        return false;
      }
      return true;
    })
    .sort((a, b) => a.at - b.at || a.idx - b.idx)
    .map(({ raw, idx, at }) => {
      let kind = null;
      if (typeof raw.moveTo === 'string') kind = 'moveTo';
      else if (typeof raw.click === 'string') kind = 'click';
      else if (typeof raw.dragTo === 'string') kind = 'dragTo';
      else if (typeof raw.run === 'string') kind = 'run';
      else console.warn(`[capture-demo:${slug}] 跳过未知类型导演步骤 #${idx}:`, raw);
      return {
        idx,
        kind,
        at: Math.max(0, at),
        raw,
        duration: Number.isFinite(Number(raw.duration))
          ? Math.max(0, Number(raw.duration))
          : kind === 'moveTo'
            ? 380
            : kind === 'dragTo'
              ? 680
              : 0,
        pressMs: Number.isFinite(Number(raw.pressMs)) ? Math.max(0, Number(raw.pressMs)) : DEFAULT_PRESS_MS,
        offsetX: Number.isFinite(Number(raw.offsetX)) ? Number(raw.offsetX) : 0,
        offsetY: Number.isFinite(Number(raw.offsetY)) ? Number(raw.offsetY) : 0,
        started: false,
        skipped: kind === null,
        done: kind === null,
        startPos: null,
        endPos: null,
        pressedAt: null,
        released: false,
      };
    });

  let cursorX = startCursor.x;
  let cursorY = startCursor.y;
  let activePressCount = 0;
  let ringStartMs = null;
  let ringX = startCursor.x;
  let ringY = startCursor.y;
  let virtualMs = 0;
  let virtualTimePaused = false;
  const stepMs = 1000 / fps;

  for (let i = 0; i < frames; i++) {
    const t = i * stepMs;

    // 1) 启动所有到达 at 时刻的步骤（惰性解析坐标）
    for (const step of steps) {
      if (step.started || step.skipped || t < step.at) continue;
      step.started = true;

      if (step.kind === 'run') {
        const res = await cdp.send('Runtime.evaluate', { expression: step.raw.run });
        if (res.exceptionDetails) {
          console.warn(
            `[capture-demo:${slug}] 导演脚本 step#${step.idx} 执行异常: ${res.exceptionDetails.text ?? 'unknown error'}`,
          );
        }
        step.done = true;
      } else if (step.kind === 'moveTo') {
        const target = await resolveElementCenter(cdp, step.raw.moveTo, step.offsetX, step.offsetY);
        if (!target) {
          console.warn(`[capture-demo:${slug}] moveTo 未找到目标元素 "${step.raw.moveTo}" (at=${step.at}ms)，已跳过`);
          step.skipped = true;
          step.done = true;
          continue;
        }
        step.startPos = { x: cursorX, y: cursorY };
        step.endPos = target;
        if (step.duration === 0) {
          cursorX = target.x;
          cursorY = target.y;
          await dispatchMouseEvent(cdp, { type: 'mouseMoved', x: cursorX, y: cursorY, button: 'none', buttons: 0 });
          step.done = true;
        }
      } else if (step.kind === 'click') {
        const target = await resolveElementCenter(cdp, step.raw.click, step.offsetX, step.offsetY);
        if (!target) {
          console.warn(`[capture-demo:${slug}] click 未找到目标元素 "${step.raw.click}" (at=${step.at}ms)，已跳过`);
          step.skipped = true;
          step.done = true;
          continue;
        }
        if (Math.hypot(target.x - cursorX, target.y - cursorY) > 4) {
          await dispatchMouseEvent(cdp, { type: 'mouseMoved', x: target.x, y: target.y, button: 'none', buttons: 0 });
        }
        cursorX = target.x;
        cursorY = target.y;
        await dispatchMouseEvent(cdp, {
          type: 'mousePressed',
          x: cursorX,
          y: cursorY,
          button: 'left',
          clickCount: 1,
          buttons: 1,
        });
        step.startPos = target;
        step.pressedAt = t;
        activePressCount += 1;
        ringStartMs = t;
        ringX = cursorX;
        ringY = cursorY;
      } else if (step.kind === 'dragTo') {
        const startPos = await resolveElementCenter(cdp, step.raw.dragTo, step.offsetX, step.offsetY);
        if (!startPos) {
          console.warn(`[capture-demo:${slug}] dragTo 未找到起点元素 "${step.raw.dragTo}" (at=${step.at}ms)，已跳过`);
          step.skipped = true;
          step.done = true;
          continue;
        }
        let endPos = null;
        if (typeof step.raw.to === 'string') {
          const toOffsetX = Number.isFinite(Number(step.raw.toOffsetX)) ? Number(step.raw.toOffsetX) : 0;
          const toOffsetY = Number.isFinite(Number(step.raw.toOffsetY)) ? Number(step.raw.toOffsetY) : 0;
          endPos = await resolveElementCenter(cdp, step.raw.to, toOffsetX, toOffsetY);
          if (!endPos) {
            console.warn(`[capture-demo:${slug}] dragTo 未找到终点元素 "${step.raw.to}" (at=${step.at}ms)，已跳过`);
            step.skipped = true;
            step.done = true;
            continue;
          }
        } else if (
          step.raw.to
          && typeof step.raw.to === 'object'
          && Number.isFinite(Number(step.raw.to.x))
          && Number.isFinite(Number(step.raw.to.y))
        ) {
          endPos = { x: Number(step.raw.to.x), y: Number(step.raw.to.y) };
        } else {
          endPos = {
            x: startPos.x + (Number.isFinite(Number(step.raw.dx)) ? Number(step.raw.dx) : 0),
            y: startPos.y + (Number.isFinite(Number(step.raw.dy)) ? Number(step.raw.dy) : 0),
          };
        }
        cursorX = startPos.x;
        cursorY = startPos.y;
        await dispatchMouseEvent(cdp, { type: 'mouseMoved', x: cursorX, y: cursorY, button: 'none', buttons: 0 });
        await dispatchMouseEvent(cdp, {
          type: 'mousePressed',
          x: cursorX,
          y: cursorY,
          button: 'left',
          clickCount: 1,
          buttons: 1,
        });
        step.startPos = startPos;
        step.endPos = endPos;
        step.pressedAt = t;
        activePressCount += 1;
      }
    }

    // 2) 推进所有进行中的动作（支持并行与重叠；按启动顺序后者覆盖前者坐标）
    const activeDrag = steps.some((s) => s.started && !s.done && s.kind === 'dragTo');
    let lastMoveStep = null;
    for (const step of steps) {
      if (!step.started || step.done || step.skipped) continue;
      if (step.kind === 'moveTo') lastMoveStep = step;
    }

    for (const step of steps) {
      if (!step.started || step.done || step.skipped) continue;

      if (step.kind === 'moveTo') {
        const rawP = step.duration > 0 ? clamp((t - step.at) / step.duration, 0, 1) : 1;
        if (!activeDrag && step === lastMoveStep) {
          const p = easeInOutCubic(rawP);
          const pos = computeBezierPoint(step.startPos, step.endPos, p);
          cursorX = pos.x;
          cursorY = pos.y;
          await dispatchMouseEvent(cdp, { type: 'mouseMoved', x: cursorX, y: cursorY, button: 'none', buttons: 0 });
        }
        if (rawP >= 1) step.done = true;
      } else if (step.kind === 'click') {
        if (!step.released && step.pressedAt !== null && t > step.pressedAt && t >= step.at + step.pressMs) {
          await dispatchMouseEvent(cdp, {
            type: 'mouseReleased',
            x: step.startPos.x,
            y: step.startPos.y,
            button: 'left',
            clickCount: 1,
            buttons: 0,
          });
          step.released = true;
          step.done = true;
          activePressCount = Math.max(0, activePressCount - 1);
        }
      } else if (step.kind === 'dragTo') {
        const rawP = step.duration > 0 ? clamp((t - step.at) / step.duration, 0, 1) : 1;
        const p = easeInOutCubic(rawP);
        const pos = {
          x: step.startPos.x + (step.endPos.x - step.startPos.x) * p,
          y: step.startPos.y + (step.endPos.y - step.startPos.y) * p,
        };
        if (t > step.pressedAt) {
          cursorX = pos.x;
          cursorY = pos.y;
          await dispatchMouseEvent(cdp, { type: 'mouseMoved', x: cursorX, y: cursorY, button: 'left', buttons: 1 });
        }
        if (rawP >= 1 && !step.released && t > step.pressedAt) {
          await dispatchMouseEvent(cdp, {
            type: 'mouseReleased',
            x: step.endPos.x,
            y: step.endPos.y,
            button: 'left',
            clickCount: 1,
            buttons: 0,
          });
          step.released = true;
          step.done = true;
          activePressCount = Math.max(0, activePressCount - 1);
        }
      }
    }

    // 3) 同步更新光标与点击微环样式（禁止 rAF/setTimeout/CSS transition）
    const opacity = computeCursorOpacity(t, durationMs);
    const scale = activePressCount > 0 ? 0.86 : 1;
    const ring = computeRingState(t, ringStartMs);
    await updateCaptureCursor(cdp, {
      x: cursorX,
      y: cursorY,
      opacity,
      scale,
      ringX,
      ringY,
      ringOpacity: ring.opacity,
      ringScale: ring.scale,
    });

    // 4) 第 0 帧在暂停虚拟时间前直接截取静态首帧（规避 DPR 2->1 切换后 pause 截屏死锁），
    //    随后暂停虚拟时间并接管动画时钟，后续每帧推进恰好 1 帧虚拟时间。
    if (i > 0) {
      const budget = t - virtualMs;
      await advanceVirtualTime(cdp, budget);
      await stepTrackedAnimations(cdp, budget);
      virtualMs = t;
    }

    const frameShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const buf = Buffer.from(frameShot.data, 'base64');
    if (!ffmpegProc.stdin.write(buf)) {
      await once(ffmpegProc.stdin, 'drain');
    }

    if (!virtualTimePaused) {
      await cdp.send('Emulation.setVirtualTimePolicy', { policy: 'pause' });
      await installAnimationStepper(cdp);
      virtualTimePaused = true;
    }
  }
}

async function captureSlug({ slug, baseUrl, outDir, browser, tools, fpsOverride, durationOverride, crf }) {
  const profileDir = await mkdtemp(join(tmpdir(), `site-capture-${slug}-`));
  const posterPath = join(outDir, `${slug}.webp`);
  const videoPath = join(outDir, `${slug}.mp4`);
  let proc = null;
  let cdp = null;

  try {
    const launched = await launchChromium(browser, profileDir);
    proc = launched.proc;
    const ws = await openWebSocket(launched.pageWsUrl);
    cdp = new CdpSession(ws);

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: VIEWPORT_WIDTH,
      height: VIEWPORT_HEIGHT,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const targetUrl = `${baseUrl}/designs/${encodeURIComponent(slug)}/demo/index.html?capture=1`;
    let offLoad = () => {};
    let loadTimer = null;
    const loaded = new Promise((done) => {
      offLoad = cdp.on('Page.loadEventFired', () => {
        clearTimeout(loadTimer);
        offLoad();
        done();
      });
      loadTimer = setTimeout(() => { offLoad(); done(); }, 15_000);
    });
    const navRes = await cdp.send('Page.navigate', { url: targetUrl });
    if (!navRes?.loaderId) {
      clearTimeout(loadTimer);
      offLoad();
    } else {
      await loaded;
    }

    // 等待字体就绪（最多 4 秒，避免断网或外部字体超时阻塞）
    await cdp.send('Runtime.evaluate', {
      expression: `Promise.race([
        document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
        new Promise((r) => setTimeout(r, ${FONTS_TIMEOUT_MS})),
      ])`,
      awaitPromise: true,
    });

    const probe = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const dir = window.__demoDirector;
        if (dir && Array.isArray(dir.steps)) {
          return {
            mode: 'director',
            durationMs: Number(dir.durationMs) > 0 ? Number(dir.durationMs) : ${DEFAULT_DIRECTOR_DURATION_MS},
            fps: Number(dir.fps) > 0 ? Number(dir.fps) : ${DEFAULT_DIRECTOR_FPS},
            director: {
              fps: Number(dir.fps) > 0 ? Number(dir.fps) : ${DEFAULT_DIRECTOR_FPS},
              durationMs: Number(dir.durationMs) > 0 ? Number(dir.durationMs) : ${DEFAULT_DIRECTOR_DURATION_MS},
              cursorStart: dir.cursorStart && typeof dir.cursorStart === 'object'
                ? { x: Number(dir.cursorStart.x), y: Number(dir.cursorStart.y) }
                : null,
              steps: dir.steps.map((s) => (s && typeof s === 'object' ? { ...s } : s)),
            },
          };
        }
        const cap = window.__demoCapture;
        if (cap && typeof cap.seek === 'function') {
          return {
            mode: 'deterministic',
            durationMs: Number(cap.durationMs) > 0 ? Number(cap.durationMs) : ${DEFAULT_DURATION_MS},
            fps: Number(cap.fps) > 0 ? Number(cap.fps) : ${DEFAULT_FPS},
          };
        }
        return {
          mode: 'realtime',
          durationMs: ${DEFAULT_DURATION_MS},
          fps: ${DEFAULT_FPS},
        };
      })()`,
      returnByValue: true,
    });

    const meta = probe.result?.value ?? { mode: 'realtime', durationMs: DEFAULT_DURATION_MS, fps: DEFAULT_FPS };
    const mode = meta.mode ?? 'realtime';
    const fps = fpsOverride ?? meta.fps ?? (mode === 'director' ? DEFAULT_DIRECTOR_FPS : DEFAULT_FPS);
    const durationMs = durationOverride ?? meta.durationMs ?? (mode === 'director' ? DEFAULT_DIRECTOR_DURATION_MS : DEFAULT_DURATION_MS);
    const frames = Math.max(1, Math.round((durationMs / 1000) * fps));

    // 首帧海报（2x 超采样后降采样至 1280x720 WebP，注入光标前抓取）
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: VIEWPORT_WIDTH,
      height: VIEWPORT_HEIGHT,
      deviceScaleFactor: 2,
      mobile: false,
    });
    if (mode === 'deterministic') {
      await cdp.send('Runtime.evaluate', {
        expression: 'window.__demoCapture.seek(0)',
        awaitPromise: true,
      });
    }
    await waitTwoRafs(cdp);
    const posterShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    await encodePoster({
      pngBuffer: Buffer.from(posterShot.data, 'base64'),
      posterPath,
      tools,
      cdp,
    });

    // 切换 1x 录制 MP4 视频
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: VIEWPORT_WIDTH,
      height: VIEWPORT_HEIGHT,
      deviceScaleFactor: 1,
      mobile: false,
    });
    if (mode === 'director') {
      await injectCaptureCursor(cdp);
    } else if (mode === 'deterministic') {
      await cdp.send('Runtime.evaluate', {
        expression: 'window.__demoCapture.seek(0)',
        awaitPromise: true,
      });
    }
    await waitTwoRafs(cdp);

    const ffmpegArgs = [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'png',
      '-framerate', String(fps),
      '-i', '-',
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', String(crf),
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      '-an',
      videoPath,
    ];
    const ffmpegProc = spawn(tools.ffmpeg, ffmpegArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
    let ffmpegStderr = '';
    ffmpegProc.stderr.setEncoding('utf8');
    ffmpegProc.stderr.on('data', (chunk) => { ffmpegStderr += chunk; });
    const ffmpegDone = new Promise((resolveDone, rejectDone) => {
      ffmpegProc.once('error', rejectDone);
      ffmpegProc.once('close', (code) => {
        if (code === 0) resolveDone();
        else rejectDone(new Error(`ffmpeg exited with code ${code}:\n${ffmpegStderr}`));
      });
    });

    if (mode === 'director') {
      await recordDirectorFrames({
        cdp,
        director: meta.director,
        fps,
        durationMs,
        frames,
        ffmpegProc,
        slug,
      });
    } else {
      const startWall = Date.now();
      for (let i = 0; i < frames; i++) {
        const targetMs = Math.min(durationMs, Math.round((i / fps) * 1000));
        if (mode === 'deterministic') {
          await cdp.send('Runtime.evaluate', {
            expression: `window.__demoCapture.seek(${targetMs})`,
            awaitPromise: true,
          });
          await waitTwoRafs(cdp);
        } else if (i > 0) {
          const waitMs = startWall + targetMs - Date.now();
          if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
        }
        const frameShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
        const buf = Buffer.from(frameShot.data, 'base64');
        if (!ffmpegProc.stdin.write(buf)) {
          await once(ffmpegProc.stdin, 'drain');
        }
      }
    }
    ffmpegProc.stdin.end();
    await ffmpegDone;

    const [posterStat, videoStat] = await Promise.all([stat(posterPath), stat(videoPath)]);
    return {
      slug,
      mode,
      durationMs,
      fps,
      crf,
      frames,
      posterBytes: posterStat.size,
      videoBytes: videoStat.size,
      posterPath,
      videoPath,
    };
  } finally {
    if (cdp) {
      try { cdp.close(); } catch { /* ignore */ }
    }
    if (proc && proc.exitCode === null) {
      await new Promise((done) => {
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          clearTimeout(termTimer);
          clearTimeout(killTimer);
          done();
        };
        let killTimer = null;
        const termTimer = setTimeout(() => {
          try { proc.kill('SIGKILL'); } catch { finish(); return; }
          killTimer = setTimeout(finish, 2000);
        }, 3000);
        proc.once('exit', finish);
        try { proc.kill('SIGTERM'); } catch { finish(); }
      });
    }
    try {
      await rm(profileDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch { /* ignore temp cleanup races */ }
  }
}

function usage() {
  return [
    'Usage: node scripts/capture-demo.mjs (--slug <slug> | --all) [--out <dir>] [--fps <num>] [--duration <ms>] [--crf <0-51>] [--browser <path>] [--dry-run]',
  ].join('\n');
}

async function runCli(argv) {
  const slugs = [];
  let all = false;
  let outDir = DEFAULT_OUT_DIR;
  let browserPath = null;
  let dryRun = false;
  let fpsOverride = null;
  let durationOverride = null;
  let crf = DEFAULT_CRF;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(usage());
      return;
    }
    if (arg === '--slug') slugs.push(argv[++i]);
    else if (arg === '--all') all = true;
    else if (arg === '--out') outDir = resolve(argv[++i]);
    else if (arg === '--browser') browserPath = argv[++i];
    else if (arg === '--fps') fpsOverride = Number(argv[++i]);
    else if (arg === '--duration') durationOverride = Number(argv[++i]);
    else if (arg === '--crf') crf = Number(argv[++i]);
    else if (arg === '--dry-run') dryRun = true;
    else throw new Error(`Unknown option: ${arg}`);
  }

  if (fpsOverride !== null && (!Number.isFinite(fpsOverride) || fpsOverride <= 0)) {
    throw new Error('--fps must be a positive number');
  }
  if (durationOverride !== null && (!Number.isFinite(durationOverride) || durationOverride <= 0)) {
    throw new Error('--duration must be a positive number');
  }
  if (!Number.isFinite(crf) || crf < 0 || crf > 51) {
    throw new Error('--crf must be a number between 0 and 51');
  }

  const shouldScanAll = all || (dryRun && slugs.length === 0);
  if (!shouldScanAll && slugs.length === 0) {
    throw new Error(`请指定 --slug <slug> 或 --all。\n${usage()}`);
  }

  const targetSlugs = shouldScanAll ? await listAvailableSlugs(DEFAULT_DESIGNS_DIR) : [...new Set(slugs)];
  const [browser, tools] = await Promise.all([findBrowser(browserPath), detectMediaTools()]);

  if (dryRun) {
    const plans = [];
    for (const slug of targetSlugs) {
      const demoPath = join(DEFAULT_DESIGNS_DIR, slug, 'demo/index.html');
      let exists = false;
      try { exists = (await stat(demoPath)).isFile(); } catch { exists = false; }
      plans.push({
        slug,
        demoPath,
        demoExists: exists,
        posterPath: join(outDir, `${slug}.webp`),
        videoPath: join(outDir, `${slug}.mp4`),
      });
    }
    const ok = Boolean(browser) && Boolean(tools.ffmpeg) && tools.hasLibx264 && plans.every((p) => p.demoExists);
    console.log(
      JSON.stringify(
        {
          ok,
          dryRun: true,
          designsDir: DEFAULT_DESIGNS_DIR,
          outDir,
          browser: { available: Boolean(browser), path: browser },
          ffmpeg: { available: Boolean(tools.ffmpeg), path: tools.ffmpeg, hasLibx264: tools.hasLibx264, hasLibwebp: tools.hasLibwebp },
          cwebp: { available: Boolean(tools.cwebp), path: tools.cwebp },
          webpEncoder: tools.webpEncoder,
          viewport: `${VIEWPORT_WIDTH}x${VIEWPORT_HEIGHT}`,
          fps: fpsOverride ?? DEFAULT_DIRECTOR_FPS,
          crf,
          durationMs: durationOverride ?? DEFAULT_DIRECTOR_DURATION_MS,
          plans,
        },
        null,
        2,
      ),
    );
    if (!ok) process.exitCode = 1;
    return;
  }

  if (!browser) {
    throw new Error('未找到可用的 Chromium/Chrome 可执行文件，请通过 --browser 或 CHROME_PATH 指定。');
  }
  if (!tools.ffmpeg || !tools.hasLibx264) {
    throw new Error('未找到支持 libx264 的 ffmpeg，请先安装 ffmpeg。');
  }
  if (targetSlugs.length === 0) {
    throw new Error('site/public/designs/ 下未发现包含 demo/index.html 的风格目录。');
  }

  for (const slug of targetSlugs) {
    const demoFile = join(DEFAULT_DESIGNS_DIR, slug, 'demo/index.html');
    try {
      const demoStat = await stat(demoFile);
      if (!demoStat.isFile()) throw new Error('not a file');
    } catch {
      throw new Error(`未找到演示页面: ${demoFile}`);
    }
  }

  await mkdir(outDir, { recursive: true });
  const server = await startPublicServer(DEFAULT_PUBLIC_DIR);
  const results = [];
  try {
    for (const slug of targetSlugs) {
      const summary = await captureSlug({
        slug,
        baseUrl: server.baseUrl,
        outDir,
        browser,
        tools,
        fpsOverride,
        durationOverride,
        crf,
      });
      results.push(summary);
      console.log(JSON.stringify(summary));
    }
  } finally {
    await server.close();
  }
}

if (process.argv[1] && (await realpath(process.argv[1])) === (await realpath(fileURLToPath(import.meta.url)))) {
  try {
    await runCli(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
