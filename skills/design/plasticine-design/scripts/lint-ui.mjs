#!/usr/bin/env node
// Local mechanical anti-slop and baseline accessibility detector for UI files.
// Zero external dependencies; requires Node.js 22+.
import { readdir, readFile, realpath, stat } from 'node:fs/promises';
import { basename, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDesign } from './design-tokens.mjs';

const SCAN_EXTS = new Set(['.html', '.htm', '.css', '.scss', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro']);
const MARKUP_EXTS = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']);
const STYLE_EXTS = new Set(['.css', '.scss']);
const IGNORE_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', '.nuxt', '.svelte-kit',
  '.agent-tmp', '.worktrees', 'coverage', '.turbo', '.cache',
]);
const TOKEN_FILE_RE = /(?:^|\/)(?:tokens?|theme|palette|colors?|variables?|tailwind\.config)\.[^/]+$/i;
const EMOJI_RE = /(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/u;
const HEX_RE = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i++) {
    if (text[i] === '\n') line++;
  }
  return line;
}

function snippetAt(text, line) {
  const lines = text.split('\n');
  return (lines[line - 1] ?? '').trim().slice(0, 120);
}

function addFinding(findings, allow, entry) {
  if (allow.has(entry.rule)) return;
  findings.push(entry);
}

function isInsideLayerBase(text, index) {
  let i = 0;
  let depth = 0;
  const layerBaseDepths = [];
  let pendingLayerBase = false;

  while (i < index && i < text.length) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === '/' && next === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end === -1 ? index : end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      i++;
      while (i < index && i < text.length) {
        if (text[i] === '\\') { i += 2; continue; }
        if (text[i] === ch) { i++; break; }
        i++;
      }
      continue;
    }
    if (ch === '@') {
      const rest = text.slice(i, Math.min(index, i + 40));
      const m = rest.match(/^@layer\s+base\b/);
      if (m) {
        pendingLayerBase = true;
        i += m[0].length;
        continue;
      }
    }
    if (ch === ';') {
      pendingLayerBase = false;
    } else if (ch === '{') {
      depth++;
      if (pendingLayerBase) {
        layerBaseDepths.push(depth);
        pendingLayerBase = false;
      }
    } else if (ch === '}') {
      if (layerBaseDepths.length > 0 && layerBaseDepths[layerBaseDepths.length - 1] === depth) {
        layerBaseDepths.pop();
      }
      depth = Math.max(0, depth - 1);
    }
    i++;
  }
  return layerBaseDepths.length > 0;
}

export function lintSource(content, filePath, options = {}) {
  const allow = new Set(options.allow ?? []);
  const mode = options.mode ?? null;
  const strictTokens = Boolean(options.strictTokens);
  const ext = extname(filePath).toLowerCase();
  const isMarkup = MARKUP_EXTS.has(ext);
  const isStyle = STYLE_EXTS.has(ext);
  const normalizedPath = filePath.replace(/\\/g, '/');
  const isTokenFile = TOKEN_FILE_RE.test(normalizedPath);
  const findings = [];
  const text = content.replace(/\r\n/g, '\n');

  // 1. Viewport zoom lock
  if (isMarkup) {
    for (const match of text.matchAll(/<meta\b[^>]*name=["']viewport["'][^>]*>/gi)) {
      if (/user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.0+)?\b/i.test(match[0])) {
        const line = lineNumberAt(text, match.index);
        addFinding(findings, allow, {
          rule: 'no-viewport-zoom-lock',
          severity: 'error',
          file: filePath,
          line,
          message: 'Viewport meta disables pinch-zoom (remove user-scalable=no and maximum-scale=1).',
          snippet: snippetAt(text, line),
        });
      }
    }
  }

  // 2. <img> requires alt attribute
  if (isMarkup) {
    for (const match of text.matchAll(/<img\b([^>]*?)>/gi)) {
      const attrs = match[1];
      if (!/\balt\s*=/i.test(attrs) && !/\{\.\.\./.test(attrs)) {
        const line = lineNumberAt(text, match.index);
        addFinding(findings, allow, {
          rule: 'img-requires-alt',
          severity: 'error',
          file: filePath,
          line,
          message: '<img> is missing an alt attribute (use alt="" only for purely decorative images).',
          snippet: snippetAt(text, line),
        });
      }
    }
  }

  // 3. Icon-only <button> requires accessible name
  if (isMarkup) {
    for (const match of text.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
      const attrs = match[1];
      const inner = match[2];
      const hasAccessibleAttr = /\b(?:aria-label|aria-labelledby|title)\s*=/i.test(attrs) || /\{\.\.\./.test(attrs);
      if (hasAccessibleAttr) continue;
      const hasIcon = /<svg\b|<[A-Z][A-Za-z0-9]*Icon\b|<Icon\b/.test(inner);
      if (!hasIcon) continue;
      const textOnly = inner
        .replace(/<svg\b[\s\S]*?<\/svg>/gi, '')
        .replace(/<[^>]+>/g, '')
        .replace(/\{[^}]*\}/g, '')
        .trim();
      if (textOnly === '') {
        const line = lineNumberAt(text, match.index);
        addFinding(findings, allow, {
          rule: 'icon-button-requires-label',
          severity: 'error',
          file: filePath,
          line,
          message: 'Icon-only <button> lacks aria-label, aria-labelledby, or visible text.',
          snippet: snippetAt(text, line),
        });
      }
    }
  }

  // 4. Focus outline removal without focus-visible replacement
  //    Also error on unlayered global :focus-visible { outline } in Tailwind CSS projects,
  //    which clobbers component libraries' `outline-none` and causes ugly rectangular
  //    browser focus rings inside pill/composite inputs.
  if (isStyle) {
    const usesTailwind = Boolean(options.usesTailwind) || /@import\s+["']tailwindcss["']|@tailwind\b/.test(text);
    for (const match of text.matchAll(/([^{}]+)\{([^{}]+)\}/g)) {
      const selector = match[1].trim();
      const body = match[2];
      if (/outline\s*:\s*(?:none|0)(?:\s*!important)?\s*(?:;|$)/i.test(body)) {
        const hasReplacement = /(?:box-shadow\s*:\s*(?!none\b|0\b)|outline-color\s*:|border-color\s*:)/i.test(body);
        const isCompositeInner =
          /(?:\[data-glass-host\][\s\S]*(?:input|textarea)|(?:input|textarea)[^,]*:focus|:focus-within)/.test(selector) &&
          /:focus-within/.test(text);
        if (!hasReplacement && !isCompositeInner) {
          const line = lineNumberAt(text, match.index);
          addFinding(findings, allow, {
            rule: 'no-focus-outline-removal',
            severity: 'error',
            file: filePath,
            line,
            message: 'CSS removes focus outline without a visible replacement (use :focus-visible or :focus-within box-shadow).',
            snippet: snippetAt(text, line),
          });
        }
      }
      if (
        usesTailwind &&
        /^:focus-visible\s*$/.test(selector) &&
        /\boutline\s*:\s*(?!none\b|0\b)/i.test(body)
      ) {
        if (!isInsideLayerBase(text, match.index)) {
          const line = lineNumberAt(text, match.index);
          addFinding(findings, allow, {
            rule: 'no-raw-focus-outline',
            severity: 'error',
            file: filePath,
            line,
            message:
              'Unlayered global :focus-visible { outline } overrides Tailwind outline-none and creates harsh native focus boxes inside custom inputs; wrap in @layer base and use soft box-shadow.',
            snippet: snippetAt(text, line),
          });
        }
      }
    }
  }
  if (isMarkup) {
    for (const match of text.matchAll(/class(?:Name)?\s*=\s*(["'`])([\s\S]*?)\1/g)) {
      const classes = match[2];
      if (/\b(?:focus:)?outline-none\b/.test(classes) && !/\bfocus-visible:(?:outline|ring)\b/.test(classes)) {
        const line = lineNumberAt(text, match.index);
        addFinding(findings, allow, {
          rule: 'no-focus-outline-removal',
          severity: 'error',
          file: filePath,
          line,
          message: 'Class removes outline without pairing a focus-visible:ring or focus-visible:outline.',
          snippet: snippetAt(text, line),
        });
      }
    }
  }

  // 5. AI purple-pink gradient slop
  const twSlopRe = /\bfrom-(?:purple|indigo|violet)-[4567]00\b[^"'`\n]*\bto-(?:pink|fuchsia|purple|rose)-[4567]00\b/gi;
  for (const match of text.matchAll(twSlopRe)) {
    const line = lineNumberAt(text, match.index);
    addFinding(findings, allow, {
      rule: 'no-ai-purple-slop',
      severity: 'warn',
      file: filePath,
      line,
      message: 'Stereotypical purple/indigo-to-pink gradient detected; use semantic tokens from DESIGN.md.',
      snippet: snippetAt(text, line),
    });
  }
  for (const match of text.matchAll(/linear-gradient\([^)]*\)/gi)) {
    const grad = match[0].toLowerCase();
    const hasPurple = /#(?:8b5cf6|7c3aed|6366f1|a855f7|9333ea)\b/.test(grad);
    const hasPink = /#(?:ec4899|d946ef|f43f5e|db2777)\b/.test(grad);
    if (hasPurple && hasPink) {
      const line = lineNumberAt(text, match.index);
      addFinding(findings, allow, {
        rule: 'no-ai-purple-slop',
        severity: 'warn',
        file: filePath,
        line,
        message: 'Stereotypical purple-to-pink CSS gradient detected; use semantic tokens from DESIGN.md.',
        snippet: snippetAt(text, line),
      });
    }
  }

  // 6. Emoji used as UI icons inside interactive or chrome elements
  if (isMarkup) {
    for (const match of text.matchAll(/<(button|a|nav|h[1-6]|span)\b([^>]*)>([^<]{1,80})<\/\1>/gi)) {
      const tag = match[1].toLowerCase();
      const attrs = match[2];
      const inner = match[3];
      if (tag === 'span' && !/\b(?:icon|badge|chip|pill)\b/i.test(attrs)) continue;
      if (EMOJI_RE.test(inner)) {
        const line = lineNumberAt(text, match.index);
        addFinding(findings, allow, {
          rule: 'no-emoji-as-ui-icon',
          severity: 'warn',
          file: filePath,
          line,
          message: `Emoji found inside <${tag}>; use consistent SVG icons (e.g. Lucide) for UI chrome.`,
          snippet: snippetAt(text, line),
        });
      }
    }
  }

  // 7. Raw hex values inside components (outside token files and CSS custom property declarations)
  if (!isTokenFile && strictTokens) {
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const lineText = lines[i];
      if (/^\s*--[a-zA-Z0-9-]+\s*:/.test(lineText)) continue;
      if (/^\s*(?:\/\/|\/\*|\*)/.test(lineText)) continue;
      for (const hexMatch of lineText.matchAll(HEX_RE)) {
        const before = lineText.slice(0, hexMatch.index);
        if (/(?:href|xlink:href|url\(|filter|clip-path|mask)\s*=?\s*["']?$/i.test(before)) continue;
        addFinding(findings, allow, {
          rule: 'no-raw-hex-in-components',
          severity: 'warn',
          file: filePath,
          line: i + 1,
          message: `Hardcoded hex color "${hexMatch[0]}" in component; reference a --pd-* token from DESIGN.md.`,
          snippet: lineText.trim().slice(0, 120),
        });
        break;
      }
    }
  }

  // 8. transition: all / transition-all
  for (const match of text.matchAll(/\btransition-all\b|transition\s*:\s*all\b/g)) {
    const line = lineNumberAt(text, match.index);
    addFinding(findings, allow, {
      rule: 'no-transition-all',
      severity: 'warn',
      file: filePath,
      line,
      message: 'Avoid "transition: all"; transition specific compositor properties (transform, opacity).',
      snippet: snippetAt(text, line),
    });
  }

  // 9. Obvious nested cards (card container directly wrapping another card container)
  if (isMarkup) {
    const cardTagRe = /<(div|section|article)\b[^>]*class(?:Name)?\s*=\s*["'][^"']*(?:\bcard\b|\brounded-(?:lg|xl|2xl)\b[^"']*\b(?:border|shadow)\b|\b(?:border|shadow)\b[^"']*\brounded-(?:lg|xl|2xl)\b)[^"']*["'][^>]*>/gi;
    const lines = text.split('\n');
    const stack = [];
    for (let i = 0; i < lines.length; i++) {
      const lineText = lines[i];
      const opens = [...lineText.matchAll(/<(div|section|article)\b[^>]*>/gi)];
      const closes = [...lineText.matchAll(/<\/(div|section|article)>/gi)];
      for (const open of opens) {
        const isSelfClosing = open[0].endsWith('/>');
        const isCard = cardTagRe.test(open[0]);
        cardTagRe.lastIndex = 0;
        if (isCard && stack.some((s) => s.isCard)) {
          addFinding(findings, allow, {
            rule: 'no-nested-cards',
            severity: 'warn',
            file: filePath,
            line: i + 1,
            message: 'Nested card container detected; flatten outer chrome using whitespace or surface tone.',
            snippet: lineText.trim().slice(0, 120),
          });
        }
        if (!isSelfClosing) stack.push({ tag: open[1].toLowerCase(), isCard });
      }
      for (let c = 0; c < closes.length; c++) {
        if (stack.length > 0) stack.pop();
      }
    }
  }

  // 10. Liquid Glass guardrails
  if (/liquid-glass|liquidglass|GlassCard|GlassButton/i.test(text)) {
    for (const match of text.matchAll(/shadcn@latest/g)) {
      const line = lineNumberAt(text, match.index);
      addFinding(findings, allow, {
        rule: 'liquid-glass-guard',
        severity: 'error',
        file: filePath,
        line,
        message: 'Liquid Glass UI requires pinned shadcn@4.24.1 (never shadcn@latest).',
        snippet: snippetAt(text, line),
      });
    }
    for (const match of text.matchAll(/<GlassCard\b([^>]*)>/g)) {
      if (/\b(?:min-h-screen|h-screen|w-screen)\b/.test(match[1])) {
        const line = lineNumberAt(text, match.index);
        addFinding(findings, allow, {
          rule: 'liquid-glass-guard',
          severity: 'warn',
          file: filePath,
          line,
          message: 'Keep whole panels plain; reserve Liquid Glass for controls and compact floating surfaces.',
          snippet: snippetAt(text, line),
        });
      }
    }
  }

  // 11. Heavy WebGL shaders in operate workbench mode
  if (mode === 'operate') {
    for (const match of text.matchAll(/@paper-design\/shaders|<MeshGradient\b|<LiquidMetal\b/g)) {
      const line = lineNumberAt(text, match.index);
      addFinding(findings, allow, {
        rule: 'no-heavy-shader-in-operate',
        severity: 'warn',
        file: filePath,
        line,
        message: 'Avoid heavy WebGL background shaders in operate (workbench) mode.',
        snippet: snippetAt(text, line),
      });
    }
  }

  const hasMotion = /@keyframes\b|\banimation\s*:|\banimate-(?!none\b)/.test(text);
  const hasReducedMotion = /prefers-reduced-motion|\bmotion-reduce:/.test(text);

  return { findings, hasMotion, hasReducedMotion };
}

async function collectFiles(targetPath) {
  const abs = resolve(targetPath);
  const info = await stat(abs);
  if (info.isFile()) {
    return SCAN_EXTS.has(extname(abs).toLowerCase()) ? [abs] : [];
  }
  const files = [];
  async function walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        if (IGNORE_DIRS.has(entry.name)) continue;
        await walk(join(dir, entry.name));
      } else if (entry.isFile() && SCAN_EXTS.has(extname(entry.name).toLowerCase())) {
        files.push(join(dir, entry.name));
      }
    }
  }
  await walk(abs);
  return files.sort();
}

export async function lintTargets(targets, options = {}) {
  const allow = new Set(options.allow ?? []);
  let mode = options.mode ?? null;
  let strictTokens = Boolean(options.strictTokens);

  if (options.designPath) {
    const { data } = await loadDesign(options.designPath);
    mode = mode ?? data.mode ?? null;
    strictTokens = true;
    for (const rule of data.allow ?? []) allow.add(rule);
  }

  const allFiles = [];
  for (const target of targets) {
    allFiles.push(...await collectFiles(target));
  }
  const uniqueFiles = [...new Set(allFiles)];

  const findings = [];
  let anyMotion = false;
  let anyReducedMotion = false;
  const cwd = options.cwd ?? process.cwd();

  const fileEntries = [];
  let projectUsesTailwind = false;
  for (const absFile of uniqueFiles) {
    const content = await readFile(absFile, 'utf8');
    if (STYLE_EXTS.has(extname(absFile).toLowerCase()) && /@import\s+["']tailwindcss["']|@tailwind\b/.test(content)) {
      projectUsesTailwind = true;
    }
    fileEntries.push({ absFile, content });
  }
  if (!projectUsesTailwind) {
    try {
      const pkgText = await readFile(join(cwd, 'package.json'), 'utf8');
      if (/"tailwindcss"\s*:/.test(pkgText)) projectUsesTailwind = true;
    } catch {
      // ignore missing package.json
    }
  }

  for (const { absFile, content } of fileEntries) {
    const relFile = relative(cwd, absFile) || basename(absFile);
    const result = lintSource(content, relFile, { allow, mode, strictTokens, usesTailwind: projectUsesTailwind });
    findings.push(...result.findings);
    if (result.hasMotion) anyMotion = true;
    if (result.hasReducedMotion) anyReducedMotion = true;
  }

  if (anyMotion && !anyReducedMotion && !allow.has('respect-reduced-motion')) {
    findings.push({
      rule: 'respect-reduced-motion',
      severity: 'warn',
      file: '(project)',
      line: 0,
      message: 'Animations detected without any prefers-reduced-motion query or motion-reduce: fallback.',
      snippet: '',
    });
  }

  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warn').length;
  return {
    filesScanned: uniqueFiles.length,
    mode,
    errors,
    warnings,
    passed: errors === 0,
    findings,
  };
}

function usage() {
  return [
    'Usage: node lint-ui.mjs <path...> [--design <DESIGN.md>] [--strict-tokens] [--fail-on-warn] [--json]',
  ].join('\n');
}

async function runCli(argv) {
  const targets = [];
  let designPath = null;
  let strictTokens = false;
  let failOnWarn = false;
  let asJson = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(usage());
      return;
    }
    if (arg === '--design') designPath = argv[++i];
    else if (arg === '--strict-tokens') strictTokens = true;
    else if (arg === '--fail-on-warn') failOnWarn = true;
    else if (arg === '--json') asJson = true;
    else if (arg.startsWith('-')) throw new Error(`Unknown option: ${arg}`);
    else targets.push(arg);
  }
  if (targets.length === 0) throw new Error(`At least one file or directory is required.\n${usage()}`);

  const report = await lintTargets(targets, { designPath, strictTokens });
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`Scanned ${report.filesScanned} file(s): ${report.errors} error(s), ${report.warnings} warning(s).`);
    for (const f of report.findings) {
      const loc = f.line > 0 ? `${f.file}:${f.line}` : f.file;
      console.log(`  [${f.severity.toUpperCase()}] ${loc} (${f.rule}) ${f.message}`);
    }
  }
  if (report.errors > 0 || (failOnWarn && report.warnings > 0)) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && await realpath(process.argv[1]) === await realpath(fileURLToPath(import.meta.url))) {
  try {
    await runCli(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
