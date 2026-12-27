#!/usr/bin/env node
// 扫描 site/public/designs/*/DESIGN.md，校验设计契约与画廊元数据，并生成 site/src/generated/designs.json。
// 零外部依赖；要求 Node.js 22+。
import { mkdir, readdir, readFile, realpath, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseDesignMd,
  validateDesign,
} from '../skills/design/plasticine-design/scripts/design-tokens.mjs';

const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));
const DEFAULT_DESIGNS_DIR = join(rootDir, 'site/public/designs');
const DEFAULT_OUTPUT_PATH = join(rootDir, 'site/src/generated/designs.json');

export const CATEGORIES = [
  {
    id: 'editorial-print',
    label: '纸感编辑',
    en: 'editorial print',
    desc: '纸张底色 + 大号衬线标题 + 单一印刷色点缀，像翻一本排版考究的刊物。',
  },
  {
    id: 'playful-craft',
    label: '手作糖果',
    en: 'playful craft',
    desc: '贴纸、吉祥物、手绘线条和糖果粉彩色，把产品做成摸得到的小物件。',
  },
  {
    id: 'quiet-minimal',
    label: '克制极简',
    en: 'quiet minimal',
    desc: '几乎无彩，靠字号、留白和细线建立层级，工具感与安静感优先。',
  },
  {
    id: 'tactile-workspace',
    label: '质感工具台',
    en: 'tactile workspace',
    desc: '暖调材质、明暗双态与精致微交互，让高频工作界面保持手感与温度。',
  },
  {
    id: 'dark-observatory',
    label: '深色观测台',
    en: 'dark observatory',
    desc: '近黑夜空或深海底色配克制发光信号，专注数据监测与低光环境。',
  },
];

const CATEGORY_ORDER = new Map(CATEGORIES.map((c, index) => [c.id, index]));
const VALID_THEMES = new Set(['light', 'dark', 'dual']);
const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const FORBIDDEN_SOURCE_PATTERNS = [
  /styles\.refero\.design/i,
];

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

async function pathExists(target) {
  try {
    return await stat(target);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

export async function collectDesigns(designsDir = DEFAULT_DESIGNS_DIR) {
  const dirStat = await pathExists(designsDir);
  if (!dirStat) {
    return {
      designs: [],
      errors: [],
      warnings: [],
      scanned: 0,
      missingDir: true,
    };
  }
  if (!dirStat.isDirectory()) {
    return {
      designs: [],
      errors: [`Designs path is not a directory: ${designsDir}`],
      warnings: [],
      scanned: 0,
      missingDir: false,
    };
  }

  const entries = await readdir(designsDir, { withFileTypes: true });
  const subdirs = entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));

  const designs = [];
  const errors = [];
  const warnings = [];

  for (const entry of subdirs) {
    const slug = entry.name;
    const slugDir = join(designsDir, slug);
    const designPath = join(slugDir, 'DESIGN.md');
    const demoPath = join(slugDir, 'demo/index.html');
    const designErrors = [];

    const designStat = await pathExists(designPath);
    if (!designStat || !designStat.isFile()) {
      errors.push(`[${slug}] 缺少 DESIGN.md`);
      continue;
    }

    const demoStat = await pathExists(demoPath);
    if (!demoStat || !demoStat.isFile()) {
      designErrors.push(`缺少 demo/index.html`);
    }

    const rawText = await readFile(designPath, 'utf8');
    if (FORBIDDEN_SOURCE_PATTERNS.some((pattern) => pattern.test(rawText))) {
      designErrors.push('正文或 YAML 包含禁止的外部来源域名引用');
    }

    let parsed;
    try {
      parsed = parseDesignMd(rawText);
    } catch (error) {
      designErrors.push(`DESIGN.md 解析失败: ${error.message}`);
      errors.push(...designErrors.map((msg) => `[${slug}] ${msg}`));
      continue;
    }

    const { data, body } = parsed;
    const report = validateDesign(data, body);
    if (!report.valid || report.errors.length > 0) {
      for (const err of report.errors) {
        designErrors.push(`design-tokens 校验失败: ${err}`);
      }
    }
    for (const warn of report.warnings) {
      warnings.push(`[${slug}] ${warn}`);
    }

    const gallery = data.gallery;
    if (!gallery || typeof gallery !== 'object' || Array.isArray(gallery)) {
      designErrors.push('缺少 gallery 元数据对象');
    } else {
      if (!CATEGORY_ORDER.has(gallery.category)) {
        const valid = CATEGORIES.map((c) => c.id).join(' | ');
        designErrors.push(`gallery.category 必须为 ${valid}（当前: ${JSON.stringify(gallery.category)}）`);
      }
      if (!VALID_THEMES.has(gallery.theme)) {
        designErrors.push(`gallery.theme 必须为 light | dark | dual（当前: ${JSON.stringify(gallery.theme)}）`);
      }
      if (
        !Array.isArray(gallery.swatches) ||
        gallery.swatches.length < 3 ||
        gallery.swatches.length > 6 ||
        !gallery.swatches.every((item) => typeof item === 'string' && HEX_COLOR_RE.test(item.trim()))
      ) {
        designErrors.push('gallery.swatches 必须是 3–6 个合法 hex 颜色数组');
      }
      for (const field of ['summary', 'tagline', 'fonts']) {
        if (!isNonEmptyString(gallery[field])) {
          designErrors.push(`gallery.${field} 必须为非空字符串`);
        }
      }
    }

    if (designErrors.length > 0) {
      errors.push(...designErrors.map((msg) => `[${slug}] ${msg}`));
      continue;
    }

    designs.push({
      slug,
      name: isNonEmptyString(data.name) ? data.name.trim() : slug,
      category: gallery.category,
      mode: data.mode,
      theme: gallery.theme,
      dials: {
        variance: data.dials.variance,
        motion: data.dials.motion,
        density: data.dials.density,
      },
      summary: gallery.summary.trim(),
      tagline: gallery.tagline.trim(),
      fonts: gallery.fonts.trim(),
      swatches: gallery.swatches.map((hex) => hex.trim()),
      designPath: `designs/${slug}/DESIGN.md`,
      demoPath: `designs/${slug}/demo/index.html`,
      posterPath: `previews/${slug}.webp`,
      videoPath: `previews/${slug}.mp4`,
    });
  }

  designs.sort((a, b) => {
    const orderDiff = CATEGORY_ORDER.get(a.category) - CATEGORY_ORDER.get(b.category);
    if (orderDiff !== 0) return orderDiff;
    return a.slug.localeCompare(b.slug, 'en');
  });

  return {
    designs,
    errors,
    warnings,
    scanned: subdirs.length,
    missingDir: false,
  };
}

function usage() {
  return [
    'Usage: node scripts/site-designs.mjs [--designs-dir <dir>] [--out <file>] [--check] [--no-write]',
  ].join('\n');
}

async function runCli(argv) {
  let designsDir = DEFAULT_DESIGNS_DIR;
  let outPath = DEFAULT_OUTPUT_PATH;
  let check = false;
  let noWrite = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(usage());
      return;
    }
    if (arg === '--designs-dir') designsDir = resolve(argv[++i]);
    else if (arg === '--out') outPath = resolve(argv[++i]);
    else if (arg === '--check') check = true;
    else if (arg === '--no-write') noWrite = true;
    else throw new Error(`Unknown option: ${arg}`);
  }

  const result = await collectDesigns(designsDir);
  const payload = {
    generatedAt: new Date().toISOString(),
    categories: CATEGORIES,
    designs: result.designs,
  };

  if (result.errors.length > 0) {
    for (const err of result.errors) console.error(`ERROR: ${err}`);
  }
  for (const warn of result.warnings) {
    console.warn(`WARN: ${warn}`);
  }

  if (result.errors.length === 0 && !noWrite) {
    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  }

  const byCategory = {};
  for (const cat of CATEGORIES) {
    byCategory[cat.id] = result.designs.filter((d) => d.category === cat.id).length;
  }

  console.log(
    JSON.stringify(
      {
        ok: result.errors.length === 0,
        check,
        wrote: result.errors.length === 0 && !noWrite,
        outPath: result.errors.length === 0 && !noWrite ? outPath : null,
        scanned: result.scanned,
        validCount: result.designs.length,
        errorCount: result.errors.length,
        warningCount: result.warnings.length,
        missingDesignsDir: result.missingDir,
        byCategory,
      },
      null,
      2,
    ),
  );

  if (result.errors.length > 0) {
    process.exitCode = 1;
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
