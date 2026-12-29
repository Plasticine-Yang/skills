#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, basename, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const marketplace = JSON.parse(await readFile(join(root, '.claude-plugin/marketplace.json'), 'utf8'));
const names = new Set();
const declared = new Set();
const groups = new Set();
const rootLicensedSkills = new Set([
  'plasticine-design',
]);
const manualInvocationSkills = new Set([
  'plasticine-design',
]);
const plasticineByteBudgets = {
  files: {
    'SKILL.md': 9500,
    'references/anti-slop.md': 6000,
    'references/refine-modes.md': 4000,
    'references/design-md-spec.md': 6500,
    'references/ecosystem-stack.md': 4000,
    'references/explore-and-recreate.md': 4500,
    'references/media-prompts.md': 3000,
    'references/modern-web-a11y.md': 7000,
    'references/motion-choreography.md': 6500,
    'references/surface-and-dials.md': 7500,
    'references/copy-voice.md': 6500,
  },
  intents: {
    shape: {
      loads: ['SKILL.md', 'references/design-md-spec.md', 'references/surface-and-dials.md', 'references/motion-choreography.md', 'references/anti-slop.md'],
      max: 34000,
    },
    extract: {
      loads: ['SKILL.md', 'references/design-md-spec.md'],
      max: 16000,
    },
    recreate: {
      loads: ['SKILL.md', 'references/explore-and-recreate.md', 'references/design-md-spec.md', 'references/anti-slop.md'],
      max: 25500,
    },
    build: {
      loads: ['SKILL.md', 'references/anti-slop.md', 'references/modern-web-a11y.md'],
      max: 22000,
    },
    refine: {
      loads: ['SKILL.md', 'references/refine-modes.md', 'references/anti-slop.md'],
      max: 19000,
    },
    'refine-animate': {
      loads: ['SKILL.md', 'references/refine-modes.md', 'references/motion-choreography.md', 'references/anti-slop.md'],
      max: 25500,
    },
    audit: {
      loads: ['SKILL.md', 'references/modern-web-a11y.md', 'references/anti-slop.md'],
      max: 22000,
    },
    'build-copy': {
      loads: ['SKILL.md', 'references/anti-slop.md', 'references/modern-web-a11y.md', 'references/copy-voice.md'],
      max: 28000,
    },
    'refine-clarify': {
      loads: ['SKILL.md', 'references/refine-modes.md', 'references/copy-voice.md', 'references/anti-slop.md'],
      max: 26000,
    },
    'shape-copy': {
      loads: ['SKILL.md', 'references/design-md-spec.md', 'references/surface-and-dials.md', 'references/motion-choreography.md', 'references/anti-slop.md', 'references/copy-voice.md'],
      max: 40500,
    },
  },
};
let referenceCount = 0;

function insideRoot(path) {
  assert(path.startsWith(`${root}${sep}`), `Path escapes repository: ${path}`);
  return path;
}

function parseYaml(text, path) {
  const doc = parseDocument(text, { uniqueKeys: true });
  assert.equal(doc.errors.length, 0, `${path}: ${doc.errors.map((e) => e.message).join('; ')}`);
  return doc.toJS();
}

async function filesUnder(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    assert(!entry.isSymbolicLink(), `Unexpected symlink: ${relative(root, path)}`);
    if (entry.isDirectory()) files.push(...await filesUnder(path));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

assert(Array.isArray(marketplace.plugins) && marketplace.plugins.length > 0, 'No installation groups');
for (const plugin of marketplace.plugins) {
  assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(plugin.name), 'Invalid group name');
  assert(!groups.has(plugin.name), `Duplicate group: ${plugin.name}`);
  groups.add(plugin.name);
  assert(typeof plugin.source === 'string' && plugin.source.startsWith('./'), `${plugin.name}: source must be local`);
  assert(Array.isArray(plugin.skills) && plugin.skills.length > 0, `${plugin.name}: no skills declared`);
  const base = resolve(root, plugin.source);
  assert(base === root || base.startsWith(`${root}${sep}`), 'Group source escapes repository');
  for (const skillPath of plugin.skills) {
    assert(skillPath.startsWith('./'), `Invalid skill path: ${skillPath}`);
    const dir = insideRoot(resolve(base, skillPath));
    assert(!declared.has(dir), `Skill belongs to multiple groups: ${skillPath}`);
    declared.add(dir);
    const path = join(dir, 'SKILL.md');
    const text = await readFile(path, 'utf8');
    const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    assert(frontmatter, `${skillPath}: missing YAML frontmatter`);
    const metadata = parseYaml(frontmatter[1], relative(root, path));
    assert.equal(metadata.name, basename(dir), `${skillPath}: name must match directory`);
    assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(metadata.name), `${skillPath}: invalid name`);
    assert(typeof metadata.description === 'string' && metadata.description.trim(), `${skillPath}: missing description`);
    assert(!names.has(metadata.name), `Duplicate skill name: ${metadata.name}`);
    names.add(metadata.name);
    if (manualInvocationSkills.has(metadata.name)) {
      assert.equal(metadata['disable-model-invocation'], true, `${metadata.name} must be manually invoked`);
      const agentConfig = parseYaml(await readFile(join(dir, 'agents/openai.yaml'), 'utf8'), `${metadata.name}/agents/openai.yaml`);
      assert.equal(agentConfig.policy?.allow_implicit_invocation, false, `${metadata.name} must disable implicit invocation in Codex`);
    }
    if (metadata.name === 'plasticine-design') {
      const lineCount = text.replace(/\r\n/g, '\n').split('\n').length;
      assert(lineCount <= 160, `${metadata.name}: SKILL.md should stay thin (<= 160 lines, got ${lineCount})`);

      const measuredBytes = new Map();
      measuredBytes.set('SKILL.md', Buffer.byteLength(text, 'utf8'));
      for (const file of await filesUnder(join(dir, 'references'))) {
        if (!file.endsWith('.md')) continue;
        const rel = relative(dir, file).replace(/\\/g, '/');
        const content = await readFile(file, 'utf8');
        measuredBytes.set(rel, Buffer.byteLength(content, 'utf8'));
      }
      for (const [rel, bytes] of measuredBytes) {
        assert(
          Object.hasOwn(plasticineByteBudgets.files, rel),
          `${metadata.name}: ${rel} (${bytes} bytes) has no byte budget cap in scripts/check-skills.mjs`,
        );
        const cap = plasticineByteBudgets.files[rel];
        assert(bytes <= cap, `${metadata.name}: ${rel} is ${bytes} bytes (cap ${cap})`);
      }
      for (const [intent, rule] of Object.entries(plasticineByteBudgets.intents)) {
        const total = rule.loads.reduce((sum, rel) => {
          assert(measuredBytes.has(rel), `${metadata.name}: budget intent "${intent}" references missing ${rel}`);
          return sum + measuredBytes.get(rel);
        }, 0);
        assert(
          total <= rule.max,
          `${metadata.name}: intent "${intent}" loads ${total} bytes across ${rule.loads.join(' + ')} (cap ${rule.max})`,
        );
      }
    }
    // Original skills inherit the root license; imports retain their own copy.
    const licensePath = join(rootLicensedSkills.has(metadata.name) ? root : dir, 'LICENSE');
    assert((await readFile(licensePath, 'utf8')).includes('MIT License'), `${skillPath}: license missing`);
    for (const file of await filesUnder(dir)) {
      const contents = await readFile(file, 'utf8');
      if (/\.ya?ml$/.test(file)) parseYaml(contents, relative(root, file));
      if (!file.endsWith('.md')) continue;
      // Resolve references relative to the skill root.
      const references = new Set([
        ...Array.from(contents.matchAll(/`(references\/[^`\s]+)`/g), (m) => m[1]),
        ...Array.from(contents.matchAll(/\]\((references\/[^)\s]+)\)/g), (m) => m[1]),
      ]);
      for (const reference of references) {
        if (reference.includes('<')) continue; // Deliberate template placeholder.
        const target = resolve(dir, reference.split('#')[0]);
        assert(target.startsWith(`${dir}${sep}`), `${file}: reference escapes skill`);
        assert((await stat(target)).isFile(), `${relative(root, file)}: missing ${reference}`);
        referenceCount++;
      }
    }
  }
}

// Prevent undisclosed skills from appearing in the CLI's automatic discovery.
for (const file of await filesUnder(join(root, 'skills'))) {
  if (basename(file) === 'SKILL.md') {
    assert(declared.has(dirname(file)), `Skill missing from marketplace: ${relative(root, file)}`);
  }
}
for (const file of await filesUnder(join(root, '.github/workflows'))) {
  if (/\.ya?ml$/.test(file)) parseYaml(await readFile(file, 'utf8'), relative(root, file));
}
console.log(`Checked ${names.size} skills in ${groups.size} group(s), ${referenceCount} local references, and workflow YAML.`);
