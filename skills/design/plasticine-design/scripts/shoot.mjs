#!/usr/bin/env node
// Capture desktop and mobile screenshots plus live DOM layout/a11y/contrast/first-viewport metrics via local Chromium CDP.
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

function buildAuditExpression(targetWidth, { thesisSelector = null, actionSelector = null } = {}) {
  return `(() => {
  const targetWidth = ${Number(targetWidth)};
  const thesisSelector = ${JSON.stringify(thesisSelector)};
  const actionSelector = ${JSON.stringify(actionSelector)};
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
    // WCAG 2.5.8 inline exception: exempt inline <a> links embedded inside running prose
    if (el.tagName === 'A' && style.display === 'inline') {
      const proseParent = el.closest('p, li, dd, blockquote, figcaption');
      if (proseParent) {
        const linkText = (el.textContent || '').trim();
        const parentText = (proseParent.textContent || '').trim();
        if (parentText.length > linkText.length + 4) continue;
      }
    }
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

  // --- Color & WCAG contrast helpers (handles rgb, rgba, oklch, color-mix via canvas fallback) ---
  const colorCache = new Map();
  let probeCtx = null;
  function parseColor(raw) {
    if (!raw || raw === 'transparent' || raw === 'rgba(0, 0, 0, 0)') return [0, 0, 0, 0];
    if (colorCache.has(raw)) return colorCache.get(raw);
    const m = raw.match(/^rgba?\\(\\s*([\\d.]+)\\s*,\\s*([\\d.]+)\\s*,\\s*([\\d.]+)(?:\\s*,\\s*([\\d.]+))?\\s*\\)$/i);
    if (m) {
      const res = [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
      colorCache.set(raw, res);
      return res;
    }
    try {
      if (!probeCtx) {
        const c = document.createElement('canvas');
        c.width = 1; c.height = 1;
        probeCtx = c.getContext('2d', { willReadFrequently: true });
      }
      probeCtx.clearRect(0, 0, 1, 1);
      probeCtx.fillStyle = raw;
      probeCtx.fillRect(0, 0, 1, 1);
      const d = probeCtx.getImageData(0, 0, 1, 1).data;
      const res = [d[0], d[1], d[2], d[3] / 255];
      colorCache.set(raw, res);
      return res;
    } catch {
      return [0, 0, 0, 0];
    }
  }
  function blendOver(fg, bg) {
    const a = fg[3];
    return [
      fg[0] * a + bg[0] * (1 - a),
      fg[1] * a + bg[1] * (1 - a),
      fg[2] * a + bg[2] * (1 - a),
      1,
    ];
  }
  function relLum(rgb) {
    const ch = [rgb[0], rgb[1], rgb[2]].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }
  function contrastRatio(c1, c2) {
    const l1 = relLum(c1);
    const l2 = relLum(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function fmtRgb(c) {
    return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')';
  }
  function effectiveBg(el) {
    const layers = [];
    for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
      const cs = getComputedStyle(cur);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null; // skip gradient/photo backgrounds
      const col = parseColor(cs.backgroundColor);
      if (col[3] > 0.01) {
        layers.push(col);
        if (col[3] >= 0.99) break;
      }
    }
    let bg = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i--) {
      bg = blendOver(layers[i], bg);
    }
    return bg;
  }
  function isSrOnly(el, rect, cs) {
    if (rect.width <= 1 && rect.height <= 1) return true;
    if (cs.clip === 'rect(0px, 0px, 0px, 0px)' || cs.clipPath === 'inset(50%)') return true;
    return false;
  }
  function isExcludedHiddenAncestor(el) {
    return Boolean(el.closest('[hidden], [aria-hidden="true"], template, dialog:not([open]), details:not([open]) > :not(summary), [role="menu"], [role="listbox"], [role="tooltip"]'));
  }

  // --- Runtime contrast, gray-on-color, hidden-at-rest, typography, and layout quality ---
  const lowContrastSamples = [];
  let lowContrastCount = 0;
  const grayOnColorSamples = [];
  let grayOnColorCount = 0;

  let hiddenChars = 0;
  let totalChars = 0;

  const undersizedTextSamples = [];
  let undersizedTextCount = 0;
  const longLineSamples = [];
  let longLineCount = 0;
  const tightLeadingSamples = [];
  let tightLeadingCount = 0;
  const bodyEdgeTouchSamples = [];
  let bodyEdgeTouchCount = 0;

  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'SVG', 'HEAD', 'META', 'LINK', 'TITLE', 'OPTION']);
  const CODE_TAGS = new Set(['CODE', 'PRE', 'KBD', 'SAMP', 'SUP', 'SUB']);
  const TEXT_CHECK_TAGS = new Set(['P', 'LI', 'A', 'BUTTON', 'LABEL', 'TD', 'TH', 'SPAN', 'DD', 'DT', 'BLOCKQUOTE', 'FIGCAPTION', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'DIV']);
  const checkedEls = new Set();

  if (document.body) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const rawText = (node.textContent || '').replace(/\\s+/g, ' ').trim();
      if (!rawText) continue;
      const el = node.parentElement;
      if (!el || SKIP_TAGS.has(el.tagName) || checkedEls.has(el)) continue;
      checkedEls.add(el);

      const cs = getComputedStyle(el);
      if (cs.display === 'none') continue;
      const rect = el.getBoundingClientRect();
      if (isSrOnly(el, rect, cs)) continue;

      // Track hidden-at-rest (laid-out box stuck at opacity:0 or visibility:hidden)
      if (!isExcludedHiddenAncestor(el)) {
        let effectiveOpacity = 1;
        let isVisHidden = cs.visibility === 'hidden';
        for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
          const pcs = cur === el ? cs : getComputedStyle(cur);
          effectiveOpacity *= parseFloat(pcs.opacity);
          if (pcs.visibility === 'hidden') isVisHidden = true;
          if (pcs.display === 'none') { effectiveOpacity = -1; break; }
        }
        if (effectiveOpacity >= 0 && rect.width > 0 && rect.height > 0) {
          totalChars += rawText.length;
          if (effectiveOpacity < 0.05 || isVisHidden) {
            hiddenChars += rawText.length;
            continue;
          }
        } else {
          continue;
        }
      } else {
        continue;
      }

      if (rect.width === 0 || rect.height === 0) continue;
      const fontSize = parseFloat(cs.fontSize) || 16;
      const fontWeight = parseInt(cs.fontWeight, 10) || 400;
      const tag = el.tagName.toLowerCase();

      // Contrast & gray-on-color (skip disabled form controls)
      if (!el.matches(':disabled, [aria-disabled="true"]')) {
        const bg = effectiveBg(el);
        if (bg) {
          const fgRaw = parseColor(cs.color);
          const fg = blendOver(fgRaw, bg);
          const ratio = contrastRatio(fg, bg);
          const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
          const required = isLarge ? 3.0 : 4.5;
          if (ratio < required - 0.05) {
            lowContrastCount++;
            if (lowContrastSamples.length < 5) {
              lowContrastSamples.push({
                tag,
                text: rawText.slice(0, 40),
                ratio: Number(ratio.toFixed(2)),
                required,
                color: fmtRgb(fg),
                background: fmtRgb(bg),
              });
            }
          }
          const bgSpread = Math.max(bg[0], bg[1], bg[2]) - Math.min(bg[0], bg[1], bg[2]);
          const fgSpread = Math.max(fg[0], fg[1], fg[2]) - Math.min(fg[0], fg[1], fg[2]);
          const fgLum = relLum(fg);
          if (bgSpread >= 30 && fgSpread <= 12 && fgLum > 0.08 && fgLum < 0.72 && ratio < 7.0) {
            grayOnColorCount++;
            if (grayOnColorSamples.length < 5) {
              grayOnColorSamples.push({
                tag,
                text: rawText.slice(0, 40),
                color: fmtRgb(fg),
                background: fmtRgb(bg),
                ratio: Number(ratio.toFixed(2)),
              });
            }
          }
        }
      }

      // Typography checks
      if (TEXT_CHECK_TAGS.has(el.tagName) && !CODE_TAGS.has(el.tagName) && !el.closest('code, pre, kbd, samp, sup, sub')) {
        const floorPx = (el.tagName === 'P' || el.tagName === 'LI') ? 12 : 11;
        if (fontSize < floorPx) {
          undersizedTextCount++;
          if (undersizedTextSamples.length < 5) {
            undersizedTextSamples.push({ tag, text: rawText.slice(0, 40), fontSizePx: Number(fontSize.toFixed(1)) });
          }
        }

        if (el.tagName === 'P' || el.tagName === 'LI' || el.tagName === 'BLOCKQUOTE' || el.tagName === 'DD') {
          const fullText = (el.innerText || '').trim();
          const lineHeightPx = parseFloat(cs.lineHeight) || fontSize * 1.2;
          const isMultiLine = rect.height > lineHeightPx * 1.75;
          if (isMultiLine && fullText.length >= 60) {
            const cjkCount = (fullText.match(/[\\u4e00-\\u9fff\\u3040-\\u30ff\\uac00-\\ud7af]/g) || []).length;
            const cjkRatio = cjkCount / Math.max(1, fullText.length);
            const avgCharWidth = cjkRatio >= 0.3 ? fontSize * 0.95 : fontSize * 0.52;
            const approxChars = rect.width / avgCharWidth;
            const maxChars = cjkRatio >= 0.3 ? 52 : 85;
            if (approxChars > maxChars) {
              longLineCount++;
              if (longLineSamples.length < 5) {
                longLineSamples.push({ tag, text: fullText.slice(0, 40), approxCharsPerLine: Math.round(approxChars) });
              }
            }
            const lhRatio = lineHeightPx / fontSize;
            if (lhRatio < 1.3) {
              tightLeadingCount++;
              if (tightLeadingSamples.length < 5) {
                tightLeadingSamples.push({ tag, text: fullText.slice(0, 40), lineHeightRatio: Number(lhRatio.toFixed(2)) });
              }
            }
          }
          if (el.tagName === 'P' && fullText.length >= 20 && rect.width <= targetWidth) {
            const minMargin = targetWidth <= 480 ? 12 : 16;
            const leftGap = rect.left;
            const rightGap = targetWidth - rect.right;
            if ((leftGap >= 0 && leftGap < minMargin) || (rightGap >= 0 && rightGap < minMargin)) {
              bodyEdgeTouchCount++;
              if (bodyEdgeTouchSamples.length < 5) {
                bodyEdgeTouchSamples.push({
                  text: fullText.slice(0, 40),
                  leftPx: Math.round(leftGap),
                  rightPx: Math.round(rightGap),
                });
              }
            }
          }
        }
      }
    }
  }

  // Skipped heading levels (e.g. h1 -> h3)
  const skippedHeadings = [];
  let prevHeadingLevel = 0;
  for (const h of document.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    const cs = getComputedStyle(h);
    const r = h.getBoundingClientRect();
    if (cs.display === 'none' || cs.visibility === 'hidden' || (r.width === 0 && r.height === 0)) continue;
    const level = Number(h.tagName[1]);
    if (prevHeadingLevel > 0 && level > prevHeadingLevel + 1) {
      skippedHeadings.push('h' + prevHeadingLevel + '->h' + level);
    }
    prevHeadingLevel = level;
  }

  // Clipped positioned overlays inside overflow:hidden/clip ancestors
  const clippedOverlaySamples = [];
  let clippedOverlayCount = 0;
  for (const el of document.querySelectorAll('[role="menu"], [role="listbox"], [role="tooltip"], [role="dialog"], [class*="dropdown"], [class*="popover"], [class*="tooltip"], [class*="menu"]')) {
    const cs = getComputedStyle(el);
    if (cs.position !== 'absolute' || cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const acs = getComputedStyle(a);
      if (acs.overflowX === 'hidden' || acs.overflowY === 'hidden' || acs.overflowX === 'clip' || acs.overflowY === 'clip') {
        const ar = a.getBoundingClientRect();
        if (r.left < ar.left - 2 || r.right > ar.right + 2 || r.top < ar.top - 2 || r.bottom > ar.bottom + 2) {
          clippedOverlayCount++;
          if (clippedOverlaySamples.length < 5) {
            clippedOverlaySamples.push({
              tag: el.tagName.toLowerCase(),
              className: String(el.className || '').slice(0, 40),
              ancestorTag: a.tagName.toLowerCase(),
            });
          }
          break;
        }
      }
    }
  }

  // --- First-viewport contract & blank-stretch detection ---
  function clipRect(a, b) {
    return { l: Math.max(a.l, b.l), t: Math.max(a.t, b.t), r: Math.min(a.r, b.r), b: Math.min(a.b, b.b) };
  }
  function rectArea(r) {
    return Math.max(0, r.r - r.l) * Math.max(0, r.b - r.t);
  }
  function shownBox(el) {
    const b = el.getBoundingClientRect();
    let box = { l: b.left, t: b.top, r: b.right, b: b.bottom };
    for (let a = el.parentElement; a; a = a.parentElement) {
      const acs = getComputedStyle(a);
      if (acs.overflowX !== 'visible' || acs.overflowY !== 'visible') {
        const ab = a.getBoundingClientRect();
        box = clipRect(box, { l: ab.left, t: ab.top, r: ab.right, b: ab.bottom });
      }
    }
    return { whole: { l: b.left, t: b.top, r: b.right, b: b.bottom }, box };
  }

  // Measure vertical coverage intervals to catch excessive blank stretches (> 0.6 viewport height)
  const intervals = [];
  if (document.body) {
    for (const el of document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li, a, button, img, svg, canvas, video, input, textarea, select, table, pre, blockquote, hr, div, span, dd, dt, figcaption')) {
      if (el instanceof SVGElement && el.ownerSVGElement) continue;
      const tag = el.tagName;
      if (tag === 'DIV' || tag === 'SPAN' || tag === 'DD' || tag === 'DT' || tag === 'FIGCAPTION') {
        const hasDirectText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent || '').trim().length > 0);
        if (!hasDirectText) continue;
      }
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      intervals.push([Math.max(0, r.top + window.scrollY), Math.min(scrollHeight, r.bottom + window.scrollY)]);
    }
  }
  intervals.sort((a, b) => a[0] - b[0]);
  let maxGapPx = 0;
  if (intervals.length > 0) {
    let curEnd = intervals[0][1];
    maxGapPx = Math.max(maxGapPx, intervals[0][0]);
    for (let i = 1; i < intervals.length; i++) {
      if (intervals[i][0] > curEnd) {
        maxGapPx = Math.max(maxGapPx, intervals[i][0] - curEnd);
      }
      if (intervals[i][1] > curEnd) curEnd = intervals[i][1];
    }
    maxGapPx = Math.max(maxGapPx, Math.max(0, scrollHeight - curEnd));
  }
  const maxBlankStretchRatio = innerHeight > 0 ? Number((maxGapPx / innerHeight).toFixed(2)) : 0;

  let thesisCheck = null;
  if (thesisSelector) {
    const els = Array.from(document.querySelectorAll(thesisSelector));
    let totalA = 0;
    let shownA = 0;
    for (const el of els) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
      const { whole, box } = shownBox(el);
      const wA = rectArea(whole);
      if (wA <= 0) continue;
      totalA += wA;
      shownA += rectArea(clipRect(box, { l: 0, t: 0, r: innerWidth, b: innerHeight }));
    }
    const visibleShare = totalA > 0 ? Number((shownA / totalA).toFixed(2)) : 0;
    thesisCheck = { selector: thesisSelector, matched: els.length, visibleShare, passed: els.length > 0 && visibleShare >= 0.5 };
  }

  let actionCheck = null;
  if (actionSelector) {
    const el = document.querySelector(actionSelector);
    if (!el) {
      actionCheck = { selector: actionSelector, matched: 0, insideViewport: false, deadLink: false, passed: false };
    } else {
      const cs = getComputedStyle(el);
      const visible = cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) >= 0.05;
      const { whole, box } = shownBox(el);
      const wA = rectArea(whole);
      const visA = rectArea(clipRect(box, { l: 0, t: 0, r: innerWidth, b: innerHeight }));
      const insideViewport = visible && wA > 0 && whole.t >= 0 && whole.l >= 0 && whole.b <= innerHeight && whole.r <= innerWidth && visA >= wA - 1;
      const link = el.closest('a');
      const href = link ? (link.getAttribute('href') || '').trim() : null;
      const deadLink = Boolean(
        link && (
          href === '' ||
          href === '#' ||
          /^javascript:/i.test(href) ||
          (href.startsWith('#') && !document.getElementById(decodeURIComponent(href.slice(1))))
        ),
      );
      actionCheck = {
        selector: actionSelector,
        matched: 1,
        insideViewport,
        deadLink,
        passed: insideViewport && !deadLink,
      };
    }
  }

  const hiddenRatio = totalChars > 0 ? Number((hiddenChars / totalChars).toFixed(2)) : 0;

  // Motion signals snapshot (read-only)
  let transitionElements = 0;
  let keyframeElements = 0;
  const hasPositiveDuration = (raw) => String(raw || '').split(',').some((d) => parseFloat(d) > 0);
  for (const el of document.body ? document.body.querySelectorAll('*') : []) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    if (cs.transitionProperty && cs.transitionProperty !== 'none' && hasPositiveDuration(cs.transitionDuration)) {
      transitionElements++;
    }
    if (cs.animationName && cs.animationName !== 'none' && hasPositiveDuration(cs.animationDuration)) {
      keyframeElements++;
    }
  }
  const anims = typeof document.getAnimations === 'function' ? document.getAnimations() : [];
  const activeAnimations = anims.length;
  const infiniteAnimations = anims.filter((a) => {
    try { return a.effect?.getTiming?.().iterations === Infinity; } catch { return false; }
  }).length;
  let hasReducedMotionRule = false;
  const scanRules = (rules) => {
    for (const rule of rules || []) {
      const cond = rule.conditionText || rule.media?.mediaText || '';
      if (typeof cond === 'string' && cond.includes('prefers-reduced-motion')) {
        hasReducedMotionRule = true;
        return;
      }
      if (rule.cssRules) {
        scanRules(rule.cssRules);
        if (hasReducedMotionRule) return;
      }
    }
  };
  for (const sheet of document.styleSheets || []) {
    try { scanRules(sheet.cssRules); } catch { /* cross-origin stylesheet */ }
    if (hasReducedMotionRule) break;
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
    contrast: {
      lowContrastCount,
      lowContrastSamples,
      grayOnColorCount,
      grayOnColorSamples,
    },
    hiddenAtRest: {
      hiddenChars,
      totalChars,
      hiddenRatio,
      suspicious: hiddenChars >= 40 && hiddenRatio >= 0.25,
    },
    motionSignals: {
      hasMotion: transitionElements > 0 || keyframeElements > 0 || activeAnimations > 0,
      transitionElements,
      keyframeElements,
      activeAnimations,
      infiniteAnimations,
      hasReducedMotionRule,
    },
    typography: {
      undersizedTextCount,
      undersizedTextSamples,
      longLineCount,
      longLineSamples,
      tightLeadingCount,
      tightLeadingSamples,
      skippedHeadings,
    },
    layoutQuality: {
      bodyEdgeTouchCount,
      bodyEdgeTouchSamples,
      clippedOverlayCount,
      clippedOverlaySamples,
    },
    firstViewport: {
      maxBlankStretchRatio,
      blankStretchExceeded: maxBlankStretchRatio > 0.6 && scrollHeight > innerHeight,
      thesis: thesisCheck,
      action: actionCheck,
    },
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
  thesisSelector = null,
  actionSelector = null,
  reducedMotion = false,
  colorScheme = null,
  browserPath = null,
  dryRun = false,
} = {}) {
  if (!target) throw new Error('A target URL or local HTML file path is required.');
  if (colorScheme !== null && colorScheme !== 'light' && colorScheme !== 'dark') {
    throw new Error(`Invalid --color-scheme "${colorScheme}". Expected "light" or "dark".`);
  }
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
      thesisSelector,
      actionSelector,
      reducedMotion,
      colorScheme,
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
    const mediaFeatures = [];
    if (reducedMotion) mediaFeatures.push({ name: 'prefers-reduced-motion', value: 'reduce' });
    if (colorScheme) mediaFeatures.push({ name: 'prefers-color-scheme', value: colorScheme });
    if (mediaFeatures.length > 0) {
      await cdp.send('Emulation.setEmulatedMedia', { features: mediaFeatures });
    }

    const captures = [];
    for (let vpIndex = 0; vpIndex < viewports.length; vpIndex++) {
      const vp = viewports[vpIndex];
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
      if (vpIndex === 0) {
        const navRes = await cdp.send('Page.navigate', { url: targetUrl });
        if (!navRes?.loaderId) {
          clearTimeout(loadTimer);
          offLoad();
        } else {
          await loaded;
        }
      } else {
        await cdp.send('Page.reload', { ignoreCache: true });
        await loaded;
      }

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
        expression: buildAuditExpression(vp.width, { thesisSelector, actionSelector }),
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
      colorScheme,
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
    'Usage: node shoot.mjs <url-or-html-file> [--out <dir>] [--sizes desktop,mobile] [--viewport-only] [--wait <ms>] [--click <selector>] [--focus <selector>] [--thesis <selector>] [--action <selector>] [--reduced-motion] [--color-scheme light|dark] [--browser <path>] [--dry-run]',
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
  let thesisSelector = null;
  let actionSelector = null;
  let reducedMotion = false;
  let colorScheme = null;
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
    else if (arg === '--thesis') thesisSelector = argv[++i];
    else if (arg === '--action') actionSelector = argv[++i];
    else if (arg === '--reduced-motion') reducedMotion = true;
    else if (arg === '--color-scheme') colorScheme = argv[++i];
    else if (arg === '--browser') browserPath = argv[++i];
    else if (arg === '--dry-run') dryRun = true;
    else if (!arg.startsWith('-') && !target) target = arg;
    else throw new Error(`Unknown option: ${arg}`);
  }
  if (!target) throw new Error(`Missing target URL or HTML file.\n${usage()}`);

  const result = await shootTarget({
    target,
    outDir,
    sizes,
    fullPage,
    waitMs,
    clickSelector,
    focusSelector,
    thesisSelector,
    actionSelector,
    reducedMotion,
    colorScheme,
    browserPath,
    dryRun,
  });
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
