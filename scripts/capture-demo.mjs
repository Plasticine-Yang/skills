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
const DEFAULT_FPS = 24;
const DEFAULT_DURATION_MS = 7000;
const FONTS_TIMEOUT_MS = 4000;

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

async function captureSlug({ slug, baseUrl, outDir, browser, tools, fpsOverride, durationOverride }) {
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
        const cap = window.__demoCapture;
        if (!cap || typeof cap.seek !== 'function') return { deterministic: false };
        return {
          deterministic: true,
          durationMs: Number(cap.durationMs) > 0 ? Number(cap.durationMs) : ${DEFAULT_DURATION_MS},
          fps: Number(cap.fps) > 0 ? Number(cap.fps) : ${DEFAULT_FPS},
        };
      })()`,
      returnByValue: true,
    });

    const meta = probe.result?.value ?? { deterministic: false };
    const mode = meta.deterministic ? 'deterministic' : 'realtime';
    const fps = fpsOverride ?? meta.fps ?? DEFAULT_FPS;
    const durationMs = durationOverride ?? meta.durationMs ?? DEFAULT_DURATION_MS;
    const frames = Math.max(1, Math.round((durationMs / 1000) * fps));

    // 首帧海报（2x 超采样后降采样至 1280x720 WebP）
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
    if (mode === 'deterministic') {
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
      '-crf', '22',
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
    ffmpegProc.stdin.end();
    await ffmpegDone;

    const [posterStat, videoStat] = await Promise.all([stat(posterPath), stat(videoPath)]);
    return {
      slug,
      mode,
      durationMs,
      fps,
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
    if (proc && proc.exitCode === null && !proc.killed) {
      await new Promise((done) => {
        const timer = setTimeout(() => {
          try { proc.kill('SIGKILL'); } catch { /* ignore */ }
          done();
        }, 3000);
        proc.once('exit', () => { clearTimeout(timer); done(); });
        try { proc.kill('SIGTERM'); } catch { clearTimeout(timer); done(); }
      });
    }
    try {
      await rm(profileDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch { /* ignore temp cleanup races */ }
  }
}

function usage() {
  return [
    'Usage: node scripts/capture-demo.mjs (--slug <slug> | --all) [--out <dir>] [--fps <num>] [--duration <ms>] [--browser <path>] [--dry-run]',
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
    else if (arg === '--dry-run') dryRun = true;
    else throw new Error(`Unknown option: ${arg}`);
  }

  if (fpsOverride !== null && (!Number.isFinite(fpsOverride) || fpsOverride <= 0)) {
    throw new Error('--fps must be a positive number');
  }
  if (durationOverride !== null && (!Number.isFinite(durationOverride) || durationOverride <= 0)) {
    throw new Error('--duration must be a positive number');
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
          fps: fpsOverride ?? DEFAULT_FPS,
          durationMs: durationOverride ?? DEFAULT_DURATION_MS,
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
