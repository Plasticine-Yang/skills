#!/usr/bin/env node
// Local mechanical anti-slop, design-system drift, and baseline accessibility detector for UI files.
// Zero external dependencies; requires Node.js 22+.
import { readdir, readFile, realpath, stat } from 'node:fs/promises';
import { basename, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDesign } from './design-tokens.mjs';
import { lintCopy } from './copy-rules.mjs';

const SCAN_EXTS = new Set(['.html', '.htm', '.css', '.scss', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro']);
const MARKUP_EXTS = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']);
const STYLE_EXTS = new Set(['.css', '.scss']);
const IGNORE_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', '.nuxt', '.svelte-kit',
  '.agent-tmp', '.worktrees', 'coverage', '.turbo', '.cache',
]);
const TOKEN_FILE_RE = /(?:^|\/)(?:tokens?|theme|palette|colors?|variables?|tailwind\.config)\.[^/]+$/i;
const EMOJI_RE = /(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/u;
const HEX_RE = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/g;
const GENERIC_FONTS = new Set([
  'sans-serif', 'serif', 'monospace', 'cursive', 'fantasy', 'system-ui',
  'ui-sans-serif', 'ui-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong',
  '-apple-system', 'blinkmacsystemfont', 'inherit', 'initial', 'unset', 'revert',
]);

export const IMMEDIATE_TIER_RULES = new Set([
  'no-viewport-zoom-lock',
  'img-requires-alt',
  'icon-button-requires-label',
  'no-focus-outline-removal',
  'no-raw-focus-outline',
  'no-unstyled-native-control',
  'no-gradient-text',
  'no-glow-halo',
  'no-side-tab',
  'no-raw-hex-in-components',
  'design-system-font',
  'design-system-radius',
  'no-ai-copy-phrase',
  'no-vague-cta',
]);

function stripCssCommentsPreserveLines(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ' '));
}

function extractCssChunks(text, isStyle, isMarkup) {
  if (isStyle) return [{ css: stripCssCommentsPreserveLines(text), offset: 0 }];
  if (!isMarkup) return [];
  const chunks = [];
  for (const m of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    const openEnd = m[0].indexOf('>') + 1;
    chunks.push({ css: stripCssCommentsPreserveLines(m[1]), offset: m.index + openEnd });
  }
  return chunks;
}

function scanContainerTags(text) {
  const tags = [];
  const tagNameRe = /^<\/?(div|section|article)(?=[\s/>])/i;
  let i = 0;
  const len = text.length;
  while (i < len) {
    if (text[i] === '<') {
      // Skip HTML comments
      if (text.startsWith('<!--', i)) {
        const end = text.indexOf('-->', i + 4);
        i = end === -1 ? len : end + 3;
        continue;
      }
      const head = text.slice(i, i + 16);
      const m = head.match(tagNameRe);
      if (m) {
        const isClose = text[i + 1] === '/';
        const tag = m[1].toLowerCase();
        const start = i;
        let j = i + m[0].length;
        let braceDepth = 0;
        let quote = null;
        while (j < len) {
          const ch = text[j];
          if (quote) {
            if (ch === '\\') { j += 2; continue; }
            if (ch === quote) quote = null;
            j++;
            continue;
          }
          if (ch === '"' || ch === "'" || ch === '`') {
            quote = ch;
            j++;
            continue;
          }
          if (ch === '{') { braceDepth++; j++; continue; }
          if (ch === '}') { braceDepth = Math.max(0, braceDepth - 1); j++; continue; }
          if (ch === '>' && braceDepth === 0) {
            const raw = text.slice(start, j + 1);
            const isSelfClosing = !isClose && /\/\s*>$/.test(raw);
            tags.push({ start, isClose, isSelfClosing, tag, raw });
            i = j + 1;
            break;
          }
          j++;
        }
        if (j >= len) break;
        continue;
      }
    }
    i++;
  }
  return tags;
}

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

function parseInlineIgnores(text) {
  const directives = [];
  const lines = text.split('\n');
  const directiveRe = /\bpd-disable(?:-(next-line|line))?\s+([a-z0-9_*, -]+?)(?:\s*(?::|--)\s*.*)?(?:\*\/|-->|$)/i;
  for (let i = 0; i < lines.length; i++) {
    const lineText = lines[i];
    if (!/pd-disable/i.test(lineText)) continue;
    if (!/(?:\/\/|\/\*|<!--)/.test(lineText)) continue;
    const match = lineText.match(directiveRe);
    if (!match) continue;
    const modifier = (match[1] ?? '').toLowerCase();
    const kind = modifier === 'next-line' ? 'next-line' : modifier === 'line' ? 'line' : 'file';
    const rawRules = match[2]
      .split(/[,\s]+/)
      .map((r) => r.trim().toLowerCase())
      .filter((r) => r && /^[a-z0-9*-]+$/.test(r));
    const lineNo = i + 1;
    const targetLine = kind === 'next-line' ? lineNo + 1 : kind === 'line' ? lineNo : 0;
    for (const rule of rawRules) {
      directives.push({ kind, line: lineNo, targetLine, rule, used: false });
    }
  }
  return directives;
}

function consumeInlineIgnore(directives, rule, line) {
  for (const d of directives) {
    if (d.rule !== rule && d.rule !== '*') continue;
    if (d.kind === 'file' || d.targetLine === line) {
      d.used = true;
      return true;
    }
  }
  return false;
}

function hasChromaticColor(expr) {
  for (const hexMatch of expr.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) {
    const h = hexMatch[1];
    const r = h.length === 3 ? parseInt(h[0] + h[0], 16) : parseInt(h.slice(0, 2), 16);
    const g = h.length === 3 ? parseInt(h[1] + h[1], 16) : parseInt(h.slice(2, 4), 16);
    const b = h.length === 3 ? parseInt(h[2] + h[2], 16) : parseInt(h.slice(4, 6), 16);
    if (Math.max(r, g, b) - Math.min(r, g, b) >= 28) return true;
  }
  for (const rgbMatch of expr.matchAll(/rgba?\(\s*(\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)/gi)) {
    const r = Number(rgbMatch[1]);
    const g = Number(rgbMatch[2]);
    const b = Number(rgbMatch[3]);
    if (Math.max(r, g, b) - Math.min(r, g, b) >= 28) return true;
  }
  for (const hslMatch of expr.matchAll(/hsla?\(\s*[\d.]+(?:deg)?\s*[,\s]\s*([\d.]+)%/gi)) {
    if (Number(hslMatch[1]) >= 22) return true;
  }
  for (const oklchMatch of expr.matchAll(/oklch\(\s*[\d.]+%?\s+([\d.]+)/gi)) {
    if (Number(oklchMatch[1]) >= 0.05) return true;
  }
  return false;
}

function extractDesignFonts(designData) {
  if (!designData?.typography || typeof designData.typography !== 'object') return null;
  const allowed = new Set();
  for (const key of ['display', 'body', 'mono']) {
    const stack = designData.typography[key];
    if (typeof stack !== 'string') continue;
    for (const part of stack.split(',')) {
      const cleaned = part.trim().replace(/^['"]|['"]$/g, '').toLowerCase();
      if (cleaned) allowed.add(cleaned);
    }
  }
  return allowed.size > 0 ? allowed : null;
}

function parseLengthPx(raw) {
  const trimmed = String(raw ?? '').trim().toLowerCase();
  if (trimmed === '0') return 0;
  const m = trimmed.match(/^(-?\d+(?:\.\d+)?)(px|rem)$/);
  if (!m) return null;
  const val = Number(m[1]);
  return m[2] === 'rem' ? val * 16 : val;
}

function extractDesignRadiiPx(designData) {
  if (!designData?.radius || typeof designData.radius !== 'object') return null;
  const allowed = [];
  for (const val of Object.values(designData.radius)) {
    const px = parseLengthPx(val);
    if (px !== null) allowed.push(px);
  }
  return allowed.length > 0 ? allowed : null;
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

function isInsideReducedMotion(text, index) {
  let i = 0;
  let depth = 0;
  const reducedDepths = [];
  let pendingReduced = false;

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
    if (ch === '@' && /^@media\b/i.test(text.slice(i, i + 7))) {
      const braceIdx = text.indexOf('{', i);
      const semiIdx = text.indexOf(';', i);
      const endIdx = braceIdx === -1 ? semiIdx : (semiIdx === -1 ? braceIdx : Math.min(braceIdx, semiIdx));
      const header = text.slice(i, endIdx === -1 ? index : endIdx);
      if (/\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i.test(header)) {
        pendingReduced = true;
      }
    }
    if (ch === ';') {
      pendingReduced = false;
    } else if (ch === '{') {
      depth++;
      if (pendingReduced) {
        reducedDepths.push(depth);
        pendingReduced = false;
      }
    } else if (ch === '}') {
      if (reducedDepths.length > 0 && reducedDepths[reducedDepths.length - 1] === depth) {
        reducedDepths.pop();
      }
      depth = Math.max(0, depth - 1);
    }
    i++;
  }
  return reducedDepths.length > 0;
}

export function lintSource(content, filePath, options = {}) {
  const allow = new Set(options.allow ?? []);
  const mode = options.mode ?? null;
  const strictTokens = Boolean(options.strictTokens);
  const tier = options.tier ?? 'all';
  const noAdvisory = Boolean(options.noAdvisory);
  const designData = options.designData ?? null;
  const ext = extname(filePath).toLowerCase();
  const isMarkup = MARKUP_EXTS.has(ext);
  const isStyle = STYLE_EXTS.has(ext);
  const normalizedPath = filePath.replace(/\\/g, '/');
  const isTokenFile = TOKEN_FILE_RE.test(normalizedPath);
  const findings = [];
  const text = content.replace(/\r\n/g, '\n');
  const directives = parseInlineIgnores(text);

  function addFinding(entry) {
    if (allow.has(entry.rule)) return;
    if (tier === 'immediate' && !IMMEDIATE_TIER_RULES.has(entry.rule)) return;
    if (noAdvisory && entry.severity === 'advisory') return;
    if (consumeInlineIgnore(directives, entry.rule, entry.line)) return;
    findings.push(entry);
  }

  // 1. Viewport zoom lock
  if (isMarkup) {
    for (const match of text.matchAll(/<meta\b[^>]*name=["']viewport["'][^>]*>/gi)) {
      if (/user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.0+)?\b/i.test(match[0])) {
        const line = lineNumberAt(text, match.index);
        addFinding({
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
        addFinding({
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
        addFinding({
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

  // 4. Focus outline removal, unlayered Tailwind :focus-visible, plus CSS-block slop rules
  if (isStyle) {
    const cssText = stripCssCommentsPreserveLines(text);
    const usesTailwind = Boolean(options.usesTailwind) || /@import\s+["']tailwindcss["']|@tailwind\b/.test(cssText);
    for (const match of cssText.matchAll(/([^{}]+)\{([^{}]+)\}/g)) {
      const selector = match[1].trim();
      const body = match[2];
      const bodyStart = match.index + match[1].length + 1;

      const selectorOffset = match.index + Math.max(0, match[1].search(/\S/));
      if (/outline\s*:\s*(?:none|0)(?:\s*!important)?\s*(?:;|$)/i.test(body)) {
        const hasReplacement = /(?:box-shadow\s*:\s*(?!none\b|0\b)|outline-color\s*:|border-color\s*:)/i.test(body);
        const isCompositeInner =
          /(?:\[data-glass-host\][\s\S]*(?:input|textarea)|(?:input|textarea)[^,]*:focus|:focus-within)/.test(selector) &&
          /:focus-within/.test(cssText);
        if (!hasReplacement && !isCompositeInner) {
          const line = lineNumberAt(text, selectorOffset);
          addFinding({
            rule: 'no-focus-outline-removal',
            severity: 'error',
            file: filePath,
            line,
            message: 'CSS removes focus outline without a visible replacement (use :focus-visible or :focus-within box-shadow).',
            snippet: snippetAt(text, line),
          });
        }
      }
      const hasGlobalFocusVisible = selector
        .split(',')
        .some((part) => /^(?:\*\s*)?:focus-visible$/i.test(part.trim()));
      if (
        usesTailwind &&
        hasGlobalFocusVisible &&
        /\boutline\s*:\s*(?!none\b|0\b)/i.test(body)
      ) {
        if (!isInsideLayerBase(cssText, selectorOffset)) {
          const line = lineNumberAt(text, selectorOffset);
          addFinding({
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

      // 4b. Gradient text in CSS
      const clipMatch = body.match(/(?:-webkit-)?background-clip\s*:\s*text\b/i);
      if (clipMatch && /(?:color\s*:\s*transparent|-webkit-text-fill-color\s*:\s*transparent)/i.test(body)) {
        const line = lineNumberAt(text, bodyStart + clipMatch.index);
        addFinding({
          rule: 'no-gradient-text',
          severity: 'warn',
          file: filePath,
          line,
          message: 'Gradient text detected; use solid color with typography weight and scale for emphasis.',
          snippet: snippetAt(text, line),
        });
      }

      // 4c. Side-tab thick accent bar on rounded box
      const hasNonZeroRadius = /\bborder-radius\s*:\s*(?!0(?:px|rem|em|%)?\s*(?:;|!|$))/i.test(body);
      const sideBorderMatch = body.match(/\bborder-(?:left|right|inline-start|inline-end)(?:-width)?\s*:\s*(?:[3-9]|\d{2,})px\b/i);
      if (hasNonZeroRadius && sideBorderMatch) {
        const line = lineNumberAt(text, bodyStart + sideBorderMatch.index);
        addFinding({
          rule: 'no-side-tab',
          severity: 'warn',
          file: filePath,
          line,
          message: 'Thick single-side border on a rounded container (side-tab slop); use a full subtle border, surface tint, or leading icon.',
          snippet: snippetAt(text, line),
        });
      }

      // 4d. Chromatic zero-offset glow halo in box-shadow / text-shadow
      for (const shadowMatch of body.matchAll(/\b(?:box|text)-shadow\s*:\s*([^;}\n]+)/gi)) {
        const val = shadowMatch[1];
        if (/\b0(?:px)?\s+0(?:px)?\s+(?:1[2-9]|[2-9]\d|\d{3,})px\b/i.test(val) && hasChromaticColor(val)) {
          const line = lineNumberAt(text, bodyStart + shadowMatch.index);
          addFinding({
            rule: 'no-glow-halo',
            severity: 'warn',
            file: filePath,
            line,
            message: 'Zero-offset chromatic glow shadow detected; use neutral offset elevation shadows instead.',
            snippet: snippetAt(text, line),
          });
        }
      }

      // 4e. Infinite marquee animation in CSS
      const marqueeMatch = body.match(/\banimation(?:-name)?\s*:[^;}\n]*\bmarquee\b[^;}\n]*/i);
      if (marqueeMatch && (/\binfinite\b/i.test(body) || /\bmarquee\b/i.test(marqueeMatch[0]))) {
        const line = lineNumberAt(text, bodyStart + marqueeMatch.index);
        addFinding({
          rule: 'no-marquee',
          severity: 'warn',
          file: filePath,
          line,
          message: 'Auto-scrolling marquee animation detected; let readers control pace instead of continuous scrolling.',
          snippet: snippetAt(text, line),
        });
      }
    }
  }

  const cssChunks = extractCssChunks(text, isStyle, isMarkup);
  const layoutPropRe = /(?<![-\w])(width|height|min-width|max-width|min-height|max-height|top|right|bottom|left|margin(?:-(?:top|right|bottom|left|inline|block))?|padding(?:-(?:top|right|bottom|left|inline|block))?|font-size)(?![-\w])/i;
  for (const { css, offset } of cssChunks) {
    for (const match of css.matchAll(/\btransition(?:-property)?\s*:\s*([^;}\n]+)/gi)) {
      const value = match[1];
      let matchedProp = null;
      for (const part of value.split(',')) {
        const propMatch = part.match(layoutPropRe);
        if (propMatch) {
          matchedProp = propMatch[1];
          break;
        }
      }
      if (matchedProp) {
        const line = lineNumberAt(text, offset + match.index);
        addFinding({
          rule: 'no-layout-prop-transition',
          severity: 'warn',
          file: filePath,
          line,
          message: `Transition animates layout property "${matchedProp}"; animate compositor properties (transform, opacity, clip-path) instead.`,
          snippet: snippetAt(text, line),
        });
      }
    }
    for (const match of css.matchAll(/\b(?:transition(?:-timing-function)?|animation(?:-timing-function)?)\s*:\s*([^;}\n]+)/gi)) {
      if (/\bease-in\b(?!-out)/i.test(match[1])) {
        const line = lineNumberAt(text, offset + match.index);
        addFinding({
          rule: 'no-ease-in-ui',
          severity: 'advisory',
          file: filePath,
          line,
          message: 'UI transition/animation uses ease-in easing, which feels sluggish at start; prefer ease-out deceleration.',
          snippet: snippetAt(text, line),
        });
      }
    }
    for (const match of css.matchAll(/\b(?:transition|animation)\s*:\s*none\s*!important\b/gi)) {
      if (isInsideReducedMotion(css, match.index)) continue;
      const line = lineNumberAt(text, offset + match.index);
      addFinding({
        rule: 'no-global-transition-kill',
        severity: 'warn',
        file: filePath,
        line,
        message: `Forced "${match[0]}" outside @media (prefers-reduced-motion: reduce) kills transitions globally.`,
        snippet: snippetAt(text, line),
      });
    }
  }

  let markupHasTwMotion = false;
  if (isMarkup) {
    for (const match of text.matchAll(/class(?:Name)?\s*=\s*(["'`])([\s\S]*?)\1/g)) {
      const classes = match[2];
      const line = lineNumberAt(text, match.index);
      if (/\b(?:transition(?!-none\b)(?:-(?:colors|opacity|shadow|transform|all|\[[^\]]+\]))?|animate-(?!none\b)[a-z0-9-]+|duration-(?!0\b)\d+)\b/.test(classes)) {
        markupHasTwMotion = true;
      }
      if (/\bease-in\b(?!-out)/.test(classes)) {
        addFinding({
          rule: 'no-ease-in-ui',
          severity: 'advisory',
          file: filePath,
          line,
          message: 'Class uses ease-in easing, which feels sluggish at start; prefer ease-out deceleration.',
          snippet: snippetAt(text, line),
        });
      }
      if (/\b(?:focus:)?outline-none\b/.test(classes) && !/\bfocus-visible:(?:outline|ring)\b/.test(classes)) {
        addFinding({
          rule: 'no-focus-outline-removal',
          severity: 'error',
          file: filePath,
          line,
          message: 'Class removes outline without pairing a focus-visible:ring or focus-visible:outline.',
          snippet: snippetAt(text, line),
        });
      }
      if (/\bbg-clip-text\b/.test(classes) && /\btext-transparent\b/.test(classes)) {
        addFinding({
          rule: 'no-gradient-text',
          severity: 'warn',
          file: filePath,
          line,
          message: 'Tailwind gradient text (bg-clip-text + text-transparent) detected; use solid color emphasis.',
          snippet: snippetAt(text, line),
        });
      }
      if (
        /\brounded-(?:md|lg|xl|2xl|3xl|full)\b/.test(classes) &&
        /\bborder-(?:l|r|s|e)-(?:[48]|\[(?:[3-9]|\d{2,})px\])\b/.test(classes)
      ) {
        addFinding({
          rule: 'no-side-tab',
          severity: 'warn',
          file: filePath,
          line,
          message: 'Thick single-side border on a rounded container (side-tab slop); use a full subtle border or surface tint.',
          snippet: snippetAt(text, line),
        });
      }
      if (
        /\bblur-(?:2xl|3xl)\b/.test(classes) &&
        /\bbg-(?:purple|violet|fuchsia|pink|cyan|indigo)-[3456]00\b/.test(classes)
      ) {
        addFinding({
          rule: 'no-glow-halo',
          severity: 'warn',
          file: filePath,
          line,
          message: 'Decorative chromatic blur glow blob detected; ground surfaces with deliberate tone instead.',
          snippet: snippetAt(text, line),
        });
      }
      if (
        /\banimate-(?:pulse|ping)\b/.test(classes) &&
        /\brounded-full\b/.test(classes) &&
        /\b(?:(?:w|h|size)-(?:1|1\.5|2|2\.5|3)|dot|status)\b/.test(classes)
      ) {
        addFinding({
          rule: 'no-pulsing-dot',
          severity: 'warn',
          file: filePath,
          line,
          message: 'Decorative pulsing status dot detected; use a calm static indicator unless bound to genuinely live telemetry.',
          snippet: snippetAt(text, line),
        });
      }
      if (/\banimate-bounce\b/.test(classes)) {
        addFinding({
          rule: 'no-bounce-easing',
          severity: 'advisory',
          file: filePath,
          line,
          message: 'Bounce animation detected; prefer smooth exponential deceleration (ease-out).',
          snippet: snippetAt(text, line),
        });
      }
    }

    // <marquee> tag
    for (const match of text.matchAll(/<marquee\b/gi)) {
      const line = lineNumberAt(text, match.index);
      addFinding({
        rule: 'no-marquee',
        severity: 'warn',
        file: filePath,
        line,
        message: '<marquee> element detected; avoid continuous auto-scrolling content.',
        snippet: snippetAt(text, line),
      });
    }

    // Kicker/eyebrow label directly above heading (advisory)
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const lineText = lines[i];
      if (
        /\buppercase\b/.test(lineText) &&
        /\btracking-(?:wide|wider|widest)\b/.test(lineText) &&
        /\btext-(?:xs|\[(?:9|10|11)px\])\b/.test(lineText) &&
        !/<h[1-6]\b/i.test(lineText)
      ) {
        const lookahead = lines.slice(i + 1, i + 4).join('\n');
        if (/<h[1-3]\b/i.test(lookahead)) {
          addFinding({
            rule: 'no-kicker-above-heading',
            severity: 'advisory',
            file: filePath,
            line: i + 1,
            message: 'Uppercase tracked kicker/eyebrow label above heading; consider letting the heading speak on its own.',
            snippet: lineText.trim().slice(0, 120),
          });
        }
      }
    }
  }

  // Bounce/overshoot cubic-bezier easing (advisory)
  for (const match of text.matchAll(/cubic-bezier\(\s*[^,]+,\s*(-?[\d.]+)\s*,\s*[^,]+,\s*(-?[\d.]+)\s*\)/gi)) {
    const y1 = Number(match[1]);
    const y2 = Number(match[2]);
    if (y1 < -0.1 || y1 > 1.25 || y2 < -0.1 || y2 > 1.25) {
      const line = lineNumberAt(text, match.index);
      addFinding({
        rule: 'no-bounce-easing',
        severity: 'advisory',
        file: filePath,
        line,
        message: `Overshoot/bounce cubic-bezier (${match[0]}) detected; prefer smooth deceleration curve unless physically justified.`,
        snippet: snippetAt(text, line),
      });
    }
  }

  // 5. AI purple-pink gradient slop
  const twSlopRe = /\bfrom-(?:purple|indigo|violet)-[4567]00\b[^"'`\n]*\bto-(?:pink|fuchsia|purple|rose)-[4567]00\b/gi;
  for (const match of text.matchAll(twSlopRe)) {
    const line = lineNumberAt(text, match.index);
    addFinding({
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
      addFinding({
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
        addFinding({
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

  // 6b. Unstyled native browser form controls (<select>, date/time/checkbox/radio/range/color)
  if (isMarkup) {
    const inlineStyleHasAppearanceNone = /<style\b[^>]*>[\s\S]*?(?:select|input)\b[^{]*\{[^}]*appearance\s*:\s*none\b[\s\S]*?<\/style>/i.test(text);
    const hasCustomControlAttr = (attrs) =>
      /\b(?:appearance-none|sr-only|visually-hidden)\b/i.test(attrs) ||
      /\bhidden\b(?:\s*=|\s|$)/i.test(attrs) ||
      /appearance\s*:\s*none\b/i.test(attrs) ||
      /display\s*:\s*none\b/i.test(attrs) ||
      /opacity\s*:\s*0(?:\b|[^.0-9])/i.test(attrs);

    for (const match of text.matchAll(/<select\b([^>]*)>/gi)) {
      const attrs = match[1];
      if (inlineStyleHasAppearanceNone || hasCustomControlAttr(attrs)) continue;
      const line = lineNumberAt(text, match.index);
      addFinding({
        rule: 'no-unstyled-native-control',
        severity: 'warn',
        file: filePath,
        line,
        message: 'Unstyled native <select> control detected; use a design-system component or custom appearance: none styling.',
        snippet: snippetAt(text, line),
      });
    }
    for (const match of text.matchAll(/<input\b([^>]*)>/gi)) {
      const attrs = match[1];
      const typeMatch = attrs.match(/\btype\s*=\s*["']?(date|time|datetime-local|month|week|checkbox|radio|range|color)["']?\b/i);
      if (!typeMatch) continue;
      if (inlineStyleHasAppearanceNone || hasCustomControlAttr(attrs)) continue;
      const line = lineNumberAt(text, match.index);
      addFinding({
        rule: 'no-unstyled-native-control',
        severity: 'warn',
        file: filePath,
        line,
        message: `Unstyled native <input type="${typeMatch[1].toLowerCase()}"> control detected; use a design-system component or custom appearance: none styling.`,
        snippet: snippetAt(text, line),
      });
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
        // Skip CSS ID selectors like "#facade {" or "#dead {"
        if (isStyle && !before.includes(':') && /^\s*#[0-9a-fA-F]{3,8}\b(?:\s*[,{:+~>.[\]]|$)/.test(lineText.slice(hexMatch.index))) {
          continue;
        }
        addFinding({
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

  // 7b. Design-system drift checks linked to DESIGN.md (typography & radius)
  if (!isTokenFile && isStyle && designData) {
    const allowedFonts = extractDesignFonts(designData);
    const allowedRadii = extractDesignRadiiPx(designData);
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const lineText = lines[i];
      if (/^\s*--[a-zA-Z0-9-]+\s*:/.test(lineText)) continue;
      if (/^\s*(?:\/\/|\/\*|\*)/.test(lineText)) continue;

      if (allowedFonts) {
        const fontMatch = lineText.match(/\bfont-family\s*:\s*([^;}\n]+)/i);
        if (fontMatch && !/\bvar\(/i.test(fontMatch[1])) {
          const primary = fontMatch[1].split(',')[0].trim().replace(/^['"]|['"]$/g, '').toLowerCase();
          if (primary && !GENERIC_FONTS.has(primary) && !allowedFonts.has(primary)) {
            addFinding({
              rule: 'design-system-font',
              severity: 'warn',
              file: filePath,
              line: i + 1,
              message: `Font "${primary}" is not declared in DESIGN.md typography; use --pd-font-* or update DESIGN.md.`,
              snippet: lineText.trim().slice(0, 120),
            });
          }
        }
      }

      if (allowedRadii) {
        const radMatch = lineText.match(/\bborder-radius\s*:\s*([^;}\n]+)/i);
        if (radMatch && !/\b(?:var|calc|inherit|initial|unset)\b/i.test(radMatch[1]) && !radMatch[1].includes('%') && !radMatch[1].includes('/')) {
          const tokens = radMatch[1].trim().replace(/!important$/i, '').trim().split(/\s+/);
          for (const tok of tokens) {
            const px = parseLengthPx(tok);
            if (px === null || px <= 0 || px >= 999) continue;
            const matchesScale = allowedRadii.some((r) => Math.abs(r - px) <= 0.5);
            if (!matchesScale) {
              addFinding({
                rule: 'design-system-radius',
                severity: 'advisory',
                file: filePath,
                line: i + 1,
                message: `Border radius "${tok}" is outside DESIGN.md radius scale (${allowedRadii.map((r) => `${r}px`).join(', ')}); use --pd-radius-*.`,
                snippet: lineText.trim().slice(0, 120),
              });
              break;
            }
          }
        }
      }
    }
  }

  // 7c. Design-system drift checks in JSX/markup (Tailwind arbitrary fonts/radii & inline styles)
  if (!isTokenFile && isMarkup && designData) {
    const allowedFonts = extractDesignFonts(designData);
    const allowedRadii = extractDesignRadiiPx(designData);
    if (allowedFonts) {
      for (const m of text.matchAll(/\bfont-\[['"]?([^'"\]]+)['"]?\]/g)) {
        const raw = m[1].replace(/_/g, ' ').split(',')[0].trim().replace(/^['"]|['"]$/g, '').toLowerCase();
        if (raw && !GENERIC_FONTS.has(raw) && !allowedFonts.has(raw)) {
          const line = lineNumberAt(text, m.index);
          addFinding({
            rule: 'design-system-font',
            severity: 'warn',
            file: filePath,
            line,
            message: `Font "${raw}" is not declared in DESIGN.md typography; use --pd-font-* or update DESIGN.md.`,
            snippet: snippetAt(text, line),
          });
        }
      }
      for (const m of text.matchAll(/\bfontFamily\s*:\s*['"]([^'"]+)['"]/g)) {
        const raw = m[1].split(',')[0].trim().replace(/^['"]|['"]$/g, '').toLowerCase();
        if (raw && !GENERIC_FONTS.has(raw) && !allowedFonts.has(raw)) {
          const line = lineNumberAt(text, m.index);
          addFinding({
            rule: 'design-system-font',
            severity: 'warn',
            file: filePath,
            line,
            message: `Font "${raw}" is not declared in DESIGN.md typography; use --pd-font-* or update DESIGN.md.`,
            snippet: snippetAt(text, line),
          });
        }
      }
    }
    if (allowedRadii) {
      const checkRadiusTok = (tok, idx) => {
        const px = parseLengthPx(tok);
        if (px === null || px <= 0 || px >= 999) return;
        const matchesScale = allowedRadii.some((r) => Math.abs(r - px) <= 0.5);
        if (!matchesScale) {
          const line = lineNumberAt(text, idx);
          addFinding({
            rule: 'design-system-radius',
            severity: 'advisory',
            file: filePath,
            line,
            message: `Border radius "${tok}" is outside DESIGN.md radius scale (${allowedRadii.map((r) => `${r}px`).join(', ')}); use --pd-radius-*.`,
            snippet: snippetAt(text, line),
          });
        }
      };
      for (const m of text.matchAll(/\brounded(?:-[trblse]{1,2})?-\[([^\]\s]+)\]/g)) {
        checkRadiusTok(m[1], m.index);
      }
      for (const m of text.matchAll(/\bborderRadius\s*:\s*['"]([^'"]+)['"]/g)) {
        checkRadiusTok(m[1], m.index);
      }
    }
  }

  // 8. transition: all / transition-all
  for (const match of text.matchAll(/\btransition-all\b|transition\s*:\s*all\b/g)) {
    const line = lineNumberAt(text, match.index);
    addFinding({
      rule: 'no-transition-all',
      severity: 'warn',
      file: filePath,
      line,
      message: 'Avoid "transition: all"; transition specific compositor properties (transform, opacity).',
      snippet: snippetAt(text, line),
    });
  }

  // 9. Obvious nested cards (multiline-aware document-order tag scanner)
  if (isMarkup) {
    const cardClassRe = /\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/i;
    const isCardOpenTag = (raw) => {
      const m = raw.match(cardClassRe);
      if (!m) return false;
      const cls = m[1] ?? m[2] ?? m[3] ?? '';
      return /\bcard\b|\brounded-(?:lg|xl|2xl)\b[\s\S]*\b(?:border|shadow)\b|\b(?:border|shadow)\b[\s\S]*\brounded-(?:lg|xl|2xl)\b/.test(cls);
    };
    const stack = [];
    for (const token of scanContainerTags(text)) {
      if (token.isClose) {
        for (let s = stack.length - 1; s >= 0; s--) {
          if (stack[s].tag === token.tag) {
            stack.splice(s);
            break;
          }
        }
        continue;
      }
      const isCard = isCardOpenTag(token.raw);
      if (isCard && stack.some((s) => s.isCard)) {
        const line = lineNumberAt(text, token.start);
        addFinding({
          rule: 'no-nested-cards',
          severity: 'warn',
          file: filePath,
          line,
          message: 'Nested card container detected; flatten outer chrome using whitespace or surface tone.',
          snippet: snippetAt(text, line),
        });
      }
      if (!token.isSelfClosing) {
        stack.push({ tag: token.tag, isCard });
      }
    }
  }

  // 11. Heavy WebGL shaders in operate workbench mode
  if (mode === 'operate') {
    for (const match of text.matchAll(/@paper-design\/shaders|<MeshGradient\b|<LiquidMetal\b/g)) {
      const line = lineNumberAt(text, match.index);
      addFinding({
        rule: 'no-heavy-shader-in-operate',
        severity: 'warn',
        file: filePath,
        line,
        message: 'Avoid heavy WebGL background shaders in operate (workbench) mode.',
        snippet: snippetAt(text, line),
      });
    }
  }

  // 12. Copy de-AI rules (skipped for stylesheets and token files)
  if (!isStyle && !isTokenFile) {
    for (const item of lintCopy(text, { ext, isMarkup, copyConfig: designData?.copy })) {
      const line = lineNumberAt(text, item.index);
      addFinding({
        rule: item.rule,
        severity: item.severity,
        file: filePath,
        line,
        message: item.message,
        snippet: snippetAt(text, line),
      });
    }
  }

  const unusedIgnores = directives
    .filter((d) => !d.used && (tier !== 'immediate' || d.rule === '*' || IMMEDIATE_TIER_RULES.has(d.rule)))
    .map((d) => ({
      rule: 'unused-ignore',
      severity: 'warn',
      file: filePath,
      line: d.line,
      ignoredRule: d.rule,
      message: `Unused inline ignore for "${d.rule}" (no matching finding was suppressed).`,
      snippet: snippetAt(text, d.line),
    }));

  const hasMotion = /@keyframes\b|\banimation\s*:|\banimate-(?!none\b)/.test(text);
  const cssHasMotionSignal = cssChunks.some(({ css }) => (
    /@keyframes\b|\banimation(?:-name)?\s*:(?!\s*none\b)|\btransition(?:-property)?\s*:(?!\s*none\b)/i.test(css)
  ));
  const jsHasMotionSignal = /from\s+['"](?:motion\/react|framer-motion|gsap|@formkit\/auto-animate)['"]|\bAnimatePresence\b|\buseMotionValue\b|\bstartViewTransition\s*\(|\.animate\s*\(/.test(text);
  const hasMotionSignal = cssHasMotionSignal || markupHasTwMotion || jsHasMotionSignal;
  const hasReducedMotion = /prefers-reduced-motion|\bmotion-reduce:/.test(text);

  return { findings, unusedIgnores, hasMotion, hasMotionSignal, isUiFile: isMarkup || isStyle, hasReducedMotion };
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
  let designData = options.designData ?? null;
  const tier = options.tier ?? 'all';
  if (tier !== 'all' && tier !== 'immediate') {
    throw new Error(`Invalid --tier "${tier}". Expected "all" or "immediate".`);
  }
  const noAdvisory = Boolean(options.noAdvisory);
  const reportUnusedIgnores = Boolean(options.reportUnusedIgnores);

  if (options.designPath) {
    const { data } = await loadDesign(options.designPath);
    designData = data;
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
  const unusedIgnores = [];
  let anyMotion = false;
  let anyMotionSignal = false;
  let anyUiFile = false;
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
    const result = lintSource(content, relFile, {
      allow,
      mode,
      strictTokens,
      tier,
      noAdvisory,
      designData,
      usesTailwind: projectUsesTailwind,
    });
    findings.push(...result.findings);
    unusedIgnores.push(...result.unusedIgnores);
    if (result.hasMotion) anyMotion = true;
    if (result.hasMotionSignal) anyMotionSignal = true;
    if (result.isUiFile) anyUiFile = true;
    if (result.hasReducedMotion) anyReducedMotion = true;
  }

  if (reportUnusedIgnores) {
    findings.push(...unusedIgnores);
  }

  if (tier === 'all' && anyUiFile && designData?.dials?.motion >= 4 && !anyMotionSignal && !allow.has('motion-claimed-motion-shown')) {
    findings.push({
      rule: 'motion-claimed-motion-shown',
      severity: 'warn',
      file: '(project)',
      line: 0,
      message: `DESIGN.md declares dials.motion=${designData.dials.motion} (>= 4), but no transitions, keyframes, or motion primitives were detected. Add intentional motion or lower dials.motion.`,
      snippet: '',
    });
  }

  if (tier === 'all' && anyMotion && !anyReducedMotion && !allow.has('respect-reduced-motion')) {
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
  const advisories = findings.filter((f) => f.severity === 'advisory').length;
  return {
    filesScanned: uniqueFiles.length,
    mode,
    tier,
    errors,
    warnings,
    advisories,
    unusedIgnoreCount: unusedIgnores.length,
    passed: errors === 0,
    findings,
  };
}

function usage() {
  return [
    'Usage: node lint-ui.mjs <path...> [--design <DESIGN.md>] [--tier all|immediate] [--strict-tokens] [--no-advisory] [--report-unused-ignores] [--quiet-clean] [--fail-on-warn] [--json]',
  ].join('\n');
}

async function runCli(argv) {
  const targets = [];
  let designPath = null;
  let tier = 'all';
  let strictTokens = false;
  let noAdvisory = false;
  let reportUnusedIgnores = false;
  let quietClean = false;
  let failOnWarn = false;
  let asJson = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(usage());
      return;
    }
    if (arg === '--design') designPath = argv[++i];
    else if (arg === '--tier') tier = argv[++i];
    else if (arg === '--strict-tokens') strictTokens = true;
    else if (arg === '--no-advisory') noAdvisory = true;
    else if (arg === '--report-unused-ignores') reportUnusedIgnores = true;
    else if (arg === '--quiet-clean') quietClean = true;
    else if (arg === '--fail-on-warn') failOnWarn = true;
    else if (arg === '--json') asJson = true;
    else if (arg.startsWith('-')) throw new Error(`Unknown option: ${arg}`);
    else targets.push(arg);
  }
  if (targets.length === 0) throw new Error(`At least one file or directory is required.\n${usage()}`);

  const report = await lintTargets(targets, {
    designPath,
    tier,
    strictTokens,
    noAdvisory,
    reportUnusedIgnores,
  });
  if (quietClean && report.findings.length === 0) {
    return;
  }
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `Scanned ${report.filesScanned} file(s) [${report.tier}]: ${report.errors} error(s), ${report.warnings} warning(s), ${report.advisories} advisory(ies).`,
    );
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
