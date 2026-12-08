#!/usr/bin/env node
// Capture desktop and mobile screenshots plus live DOM layout/a11y metrics via local Chromium CDP.
// Zero external dependencies; requires Node.js 22+ (native WebSocket & fetch).
import { access, lstat, mkdir, mkdtemp, readdir, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises';
import { constants as fsConstants } from 'node:fs';
import { createServer } from 'node:http';
import { homedir, platform, tmpdir } from 'node:os';
import { basename, dirname, extname, join, resolve, sep } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const VIEWPORT_PRESETS = {
  desktop: { name: 'desktop', width: 1440, height: 900, deviceScaleFactor: 1, mobile: false },
  mobile: { name: 'mobile', width: 390, height: 844, deviceScaleFactor: 2, mobile: true },
  tablet: { name: 'tablet', width: 768, height: 1024, deviceScaleFactor: 2, mobile: true },
};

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
  '.ico': 'image/x-icon',
};

export function parseSizes(spec = 'desktop,mobile') {
  const items = spec.split(',').map((s) => s.trim()).filter(Boolean);
  if (items.length === 0) throw new Error('At least one viewport size is required.');
  return items.map((item) => {
    if (Object.hasOwn(VIEWPORT_PRESETS, item)) return { ...VIEWPORT_PRESETS[item] };
    const match = item.match(/^(\d{3,4})x(\d{3,4})$/i);
    if (!match) throw new Error(`Invalid viewport "${item}". Use desktop, mobile, tablet, or WxH (e.g. 1280x800).`);
    const width = Number(match[1]);
    const height = Number(match[2]);
    return {
      name: `${width}x${height}`,
      width,
      height,
      deviceScaleFactor: width <= 480 ? 2 : 1,
      mobile: width <= 480,
    };
  });
}

async function isExecutable(candidate) {
  if (!candidate) return false;
  try {
    await access(candidate, fsConstants.X_OK);
    return (await stat(candidate)).isFile();
  } catch {
    return false;
  }
}

async function findPlaywrightChromium() {
  const roots = [
    join(homedir(), 'Library/Caches/ms-playwright'),
    join(homedir(), '.cache/ms-playwright'),
  ];
  for (const cacheRoot of roots) {
    let entries;
    try {
      entries = await readdir(cacheRoot);
    } catch {
      continue;
    }
    const chromiumDirs = entries.filter((name) => /^chromium(?:_headless_shell)?-/.test(name)).sort().reverse();
    for (const dir of chromiumDirs) {
      const candidates = [
        join(cacheRoot, dir, 'chrome-mac/Chromium.app/Contents/MacOS/Chromium'),
        join(cacheRoot, dir, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'),
        join(cacheRoot, dir, 'chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'),
        join(cacheRoot, dir, 'chrome-linux/chrome'),
        join(cacheRoot, dir, 'chrome-linux/headless_shell'),
      ];
      for (const candidate of candidates) {
        if (await isExecutable(candidate)) return candidate;
      }
    }
  }
  return null;
}

export async function findBrowser(explicitPath = null) {
  const direct = [explicitPath, process.env.PLASTICINE_BROWSER, process.env.CHROME_PATH].filter(Boolean);
  for (const candidate of direct) {
    if (await isExecutable(candidate)) return candidate;
  }

  const osName = platform();
  const candidates = [];
  if (osName === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
      '/Applications/Arc.app/Contents/MacOS/Arc',
    );
  } else if (osName === 'win32') {
    const roots = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
    for (const root of roots) {
      candidates.push(
        join(root, 'Google/Chrome/Application/chrome.exe'),
        join(root, 'Microsoft/Edge/Application/msedge.exe'),
        join(root, 'Chromium/Application/chrome.exe'),
      );
    }
  } else {
    const pathDirs = (process.env.PATH ?? '').split(':').filter(Boolean);
    for (const bin of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) {
      for (const dir of pathDirs) candidates.push(join(dir, bin));
    }
  }

  for (const candidate of candidates) {
    if (await isExecutable(candidate)) return candidate;
  }
  return await findPlaywrightChromium();
}

async function startStaticServer(targetPath) {
  const abs = resolve(targetPath);
  const info = await stat(abs);
  const rootDir = info.isDirectory() ? abs : dirname(abs);
  const entryFile = info.isDirectory() ? 'index.html' : basename(abs);
  const realRoot = await realpath(rootDir);

  const server = createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(reqUrl.pathname);
      if (pathname === '/') pathname = `/${entryFile}`;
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
  const url = `http://127.0.0.1:${addr.port}/${encodeURIComponent(entryFile)}`;
  return {
    url,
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
    ws.addEventListener('error', (err) => { clearTimeout(timer); rejectWs(new Error(`CDP WebSocket error: ${err.message ?? 'failed'}`)); }, { once: true });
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
    '--disable-extensions',
    '--disable-sync',
    '--metrics-recording-only',
    '--mute-audio',
    '--hide-scrollbars',
    'about:blank',
  ];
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

function buildAuditExpression(targetWidth) {
  return `(() => {
  const targetWidth = ${Number(targetWidth)};
  const docEl = document.documentElement;
  const scrollWidth = Math.max(docEl.scrollWidth, document.body ? document.body.scrollWidth : 0);
  const scrollHeight = Math.max(docEl.scrollHeight, document.body ? document.body.scrollHeight : 0);
  const innerWidth = window.innerWidth;
  const innerHeight = window.innerHeight;

  const imgs = Array.from(document.querySelectorAll('img'));
  const brokenImages = imgs.filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.getAttribute('src') || '(empty src)');
  const missingAltImages = imgs.filter((img) => !img.hasAttribute('alt')).length;

  const minTarget = targetWidth <= 480 ? 44 : 24;
  const interactives = Array.from(document.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea, [role="button"]'));
  const smallTargets = [];
  for (const el of interactives) {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    if (rect.width === 0 || rect.height === 0 || style.visibility === 'hidden' || style.display === 'none') continue;
    if (rect.width < minTarget || rect.height < minTarget) {
      smallTargets.push({
        tag: el.tagName.toLowerCase(),
        text: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      });
    }
  }

  const activeEl = document.activeElement;
  let activeFocus = null;
  if (activeEl && activeEl !== document.body && activeEl !== document.documentElement) {
    const aStyle = getComputedStyle(activeEl);
    const outlineWidthPx = parseFloat(aStyle.outlineWidth) || 0;
    const radiusPx = parseFloat(aStyle.borderTopLeftRadius) || 0;
    const hasOutline = aStyle.outlineStyle !== 'none' && outlineWidthPx > 0;
    const parentRadiusPx = activeEl.parentElement ? (parseFloat(getComputedStyle(activeEl.parentElement).borderTopLeftRadius) || 0) : 0;
    activeFocus = {
      tag: activeEl.tagName.toLowerCase(),
      id: activeEl.id || null,
      outlineStyle: aStyle.outlineStyle,
      outlineWidth: aStyle.outlineWidth,
      boxShadow: aStyle.boxShadow,
      borderRadius: aStyle.borderTopLeftRadius,
      hasRawRectOutline: hasOutline && (radiusPx <= 2 || (parentRadiusPx >= 8 && radiusPx < parentRadiusPx)),
    };
  }

  return {
    title: document.title,
    targetWidth,
    innerWidth,
    innerHeight,
    scrollWidth,
    scrollHeight,
    horizontalOverflow: scrollWidth > targetWidth + 1 || innerWidth > targetWidth + 1,
    overflowPx: Math.max(0, scrollWidth - targetWidth, innerWidth - targetWidth),
    brokenImages,
    missingAltImages,
    smallTouchTargetCount: smallTargets.length,
    smallTouchTargets: smallTargets.slice(0, 5),
    activeFocus,
  };
})()`;
}

export async function shootTarget({
  target,
  outDir = null,
  sizes = 'desktop,mobile',
  fullPage = true,
  waitMs = 300,
  clickSelector = null,
  focusSelector = null,
  browserPath = null,
  dryRun = false,
} = {}) {
  if (!target) throw new Error('A target URL or local HTML file path is required.');
  const viewports = typeof sizes === 'string' ? parseSizes(sizes) : sizes;
  const isUrl = /^https?:\/\//i.test(target);
  const resolvedTarget = isUrl ? target : resolve(target);
  if (!isUrl) await stat(resolvedTarget);

  const browser = await findBrowser(browserPath);
  const finalOutDir = outDir ? resolve(outDir) : await mkdtemp(join(tmpdir(), 'plasticine-shoot-'));

  if (dryRun) {
    return {
      ok: true,
      dryRun: true,
      available: Boolean(browser),
      browser,
      target: resolvedTarget,
      isUrl,
      outDir: finalOutDir,
      viewports,
      fullPage,
      clickSelector,
      focusSelector,
    };
  }

  if (!browser) {
    return {
      ok: false,
      available: false,
      browser: null,
      target: resolvedTarget,
      reason: 'No local Chromium/Chrome/Edge executable was found.',
      fallback: 'Pass --browser <path> (or set CHROME_PATH), or inspect desktop (1440x900) and mobile (390x844) with your host browser tool.',
    };
  }

  try {
    if ((await lstat(finalOutDir)).isSymbolicLink()) {
      throw new Error(`Refusing to write screenshots into symlinked directory: ${finalOutDir}`);
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  await mkdir(finalOutDir, { recursive: true });

  const profileDir = await mkdtemp(join(tmpdir(), 'plasticine-chrome-profile-'));
  let staticServer = null;
  let proc = null;
  let cdp = null;

  try {
    const targetUrl = isUrl ? resolvedTarget : (staticServer = await startStaticServer(resolvedTarget)).url;
    const launched = await launchChromium(browser, profileDir);
    proc = launched.proc;
    const ws = await openWebSocket(launched.pageWsUrl);
    cdp = new CdpSession(ws);

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    if (focusSelector || clickSelector) {
      await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
    }

    const captures = [];
    for (const vp of viewports) {
      const consoleErrors = [];
      const offConsole = cdp.on('Runtime.consoleAPICalled', (params) => {
        if (params.type === 'error') {
          const text = (params.args ?? []).map((a) => a.value ?? a.description ?? '').join(' ').trim();
          if (text) consoleErrors.push(text);
        }
      });
      const offException = cdp.on('Runtime.exceptionThrown', (params) => {
        const text = params.exceptionDetails?.exception?.description ?? params.exceptionDetails?.text ?? 'Uncaught exception';
        consoleErrors.push(text);
      });

      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.deviceScaleFactor,
        mobile: vp.mobile,
      });

      const loaded = new Promise((done) => {
        const off = cdp.on('Page.loadEventFired', () => { off(); done(); });
        setTimeout(() => { off(); done(); }, 15_000);
      });
      await cdp.send('Page.navigate', { url: targetUrl });
      await loaded;

      await cdp.send('Runtime.evaluate', {
        expression: 'document.fonts ? document.fonts.ready : Promise.resolve()',
        awaitPromise: true,
      });
      if (waitMs > 0) await new Promise((r) => setTimeout(r, Math.min(waitMs, 10_000)));

      if (clickSelector) {
        const clicked = await cdp.send('Runtime.evaluate', {
          expression: `(() => { const el = document.querySelector(${JSON.stringify(clickSelector)}); if (!el) return false; el.click(); return true; })()`,
          returnByValue: true,
        });
        if (!clicked.result?.value) {
          consoleErrors.push(`shoot.mjs: --click selector not found: ${clickSelector}`);
        } else {
          await new Promise((r) => setTimeout(r, 150));
        }
      }

      if (focusSelector) {
        const focused = await cdp.send('Runtime.evaluate', {
          expression: `(() => { const el = document.querySelector(${JSON.stringify(focusSelector)}); if (!el || typeof el.focus !== 'function') return false; el.focus({ focusVisible: true }); return true; })()`,
          returnByValue: true,
        });
        if (!focused.result?.value) {
          consoleErrors.push(`shoot.mjs: --focus selector not found: ${focusSelector}`);
        } else {
          await new Promise((r) => setTimeout(r, 100));
        }
      }

      const evalRes = await cdp.send('Runtime.evaluate', {
        expression: buildAuditExpression(vp.width),
        returnByValue: true,
      });
      const metrics = evalRes.result?.value ?? {};

      const shot = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: fullPage,
      });
      const pngPath = join(finalOutDir, `${vp.name}.png`);
      await writeFile(pngPath, Buffer.from(shot.data, 'base64'));

      offConsole();
      offException();

      captures.push({
        name: vp.name,
        viewport: `${vp.width}x${vp.height}`,
        screenshot: pngPath,
        metrics: { ...metrics, consoleErrors },
      });
    }

    const report = {
      ok: true,
      available: true,
      browser,
      target: resolvedTarget,
      outDir: finalOutDir,
      captures,
    };
    const reportPath = join(finalOutDir, 'report.json');
    await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    return { ...report, reportPath };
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
    if (staticServer) await staticServer.close();
    try {
      await rm(profileDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch { /* ignore temp cleanup races */ }
  }
}

function usage() {
  return [
    'Usage: node shoot.mjs <url-or-html-file> [--out <dir>] [--sizes desktop,mobile] [--viewport-only] [--wait <ms>] [--click <selector>] [--focus <selector>] [--browser <path>] [--dry-run]',
  ].join('\n');
}

async function runCli(argv) {
  let target = null;
  let outDir = null;
  let sizes = 'desktop,mobile';
  let fullPage = true;
  let waitMs = 300;
  let clickSelector = null;
  let focusSelector = null;
  let browserPath = null;
  let dryRun = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(usage());
      return;
    }
    if (arg === '--out') outDir = argv[++i];
    else if (arg === '--sizes') sizes = argv[++i];
    else if (arg === '--viewport-only') fullPage = false;
    else if (arg === '--full-page') fullPage = true;
    else if (arg === '--wait') waitMs = Number(argv[++i]);
    else if (arg === '--click') clickSelector = argv[++i];
    else if (arg === '--focus') focusSelector = argv[++i];
    else if (arg === '--browser') browserPath = argv[++i];
    else if (arg === '--dry-run') dryRun = true;
    else if (!arg.startsWith('-') && !target) target = arg;
    else throw new Error(`Unknown option: ${arg}`);
  }
  if (!target) throw new Error(`Missing target URL or HTML file.\n${usage()}`);

  const result = await shootTarget({ target, outDir, sizes, fullPage, waitMs, clickSelector, focusSelector, browserPath, dryRun });
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exitCode = result.available === false ? 2 : 1;
}

if (process.argv[1] && await realpath(process.argv[1]) === await realpath(fileURLToPath(import.meta.url))) {
  try {
    await runCli(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
