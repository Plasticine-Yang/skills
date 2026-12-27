import assert from 'node:assert/strict';
import test from 'node:test';
import { execFile } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { cleanupAfterRelease, command, checksFromRollup, readChecks, requestVersionChecks, finishRelease, mergeCheckedPr, nextVersion, validateVersion, waitFor } from './release.mjs';

function boundedWait() {
  let time = 0;
  return (label, probe) => waitFor(label, probe, {
    timeout: 20, interval: 5, now: () => time, sleep: async (ms) => { time += ms; }, log: () => {},
  });
}

function openPr() {
  return { number: 2, state: 'OPEN', headRefOid: 'head', baseRefName: 'main', headRefName: 'changeset-release/main',
    isDraft: false, isCrossRepository: false, mergeStateStatus: 'CLEAN', title: 'chore: 更新技能版本' };
}

function githubFixture() {
  const events = [];
  let pr = openPr();
  return {
    events,
    pr: async () => ({ ...pr }),
    checks: async () => [{ name: 'check', bucket: 'pass' }],
    merge: async (number, head) => { events.push(['merge', number, head]); pr = { ...pr, state: 'MERGED', mergeCommit: { oid: 'version-merge' } }; },
    releaseRun: async (sha) => { events.push(['workflow', sha]); },
    versionPr: async () => ({ ...pr }),
    validate: async () => { events.push(['validate']); },
    requestChecks: async () => { events.push(['edit']); },
    release: async () => ({ url: 'https://github.com/example/repo/releases/tag/v1.0.1', isDraft: false, isPrerelease: false }),
    tagCommit: async () => 'version-merge',
  };
}

test('missing and pending checks must finish before merging the tested SHA', async () => {
  const github = githubFixture();
  let calls = 0;
  github.checks = async () => {
    calls++;
    assert.equal(github.events.length, 0);
    return calls === 1 ? [] : [{ name: 'check', bucket: calls === 2 ? 'pending' : 'pass' }];
  };
  assert.equal(await mergeCheckedPr(github, 2, 'head', '发布', boundedWait()), 'version-merge');
  assert.equal(calls, 3);
  assert.deepEqual(github.events, [['merge', 2, 'head']]);
});

test('failed, cancelled and skipped required check never authorize merging', async () => {
  for (const bucket of ['fail', 'cancel', 'skipping']) {
    const github = githubFixture();
    github.checks = async () => [{ name: 'check', bucket }];
    await assert.rejects(mergeCheckedPr(github, 2, 'head', '发布', boundedWait()));
    assert.deepEqual(github.events, []);
  }
});

test('changed PR head, fork and wrong target stop before a merge', async () => {
  for (const change of [{ headRefOid: 'new-head' }, { isCrossRepository: true }, { baseRefName: 'other' }]) {
    const github = githubFixture();
    github.pr = async () => ({ ...openPr(), ...change });
    await assert.rejects(mergeCheckedPr(github, 2, 'head', '发布', boundedWait()));
    assert.deepEqual(github.events, []);
  }
});

test('passing checks do not bypass branch protections', async () => {
  const github = githubFixture();
  github.pr = async () => ({ ...openPr(), mergeStateStatus: 'BLOCKED' });
  await assert.rejects(mergeCheckedPr(github, 2, 'head', '发布', boundedWait()), /超时/);
  assert.deepEqual(github.events, []);
});

test('gh exit 8 and 1 with check JSON remain observable, other errors stop', async () => {
  for (const code of [8, 1]) {
    const args = ['-e', `process.stdout.write('[{"bucket":"pending"}]'); process.exit(${code})`];
    assert.deepEqual(JSON.parse(await command(process.execPath, args, { allowCheckResult: true })), [{ bucket: 'pending' }]);
    await assert.rejects(command(process.execPath, args));
  }
  await assert.rejects(command(process.execPath, ['-e', 'console.error("auth failed"); process.exit(1)'], { allowCheckResult: true }), /auth failed/);
});

test('older gh uses rollup without turning pending, skipped or failed checks into success', async () => {
  for (const [status, conclusion, bucket] of [
    ['IN_PROGRESS', '', 'pending'], ['COMPLETED', 'SUCCESS', 'pass'],
    ['COMPLETED', 'FAILURE', 'fail'], ['COMPLETED', 'CANCELLED', 'cancel'],
    ['COMPLETED', 'SKIPPED', 'skipping'], ['COMPLETED', 'NEUTRAL', 'skipping'],
  ]) {
    const run = async (binary, args) => {
      if (args[1] === 'checks') throw new Error('unknown flag: --json');
      assert.deepEqual(args.slice(0, 5), ['pr', 'view', '2', '--json', 'statusCheckRollup']);
      return JSON.stringify({ statusCheckRollup: [{ __typename: 'CheckRun', name: 'check', status, conclusion }] });
    };
    const checks = await readChecks('example/repo', 2, run);
    assert.deepEqual(checks, [{ name: 'check', bucket }]);
    if (bucket !== 'pass') {
      const github = githubFixture();
      github.checks = async () => checks;
      await assert.rejects(mergeCheckedPr(github, 2, 'head', '发布', boundedWait()));
      assert.deepEqual(github.events, []);
    }
  }
  assert.deepEqual(checksFromRollup([{ __typename: 'StatusContext', context: 'legacy', state: 'ERROR' }]), [{ name: 'legacy', bucket: 'fail' }]);
  assert.throws(() => checksFromRollup([{ name: 'check', state: 'unknown' }]), /无法识别/);
  await assert.rejects(readChecks('example/repo', 2, async () => { throw new Error('auth failed'); }), /auth failed/);
});

test('version PR edits use REST JSON, preserve body and avoid edits when checks exist', async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const temporary = join(root, '.agent-tmp/release-edit-tests');
  await mkdir(temporary, { recursive: true });
  const directory = await mkdtemp(join(temporary, 'case-'));
  const updates = [];
  const run = async (binary, args) => {
    assert.equal(binary, 'gh');
    assert.deepEqual(args.slice(0, 5), ['api', 'repos/example/repo/pulls/2', '--method', 'PATCH', '--input']);
    updates.push(JSON.parse(await readFile(args[5], 'utf8')));
  };
  try {
    const title = 'chore: 发布 v1.0.1';
    await requestVersionChecks('example/repo', openPr(), title, directory, async () => [], run);
    assert.deepEqual(updates, [{ title }]);
    const pr = { ...openPr(), title, body: '# Changelog\n保留 \"内容\"\n<!-- release-check: old 1 -->\n' };
    await requestVersionChecks('example/repo', pr, title, directory, async () => [], run);
    assert(updates[1].body.startsWith('# Changelog\n保留 \"内容\"\n'));
    assert(!updates[1].body.includes('old 1'));
    assert.match(updates[1].body, /<!-- release-check: head \d+ -->/);
    await requestVersionChecks('example/repo', pr, title, directory, async () => [{ name: 'check', bucket: 'pending' }], run);
    assert.equal(updates.length, 2);
    await assert.rejects(requestVersionChecks('example/repo', openPr(), title, directory, async () => [], async () => { throw new Error('auth failed'); }), /auth failed/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

function versionFiles() {
  return {
    'package.json': '{"version":"1.0.1"}',
    '.claude-plugin/marketplace.json': '{"metadata":{"version":"1.0.1"},"plugins":[{"version":"1.0.1"}]}',
    'CHANGELOG.md': '# package\n\n## 1.0.1\n\n修正。',
  };
}

test('nextVersion computes patch, minor and major bumps', () => {
  assert.equal(nextVersion('0.5.7', 'patch'), '0.5.8');
  assert.equal(nextVersion('0.5.7', 'minor'), '0.6.0');
  assert.equal(nextVersion('0.5.7', 'major'), '1.0.0');
  assert.throws(() => nextVersion('0.5.7', 'alpha'), /不支持/);
});

test('version PR validates all version metadata and rejects extra implementation changes', () => {
  const files = versionFiles();
  validateVersion('1.0.1', files, [...Object.keys(files), '.changeset/fix.md']);
  assert.throws(() => validateVersion('1.0.1', files, ['skills/design/plasticine-design/SKILL.md']), /元数据以外/);
  assert.throws(() => validateVersion('1.0.1', { ...files, 'package.json': '{"version":"1.0.2"}' }, Object.keys(files)), /未统一/);
  assert.throws(() => validateVersion('1.0.1', { ...files, 'CHANGELOG.md': '# old' }, Object.keys(files)), /未统一/);
});

test('successful release edits the version PR, checks it, then waits for the matching tag', async () => {
  const github = githubFixture();
  const source = { state: 'MERGED', mergeCommit: { oid: 'source-merge' } };
  const release = await finishRelease(github, source, '1.0.1', boundedWait());
  assert(release.url.endsWith('/v1.0.1'));
  assert.deepEqual(github.events, [['workflow', 'source-merge'], ['validate'], ['edit'], ['merge', 2, 'head'], ['workflow', 'version-merge']]);
});

test('version validation failure and failed CI cannot publish', async () => {
  const source = { state: 'MERGED', mergeCommit: { oid: 'source-merge' } };
  for (const scenario of ['metadata', 'ci']) {
    const github = githubFixture();
    if (scenario === 'metadata') github.validate = async () => { throw new Error('wrong version'); };
    else github.checks = async () => [{ name: 'check', bucket: 'fail' }];
    await assert.rejects(finishRelease(github, source, '1.0.1', boundedWait()));
    assert(!github.events.some(([event]) => event === 'merge'));
  }
});

test('draft releases and mismatched tags cannot report success', async () => {
  const source = { state: 'MERGED', mergeCommit: { oid: 'source-merge' } };
  const draft = githubFixture();
  draft.release = async () => ({ isDraft: true });
  await assert.rejects(finishRelease(draft, source, '1.0.1', boundedWait()), /超时/);
  const mismatch = githubFixture();
  mismatch.tagCommit = async () => 'old-commit';
  await assert.rejects(finishRelease(mismatch, source, '1.0.1', boundedWait()), /不匹配/);
});

test('resuming a merged version PR does not edit or merge it again', async () => {
  const github = githubFixture();
  await github.merge(2, 'head');
  github.events.length = 0;
  await finishRelease(github, { state: 'MERGED', mergeCommit: { oid: 'source-merge' } }, '1.0.1', boundedWait());
  assert.deepEqual(github.events, [['workflow', 'source-merge'], ['validate'], ['workflow', 'version-merge']]);
});

test('CLI dry run has no side effects; a failed local check preserves main and resumes without another commit', async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const temporary = join(root, '.agent-tmp/release-command-tests');
  await mkdir(temporary, { recursive: true });
  const sandbox = await mkdtemp(join(temporary, 'case-'));
  const project = join(sandbox, 'project');
  const remote = join(sandbox, 'remote.git');
  const bin = join(sandbox, 'bin');
  const run = promisify(execFile);
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`,
    GIT_AUTHOR_NAME: 'Release check', GIT_AUTHOR_EMAIL: 'release-check@example.invalid',
    GIT_COMMITTER_NAME: 'Release check', GIT_COMMITTER_EMAIL: 'release-check@example.invalid' };
  const git = async (...args) => (await run('git', args, { cwd: project, env })).stdout.trim();
  const cli = (...args) => run(process.execPath, [join(project, 'scripts/release.mjs'), 'patch', '--summary', '修正目录规则', ...args], { cwd: project, env });
  try {
    await mkdir(join(project, 'scripts'), { recursive: true });
    await mkdir(join(project, '.changeset'));
    await mkdir(bin);
    await cp(join(root, 'scripts/release.mjs'), join(project, 'scripts/release.mjs'));
    await symlink(join(root, 'node_modules'), join(project, 'node_modules'), 'dir');
    await writeFile(join(project, '.gitignore'), '.agent-tmp/\nnode_modules\n');
    await writeFile(join(project, 'package.json'), '{"name":"plasticine-skills","version":"1.0.0"}\n');
    await writeFile(join(project, '.changeset/README.md'), '# Changesets\n');
    await writeFile(join(bin, 'gh'), '#!/usr/bin/env node\nif (process.argv[2] !== "repo") { console.error("unexpected GitHub mutation"); process.exit(1); } console.log(JSON.stringify({nameWithOwner:"example/repo"}));\n', { mode: 0o755 });
    await writeFile(join(bin, 'pnpm'), '#!/usr/bin/env node\nconsole.error("fixture check failed"); process.exit(1);\n', { mode: 0o755 });
    await git('init', '-q', '--initial-branch=main');
    await git('add', '--', '.gitignore', 'package.json', 'scripts/release.mjs', '.changeset/README.md');
    await git('commit', '-qm', '初始化发布检查项目');
    await run('git', ['init', '-q', '--bare', '--initial-branch=main', remote], { env });
    await git('remote', 'add', 'origin', remote);
    await git('push', '-q', 'origin', 'main');
    const initial = await git('rev-parse', 'HEAD');
    assert.equal(await git('status', '--porcelain'), '');
    await assert.rejects(run(process.execPath, [join(project, 'scripts/release.mjs'), 'patch', '--summary', '--dry-run'], { cwd: project, env }), /--summary/);
    assert((await cli('--dry-run')).stdout.includes('1.0.1'));
    assert((await run(process.execPath, [join(project, 'scripts/release.mjs'), 'major', '--summary', '重构', '--dry-run'], { cwd: project, env })).stdout.includes('2.0.0'));
    assert.equal(await git('status', '--porcelain'), '');
    assert.equal(await git('branch', '--show-current'), 'main');
    await assert.rejects(cli(), /fixture check failed/);
    assert.equal(await git('rev-parse', 'main'), initial);
    assert.equal(await git('branch', '--show-current'), 'codex/release-v1.0.1');
    const releaseHead = await git('rev-parse', 'HEAD');
    assert.notEqual(releaseHead, initial);
    assert.equal(await git('status', '--porcelain'), '');
    const state = JSON.parse(await readFile(join(project, '.agent-tmp/release/v1.0.1/state.json'), 'utf8'));
    assert.equal(state.branch, 'codex/release-v1.0.1');
    await assert.rejects(cli(), /fixture check failed/);
    assert.equal(await git('rev-parse', 'HEAD'), releaseHead);
    assert.equal(await git('ls-remote', 'origin', 'refs/heads/codex/release-v1.0.1'), '');
    assert.equal((await git('ls-remote', 'origin', 'refs/heads/main')).split(/\s/)[0], initial);
  } finally {
    await rm(sandbox, { recursive: true, force: true });
  }
});

async function withCleanupSandbox(fn) {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const temporary = join(root, '.agent-tmp/release-cleanup-tests');
  await mkdir(temporary, { recursive: true });
  const sandbox = await mkdtemp(join(temporary, 'case-'));
  const project = join(sandbox, 'project');
  const other = join(sandbox, 'other');
  const remote = join(sandbox, 'remote.git');
  const run = promisify(execFile);
  const env = { ...process.env,
    GIT_AUTHOR_NAME: 'Release check', GIT_AUTHOR_EMAIL: 'release-check@example.invalid',
    GIT_COMMITTER_NAME: 'Release check', GIT_COMMITTER_EMAIL: 'release-check@example.invalid' };
  const gitIn = (cwd) => async (...args) => (await run('git', args, { cwd, env })).stdout.trim();
  const gitRun = async (binary, args) => (await run(binary, args, { cwd: project, env })).stdout.trim();
  try {
    await mkdir(project, { recursive: true });
    const git = gitIn(project);
    await git('init', '-q', '--initial-branch=main');
    await writeFile(join(project, 'package.json'), '{"name":"plasticine-skills","version":"1.0.0"}\n');
    await git('add', 'package.json');
    await git('commit', '-qm', 'base');
    await run('git', ['init', '-q', '--bare', '--initial-branch=main', remote], { env });
    await git('remote', 'add', 'origin', remote);
    await git('push', '-q', 'origin', 'main');
    await run('git', ['clone', '-q', remote, other], { env });
    await fn({ project, other, remote, git, gitOther: gitIn(other), gitRun });
  } finally {
    await rm(sandbox, { recursive: true, force: true });
  }
}

test('cleanupAfterRelease aligns squash-merged main and removes temporary local and remote branches', async () => {
  await withCleanupSandbox(async ({ project, other, git, gitOther, gitRun }) => {
    await writeFile(join(project, 'feature.txt'), 'feat\n');
    await git('add', 'feature.txt');
    await git('commit', '-qm', 'feature on local main');
    await git('switch', '-c', 'codex/release-v1.0.1');
    await writeFile(join(project, 'changeset.txt'), 'patch\n');
    await git('add', 'changeset.txt');
    await git('commit', '-qm', 'add changeset');
    const releaseHead = await git('rev-parse', 'HEAD');
    await git('push', '-q', 'origin', 'codex/release-v1.0.1');

    // Simulate squash-merged PR and leftover changeset-release/main on origin.
    await writeFile(join(other, 'package.json'), '{"name":"plasticine-skills","version":"1.0.1"}\n');
    await writeFile(join(other, 'feature.txt'), 'feat\n');
    await gitOther('add', 'package.json', 'feature.txt');
    await gitOther('commit', '-qm', 'chore: 发布 v1.0.1');
    const originMain = await gitOther('rev-parse', 'HEAD');
    await gitOther('push', '-q', 'origin', 'main');
    await gitOther('switch', '-c', 'changeset-release/main');
    await gitOther('push', '-q', 'origin', 'changeset-release/main');

    await cleanupAfterRelease('codex/release-v1.0.1', releaseHead, gitRun);
    assert.equal(await git('branch', '--show-current'), 'main');
    assert.equal(await git('rev-parse', 'main'), originMain);
    assert.equal(await git('branch', '--format=%(refname:short)'), 'main');
    const remoteHeads = (await git('ls-remote', '--heads', 'origin')).split('\n').filter(Boolean)
      .map((line) => line.split(/\s+/)[1]);
    assert.deepEqual(remoteHeads, ['refs/heads/main']);
  });
});

test('cleanupAfterRelease fast-forwards main behind origin/main and cleans temporary branch', async () => {
  await withCleanupSandbox(async ({ project, other, git, gitOther, gitRun }) => {
    await git('switch', '-c', 'codex/release-v1.0.1');
    await writeFile(join(project, 'changeset.txt'), 'patch\n');
    await git('add', 'changeset.txt');
    await git('commit', '-qm', 'add changeset');
    const releaseHead = await git('rev-parse', 'HEAD');
    await git('push', '-q', 'origin', 'codex/release-v1.0.1');

    await writeFile(join(other, 'package.json'), '{"name":"plasticine-skills","version":"1.0.1"}\n');
    await gitOther('add', 'package.json');
    await gitOther('commit', '-qm', 'chore: 发布 v1.0.1');
    const originMain = await gitOther('rev-parse', 'HEAD');
    await gitOther('push', '-q', 'origin', 'main');

    await cleanupAfterRelease('codex/release-v1.0.1', releaseHead, gitRun);
    assert.equal(await git('branch', '--show-current'), 'main');
    assert.equal(await git('rev-parse', 'main'), originMain);
    assert.equal(await git('branch', '--format=%(refname:short)'), 'main');
    assert.equal(await git('ls-remote', '--heads', 'origin', 'codex/release-v1.0.1'), '');
  });
});

test('cleanupAfterRelease refuses to clean when main has extra commits or working tree is dirty', async () => {
  await withCleanupSandbox(async ({ project, other, git, gitOther, gitRun }) => {
    await git('switch', '-c', 'codex/release-v1.0.1');
    await writeFile(join(project, 'changeset.txt'), 'patch\n');
    await git('add', 'changeset.txt');
    await git('commit', '-qm', 'add changeset');
    const releaseHead = await git('rev-parse', 'HEAD');

    await git('switch', 'main');
    await writeFile(join(project, 'unrelated.txt'), 'keep me\n');
    await git('add', 'unrelated.txt');
    await git('commit', '-qm', 'unrelated commit on main');
    const localMain = await git('rev-parse', 'main');
    await git('switch', 'codex/release-v1.0.1');

    await writeFile(join(other, 'package.json'), '{"name":"plasticine-skills","version":"1.0.1"}\n');
    await gitOther('add', 'package.json');
    await gitOther('commit', '-qm', 'chore: 发布 v1.0.1');
    await gitOther('push', '-q', 'origin', 'main');

    await assert.rejects(() => cleanupAfterRelease('codex/release-v1.0.1', releaseHead, gitRun), /发布分支之外的提交/);
    assert.equal(await git('rev-parse', 'main'), localMain);
    assert.equal(await git('branch', '--show-current'), 'codex/release-v1.0.1');

    await writeFile(join(project, 'dirty.txt'), 'uncommitted\n');
    await assert.rejects(() => cleanupAfterRelease('codex/release-v1.0.1', releaseHead, gitRun), /工作区不干净/);
  });
});
