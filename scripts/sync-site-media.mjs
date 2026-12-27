#!/usr/bin/env node
// 通过 gh CLI 将 site/public/previews/*.{mp4,webp} 同步到独立的 site-media prerelease。
// 使用非 semver 的 prerelease 标签，避免抢占 Latest 标志或与发版流程冲突。
import { execFile } from 'node:child_process';
import { mkdir, readdir, realpath, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));
const DEFAULT_MEDIA_DIR = join(rootDir, 'site/public/previews');

const RELEASE_TAG = 'site-media';
const RELEASE_TITLE = 'Site Preview Media';
const RELEASE_NOTES = '预览缩略图媒体附件（与发版版本无关）';
const MEDIA_EXT_RE = /\.(?:mp4|webp)$/i;

async function runGh(args) {
  try {
    const { stdout } = await execFileAsync('gh', args, { cwd: rootDir, maxBuffer: 4 * 1024 * 1024 });
    return stdout.trim();
  } catch (error) {
    throw new Error(`gh ${args.join(' ')}\n${error.stderr || error.message}`);
  }
}

function isReleaseNotFound(error) {
  const msg = String(error?.message ?? '').toLowerCase();
  return msg.includes('release not found') || msg.includes('not found');
}

async function inspectMediaRelease() {
  try {
    const raw = await runGh(['release', 'view', RELEASE_TAG, '--json', 'tagName,isPrerelease,assets']);
    const data = JSON.parse(raw);
    if (!data.isPrerelease) {
      throw new Error(`Release "${RELEASE_TAG}" 不是 prerelease，已拒绝操作以保护正式发布状态。`);
    }
    return { exists: true, data };
  } catch (error) {
    if (isReleaseNotFound(error)) return { exists: false, data: null };
    throw error;
  }
}

async function listMediaFiles(dir, slug = null) {
  let info;
  try {
    info = await stat(dir);
  } catch (error) {
    if (error.code === 'ENOENT') return { dirExists: false, files: [] };
    throw error;
  }
  if (!info.isDirectory()) {
    throw new Error(`媒体目录不是文件夹: ${dir}`);
  }
  const entries = await readdir(dir, { withFileTypes: true });
  const allowed = slug ? new Set([`${slug}.mp4`, `${slug}.webp`]) : null;
  const files = entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => (allowed ? allowed.has(name) : MEDIA_EXT_RE.test(name)))
    .sort((a, b) => a.localeCompare(b, 'en'))
    .map((name) => join(dir, name));
  return { dirExists: true, files };
}

async function handleUpload(argv) {
  let dir = DEFAULT_MEDIA_DIR;
  let slug = null;
  let dryRun = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dir') dir = resolve(argv[++i]);
    else if (arg === '--slug') slug = argv[++i];
    else if (arg === '--dry-run') dryRun = true;
    else throw new Error(`Unknown upload option: ${arg}`);
  }

  const { dirExists, files } = await listMediaFiles(dir, slug);

  if (dryRun) {
    const createCmd = [
      'gh', 'release', 'create', RELEASE_TAG,
      '--prerelease',
      '--title', RELEASE_TITLE,
      '--notes', RELEASE_NOTES,
    ];
    const uploadCmd = files.length > 0
      ? ['gh', 'release', 'upload', RELEASE_TAG, ...files, '--clobber']
      : null;
    console.log(
      JSON.stringify(
        {
          ok: true,
          dryRun: true,
          action: 'upload',
          tag: RELEASE_TAG,
          prerelease: true,
          dir,
          dirExists,
          slug,
          fileCount: files.length,
          files,
          createCommandIfMissing: createCmd,
          uploadCommand: uploadCmd,
        },
        null,
        2,
      ),
    );
    return;
  }

  if (files.length === 0) {
    throw new Error(
      slug
        ? `在 ${dir} 中未找到 ${slug}.mp4 或 ${slug}.webp。`
        : `在 ${dir} 中未找到可上传的 *.mp4 或 *.webp 文件。`,
    );
  }

  const release = await inspectMediaRelease();
  if (!release.exists) {
    await runGh([
      'release', 'create', RELEASE_TAG,
      '--prerelease',
      '--title', RELEASE_TITLE,
      '--notes', RELEASE_NOTES,
    ]);
  }
  await runGh(['release', 'upload', RELEASE_TAG, ...files, '--clobber']);

  console.log(
    JSON.stringify(
      {
        ok: true,
        action: 'upload',
        tag: RELEASE_TAG,
        prerelease: true,
        createdRelease: !release.exists,
        uploaded: files,
      },
      null,
      2,
    ),
  );
}

async function handleDownload(argv) {
  let outDir = DEFAULT_MEDIA_DIR;
  let required = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out') outDir = resolve(argv[++i]);
    else if (arg === '--required') required = true;
    else throw new Error(`Unknown download option: ${arg}`);
  }

  await mkdir(outDir, { recursive: true });
  const release = await inspectMediaRelease();
  if (!release.exists) {
    if (required) {
      throw new Error(`未找到 "${RELEASE_TAG}" prerelease，且已指定 --required。`);
    }
    console.log(
      JSON.stringify(
        {
          ok: true,
          action: 'download',
          tag: RELEASE_TAG,
          skipped: true,
          reason: `Release "${RELEASE_TAG}" 不存在，跳过预览媒体下载。`,
          outDir,
        },
        null,
        2,
      ),
    );
    return;
  }

  const assets = Array.isArray(release.data?.assets) ? release.data.assets : [];
  const mediaAssets = assets.filter((asset) => MEDIA_EXT_RE.test(String(asset.name ?? '')));
  if (mediaAssets.length === 0) {
    if (required) {
      throw new Error(`"${RELEASE_TAG}" prerelease 中不存在 *.mp4 或 *.webp 附件。`);
    }
    console.log(
      JSON.stringify(
        {
          ok: true,
          action: 'download',
          tag: RELEASE_TAG,
          skipped: true,
          reason: `Release "${RELEASE_TAG}" 暂无匹配媒体附件。`,
          outDir,
        },
        null,
        2,
      ),
    );
    return;
  }

  await runGh([
    'release', 'download', RELEASE_TAG,
    '--pattern', '*.mp4',
    '--pattern', '*.webp',
    '--dir', outDir,
    '--clobber',
  ]);

  console.log(
    JSON.stringify(
      {
        ok: true,
        action: 'download',
        tag: RELEASE_TAG,
        outDir,
        downloadedCount: mediaAssets.length,
        assets: mediaAssets.map((a) => a.name).sort((a, b) => a.localeCompare(b, 'en')),
      },
      null,
      2,
    ),
  );
}

function usage() {
  return [
    'Usage:',
    '  node scripts/sync-site-media.mjs upload [--slug <slug>] [--dir <dir>] [--dry-run]',
    '  node scripts/sync-site-media.mjs download [--required] [--out <dir>]',
  ].join('\n');
}

async function runCli(argv) {
  const [command, ...rest] = argv;
  if (!command || command === '--help' || command === '-h') {
    console.log(usage());
    return;
  }
  if (command === 'upload') {
    await handleUpload(rest);
    return;
  }
  if (command === 'download') {
    await handleDownload(rest);
    return;
  }
  throw new Error(`Unknown command: ${command}\n${usage()}`);
}

if (process.argv[1] && (await realpath(process.argv[1])) === (await realpath(fileURLToPath(import.meta.url)))) {
  try {
    await runCli(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
