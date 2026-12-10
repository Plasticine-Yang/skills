#!/usr/bin/env node
// Validate DESIGN.md contracts, scaffold mode presets, and export CSS or W3C DTCG tokens.
// Zero external dependencies; requires Node.js 22+.
import { lstat, mkdir, readdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const skillRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const presetsDir = join(skillRoot, 'presets');
const PRESET_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const THEME_ATTR_RE = /^data-[a-z0-9-]+$/;

function validateThemeAttr(attr) {
  if (typeof attr !== 'string' || !THEME_ATTR_RE.test(attr)) {
    throw new Error(`Invalid --theme-attr "${attr}". Expected a data-* attribute name such as "data-skin".`);
  }
  if (attr === 'data-theme') {
    throw new Error('--theme-attr cannot be "data-theme" (reserved for light/dark color mode); use "data-skin" or another data-* attribute.');
  }
  return attr;
}
const VALID_MODES = new Set(['persuade', 'operate', 'read']);
const REQUIRED_COLORS = ['bg', 'surface', 'ink', 'accent'];
const REQUIRED_TYPOGRAPHY = ['display', 'body'];
const COLOR_PATTERN = /^(?:oklch|oklab|lab|lch|rgb|rgba|hsl|hsla|color)\([^)]+\)$|^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

const MODE_PRESETS = {
  persuade: {
    dials: { variance: 7, motion: 6, density: 3 },
    colors: {
      bg: 'oklch(0.985 0.003 260)',
      surface: 'oklch(0.955 0.005 260)',
      'surface-raised': 'oklch(1 0 0)',
      'surface-recessed': 'oklch(0.925 0.006 260)',
      border: 'oklch(0.88 0.006 260)',
      ink: 'oklch(0.15 0.01 260)',
      'ink-muted': 'oklch(0.45 0.012 260)',
      accent: 'oklch(0.56 0.17 165)',
      'accent-ink': 'oklch(0.99 0.002 165)',
      danger: 'oklch(0.57 0.2 25)',
      success: 'oklch(0.56 0.14 150)',
    },
    dark: {
      bg: 'oklch(0.13 0.008 260)',
      surface: 'oklch(0.18 0.01 260)',
      'surface-raised': 'oklch(0.23 0.012 260)',
      'surface-recessed': 'oklch(0.105 0.008 260)',
      border: 'oklch(0.3 0.012 260)',
      ink: 'oklch(0.96 0.004 260)',
      'ink-muted': 'oklch(0.71 0.01 260)',
      accent: 'oklch(0.76 0.15 165)',
      'accent-ink': 'oklch(0.14 0.012 165)',
    },
    typography: {
      display: "'Space Grotesk', 'PingFang SC', 'Noto Sans SC', sans-serif",
      body: "'DM Sans', 'PingFang SC', 'Noto Sans SC', sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
      'base-size': '16px',
      'line-height': 1.6,
    },
    radius: { sm: '8px', md: '14px', lg: '20px' },
    motion: { fast: '160ms', base: '260ms', ease: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  },
  operate: {
    dials: { variance: 3, motion: 2, density: 8 },
    colors: {
      bg: 'oklch(0.985 0.004 240)',
      surface: 'oklch(0.96 0.006 240)',
      'surface-raised': 'oklch(1 0 0)',
      'surface-recessed': 'oklch(0.935 0.007 240)',
      border: 'oklch(0.89 0.008 240)',
      ink: 'oklch(0.18 0.015 240)',
      'ink-muted': 'oklch(0.46 0.015 240)',
      accent: 'oklch(0.54 0.16 250)',
      'accent-ink': 'oklch(0.99 0.002 250)',
      danger: 'oklch(0.57 0.2 25)',
      success: 'oklch(0.56 0.14 150)',
    },
    dark: {
      bg: 'oklch(0.16 0.012 245)',
      surface: 'oklch(0.2 0.014 245)',
      'surface-raised': 'oklch(0.24 0.015 245)',
      'surface-recessed': 'oklch(0.135 0.011 245)',
      border: 'oklch(0.32 0.014 245)',
      ink: 'oklch(0.95 0.006 245)',
      'ink-muted': 'oklch(0.7 0.012 245)',
      accent: 'oklch(0.68 0.15 250)',
      'accent-ink': 'oklch(0.14 0.015 250)',
    },
    typography: {
      display: "'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif",
      body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
      'base-size': '15px',
      'line-height': 1.5,
    },
    radius: { sm: '6px', md: '10px', lg: '14px' },
    motion: { fast: '120ms', base: '180ms', ease: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
  },
  read: {
    dials: { variance: 4, motion: 1, density: 5 },
    colors: {
      bg: 'oklch(0.98 0.008 85)',
      surface: 'oklch(0.95 0.01 85)',
      'surface-raised': 'oklch(0.995 0.004 85)',
      'surface-recessed': 'oklch(0.925 0.011 85)',
      border: 'oklch(0.87 0.012 80)',
      ink: 'oklch(0.2 0.012 60)',
      'ink-muted': 'oklch(0.47 0.012 65)',
      accent: 'oklch(0.48 0.13 30)',
      'accent-ink': 'oklch(0.99 0.004 85)',
      danger: 'oklch(0.55 0.19 25)',
      success: 'oklch(0.52 0.13 150)',
    },
    dark: {
      bg: 'oklch(0.17 0.008 65)',
      surface: 'oklch(0.21 0.01 65)',
      'surface-raised': 'oklch(0.25 0.01 65)',
      'surface-recessed': 'oklch(0.145 0.008 65)',
      border: 'oklch(0.32 0.01 65)',
      ink: 'oklch(0.93 0.008 85)',
      'ink-muted': 'oklch(0.7 0.01 75)',
      accent: 'oklch(0.72 0.13 42)',
      'accent-ink': 'oklch(0.15 0.008 65)',
    },
    typography: {
      display: "'Fraunces', 'Songti SC', 'Noto Serif SC', serif",
      body: "'Source Sans 3', 'PingFang SC', 'Noto Sans SC', sans-serif",
      mono: "'IBM Plex Mono', ui-monospace, monospace",
      'base-size': '17px',
      'line-height': 1.7,
    },
    radius: { sm: '4px', md: '8px', lg: '12px' },
    motion: { fast: '140ms', base: '200ms', ease: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  },
};

function stripInlineComment(raw) {
  let quote = null;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      if (ch === '\\' && quote === '"') { i++; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '#' && (i === 0 || /\s/.test(raw[i - 1]))) {
      return raw.slice(0, i).trimEnd();
    }
  }
  return raw.trimEnd();
}

function splitTopLevel(text, delimiter) {
  const parts = [];
  let current = '';
  let quote = null;
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      current += ch;
      if (ch === '\\' && quote === '"') {
        if (i + 1 < text.length) current += text[++i];
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; current += ch; continue; }
    if (ch === '{' || ch === '[' || ch === '(') { depth++; current += ch; continue; }
    if (ch === '}' || ch === ']' || ch === ')') { depth = Math.max(0, depth - 1); current += ch; continue; }
    if (ch === delimiter && depth === 0) {
      parts.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim() !== '') parts.push(current.trim());
  return parts;
}

function parseScalar(raw) {
  const value = stripInlineComment(raw).trim();
  if (value === '' || value === 'null' || value === '~') return null;
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (/^-?\d+(?:\.\d+)?$/.test(value)) return Number(value);
  if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) {
    return value.slice(1, -1).replace(/\\(["\\nrt])/g, (_, esc) => (
      esc === 'n' ? '\n' : esc === 'r' ? '\r' : esc === 't' ? '\t' : esc
    ));
  }
  if (value.startsWith("'") && value.endsWith("'") && value.length >= 2) {
    return value.slice(1, -1).replace(/''/g, "'");
  }
  if (value.startsWith('{') && value.endsWith('}')) {
    const inner = value.slice(1, -1).trim();
    const obj = {};
    if (!inner) return obj;
    for (const pair of splitTopLevel(inner, ',')) {
      const colon = pair.indexOf(':');
      if (colon === -1) throw new Error(`Invalid inline mapping entry: ${pair}`);
      const k = pair.slice(0, colon).trim().replace(/^['"]|['"]$/g, '');
      const v = pair.slice(colon + 1).trim();
      if (Object.hasOwn(obj, k)) throw new Error(`Duplicate key in inline mapping: ${k}`);
      obj[k] = parseScalar(v);
    }
    return obj;
  }
  if (value.startsWith('[') && value.endsWith(']')) {
    const inner = value.slice(1, -1).trim();
    if (!inner) return [];
    return splitTopLevel(inner, ',').map((item) => parseScalar(item));
  }
  return value;
}

export function parseSimpleYaml(yamlText) {
  const lines = yamlText.replace(/\r\n/g, '\n').split('\n');
  const root = {};
  let currentSection = null;
  let currentType = null; // 'map' | 'list'

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const indent = raw.match(/^[ \t]*/)[0].length;
    if (raw.slice(0, indent).includes('\t')) {
      throw new Error(`YAML line ${lineNo}: tabs are not allowed for indentation`);
    }

    if (indent === 0) {
      const colon = raw.indexOf(':');
      if (colon === -1) throw new Error(`YAML line ${lineNo}: expected "key: value"`);
      const key = raw.slice(0, colon).trim().replace(/^['"]|['"]$/g, '');
      const rest = stripInlineComment(raw.slice(colon + 1)).trim();
      if (!key) throw new Error(`YAML line ${lineNo}: empty key`);
      if (Object.hasOwn(root, key)) throw new Error(`YAML line ${lineNo}: duplicate key "${key}"`);
      if (rest === '') {
        root[key] = {};
        currentSection = key;
        currentType = null;
      } else {
        root[key] = parseScalar(rest);
        currentSection = null;
        currentType = null;
      }
      continue;
    }

    if (!currentSection) {
      throw new Error(`YAML line ${lineNo}: unexpected indentation without parent key`);
    }

    if (trimmed.startsWith('- ')) {
      if (currentType === 'map') {
        throw new Error(`YAML line ${lineNo}: cannot mix list items into map "${currentSection}"`);
      }
      if (currentType === null) {
        root[currentSection] = [];
        currentType = 'list';
      }
      root[currentSection].push(parseScalar(trimmed.slice(2)));
      continue;
    }

    if (currentType === 'list') {
      throw new Error(`YAML line ${lineNo}: cannot mix key-value entries into list "${currentSection}"`);
    }
    currentType = 'map';
    const colon = trimmed.indexOf(':');
    if (colon === -1) throw new Error(`YAML line ${lineNo}: expected nested "key: value"`);
    const subKey = trimmed.slice(0, colon).trim().replace(/^['"]|['"]$/g, '');
    const subRest = stripInlineComment(trimmed.slice(colon + 1)).trim();
    if (Object.hasOwn(root[currentSection], subKey)) {
      throw new Error(`YAML line ${lineNo}: duplicate key "${currentSection}.${subKey}"`);
    }
    root[currentSection][subKey] = parseScalar(subRest);
  }

  return root;
}

export function parseDesignMd(text) {
  const normalized = text.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n([\s\S]*))?$/);
  if (!match) {
    throw new Error('Missing YAML frontmatter delimited by --- at the top of DESIGN.md');
  }
  const data = parseSimpleYaml(match[1]);
  const body = (match[2] ?? '').trim();
  return { data, body };
}

export function mergeDesign(base, override) {
  const merged = structuredClone(base);
  for (const [key, value] of Object.entries(override)) {
    if (value && typeof value === 'object' && !Array.isArray(value) &&
        merged[key] && typeof merged[key] === 'object' && !Array.isArray(merged[key])) {
      merged[key] = { ...merged[key], ...value };
    } else {
      merged[key] = structuredClone(value);
    }
  }
  return merged;
}

export function validateDesign(data, body = '') {
  const errors = [];
  const warnings = [];

  if (data.schema !== 'plasticine-design/v1') {
    errors.push(`schema must be "plasticine-design/v1" (got ${JSON.stringify(data.schema)})`);
  }
  if (!VALID_MODES.has(data.mode)) {
    errors.push(`mode must be one of persuade, operate, read (got ${JSON.stringify(data.mode)})`);
  }

  const dials = data.dials;
  if (!dials || typeof dials !== 'object' || Array.isArray(dials)) {
    errors.push('dials must be an object with variance, motion, and density (1-10)');
  } else {
    for (const dial of ['variance', 'motion', 'density']) {
      const v = dials[dial];
      if (!Number.isInteger(v) || v < 1 || v > 10) {
        errors.push(`dials.${dial} must be an integer between 1 and 10 (got ${JSON.stringify(v)})`);
      }
    }
    if (data.mode === 'operate') {
      if (Number.isInteger(dials.motion) && dials.motion > 5) {
        warnings.push(`operate mode usually keeps dials.motion <= 5 (got ${dials.motion})`);
      }
      if (Number.isInteger(dials.density) && dials.density < 5) {
        warnings.push(`operate mode usually keeps dials.density >= 5 (got ${dials.density})`);
      }
    }
    if (data.mode === 'read' && Number.isInteger(dials.motion) && dials.motion > 4) {
      warnings.push(`read mode usually keeps dials.motion <= 4 (got ${dials.motion})`);
    }
    if (data.mode === 'persuade' && Number.isInteger(dials.density) && dials.density > 7) {
      warnings.push(`persuade mode usually keeps dials.density <= 7 for breathing room (got ${dials.density})`);
    }
  }

  for (const paletteName of ['colors', 'dark']) {
    const palette = data[paletteName];
    if (paletteName === 'dark' && palette === undefined) continue;
    if (!palette || typeof palette !== 'object' || Array.isArray(palette)) {
      errors.push(`${paletteName} must be a key-value map of semantic color tokens`);
      continue;
    }
    if (paletteName === 'colors') {
      for (const req of REQUIRED_COLORS) {
        if (!palette[req]) errors.push(`colors.${req} is required`);
      }
    }
    for (const [token, val] of Object.entries(palette)) {
      if (typeof val !== 'string' || !COLOR_PATTERN.test(val.trim())) {
        errors.push(`${paletteName}.${token} is not a valid CSS color: ${JSON.stringify(val)}`);
      } else if (!val.trim().startsWith('oklch(')) {
        warnings.push(`${paletteName}.${token} uses "${val}"; prefer oklch() for perceptual consistency`);
      }
    }
  }

  const typo = data.typography;
  if (!typo || typeof typo !== 'object' || Array.isArray(typo)) {
    errors.push('typography must be an object with display and body font stacks');
  } else {
    for (const req of REQUIRED_TYPOGRAPHY) {
      if (typeof typo[req] !== 'string' || !typo[req].trim()) {
        errors.push(`typography.${req} is required`);
      }
    }
  }

  if (data.allow !== undefined && (!Array.isArray(data.allow) || !data.allow.every((x) => typeof x === 'string'))) {
    errors.push('allow must be a list of lint rule IDs');
  }

  if (!body || body.trim().length < 20) {
    warnings.push('Markdown body is short or empty; document Visual North Star and anti-slop redlines below frontmatter');
  }

  return { valid: errors.length === 0, errors, warnings };
}

function spacingScale(density = 5) {
  if (density <= 3) {
    return { unit: '8px', '1': '8px', '2': '16px', '3': '24px', '4': '40px', '5': '64px', '6': '96px' };
  }
  if (density >= 7) {
    return { unit: '4px', '1': '4px', '2': '8px', '3': '12px', '4': '16px', '5': '24px', '6': '32px' };
  }
  return { unit: '6px', '1': '6px', '2': '12px', '3': '18px', '4': '28px', '5': '44px', '6': '64px' };
}

function buildCssTokenLines(data) {
  const lines = [];
  for (const [k, v] of Object.entries(data.colors ?? {})) {
    lines.push(`  --pd-color-${k}: ${v};`);
  }
  if (data.typography?.display) lines.push(`  --pd-font-display: ${data.typography.display};`);
  if (data.typography?.body) lines.push(`  --pd-font-body: ${data.typography.body};`);
  if (data.typography?.mono) lines.push(`  --pd-font-mono: ${data.typography.mono};`);
  if (data.typography?.['base-size']) lines.push(`  --pd-text-base: ${data.typography['base-size']};`);
  if (data.typography?.['line-height']) lines.push(`  --pd-leading-base: ${data.typography['line-height']};`);
  for (const [k, v] of Object.entries(data.radius ?? {})) {
    lines.push(`  --pd-radius-${k}: ${v};`);
  }
  const space = spacingScale(data.dials?.density ?? 5);
  for (const [k, v] of Object.entries(space)) {
    lines.push(`  --pd-space-${k}: ${v};`);
  }
  for (const [k, v] of Object.entries(data.motion ?? {})) {
    lines.push(`  --pd-motion-${k}: ${v};`);
  }
  if (data.dials) {
    lines.push(`  --pd-dial-variance: ${data.dials.variance};`);
    lines.push(`  --pd-dial-motion: ${data.dials.motion};`);
    lines.push(`  --pd-dial-density: ${data.dials.density};`);
  }
  return lines;
}

export function exportCss(data, options = {}) {
  const lines = [
    '/* Generated by plasticine-design (design-tokens.mjs) from DESIGN.md */',
    ':root {',
    ...buildCssTokenLines(data),
    '}',
  ];

  if (data.dark && Object.keys(data.dark).length > 0) {
    const darkEntries = Object.entries(data.dark).map(([k, v]) => `  --pd-color-${k}: ${v};`);
    lines.push('', '[data-theme="dark"] {', ...darkEntries, '}');
    lines.push('', '@media (prefers-color-scheme: dark) {', '  :root:not([data-theme="light"]) {');
    for (const entry of darkEntries) lines.push(`  ${entry}`);
    lines.push('  }', '}');
  }

  const themes = options.themes ?? [];
  if (themes.length > 0) {
    const themeAttr = validateThemeAttr(options.themeAttr ?? 'data-skin');
    for (const theme of themes) {
      if (!PRESET_SLUG_RE.test(theme.slug)) {
        throw new Error(`Invalid theme slug "${theme.slug}". Expected lowercase kebab-case.`);
      }
      lines.push('', `/* Theme: ${theme.slug} */`);
      lines.push(
        `:root[${themeAttr}="${theme.slug}"],`,
        `[${themeAttr}="${theme.slug}"] {`,
        ...buildCssTokenLines(theme.data),
        '}',
      );
      if (theme.data.dark && Object.keys(theme.data.dark).length > 0) {
        const darkEntries = Object.entries(theme.data.dark).map(([k, v]) => `  --pd-color-${k}: ${v};`);
        lines.push(
          '',
          `:root[${themeAttr}="${theme.slug}"][data-theme="dark"],`,
          `[data-theme="dark"] [${themeAttr}="${theme.slug}"],`,
          `[${themeAttr}="${theme.slug}"][data-theme="dark"] {`,
          ...darkEntries,
          '}',
        );
        lines.push(
          '',
          '@media (prefers-color-scheme: dark) {',
          `  :root[${themeAttr}="${theme.slug}"]:not([data-theme="light"]),`,
          `  :root:not([data-theme="light"]) [${themeAttr}="${theme.slug}"]:not([data-theme="light"]) {`,
          ...darkEntries.map((entry) => `  ${entry}`),
          '  }',
          '}',
        );
      }
    }
  }

  lines.push('');
  return lines.join('\n');
}

function buildDtcgObject(data) {
  const space = spacingScale(data.dials?.density ?? 5);
  const out = {
    $description: `${data.name ?? 'Project'} design tokens (mode: ${data.mode})`,
    color: {},
    typography: {},
    radius: {},
    spacing: {},
    motion: {},
    dials: {
      variance: { $value: data.dials?.variance, $type: 'number' },
      motion: { $value: data.dials?.motion, $type: 'number' },
      density: { $value: data.dials?.density, $type: 'number' },
    },
  };
  for (const [k, v] of Object.entries(data.colors ?? {})) {
    out.color[k] = { $value: v, $type: 'color' };
  }
  if (data.dark && Object.keys(data.dark).length > 0) {
    out.colorDark = {};
    for (const [k, v] of Object.entries(data.dark)) {
      out.colorDark[k] = { $value: v, $type: 'color' };
    }
  }
  for (const [k, v] of Object.entries(data.typography ?? {})) {
    const type = k === 'base-size' ? 'dimension' : k === 'line-height' ? 'number' : 'fontFamily';
    out.typography[k] = { $value: v, $type: type };
  }
  for (const [k, v] of Object.entries(data.radius ?? {})) {
    out.radius[k] = { $value: v, $type: 'dimension' };
  }
  for (const [k, v] of Object.entries(space)) {
    out.spacing[k] = { $value: v, $type: 'dimension' };
  }
  for (const [k, v] of Object.entries(data.motion ?? {})) {
    const type = k === 'ease' ? 'cubicBezier' : 'duration';
    out.motion[k] = { $value: v, $type: type };
  }
  return out;
}

export function exportDtcg(data, options = {}) {
  const out = buildDtcgObject(data);
  const themes = options.themes ?? [];
  if (themes.length > 0) {
    out.themes = {};
    for (const theme of themes) {
      out.themes[theme.slug] = buildDtcgObject(theme.data);
    }
  }
  return `${JSON.stringify(out, null, 2)}\n`;
}

function formatYamlValue(value) {
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return JSON.stringify(String(value));
}

function renderPresetYaml(mode, name) {
  const preset = MODE_PRESETS[mode];
  const lines = [
    '---',
    'schema: plasticine-design/v1',
    `name: ${formatYamlValue(name)}`,
    `mode: ${mode}`,
    'dials:',
    `  variance: ${preset.dials.variance}`,
    `  motion: ${preset.dials.motion}`,
    `  density: ${preset.dials.density}`,
    'colors:',
    ...Object.entries(preset.colors).map(([k, v]) => `  ${k}: ${formatYamlValue(v)}`),
    'dark:',
    ...Object.entries(preset.dark).map(([k, v]) => `  ${k}: ${formatYamlValue(v)}`),
    'typography:',
    ...Object.entries(preset.typography).map(([k, v]) => `  ${k}: ${formatYamlValue(v)}`),
    'radius:',
    ...Object.entries(preset.radius).map(([k, v]) => `  ${k}: ${formatYamlValue(v)}`),
    'motion:',
    ...Object.entries(preset.motion).map(([k, v]) => `  ${k}: ${formatYamlValue(v)}`),
    '---',
  ];
  return lines.join('\n');
}

export async function listPresets() {
  let entries;
  try {
    entries = await readdir(presetsDir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  const items = [];
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const slug = basename(entry.name, '.md');
    if (!PRESET_SLUG_RE.test(slug)) continue;
    const fullPath = join(presetsDir, entry.name);
    const { data } = parseDesignMd(await readFile(fullPath, 'utf8'));
    items.push({
      slug,
      name: data.name ?? slug,
      mode: data.mode,
      dials: data.dials,
      path: fullPath,
    });
  }
  return items.sort((a, b) => a.slug.localeCompare(b.slug));
}

function replaceFrontmatterName(rawText, name) {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n([\s\S]*))?$/);
  if (!match) return rawText;
  const fmLines = match[1].split('\n');
  const nameLine = `name: ${formatYamlValue(name)}`;
  const idx = fmLines.findIndex((line) => /^name\s*:/.test(line));
  if (idx !== -1) {
    fmLines[idx] = nameLine;
  } else {
    const schemaIdx = fmLines.findIndex((line) => /^schema\s*:/.test(line));
    fmLines.splice(schemaIdx === -1 ? 0 : schemaIdx + 1, 0, nameLine);
  }
  const rest = match[2] ?? '';
  return `---\n${fmLines.join('\n')}\n---\n${rest}`;
}

export async function initDesignMd({ mode = null, preset = null, name = null, outPath = 'DESIGN.md', force = false } = {}) {
  if (preset && mode) {
    throw new Error('Cannot combine --preset and --mode; a preset defines its own mode.');
  }
  const target = resolve(outPath);
  try {
    const stat = await lstat(target);
    if (stat.isSymbolicLink()) throw new Error(`Refusing to overwrite symlinked target: ${outPath}`);
    if (!force) throw new Error(`File already exists: ${outPath}. Pass --force only with explicit user approval.`);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  if (preset) {
    if (!PRESET_SLUG_RE.test(preset)) {
      throw new Error(`Invalid --preset "${preset}". Expected lowercase kebab-case slug.`);
    }
    const presetPath = join(presetsDir, `${preset}.md`);
    let rawPreset;
    try {
      rawPreset = await readFile(presetPath, 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') {
        const available = (await listPresets()).map((p) => p.slug);
        throw new Error(`Unknown preset "${preset}". Available presets: ${available.join(', ') || '(none)'}`);
      }
      throw error;
    }
    const parsed = parseDesignMd(rawPreset);
    const report = validateDesign(parsed.data, parsed.body);
    if (!report.valid) {
      throw new Error(`Invalid preset "${preset}":\n- ${report.errors.join('\n- ')}`);
    }
    const hasCustomName = typeof name === 'string' && name.trim().length > 0;
    const finalName = hasCustomName ? name.trim() : (parsed.data.name ?? preset);
    const content = hasCustomName ? replaceFrontmatterName(rawPreset, finalName) : rawPreset;
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content.endsWith('\n') ? content : `${content}\n`, 'utf8');
    return { path: target, mode: parsed.data.mode, name: finalName, preset };
  }

  const effectiveMode = mode ?? 'operate';
  if (!VALID_MODES.has(effectiveMode)) {
    throw new Error(`Invalid --mode "${effectiveMode}". Expected persuade, operate, or read.`);
  }
  const effectiveName = typeof name === 'string' && name.trim().length > 0 ? name.trim() : 'Project Name';
  const template = await readFile(join(skillRoot, 'templates/DESIGN.template.md'), 'utf8');
  const { body } = parseDesignMd(template);
  const content = `${renderPresetYaml(effectiveMode, effectiveName)}\n\n${body}\n`;
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content, 'utf8');
  return { path: target, mode: effectiveMode, name: effectiveName };
}

export async function loadDesign(designPath, pageOverridePath = null) {
  const baseText = await readFile(resolve(designPath), 'utf8');
  const parsed = parseDesignMd(baseText);
  if (!pageOverridePath) return parsed;
  const pageText = await readFile(resolve(pageOverridePath), 'utf8');
  const pageParsed = parseDesignMd(pageText);
  return {
    data: mergeDesign(parsed.data, pageParsed.data),
    body: [parsed.body, pageParsed.body].filter(Boolean).join('\n\n'),
  };
}

export async function loadThemesDir(baseData, baseBody, themesDir) {
  const dirPath = resolve(themesDir);
  let entries;
  try {
    entries = await readdir(dirPath, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error(`Themes directory not found: ${themesDir}`);
    throw error;
  }
  const themes = [];
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const slug = basename(entry.name, '.md');
    if (!PRESET_SLUG_RE.test(slug)) {
      throw new Error(`Invalid theme filename "${entry.name}". Expected lowercase kebab-case "<slug>.md".`);
    }
    const fullPath = join(dirPath, entry.name);
    const parsed = parseDesignMd(await readFile(fullPath, 'utf8'));
    const data = mergeDesign(baseData, parsed.data);
    const body = [baseBody, parsed.body].filter(Boolean).join('\n\n');
    const report = validateDesign(data, body);
    themes.push({ slug, data, body, report, path: fullPath });
  }
  return themes.sort((a, b) => a.slug.localeCompare(b.slug));
}

function usage() {
  return [
    'Usage:',
    '  node design-tokens.mjs presets [--json]',
    '  node design-tokens.mjs init [--mode persuade|operate|read | --preset <slug>] [--name "App"] [--out DESIGN.md] [--force]',
    '  node design-tokens.mjs validate <DESIGN.md> [--page <override.md>] [--themes-dir <dir>] [--json]',
    '  node design-tokens.mjs export <DESIGN.md> --format css|dtcg [--page <override.md>] [--themes-dir <dir>] [--theme-attr data-skin] [--out <file>]',
  ].join('\n');
}

async function runCli(argv) {
  const [command, ...rest] = argv;
  if (!command || command === '--help' || command === '-h') {
    console.log(usage());
    return;
  }

  if (command === 'presets') {
    let asJson = false;
    for (const arg of rest) {
      if (arg === '--json') asJson = true;
      else throw new Error(`Unknown option: ${arg}`);
    }
    const items = (await listPresets()).map(({ slug, name, mode, dials }) => ({ slug, name, mode, dials }));
    if (asJson) {
      console.log(JSON.stringify(items, null, 2));
    } else if (items.length === 0) {
      console.log('(no presets found)');
    } else {
      for (const p of items) {
        const dials = p.dials ? `${p.dials.variance}/${p.dials.motion}/${p.dials.density}` : '-';
        console.log(`${p.slug}  [${p.mode}]  ${dials}  ${p.name}`);
      }
    }
    return;
  }

  if (command === 'init') {
    let mode = null;
    let preset = null;
    let name = null;
    let outPath = 'DESIGN.md';
    let force = false;
    for (let i = 0; i < rest.length; i++) {
      if (rest[i] === '--mode') mode = rest[++i];
      else if (rest[i] === '--preset') preset = rest[++i];
      else if (rest[i] === '--name') name = rest[++i];
      else if (rest[i] === '--out') outPath = rest[++i];
      else if (rest[i] === '--force') force = true;
      else throw new Error(`Unknown option: ${rest[i]}`);
    }
    const result = await initDesignMd({ mode, preset, name, outPath, force });
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (command === 'validate' || command === 'export') {
    let designPath = null;
    let pagePath = null;
    let themesDir = null;
    let themeAttr = 'data-skin';
    let format = 'css';
    let outPath = null;
    let asJson = false;
    for (let i = 0; i < rest.length; i++) {
      const arg = rest[i];
      if (arg === '--page') pagePath = rest[++i];
      else if (arg === '--themes-dir') themesDir = rest[++i];
      else if (arg === '--theme-attr') themeAttr = rest[++i];
      else if (arg === '--format') format = rest[++i];
      else if (arg === '--out') outPath = rest[++i];
      else if (arg === '--json') asJson = true;
      else if (!arg.startsWith('-') && !designPath) designPath = arg;
      else throw new Error(`Unknown option: ${arg}`);
    }
    if (!designPath) throw new Error(`${command} requires a path to DESIGN.md`);

    const { data, body } = await loadDesign(designPath, pagePath);
    const report = validateDesign(data, body);
    const themes = themesDir ? await loadThemesDir(data, body, themesDir) : [];

    if (command === 'validate') {
      const allValid = report.valid && themes.every((t) => t.report.valid);
      if (asJson) {
        const out = themesDir
          ? { ...report, valid: allValid, themes: themes.map(({ slug, report: r }) => ({ slug, ...r })) }
          : report;
        console.log(JSON.stringify(out, null, 2));
      } else {
        if (report.valid) console.log(`OK: ${designPath} (${data.mode}, dials ${data.dials.variance}/${data.dials.motion}/${data.dials.density})`);
        for (const err of report.errors) console.error(`ERROR: ${err}`);
        for (const warn of report.warnings) console.warn(`WARN: ${warn}`);
        for (const t of themes) {
          if (t.report.valid) console.log(`OK theme "${t.slug}": ${t.data.mode} (${t.data.dials.variance}/${t.data.dials.motion}/${t.data.dials.density})`);
          for (const err of t.report.errors) console.error(`ERROR [${t.slug}]: ${err}`);
          for (const warn of t.report.warnings) console.warn(`WARN [${t.slug}]: ${warn}`);
        }
      }
      if (!allValid) process.exitCode = 1;
      return;
    }

    if (!report.valid) {
      throw new Error(`Cannot export invalid DESIGN.md:\n- ${report.errors.join('\n- ')}`);
    }
    const invalidThemes = themes.filter((t) => !t.report.valid);
    if (invalidThemes.length > 0) {
      const details = invalidThemes.map((t) => `[${t.slug}] ${t.report.errors.join('; ')}`).join('\n- ');
      throw new Error(`Cannot export invalid theme(s):\n- ${details}`);
    }
    validateThemeAttr(themeAttr);
    if (format !== 'css' && format !== 'dtcg') {
      throw new Error(`Invalid --format "${format}". Expected css or dtcg.`);
    }
    const output = format === 'css'
      ? exportCss(data, { themes, themeAttr })
      : exportDtcg(data, { themes });
    if (outPath) {
      const target = resolve(outPath);
      try {
        if ((await lstat(target)).isSymbolicLink()) {
          throw new Error(`Refusing to overwrite symlinked output: ${outPath}`);
        }
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, output, 'utf8');
      console.log(JSON.stringify({ written: target, format }, null, 2));
    } else {
      process.stdout.write(output);
    }
    return;
  }

  throw new Error(`Unknown command: ${command}\n${usage()}`);
}

if (process.argv[1] && await realpath(process.argv[1]) === await realpath(fileURLToPath(import.meta.url))) {
  try {
    await runCli(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
