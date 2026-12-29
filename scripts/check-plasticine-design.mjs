#!/usr/bin/env node
// Verify plasticine-design scripts (design-tokens, lint-ui, shoot) in disposable sandboxes.
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

export async function checkPlasticineDesign(skillDir) {
  const tokensMod = await import(pathToFileURL(join(skillDir, 'scripts/design-tokens.mjs')));
  const lintMod = await import(pathToFileURL(join(skillDir, 'scripts/lint-ui.mjs')));
  const shootMod = await import(pathToFileURL(join(skillDir, 'scripts/shoot.mjs')));

  const sandbox = await mkdtemp(join(tmpdir(), 'plasticine-design-check-'));
  const skillLink = join(sandbox, 'skill-link');
  await symlink(skillDir, skillLink, 'dir');

  function runScript(relScript, args, { expectStatus = 0 } = {}) {
    const result = spawnSync(process.execPath, [join(skillLink, relScript), ...args], {
      cwd: sandbox,
      encoding: 'utf8',
      timeout: 60_000,
    });
    assert(!result.error, result.error?.message);
    assert.equal(
      result.status,
      expectStatus,
      `${relScript} ${args.join(' ')} exited with ${result.status} (expected ${expectStatus}):\nstdout: ${result.stdout}\nstderr: ${result.stderr}`,
    );
    return result;
  }

  try {
    // 1. design-tokens.mjs: init across all three surface modes, template validation, overwrite guard, symlink guard
    for (const mode of ['persuade', 'operate', 'read']) {
      const outPath = join(sandbox, `${mode}-DESIGN.md`);
      const initOut = JSON.parse(runScript('scripts/design-tokens.mjs', ['init', '--mode', mode, '--name', `App ${mode}`, '--out', outPath]).stdout);
      assert.equal(initOut.mode, mode);
      const valOut = JSON.parse(runScript('scripts/design-tokens.mjs', ['validate', outPath, '--json']).stdout);
      assert.equal(valOut.valid, true, `${mode} mode failed validation: ${valOut.errors.join('; ')}`);
      assert.deepEqual(valOut.errors, []);
      assert.deepEqual(valOut.warnings, [], `${mode} mode emitted warnings: ${valOut.warnings.join('; ')}`);
    }

    const templatePath = join(skillLink, 'templates/DESIGN.template.md');
    const tplVal = JSON.parse(runScript('scripts/design-tokens.mjs', ['validate', templatePath, '--json']).stdout);
    assert.equal(tplVal.valid, true, `DESIGN.template.md failed validation: ${tplVal.errors.join('; ')}`);
    assert.deepEqual(tplVal.errors, []);
    assert.deepEqual(tplVal.warnings, [], `DESIGN.template.md emitted warnings: ${tplVal.warnings.join('; ')}`);

    const opDesign = join(sandbox, 'operate-DESIGN.md');
    runScript('scripts/design-tokens.mjs', ['init', '--mode', 'operate', '--out', opDesign], { expectStatus: 1 });
    runScript('scripts/design-tokens.mjs', ['init', '--mode', 'read', '--out', opDesign, '--force'], { expectStatus: 0 });
    const symlinkTarget = join(sandbox, 'linked-DESIGN.md');
    await symlink(opDesign, symlinkTarget);
    runScript('scripts/design-tokens.mjs', ['init', '--mode', 'operate', '--out', symlinkTarget, '--force'], { expectStatus: 1 });

    // Removed presets CLI must fail cleanly
    runScript('scripts/design-tokens.mjs', ['presets'], { expectStatus: 1 });
    runScript('scripts/design-tokens.mjs', ['init', '--preset', 'dieter-rams-functional', '--out', join(sandbox, 'bad.md')], { expectStatus: 1 });

    // 1a. design-tokens.mjs: WCAG AA contrast validation rejects low-contrast palettes
    const lowContrastDesign = join(sandbox, 'low-contrast-DESIGN.md');
    await writeFile(lowContrastDesign, [
      '---',
      'schema: plasticine-design/v1',
      'mode: operate',
      'dials: { variance: 3, motion: 2, density: 7 }',
      'colors:',
      '  bg: "oklch(0.98 0.002 240)"',
      '  surface: "oklch(0.96 0.002 240)"',
      '  ink: "oklch(0.75 0.005 240)"',
      '  accent: "oklch(0.75 0.14 78)"',
      '  accent-ink: "oklch(0.99 0.002 78)"',
      'typography:',
      '  display: "IBM Plex Sans, sans-serif"',
      '  body: "IBM Plex Sans, sans-serif"',
      '---',
      'Low contrast fixture contract with enough markdown body text.',
      '',
    ].join('\n'));
    const lowContrastReport = JSON.parse(
      runScript('scripts/design-tokens.mjs', ['validate', lowContrastDesign, '--json'], { expectStatus: 1 }).stdout,
    );
    assert.equal(lowContrastReport.valid, false);
    assert(lowContrastReport.errors.some((e) => e.includes('colors.ink on colors.bg')), `Expected ink/bg contrast error: ${lowContrastReport.errors}`);
    assert(lowContrastReport.errors.some((e) => e.includes('colors.accent-ink on colors.accent')), `Expected accent-ink/accent contrast error: ${lowContrastReport.errors}`);

    // 1b. design-tokens.mjs: operate mode allows dials.motion up to 6 without warning; 7 warns
    const opMotionBase = (await readFile(opDesign, 'utf8')).replace('mode: read', 'mode: operate').replace(/density: \d+/, 'density: 7');
    const opMotion6 = join(sandbox, 'operate-motion6-DESIGN.md');
    await writeFile(opMotion6, opMotionBase.replace(/motion: \d+/, 'motion: 6'));
    const opMotion6Val = JSON.parse(runScript('scripts/design-tokens.mjs', ['validate', opMotion6, '--json']).stdout);
    assert.equal(opMotion6Val.valid, true);
    assert.deepEqual(opMotion6Val.warnings, [], `operate with motion: 6 must not warn: ${opMotion6Val.warnings.join('; ')}`);

    const opMotion7 = join(sandbox, 'operate-motion7-DESIGN.md');
    await writeFile(opMotion7, opMotionBase.replace(/motion: \d+/, 'motion: 7'));
    const opMotion7Val = JSON.parse(runScript('scripts/design-tokens.mjs', ['validate', opMotion7, '--json']).stdout);
    assert.equal(opMotion7Val.valid, true);
    assert(
      opMotion7Val.warnings.some((w) => w.includes('operate mode usually keeps dials.motion <= 6 (got 7)')),
      `operate with motion: 7 should warn: ${opMotion7Val.warnings.join('; ')}`,
    );

    // 2. Page override merge + CSS & DTCG export
    const masterDesign = join(sandbox, 'master-DESIGN.md');
    await tokensMod.initDesignMd({ mode: 'operate', name: 'Console', outPath: masterDesign });
    const pageOverride = join(sandbox, 'landing-override.md');
    await writeFile(pageOverride, [
      '---',
      'mode: persuade',
      'dials: { variance: 8, motion: 6, density: 2 }',
      'colors:',
      '  accent: "oklch(0.49 0.14 160)"',
      '---',
      'Landing hero override rationale.',
      '',
    ].join('\n'));

    const css = runScript('scripts/design-tokens.mjs', ['export', masterDesign, '--page', pageOverride, '--format', 'css']).stdout;
    assert(css.includes('--pd-color-accent: oklch(0.49 0.14 160);'));
    assert(css.includes('--pd-space-1: 8px;'), 'Spacious density=2 should export 8px base unit');
    assert(css.includes('--pd-motion-exit: 100ms;'), 'Operate master design should export --pd-motion-exit: 100ms');
    assert(css.includes('[data-theme="dark"]'));
    assert(css.includes('@media (prefers-color-scheme: dark)'));

    const persuadeDesign = join(sandbox, 'persuade-DESIGN.md');
    const persuadeCss = runScript('scripts/design-tokens.mjs', ['export', persuadeDesign, '--format', 'css']).stdout;
    assert(persuadeCss.includes('--pd-motion-exit: 140ms;'), 'Persuade preset should export --pd-motion-exit: 140ms');

    const dtcgPath = join(sandbox, 'out/tokens.json');
    runScript('scripts/design-tokens.mjs', ['export', masterDesign, '--format', 'dtcg', '--out', dtcgPath]);
    const dtcg = JSON.parse(await readFile(dtcgPath, 'utf8'));
    assert.equal(dtcg.color.bg.$type, 'color');
    assert.equal(dtcg.dials.density.$value, 8);
    assert.equal(dtcg.spacing['1'].$value, '4px', 'Dense operate mode should export 4px base unit');
    assert.equal(dtcg.motion.exit.$value, '100ms', 'Operate mode DTCG should export motion.exit');
    assert.equal(dtcg.motion.exit.$type, 'duration', 'motion.exit should have duration type');

    // 2a. Multi-theme export (--themes-dir, --theme-attr) & validation
    const themesDir = join(sandbox, 'themes');
    await mkdir(themesDir, { recursive: true });
    await writeFile(join(themesDir, 'braun.md'), [
      '---',
      'colors:',
      '  accent: "oklch(0.51 0.18 38)"',
      'dark:',
      '  accent: "oklch(0.69 0.18 40)"',
      'radius:',
      '  md: 8px',
      '---',
      'Braun industrial skin override.',
      '',
    ].join('\n'));
    await writeFile(join(themesDir, 'paper.md'), [
      '---',
      'dials: { density: 4 }',
      'colors:',
      '  bg: "oklch(0.97 0.008 85)"',
      '---',
      'Warm paper skin override.',
      '',
    ].join('\n'));

    const multiVal = JSON.parse(
      runScript('scripts/design-tokens.mjs', ['validate', masterDesign, '--themes-dir', themesDir, '--json']).stdout,
    );
    assert.equal(multiVal.valid, true);
    assert.equal(multiVal.themes.length, 2);

    const multiCss = runScript('scripts/design-tokens.mjs', [
      'export', masterDesign, '--themes-dir', themesDir, '--format', 'css',
    ]).stdout;
    assert(multiCss.includes(':root[data-skin="braun"],'));
    assert(multiCss.includes('--pd-color-accent: oklch(0.51 0.18 38);'));
    assert(multiCss.includes(':root[data-skin="braun"][data-theme="dark"],'));
    assert(multiCss.includes('--pd-color-accent: oklch(0.69 0.18 40);'));
    assert(multiCss.includes(':root[data-skin="braun"]:not([data-theme="light"]),'));
    assert(multiCss.includes(':root[data-skin="paper"],'));
    assert(multiCss.includes('--pd-space-1: 6px;'), 'Paper density=4 override should emit 6px base unit');

    const customAttrCss = runScript('scripts/design-tokens.mjs', [
      'export', masterDesign, '--themes-dir', themesDir, '--theme-attr', 'data-palette', '--format', 'css',
    ]).stdout;
    assert(customAttrCss.includes(':root[data-palette="braun"],'));

    const multiDtcg = JSON.parse(
      runScript('scripts/design-tokens.mjs', ['export', masterDesign, '--themes-dir', themesDir, '--format', 'dtcg']).stdout,
    );
    assert.equal(multiDtcg.themes.braun.color.accent.$value, 'oklch(0.51 0.18 38)');
    assert.equal(multiDtcg.themes.paper.spacing['1'].$value, '6px');

    runScript('scripts/design-tokens.mjs', [
      'export', masterDesign, '--themes-dir', themesDir, '--theme-attr', 'data-theme', '--format', 'css',
    ], { expectStatus: 1 });
    runScript('scripts/design-tokens.mjs', [
      'export', masterDesign, '--themes-dir', themesDir, '--theme-attr', 'bad_attr', '--format', 'css',
    ], { expectStatus: 1 });

    const badThemesDir = join(sandbox, 'bad-themes');
    await mkdir(badThemesDir, { recursive: true });
    await writeFile(join(badThemesDir, 'broken.md'), '---\ncolors:\n  bg: not-a-color\n---\nBroken theme.\n');
    runScript('scripts/design-tokens.mjs', ['validate', masterDesign, '--themes-dir', badThemesDir, '--json'], { expectStatus: 1 });
    runScript('scripts/design-tokens.mjs', ['export', masterDesign, '--themes-dir', badThemesDir, '--format', 'css'], { expectStatus: 1 });

    // 3. Invalid DESIGN.md rejection
    const badDesign = join(sandbox, 'bad-DESIGN.md');
    await writeFile(badDesign, '---\nschema: wrong/v0\nmode: chaotic\ndials: { variance: 15, motion: 0, density: 5 }\ncolors:\n  bg: not-a-color\ntypography:\n  display: Inter\n---\n');
    const badReport = JSON.parse(runScript('scripts/design-tokens.mjs', ['validate', badDesign, '--json'], { expectStatus: 1 }).stdout);
    assert.equal(badReport.valid, false);
    assert(badReport.errors.length >= 5);
    runScript('scripts/design-tokens.mjs', ['export', badDesign, '--format', 'css'], { expectStatus: 1 });

    // 4. lint-ui.mjs: clean fixture passes
    const cleanDir = join(sandbox, 'clean-app');
    await mkdir(cleanDir, { recursive: true });
    await writeFile(join(cleanDir, 'tokens.css'), ':root { --pd-color-bg: #f8fafc; }\n');
    await writeFile(join(cleanDir, 'index.html'), [
      '<!doctype html>',
      '<html lang="zh"><head><meta name="viewport" content="width=device-width, initial-scale=1"></head>',
      '<body>',
      '  <main>',
      '    <h1>按项目查看本月 API 用量</h1>',
      '    <button type="button">导出 CSV</button>',
      '    <p>上传失败：文件超过 20 MB，请压缩后重新上传。</p>',
      '    <img src="hero.webp" alt="Product preview">',
      '    <button aria-label="Close panel" class="outline-none focus-visible:ring-2"><svg></svg></button>',
      '  </main>',
      '</body></html>',
    ].join('\n'));
    await writeFile(join(cleanDir, 'app.css'), [
      '.btn { transition: transform 160ms ease, opacity 160ms ease; }',
      '.fade-both { transition: opacity 160ms ease-in-out; }',
      '.micro-spring { transition: transform 240ms cubic-bezier(0.34, 1.18, 0.64, 1); }',
      '@keyframes fade { from { opacity: 0; } to { opacity: 1; } }',
      '@media (prefers-reduced-motion: reduce) { .btn { animation: none !important; transition: none !important; } }',
    ].join('\n'));

    const cleanLint = JSON.parse(runScript('scripts/lint-ui.mjs', [cleanDir, '--design', masterDesign, '--json']).stdout);
    assert.equal(cleanLint.errors, 0, JSON.stringify(cleanLint.findings));
    assert.equal(cleanLint.warnings, 0, JSON.stringify(cleanLint.findings));
    assert(!cleanLint.findings.some((f) => f.rule === 'no-ease-in-ui'), 'ease-in-out must not trigger no-ease-in-ui');
    assert(!cleanLint.findings.some((f) => f.rule === 'no-bounce-easing'), 'subtle overshoot cubic-bezier(0.34, 1.18, 0.64, 1) must not trigger no-bounce-easing');
    assert(!cleanLint.findings.some((f) => f.rule === 'no-global-transition-kill'), 'transition/animation: none !important inside prefers-reduced-motion must be allowed');
    for (const copyRule of ['no-ai-copy-phrase', 'no-vague-cta', 'no-generic-error', 'no-negative-parallel', 'no-triad-slogan', 'cjk-latin-spacing']) {
      assert(!cleanLint.findings.some((f) => f.rule === copyRule), `clean fixture should not trigger ${copyRule}: ${JSON.stringify(cleanLint.findings)}`);
    }

    // 5. lint-ui.mjs: defective fixture detects all mechanical rules
    const badDir = join(sandbox, 'bad-app');
    await mkdir(badDir, { recursive: true });
    await writeFile(join(badDir, 'Page.tsx'), [
      'import { MeshGradient } from "@paper-design/shaders";',
      'export function Page() {',
      '  return (',
      '    <div>',
      '      <meta name="viewport" content="width=device-width, user-scalable=no" />',
      '      <img src="/a.png" />',
      '      <button className="outline-none from-purple-500 to-pink-500 transition-all ease-in"><svg /></button>',
      '      <span className="uppercase tracking-widest text-xs">EYEBROW</span>',
      '      <h2 className="bg-clip-text text-transparent font-[\'Comic_Sans\'] rounded-[17px]">🚀 Launch</h2>',
      '      <span className="inline-block w-2 h-2 rounded-full animate-pulse" />',
      '      <select><option>A</option></select>',
      '      <input type="date" />',
      '      <select className="appearance-none"><option>Custom</option></select>',
      '      <input type="checkbox" className="sr-only" />',
      '      <div style={{ color: "#ff00aa80" }} className="card rounded-xl border-l-4">',
      '        <div',
      '          className="rounded-xl border p-4"',
      '        >multiline nested</div>',
      '      </div><div className="card">sibling same line</div>',
      '      <marquee>news</marquee>',
      '    </div>',
      '  );',
      '}',
    ].join('\n'));
    await writeFile(join(badDir, 'bad.css'), [
      '#facade { color: inherit; }',
      '.x:focus { outline: none; }',
      '.glow { box-shadow: 0 0 24px #3b82f6; font-family: "Comic Sans MS", sans-serif; border-radius: 17px; }',
      '.bouncy { transition: transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1); }',
      '.kill-motion { transition: none !important; }',
      '.layout-shift { transition: width 200ms ease-out; }',
      '.sluggish { transition: opacity 200ms ease-in; }',
      '@keyframes spin { to { transform: rotate(360deg); } }',
      '',
    ].join('\n'));

    const badLint = JSON.parse(runScript('scripts/lint-ui.mjs', [badDir, '--design', masterDesign, '--json'], { expectStatus: 1 }).stdout);
    const rulesHit = new Set(badLint.findings.map((f) => f.rule));
    for (const expectedRule of [
      'no-viewport-zoom-lock',
      'img-requires-alt',
      'icon-button-requires-label',
      'no-focus-outline-removal',
      'no-ai-purple-slop',
      'no-emoji-as-ui-icon',
      'no-unstyled-native-control',
      'no-raw-hex-in-components',
      'no-transition-all',
      'no-nested-cards',
      'respect-reduced-motion',
      'no-heavy-shader-in-operate',
      'no-gradient-text',
      'no-side-tab',
      'no-glow-halo',
      'no-pulsing-dot',
      'no-marquee',
      'no-bounce-easing',
      'no-global-transition-kill',
      'no-layout-prop-transition',
      'no-ease-in-ui',
      'no-kicker-above-heading',
      'design-system-font',
      'design-system-radius',
    ]) {
      assert(rulesHit.has(expectedRule), `Expected lint rule "${expectedRule}" to fire; got: ${[...rulesHit].join(', ')}`);
    }
    const nativeHits = badLint.findings.filter((f) => f.rule === 'no-unstyled-native-control');
    assert.equal(nativeHits.length, 2, `Expected exactly 2 unstyled native controls (bare select + date), got: ${JSON.stringify(nativeHits)}`);
    const nestedHits = badLint.findings.filter((f) => f.rule === 'no-nested-cards');
    assert.equal(nestedHits.length, 1, `Expected exactly 1 nested card (multiline JSX), not sibling after </div>, got: ${JSON.stringify(nestedHits)}`);
    const hexHits = badLint.findings.filter((f) => f.rule === 'no-raw-hex-in-components');
    assert(hexHits.some((f) => f.message.includes('#ff00aa80')), 'Expected 8-digit hex #ff00aa80 to be flagged');
    assert(!hexHits.some((f) => f.message.includes('#facade')), 'CSS ID selector #facade must not be flagged as hex color');
    assert(badLint.findings.some((f) => f.rule === 'design-system-font' && f.file.endsWith('Page.tsx')), 'Expected JSX Tailwind arbitrary font drift detection');
    assert(badLint.findings.some((f) => f.rule === 'design-system-radius' && f.file.endsWith('Page.tsx')), 'Expected JSX Tailwind arbitrary radius drift detection');

    // 5a. lint-ui.mjs: immediate tier, --no-advisory, --quiet-clean, and inline ignores + --report-unused-ignores
    const immLint = JSON.parse(
      runScript('scripts/lint-ui.mjs', [badDir, '--design', masterDesign, '--tier', 'immediate', '--json'], { expectStatus: 1 }).stdout,
    );
    const immRules = new Set(immLint.findings.map((f) => f.rule));
    assert(immRules.has('no-gradient-text') && immRules.has('design-system-font') && immRules.has('no-glow-halo'));
    assert(!immRules.has('no-marquee') && !immRules.has('no-bounce-easing') && !immRules.has('respect-reduced-motion'));

    const noAdvLint = JSON.parse(
      runScript('scripts/lint-ui.mjs', [badDir, '--design', masterDesign, '--no-advisory', '--json'], { expectStatus: 1 }).stdout,
    );
    assert.equal(noAdvLint.advisories, 0);
    assert(!noAdvLint.findings.some((f) => f.rule === 'no-bounce-easing' || f.rule === 'design-system-radius'));

    const quietOut = runScript('scripts/lint-ui.mjs', [cleanDir, '--design', masterDesign, '--quiet-clean']).stdout;
    assert.equal(quietOut, '', `Expected 0-byte stdout for --quiet-clean, got: ${JSON.stringify(quietOut)}`);

    const ignoreDir = join(sandbox, 'ignore-app');
    await mkdir(ignoreDir, { recursive: true });
    await writeFile(join(ignoreDir, 'sample.css'), [
      '/* pd-disable-next-line no-glow-halo: intentional brand neon fixture */',
      '.brand-neon { box-shadow: 0 0 24px #3b82f6; }',
      '/* pd-disable-next-line no-marquee: stale waiver */',
      '.plain { color: inherit; }',
      '',
    ].join('\n'));
    const ignoreLint = JSON.parse(
      runScript('scripts/lint-ui.mjs', [ignoreDir, '--report-unused-ignores', '--json']).stdout,
    );
    assert(!ignoreLint.findings.some((f) => f.rule === 'no-glow-halo'), 'Inline pd-disable-next-line should suppress no-glow-halo');
    assert.equal(ignoreLint.unusedIgnoreCount, 1);
    assert(ignoreLint.findings.some((f) => f.rule === 'unused-ignore' && f.ignoredRule === 'no-marquee'));

    // 5b. lint-ui.mjs: cross-file Tailwind + @layer base focus-visible detection (including comments & *:focus-visible)
    const twBadDir = join(sandbox, 'tw-bad-app');
    await mkdir(twBadDir, { recursive: true });
    await writeFile(join(twBadDir, 'tailwind.css'), '@import "tailwindcss";\n');
    await writeFile(
      join(twBadDir, 'base.css'),
      '@layer base {\n  p { margin: 0; }\n}\n/* global focus ring */\n:focus-visible {\n  outline: 2px solid #3291ff;\n}\n*:focus-visible {\n  outline: 2px solid #3291ff;\n}\n',
    );
    const twBadLint = JSON.parse(
      runScript('scripts/lint-ui.mjs', [twBadDir, '--design', masterDesign, '--json'], { expectStatus: 1 }).stdout,
    );
    const rawFocusHits = twBadLint.findings.filter((f) => f.rule === 'no-raw-focus-outline' && f.severity === 'error');
    assert.equal(
      rawFocusHits.length,
      2,
      `Expected 2 cross-file no-raw-focus-outline errors (commented :focus-visible + *:focus-visible); got: ${JSON.stringify(twBadLint.findings)}`,
    );

    const twCleanDir = join(sandbox, 'tw-clean-app');
    await mkdir(twCleanDir, { recursive: true });
    await writeFile(join(twCleanDir, 'tailwind.css'), '@import "tailwindcss";\n');
    await writeFile(
      join(twCleanDir, 'base.css'),
      '@layer base {\n  p { margin: 0; }\n  :focus-visible {\n    outline: none;\n    box-shadow: 0 0 0 2px var(--pd-color-accent);\n  }\n}\n',
    );
    const twCleanLint = JSON.parse(
      runScript('scripts/lint-ui.mjs', [twCleanDir, '--design', masterDesign, '--json']).stdout,
    );
    assert.equal(twCleanLint.errors, 0, JSON.stringify(twCleanLint.findings));

    // 5c. lint-ui.mjs: copy de-AI rules, immediate tier, waivers, and DESIGN.md copy contract
    const copyDir = join(sandbox, 'copy-app');
    await mkdir(copyDir, { recursive: true });
    await writeFile(join(copyDir, 'Landing.tsx'), [
      'const unlockedCount = 0;',
      "const features = [{ title: 'Seamless sync for every team', description: '一站式管理你的全部数据' }];",
      'export function Landing() {',
      '  return (',
      '    <main>',
      '      <h1>重新定义团队协作</h1>',
      '      <p>不只是工具，更是你的伙伴。</p>',
      '      <p>更快、更稳、更智能</p>',
      '      <a href="/signup">立即开始 →</a>',
      '      {/* pd-disable-next-line no-vague-cta: fixture waiver */}',
      '      <button type="button">Learn more</button>',
      '      <p>出错了，请稍后再试</p>',
      '      <p>支持Markdown导出</p>',
      '      <p>黑科技加持</p>',
      '      {/* 赋能 只出现在注释里 */}',
      '      <input placeholder="Unlock your potential" />',
      '    </main>',
      '  );',
      '}',
      '',
    ].join('\n'));

    const copyLint = JSON.parse(runScript('scripts/lint-ui.mjs', [copyDir, '--json']).stdout);
    const copyRulesHit = new Set(copyLint.findings.map((f) => f.rule));
    for (const expectedCopyRule of [
      'no-ai-copy-phrase',
      'no-vague-cta',
      'no-generic-error',
      'no-negative-parallel',
      'no-triad-slogan',
      'cjk-latin-spacing',
    ]) {
      assert(copyRulesHit.has(expectedCopyRule), `Expected copy rule "${expectedCopyRule}" to fire; got: ${[...copyRulesHit].join(', ')}`);
    }
    const vagueCtaHits = copyLint.findings.filter((f) => f.rule === 'no-vague-cta');
    assert.equal(vagueCtaHits.length, 1, `Expected exactly 1 no-vague-cta (Learn more waived), got: ${JSON.stringify(vagueCtaHits)}`);
    assert(!copyLint.findings.some((f) => f.message.includes('赋能')), 'Comment-only 赋能 must not trigger copy rule');
    const unlockHits = copyLint.findings.filter((f) => f.rule === 'no-ai-copy-phrase' && /unlock/i.test(f.message));
    assert.equal(unlockHits.length, 1, `Expected exactly 1 unlock hit (not unlockedCount identifier), got: ${JSON.stringify(unlockHits)}`);
    for (const expectedPhrase of ['Seamless', '一站式', '重新定义']) {
      assert(
        copyLint.findings.some((f) => f.rule === 'no-ai-copy-phrase' && f.message.includes(expectedPhrase)),
        `Expected no-ai-copy-phrase to flag "${expectedPhrase}": ${JSON.stringify(copyLint.findings)}`,
      );
    }

    const copyImmLint = JSON.parse(runScript('scripts/lint-ui.mjs', [copyDir, '--tier', 'immediate', '--json']).stdout);
    assert(copyImmLint.findings.some((f) => f.rule === 'no-ai-copy-phrase'), 'immediate tier should include no-ai-copy-phrase');
    assert(!copyImmLint.findings.some((f) => f.rule === 'no-generic-error'), 'immediate tier should exclude no-generic-error');

    const copyDesignPath = join(sandbox, 'copy-DESIGN.md');
    await writeFile(
      copyDesignPath,
      (await readFile(masterDesign, 'utf8')).replace(/copy:[\s\S]*?(?=\n---)/, 'copy:\n  voice: [直接, 精确, 克制]\n  banned: [黑科技]\n  allowed: [一站式]'),
    );
    const copyDesignVal = JSON.parse(runScript('scripts/design-tokens.mjs', ['validate', copyDesignPath, '--json']).stdout);
    assert.equal(copyDesignVal.valid, true, `copy-DESIGN.md failed validation: ${copyDesignVal.errors.join('; ')}`);
    assert.deepEqual(copyDesignVal.warnings, [], `copy-DESIGN.md emitted warnings: ${copyDesignVal.warnings.join('; ')}`);

    const copyContractLint = await lintMod.lintTargets([copyDir], { designPath: copyDesignPath, cwd: sandbox });
    assert(!copyContractLint.findings.some((f) => f.message.includes('一站式')), 'copy.allowed should suppress 一站式');
    assert(copyContractLint.findings.some((f) => f.rule === 'no-ai-copy-phrase' && f.message.includes('黑科技')), 'copy.banned should flag 黑科技');

    const badCopyDesignPath = join(sandbox, 'bad-copy-DESIGN.md');
    await writeFile(
      badCopyDesignPath,
      (await readFile(masterDesign, 'utf8')).replace(/copy:[\s\S]*?(?=\n---)/, 'copy:\n  banned: oops'),
    );
    const badCopyVal = JSON.parse(runScript('scripts/design-tokens.mjs', ['validate', badCopyDesignPath, '--json'], { expectStatus: 1 }).stdout);
    assert(
      badCopyVal.errors.some((e) => e.includes('copy.banned must be a list of strings')),
      `Expected copy.banned validation error, got: ${JSON.stringify(badCopyVal.errors)}`,
    );

    // 6. lint-ui.mjs: allow list in DESIGN.md suppresses exempted rule
    const exemptDesign = join(sandbox, 'exempt-DESIGN.md');
    await writeFile(exemptDesign, (await readFile(masterDesign, 'utf8')).replace('mode: operate', 'mode: operate\nallow: [no-ai-purple-slop, no-heavy-shader-in-operate]'));
    const exemptLint = await lintMod.lintTargets([badDir], { designPath: exemptDesign, cwd: sandbox });
    const exemptRules = new Set(exemptLint.findings.map((f) => f.rule));
    assert(!exemptRules.has('no-ai-purple-slop'));
    assert(!exemptRules.has('no-heavy-shader-in-operate'));

    // 6a. lint-ui.mjs: motion-claimed-motion-shown for dials.motion >= 4
    const staticPersuadeDir = join(sandbox, 'static-persuade');
    await mkdir(staticPersuadeDir, { recursive: true });
    await writeFile(join(staticPersuadeDir, 'index.html'), '<!doctype html><html lang="en"><body><main><h1>Static Hero</h1></main></body></html>\n');
    await writeFile(join(staticPersuadeDir, 'style.css'), 'body { margin: 0; }\n');
    const staticPersuadeLint = JSON.parse(
      runScript('scripts/lint-ui.mjs', [staticPersuadeDir, '--design', persuadeDesign, '--json']).stdout,
    );
    assert(
      staticPersuadeLint.findings.some((f) => f.rule === 'motion-claimed-motion-shown' && f.severity === 'warn'),
      `Expected motion-claimed-motion-shown warning for static persuade page; got: ${JSON.stringify(staticPersuadeLint.findings)}`,
    );

    const exemptMotionDesign = join(sandbox, 'exempt-motion-DESIGN.md');
    await writeFile(exemptMotionDesign, (await readFile(persuadeDesign, 'utf8')).replace('mode: persuade', 'mode: persuade\nallow: [motion-claimed-motion-shown]'));
    const exemptMotionLint = JSON.parse(
      runScript('scripts/lint-ui.mjs', [staticPersuadeDir, '--design', exemptMotionDesign, '--json']).stdout,
    );
    assert(!exemptMotionLint.findings.some((f) => f.rule === 'motion-claimed-motion-shown'));

    await writeFile(join(staticPersuadeDir, 'style.css'), 'body { margin: 0; }\n.cta { transition: transform 160ms ease-out; }\n');
    const movingPersuadeLint = JSON.parse(
      runScript('scripts/lint-ui.mjs', [staticPersuadeDir, '--design', persuadeDesign, '--json']).stdout,
    );
    assert(!movingPersuadeLint.findings.some((f) => f.rule === 'motion-claimed-motion-shown'));

    // 7. shoot.mjs: size parsing, dry-run plan, and live CDP capture when local Chromium is available
    const parsedSizes = shootMod.parseSizes('desktop,mobile,1280x800');
    assert.equal(parsedSizes.length, 3);
    assert.equal(parsedSizes[1].width, 390);
    assert.equal(parsedSizes[1].height, 844);
    assert.throws(() => shootMod.parseSizes('huge'));

    const shotFixture = join(sandbox, 'shoot-page.html');
    await writeFile(shotFixture, [
      '<!doctype html>',
      '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
      '<title>Shoot Fixture</title>',
      '<style>',
      'body{margin:0;font-family:sans-serif;background:#ffffff;color:#111827}',
      '@media (prefers-color-scheme: dark) { body { background:#0f172a; color:#f8fafc; } }',
      '.wide{width:600px;height:40px;background:#334155;color:#ffffff}',
      '#open{transition:transform 160ms ease-out}',
      '@media (prefers-reduced-motion: reduce) { #open { transition: none; } }',
      '#name:focus{outline:2px solid #3291ff}',
      '.low-c{color:#cccccc;background:#ffffff}',
      '.tiny{font-size:9px}',
      '.stuck{opacity:0}',
      '.tight{font-size:16px;line-height:1.1;width:1100px}',
      '.clip-box{position:relative;overflow:hidden;width:120px;height:32px}',
      '.clip-menu{position:absolute;top:24px;left:0;width:200px;height:80px;background:#fff}',
      '</style>',
      '</head><body>',
      '<h1 id="hero">Fixture</h1>',
      '<h3>Skipped Heading</h3>',
      '<a id="cta" href="#">Dead CTA</a>',
      '<p class="low-c">Low contrast copy touching edge with <a href="https://example.com">inline link</a> inside prose</p>',
      '<div style="height:260px">Direct div text preventing false blank stretch gap</div>',
      '<p class="tiny">Tiny unreadable text</p>',
      '<p class="tight">This is a very long multi-line paragraph with tight leading and overly wide measure designed to trigger both line length and tight leading checks in our live Chromium audit fixture.</p>',
      '<div class="stuck">This hidden paragraph simulates a broken reveal animation that leaves a large block of copy stuck at opacity zero after page load completes.</div>',
      '<div class="clip-box"><div class="clip-menu" role="menu">Clipped menu</div></div>',
      '<div class="wide">overflow on mobile</div>',
      '<button id="open" style="width:20px;height:20px" onclick="document.getElementById(\'name\').dataset.opened=\'1\'">x</button>',
      '<input id="name" type="text" />',
      '</body></html>',
    ].join('\n'));

    const dryOut = JSON.parse(
      runScript('scripts/shoot.mjs', [
        shotFixture, '--sizes', 'desktop,mobile', '--click', '#open', '--focus', '#name',
        '--thesis', '#hero', '--action', '#cta', '--reduced-motion', '--color-scheme', 'dark', '--dry-run',
      ]).stdout,
    );
    assert.equal(dryOut.ok, true);
    assert.equal(dryOut.dryRun, true);
    assert.equal(dryOut.viewports.length, 2);
    assert.equal(dryOut.clickSelector, '#open');
    assert.equal(dryOut.focusSelector, '#name');
    assert.equal(dryOut.thesisSelector, '#hero');
    assert.equal(dryOut.actionSelector, '#cta');
    assert.equal(dryOut.reducedMotion, true);
    assert.equal(dryOut.colorScheme, 'dark');

    if (dryOut.available) {
      const shotOutDir = join(sandbox, 'shots');
      const liveOut = JSON.parse(
        runScript('scripts/shoot.mjs', [
          shotFixture, '--out', shotOutDir, '--sizes', 'desktop,mobile',
          '--click', '#open', '--focus', '#name', '--thesis', '#hero', '--action', '#cta', '--wait', '50',
        ]).stdout,
      );
      assert.equal(liveOut.ok, true);
      assert.equal(liveOut.captures.length, 2);
      const desktopCap = liveOut.captures.find((c) => c.name === 'desktop');
      const mobileCap = liveOut.captures.find((c) => c.name === 'mobile');
      assert.equal(desktopCap.metrics.horizontalOverflow, false);
      assert.equal(desktopCap.metrics.activeFocus?.id, 'name');
      assert.equal(desktopCap.metrics.activeFocus?.hasRawRectOutline, true);
      assert(desktopCap.metrics.contrast.lowContrastCount >= 1, 'Expected lowContrastCount >= 1');
      assert.equal(desktopCap.metrics.hiddenAtRest.suspicious, true, 'Expected hiddenAtRest.suspicious = true');
      assert.equal(desktopCap.metrics.motionSignals.hasMotion, true, 'Expected motionSignals.hasMotion = true');
      assert(desktopCap.metrics.motionSignals.transitionElements >= 1, 'Expected motionSignals.transitionElements >= 1');
      assert.equal(desktopCap.metrics.motionSignals.hasReducedMotionRule, true, 'Expected motionSignals.hasReducedMotionRule = true');
      assert(desktopCap.metrics.typography.undersizedTextCount >= 1, 'Expected undersizedTextCount >= 1');
      assert(desktopCap.metrics.typography.longLineCount >= 1, 'Expected longLineCount >= 1');
      assert(desktopCap.metrics.typography.tightLeadingCount >= 1, 'Expected tightLeadingCount >= 1');
      assert(desktopCap.metrics.typography.skippedHeadings.includes('h1->h3'), 'Expected skipped h1->h3');
      assert(desktopCap.metrics.layoutQuality.bodyEdgeTouchCount >= 1, 'Expected bodyEdgeTouchCount >= 1');
      assert(desktopCap.metrics.layoutQuality.clippedOverlayCount >= 1, 'Expected clippedOverlayCount >= 1');
      assert.equal(desktopCap.metrics.firstViewport.thesis?.passed, true, 'Expected #hero thesis visible in first viewport');
      assert.equal(desktopCap.metrics.firstViewport.action?.deadLink, true, 'Expected href="#" CTA flagged as deadLink');
      assert.equal(desktopCap.metrics.firstViewport.action?.passed, false, 'Dead link CTA should fail action check');
      assert.equal(mobileCap.metrics.horizontalOverflow, true, '600px element should trigger mobile horizontalOverflow');
      assert(mobileCap.metrics.smallTouchTargetCount >= 1, '20x20 button should trigger smallTouchTargets on mobile');
      assert(
        !mobileCap.metrics.smallTouchTargets.some((t) => t.text === 'inline link'),
        `Inline prose <a> link should be exempted from smallTouchTargets: ${JSON.stringify(mobileCap.metrics.smallTouchTargets)}`,
      );
      for (const cap of liveOut.captures) {
        const pngHeader = (await readFile(cap.screenshot)).subarray(0, 4);
        assert.deepEqual([...pngHeader], [0x89, 0x50, 0x4e, 0x47], `Expected valid PNG file at ${cap.screenshot}`);
      }

      // Verify --color-scheme dark activates prefers-color-scheme: dark media query
      const darkOutDir = join(sandbox, 'shots-dark');
      const darkOut = JSON.parse(
        runScript('scripts/shoot.mjs', [
          shotFixture, '--out', darkOutDir, '--sizes', 'desktop', '--color-scheme', 'dark', '--wait', '50',
        ]).stdout,
      );
      assert.equal(darkOut.ok, true);
      assert.equal(darkOut.colorScheme, 'dark');
      const darkPngHeader = (await readFile(darkOut.captures[0].screenshot)).subarray(0, 4);
      assert.deepEqual([...darkPngHeader], [0x89, 0x50, 0x4e, 0x47]);

      console.log('Plasticine design: tokens (WCAG), lint (v2), symlinked CLI, dry-run, and live Chromium light/dark audit passed.');
    } else {
      console.log('Plasticine design: tokens (WCAG), lint (v2), symlinked CLI, and shoot dry-run passed (no local Chromium for live capture).');
    }
  } finally {
    await rm(sandbox, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await checkPlasticineDesign(join(root, 'skills/design/plasticine-design'));
}
