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
    // 1. design-tokens.mjs: init across all three surface modes, overwrite guard, symlink guard
    for (const mode of ['persuade', 'operate', 'read']) {
      const outPath = join(sandbox, `${mode}-DESIGN.md`);
      const initOut = JSON.parse(runScript('scripts/design-tokens.mjs', ['init', '--mode', mode, '--name', `App ${mode}`, '--out', outPath]).stdout);
      assert.equal(initOut.mode, mode);
      const valOut = JSON.parse(runScript('scripts/design-tokens.mjs', ['validate', outPath, '--json']).stdout);
      assert.equal(valOut.valid, true, `${mode} preset failed validation: ${valOut.errors.join('; ')}`);
      assert.deepEqual(valOut.errors, []);
    }

    const opDesign = join(sandbox, 'operate-DESIGN.md');
    runScript('scripts/design-tokens.mjs', ['init', '--mode', 'operate', '--out', opDesign], { expectStatus: 1 });
    runScript('scripts/design-tokens.mjs', ['init', '--mode', 'read', '--out', opDesign, '--force'], { expectStatus: 0 });
    const symlinkTarget = join(sandbox, 'linked-DESIGN.md');
    await symlink(opDesign, symlinkTarget);
    runScript('scripts/design-tokens.mjs', ['init', '--mode', 'operate', '--out', symlinkTarget, '--force'], { expectStatus: 1 });

    // 1a. design-tokens.mjs: presets listing, validation, CSS surface-recessed export, init --preset, and guards
    const presetsOut = JSON.parse(runScript('scripts/design-tokens.mjs', ['presets', '--json']).stdout);
    assert(Array.isArray(presetsOut), 'presets --json should return an array');
    const presetSlugs = new Set(presetsOut.map((p) => p.slug));
    for (const expectedSlug of [
      'acid-swiss-neo-brutal',
      'clinical-sterile-lab',
      'dieter-rams-functional',
      'kids-crayon',
      'museum-plaque',
      'remote-hub',
      'thermal-receipt',
    ]) {
      assert(presetSlugs.has(expectedSlug), `Expected ${expectedSlug} preset`);
    }
    for (const p of presetsOut) {
      const presetFile = join(skillLink, 'presets', `${p.slug}.md`);
      const pVal = JSON.parse(runScript('scripts/design-tokens.mjs', ['validate', presetFile, '--json']).stdout);
      assert.equal(pVal.valid, true, `Preset ${p.slug} failed validation: ${pVal.errors.join('; ')}`);
      assert.deepEqual(pVal.errors, []);
      assert.deepEqual(pVal.warnings, [], `Preset ${p.slug} emitted warnings: ${pVal.warnings.join('; ')}`);
      const pCss = runScript('scripts/design-tokens.mjs', ['export', presetFile, '--format', 'css']).stdout;
      assert(pCss.includes('--pd-color-surface-recessed:'), `Preset ${p.slug} CSS export missing --pd-color-surface-recessed`);
    }

    const presetDesignOut = join(sandbox, 'preset-DESIGN.md');
    const initPresetRes = JSON.parse(
      runScript('scripts/design-tokens.mjs', [
        'init', '--preset', 'dieter-rams-functional', '--name', 'Synth Console', '--out', presetDesignOut,
      ]).stdout,
    );
    assert.equal(initPresetRes.preset, 'dieter-rams-functional');
    assert.equal(initPresetRes.mode, 'operate');
    assert.equal(initPresetRes.name, 'Synth Console');
    const initPresetVal = JSON.parse(runScript('scripts/design-tokens.mjs', ['validate', presetDesignOut, '--json']).stdout);
    assert.equal(initPresetVal.valid, true);
    assert.deepEqual(initPresetVal.errors, []);
    const presetDesignText = await readFile(presetDesignOut, 'utf8');
    assert(presetDesignText.includes('name: "Synth Console"'), 'Expected custom name written into initialized preset');
    assert(presetDesignText.includes('博朗') || presetDesignText.includes('Dieter Rams'), 'Expected preset body preserved');

    runScript('scripts/design-tokens.mjs', ['init', '--preset', '../escape', '--out', join(sandbox, 'bad1.md')], { expectStatus: 1 });
    runScript('scripts/design-tokens.mjs', ['init', '--preset', 'nonexistent-style', '--out', join(sandbox, 'bad2.md')], { expectStatus: 1 });
    runScript('scripts/design-tokens.mjs', ['init', '--preset', 'dieter-rams-functional', '--mode', 'read', '--out', join(sandbox, 'bad3.md')], { expectStatus: 1 });

    // 2. Page override merge + CSS & DTCG export
    const masterDesign = join(sandbox, 'master-DESIGN.md');
    await tokensMod.initDesignMd({ mode: 'operate', name: 'Console', outPath: masterDesign });
    const pageOverride = join(sandbox, 'landing-override.md');
    await writeFile(pageOverride, [
      '---',
      'mode: persuade',
      'dials: { variance: 8, motion: 6, density: 2 }',
      'colors:',
      '  accent: "oklch(0.62 0.18 160)"',
      '---',
      'Landing hero override rationale.',
      '',
    ].join('\n'));

    const css = runScript('scripts/design-tokens.mjs', ['export', masterDesign, '--page', pageOverride, '--format', 'css']).stdout;
    assert(css.includes('--pd-color-accent: oklch(0.62 0.18 160);'));
    assert(css.includes('--pd-space-1: 8px;'), 'Spacious density=2 should export 8px base unit');
    assert(css.includes('[data-theme="dark"]'));
    assert(css.includes('@media (prefers-color-scheme: dark)'));

    const dtcgPath = join(sandbox, 'out/tokens.json');
    runScript('scripts/design-tokens.mjs', ['export', masterDesign, '--format', 'dtcg', '--out', dtcgPath]);
    const dtcg = JSON.parse(await readFile(dtcgPath, 'utf8'));
    assert.equal(dtcg.color.bg.$type, 'color');
    assert.equal(dtcg.dials.density.$value, 8);
    assert.equal(dtcg.spacing['1'].$value, '4px', 'Dense operate mode should export 4px base unit');

    // 2a. Multi-theme export (--themes-dir, --theme-attr) & validation
    const themesDir = join(sandbox, 'themes');
    await mkdir(themesDir, { recursive: true });
    await writeFile(join(themesDir, 'braun.md'), [
      '---',
      'colors:',
      '  accent: "oklch(0.60 0.19 38)"',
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
    assert(multiCss.includes('--pd-color-accent: oklch(0.60 0.19 38);'));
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
    assert.equal(multiDtcg.themes.braun.color.accent.$value, 'oklch(0.60 0.19 38)');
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
      '    <img src="hero.webp" alt="Product preview">',
      '    <button aria-label="Close panel" class="outline-none focus-visible:ring-2"><svg></svg></button>',
      '  </main>',
      '</body></html>',
    ].join('\n'));
    await writeFile(join(cleanDir, 'app.css'), [
      '.btn { transition: transform 160ms ease, opacity 160ms ease; }',
      '@keyframes fade { from { opacity: 0; } to { opacity: 1; } }',
      '@media (prefers-reduced-motion: reduce) { .btn { animation: none; transition: none; } }',
    ].join('\n'));

    const cleanLint = JSON.parse(runScript('scripts/lint-ui.mjs', [cleanDir, '--design', masterDesign, '--json']).stdout);
    assert.equal(cleanLint.errors, 0, JSON.stringify(cleanLint.findings));
    assert.equal(cleanLint.warnings, 0, JSON.stringify(cleanLint.findings));

    // 5. lint-ui.mjs: defective fixture detects all mechanical rules
    const badDir = join(sandbox, 'bad-app');
    await mkdir(badDir, { recursive: true });
    await writeFile(join(badDir, 'Page.tsx'), [
      'import { MeshGradient } from "@paper-design/shaders";',
      '// Install via npx shadcn@latest add liquid-glass',
      'export function Page() {',
      '  return (',
      '    <div>',
      '      <meta name="viewport" content="width=device-width, user-scalable=no" />',
      '      <img src="/a.png" />',
      '      <button className="outline-none from-purple-500 to-pink-500 transition-all"><svg /></button>',
      '      <span className="uppercase tracking-widest text-xs">EYEBROW</span>',
      '      <h2 className="bg-clip-text text-transparent">🚀 Launch</h2>',
      '      <span className="inline-block w-2 h-2 rounded-full animate-pulse" />',
      '      <div style={{ color: "#ff00aa" }} className="card rounded-xl border-l-4">',
      '        <div className="rounded-xl border p-4">nested</div>',
      '      </div>',
      '      <marquee>news</marquee>',
      '      <GlassCard className="min-h-screen">full screen glass</GlassCard>',
      '    </div>',
      '  );',
      '}',
    ].join('\n'));
    await writeFile(join(badDir, 'bad.css'), [
      '.x:focus { outline: none; }',
      '.glow { box-shadow: 0 0 24px #3b82f6; font-family: "Comic Sans MS", sans-serif; border-radius: 17px; }',
      '.bouncy { transition: transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1); }',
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
      'no-raw-hex-in-components',
      'no-transition-all',
      'no-nested-cards',
      'respect-reduced-motion',
      'liquid-glass-guard',
      'no-heavy-shader-in-operate',
      'no-gradient-text',
      'no-side-tab',
      'no-glow-halo',
      'no-pulsing-dot',
      'no-marquee',
      'no-bounce-easing',
      'no-kicker-above-heading',
      'design-system-font',
      'design-system-radius',
    ]) {
      assert(rulesHit.has(expectedRule), `Expected lint rule "${expectedRule}" to fire; got: ${[...rulesHit].join(', ')}`);
    }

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

    // 5b. lint-ui.mjs: cross-file Tailwind + @layer base focus-visible detection
    const twBadDir = join(sandbox, 'tw-bad-app');
    await mkdir(twBadDir, { recursive: true });
    await writeFile(join(twBadDir, 'tailwind.css'), '@import "tailwindcss";\n');
    await writeFile(
      join(twBadDir, 'base.css'),
      '@layer base {\n  p { margin: 0; }\n}\n:focus-visible {\n  outline: 2px solid #3291ff;\n}\n',
    );
    const twBadLint = JSON.parse(
      runScript('scripts/lint-ui.mjs', [twBadDir, '--design', masterDesign, '--json'], { expectStatus: 1 }).stdout,
    );
    assert(
      twBadLint.findings.some((f) => f.rule === 'no-raw-focus-outline' && f.severity === 'error'),
      `Expected cross-file no-raw-focus-outline error; got: ${JSON.stringify(twBadLint.findings)}`,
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

    // 6. lint-ui.mjs: allow list in DESIGN.md suppresses exempted rule
    const exemptDesign = join(sandbox, 'exempt-DESIGN.md');
    await writeFile(exemptDesign, (await readFile(masterDesign, 'utf8')).replace('mode: operate', 'mode: operate\nallow: [no-ai-purple-slop, no-heavy-shader-in-operate]'));
    const exemptLint = await lintMod.lintTargets([badDir], { designPath: exemptDesign, cwd: sandbox });
    const exemptRules = new Set(exemptLint.findings.map((f) => f.rule));
    assert(!exemptRules.has('no-ai-purple-slop'));
    assert(!exemptRules.has('no-heavy-shader-in-operate'));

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
      '.wide{width:600px;height:40px;background:#334155;color:#ffffff}',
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
      '<p class="low-c">Low contrast copy touching edge</p>',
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
        '--thesis', '#hero', '--action', '#cta', '--reduced-motion', '--dry-run',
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
      for (const cap of liveOut.captures) {
        const pngHeader = (await readFile(cap.screenshot)).subarray(0, 4);
        assert.deepEqual([...pngHeader], [0x89, 0x50, 0x4e, 0x47], `Expected valid PNG file at ${cap.screenshot}`);
      }
      console.log('Plasticine design: tokens, lint (P1/P2), symlinked CLI, dry-run, and live Chromium dual-viewport audit passed.');
    } else {
      console.log('Plasticine design: tokens, lint (P1/P2), symlinked CLI, and shoot dry-run passed (no local Chromium for live capture).');
    }
  } finally {
    await rm(sandbox, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await checkPlasticineDesign(join(root, 'skills/design/plasticine-design'));
}
