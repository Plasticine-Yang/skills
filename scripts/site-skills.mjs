#!/usr/bin/env node
// 扫描 .claude-plugin/marketplace.json 与 skills/**/SKILL.md，生成 site/src/generated/skills.json。
// 零外部依赖（仅复用仓库 devDependency yaml 解析 frontmatter）；要求 Node.js 22+。
import { mkdir, readdir, readFile, realpath, stat, writeFile } from 'node:fs/promises';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';

const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));
const DEFAULT_MARKETPLACE_PATH = join(rootDir, '.claude-plugin/marketplace.json');
const DEFAULT_PACKAGE_PATH = join(rootDir, 'package.json');
const DEFAULT_SITE_DIR = join(rootDir, 'site');
const DEFAULT_OUTPUT_PATH = join(rootDir, 'site/src/generated/skills.json');

function titleFromSlug(slug) {
  return String(slug)
    .split('-')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ');
}

function normalizeRepoUrl(rawUrl) {
  const value = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!value) return 'https://github.com/Plasticine-Yang/skills';
  return value.replace(/^git\+/, '').replace(/\.git$/, '').replace(/\/+$/, '');
}

function parseYaml(text, label) {
  const doc = parseDocument(text, { uniqueKeys: true });
  if (doc.errors.length > 0) {
    throw new Error(`${label}: ${doc.errors.map((err) => err.message).join('; ')}`);
  }
  return doc.toJS() ?? {};
}

async function pathExists(target) {
  try {
    return await stat(target);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

export async function collectSkills({
  marketplacePath = DEFAULT_MARKETPLACE_PATH,
  packagePath = DEFAULT_PACKAGE_PATH,
  siteDir = DEFAULT_SITE_DIR,
} = {}) {
  const marketplace = JSON.parse(await readFile(marketplacePath, 'utf8'));
  const pkg = JSON.parse(await readFile(packagePath, 'utf8'));
  const version = typeof pkg.version === 'string' ? pkg.version.trim() : '0.0.0';
  const repoUrl = normalizeRepoUrl(typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url);
  const errors = [];
  const groups = [];
  const skills = [];

  if (!Array.isArray(marketplace.plugins) || marketplace.plugins.length === 0) {
    errors.push('marketplace.json 缺少有效的 plugins 数组');
    return { version, repoUrl, groups, skills, errors };
  }

  for (const plugin of marketplace.plugins) {
    const groupId = String(plugin.name ?? '').trim();
    if (!groupId) {
      errors.push('存在缺少 name 的 plugin 分组');
      continue;
    }

    const baseDir = resolve(rootDir, plugin.source ?? './');
    if (baseDir !== rootDir && !baseDir.startsWith(`${rootDir}${sep}`)) {
      errors.push(`[${groupId}] source 越界: ${plugin.source}`);
      continue;
    }

    const pluginSkills = Array.isArray(plugin.skills) ? plugin.skills : [];
    const groupSkillNames = [];

    for (const relSkillPath of pluginSkills) {
      const skillDir = resolve(baseDir, relSkillPath);
      if (!skillDir.startsWith(`${rootDir}${sep}`)) {
        errors.push(`[${groupId}] skill 路径越界: ${relSkillPath}`);
        continue;
      }

      const skillMdPath = join(skillDir, 'SKILL.md');
      const skillMdStat = await pathExists(skillMdPath);
      if (!skillMdStat || !skillMdStat.isFile()) {
        errors.push(`[${groupId}] 缺少 SKILL.md: ${relSkillPath}`);
        continue;
      }

      const skillMdText = await readFile(skillMdPath, 'utf8');
      const fmMatch = skillMdText.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
      if (!fmMatch) {
        errors.push(`[${groupId}] SKILL.md 缺少 YAML frontmatter: ${relSkillPath}`);
        continue;
      }

      let metadata;
      try {
        metadata = parseYaml(fmMatch[1], relative(rootDir, skillMdPath));
      } catch (error) {
        errors.push(error.message);
        continue;
      }

      const name = typeof metadata.name === 'string' && metadata.name.trim()
        ? metadata.name.trim()
        : basename(skillDir);
      const description = typeof metadata.description === 'string' ? metadata.description.trim() : '';
      if (!description) {
        errors.push(`[${name}] SKILL.md 缺少 description`);
        continue;
      }

      let codexManualOnly = false;
      const openaiYamlPath = join(skillDir, 'agents/openai.yaml');
      const openaiYamlStat = await pathExists(openaiYamlPath);
      if (openaiYamlStat && openaiYamlStat.isFile()) {
        try {
          const agentCfg = parseYaml(await readFile(openaiYamlPath, 'utf8'), relative(rootDir, openaiYamlPath));
          codexManualOnly = agentCfg?.policy?.allow_implicit_invocation === false;
        } catch (error) {
          errors.push(error.message);
          continue;
        }
      }

      const scriptsDir = join(skillDir, 'scripts');
      const scriptsStat = await pathExists(scriptsDir);
      let scriptNames = [];
      if (scriptsStat && scriptsStat.isDirectory()) {
        const entries = await readdir(scriptsDir, { withFileTypes: true });
        scriptNames = entries
          .filter((entry) => entry.isFile() && entry.name.endsWith('.mjs'))
          .map((entry) => entry.name)
          .sort((a, b) => a.localeCompare(b, 'en'));
      }

      const refsDir = join(skillDir, 'references');
      const refsStat = await pathExists(refsDir);
      let referenceCount = 0;
      if (refsStat && refsStat.isDirectory()) {
        const entries = await readdir(refsDir, { withFileTypes: true });
        referenceCount = entries.filter((entry) => entry.isFile() && entry.name.endsWith('.md')).length;
      }

      const detailHtmlPath = join(siteDir, 'skills', name, 'index.html');
      const detailStat = await pathExists(detailHtmlPath);
      const detailPath = detailStat && detailStat.isFile() ? `skills/${name}/` : null;

      const repoSkillMdPath = relative(rootDir, skillMdPath).replace(/\\/g, '/');
      const manualOnly = metadata['disable-model-invocation'] === true || codexManualOnly;

      groupSkillNames.push(name);
      skills.push({
        name,
        group: groupId,
        groupLabel: titleFromSlug(groupId),
        description,
        manualOnly,
        claudeTrigger: manualOnly ? `/${name}` : name,
        codexTrigger: manualOnly ? `$${name}` : name,
        scripts: scriptNames,
        referenceCount,
        detailPath,
        sourceUrl: `${repoUrl}/blob/main/${repoSkillMdPath}`,
        installCommand: `npx skills@latest add Plasticine-Yang/skills --skill ${name}`,
      });
    }

    groups.push({
      id: groupId,
      label: titleFromSlug(groupId),
      description: typeof plugin.description === 'string' ? plugin.description.trim() : '',
      skillCount: groupSkillNames.length,
      skills: groupSkillNames,
    });
  }

  return { version, repoUrl, groups, skills, errors };
}

function usage() {
  return 'Usage: node scripts/site-skills.mjs [--out <file>] [--check] [--no-write]';
}

async function runCli(argv) {
  let outPath = DEFAULT_OUTPUT_PATH;
  let check = false;
  let noWrite = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(usage());
      return;
    }
    if (arg === '--out') outPath = resolve(argv[++i]);
    else if (arg === '--check') check = true;
    else if (arg === '--no-write') noWrite = true;
    else throw new Error(`Unknown option: ${arg}`);
  }

  const result = await collectSkills();
  const payload = {
    generatedAt: new Date().toISOString(),
    version: result.version,
    repoUrl: result.repoUrl,
    groups: result.groups,
    skills: result.skills,
  };

  if (result.errors.length > 0) {
    for (const err of result.errors) console.error(`ERROR: ${err}`);
  }

  if (result.errors.length === 0 && !noWrite) {
    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  }

  console.log(
    JSON.stringify(
      {
        ok: result.errors.length === 0,
        check,
        wrote: result.errors.length === 0 && !noWrite,
        outPath: result.errors.length === 0 && !noWrite ? outPath : null,
        version: result.version,
        groupCount: result.groups.length,
        skillCount: result.skills.length,
        errorCount: result.errors.length,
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
