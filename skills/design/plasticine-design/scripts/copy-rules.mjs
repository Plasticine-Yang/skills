// Zero-dependency UI copy de-AI rules for lint-ui.mjs.
// Scans visible markup text nodes, user-facing attributes, and qualifying string literals.

const SCRIPT_LANG_EXTS = new Set(['.html', '.htm', '.vue', '.svelte', '.astro']);
const JSX_EXTS = new Set(['.jsx', '.tsx', '.js', '.ts']);

const VAGUE_CTAS = new Set([
  '立即开始',
  '马上开始',
  '开始使用',
  '立即体验',
  '了解更多',
  '点击这里',
  '点击此处',
  'get started',
  'learn more',
  'click here',
  'start now',
  'try it now',
  'discover more',
  'explore more',
]);

const GENERIC_ERROR_RE = /出错了|出了点问题|发生(?:了)?(?:未知)?错误|未知错误|操作失败|系统繁忙|something went wrong|an (?:unexpected |unknown )?error (?:has )?occurred|\boops\b/i;
const RECOVERY_HINT_RE = /检查|联系|刷新|重新登录|重新上传|改为|超过|不能为空|格式|check|contact|refresh|sign in|log in|reconnect|must|exceed|invalid/i;
const NEGATIVE_PARALLEL_RE = /不(?:只|仅|止)是[^。！？!?]{1,24}?(?:更|而|还)是|与其说[^。！？!?]{1,24}?不如说|\b(?:not just|more than just|isn't just|is not just)\b/i;
const CJK_TRIAD_RE = /更[\p{Script=Han}]{1,4}[、，,]\s*更[\p{Script=Han}]{1,4}[、，,]\s*(?:也)?更[\p{Script=Han}]{1,4}/u;
const EN_TRIAD_RE = /\b(faster|smarter|simpler|better|easier|safer|stronger|cleaner)\s*,\s*(faster|smarter|simpler|better|easier|safer|stronger|cleaner)\s*(?:,\s*(?:and\s+)?|\s+and\s+)(?:faster|smarter|simpler|better|easier|safer|stronger|cleaner|more\s+[a-z]+)\b/i;
const CJK_LATIN_ADJACENT_RE = /\p{Script=Han}[A-Za-z0-9]|[A-Za-z0-9]\p{Script=Han}/u;
const HAN_RE = /\p{Script=Han}/u;
const LETTER_RE = /\p{L}/u;
const COPY_PROP_PREFIX_RE = /\b(?:title|subtitle|heading|headline|description|desc|summary|tagline|label|text|body|caption|message|cta|placeholder|hint|copy)\s*[:=]\s*\{?\s*$/i;
const PURE_LATIN_RE = /^[A-Za-z0-9\s'"\-/]+$/;

export const BUILTIN_AI_PHRASES = [
  // Chinese
  { id: '赋能', re: /赋能/g, hint: 'name the concrete action or capability' },
  { id: '助力', re: /助力/g, hint: 'state how it helps with a concrete verb' },
  { id: '打造', re: /打造/g, hint: 'use a plain verb like 构建, 创建, or 做' },
  { id: '一站式', re: /一站式/g, hint: 'list the actual features covered' },
  { id: '全方位', re: /全方位/g, hint: 'specify the exact scope' },
  { id: '全链路', re: /全链路/g, hint: 'name the start and end steps' },
  { id: '无缝', re: /无缝/g, hint: 'state what integrates or skips manual steps' },
  { id: '极致', re: /极致/g, hint: 'replace with a measurable fact or delete' },
  { id: '颠覆', re: /颠覆/g, hint: 'describe the verifiable difference' },
  { id: '重新定义', re: /重新定义/g, hint: 'state what the product does directly' },
  { id: '开启之旅', re: /开启[^，。！？,.!?\s]{0,8}之旅/g, hint: 'name the first step the user takes' },
  { id: '释放潜能', re: /释放[^，。！？,.!?\s]{0,6}(?:潜能|潜力)/g, hint: 'state the concrete outcome' },
  { id: '解锁', re: /解锁/g, hint: 'name the action or feature made available' },
  { id: '前所未有', re: /前所未有/g, hint: 'cite a real comparison or delete' },
  { id: '触手可及', re: /触手可及/g, hint: 'state where or how quickly to access it' },
  { id: '尽在掌握', re: /尽在掌握/g, hint: 'name the metric or control exposed' },
  { id: '沉浸式', re: /沉浸式/g, hint: 'describe the actual interaction or layout' },
  { id: '新纪元', re: /新纪元/g, hint: 'remove significance inflation' },
  { id: '新篇章', re: /新篇章/g, hint: 'remove significance inflation' },
  { id: '革命性', re: /革命性/g, hint: 'describe what changed concretely' },
  { id: '引领未来', re: /引领[^，。！？,.!?\s]{0,6}未来/g, hint: 'state a current, verifiable capability' },
  { id: '让更简单', re: /让[^，。！？,.!?]{1,12}(?:变得)?更(?:简单|轻松|高效)/g, hint: 'state which step is removed or shortened' },
  // English
  { id: 'unlock', re: /\bunlock(?:s|ed|ing)?\b/gi, hint: 'name the feature or capability directly' },
  { id: 'elevate', re: /\belevat(?:e|es|ed|ing)\b/gi, hint: 'replace with a concrete outcome' },
  { id: 'supercharge', re: /\bsupercharg(?:e|es|ed|ing)\b/gi, hint: 'state the measurable speed or output gain' },
  { id: 'seamless', re: /\bseamless(?:ly)?\b/gi, hint: 'explain which manual step is avoided' },
  { id: 'effortless', re: /\beffortless(?:ly)?\b/gi, hint: 'show how many clicks or steps it takes' },
  { id: 'empower', re: /\bempower(?:s|ed|ing)?\b/gi, hint: 'name what the user can now do' },
  { id: 'revolutionize', re: /\brevolutioni[sz](?:e|es|ed|ing)\b/gi, hint: 'state the concrete change' },
  { id: 'game-changer', re: /\bgame[- ]chang(?:er|ing)\b/gi, hint: 'replace hype with a verifiable fact' },
  { id: 'cutting-edge', re: /\bcutting[- ]edge\b/gi, hint: 'name the actual technology or method' },
  { id: 'next-gen', re: /\bnext[- ]gen(?:eration)?\b/gi, hint: 'state the version or concrete difference' },
  { id: 'all-in-one', re: /\ball[- ]in[- ]one\b/gi, hint: 'list what tools or steps are included' },
  { id: 'unleash', re: /\bunleash(?:es|ed|ing)?\b/gi, hint: 'use a direct verb for the user action' },
  { id: 'delve', re: /\bdelv(?:e|es|ed|ing)\b/gi, hint: 'use "read", "explore", or "inspect"' },
  { id: 'world-class', re: /\b(?:world|best)[- ]in?[- ]class\b/gi, hint: 'remove unsupported superlative' },
  { id: 'next-level', re: /\bto the next level\b/gi, hint: 'name the concrete improvement' },
  { id: 'fast-paced', re: /\bin today['’]s (?:fast[- ]paced|digital|modern)\b/gi, hint: 'drop filler opening and start with the fact' },
  { id: 'say-goodbye', re: /\bsay goodbye to\b/gi, hint: 'state what problem is removed directly' },
  { id: 'look-no-further', re: /\blook no further\b/gi, hint: 'delete promotional filler' },
  { id: 'transform-way', re: /\btransform(?:s|ed|ing)? the (?:way|how)\b/gi, hint: 'describe the specific workflow change' },
];

function blankNonNewlines(str) {
  return str.replace(/[^\n]/g, ' ');
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function maskBase(text) {
  // Preserve length and newlines so offsets map straight back to source text.
  let out = text
    .replace(/<!--[\s\S]*?-->/g, blankNonNewlines)
    .replace(/\/\*[\s\S]*?\*\//g, blankNonNewlines)
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, blankNonNewlines);
  // Only blank `//...` when at line start or preceded by whitespace, keeping `https://`.
  out = out.replace(/(^|\s)(\/\/[^\n]*)/gm, (_, prefix, comment) => prefix + blankNonNewlines(comment));
  return out;
}

function maskScripts(text) {
  return text.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, blankNonNewlines);
}

function compilePhraseRules(copyConfig) {
  const allowedIds = new Set();
  if (Array.isArray(copyConfig?.allowed)) {
    for (const item of copyConfig.allowed) {
      if (typeof item === 'string' && item.trim()) allowedIds.add(item.trim().toLowerCase());
    }
  }
  const rules = BUILTIN_AI_PHRASES.filter((entry) => !allowedIds.has(entry.id.toLowerCase()));

  if (Array.isArray(copyConfig?.banned)) {
    for (const item of copyConfig.banned) {
      if (typeof item !== 'string') continue;
      const phrase = item.trim();
      if (!phrase) continue;
      const escaped = escapeRegExp(phrase);
      const re = PURE_LATIN_RE.test(phrase)
        ? new RegExp(`\\b${escaped}\\b`, 'gi')
        : new RegExp(escaped, 'g');
      rules.push({
        id: `banned:${phrase.toLowerCase()}`,
        re,
        hint: 'listed in DESIGN.md copy.banned',
      });
    }
  }
  return rules;
}

function collectSegments(text, { ext, isMarkup }) {
  const baseMasked = maskBase(text);
  const markupMasked = SCRIPT_LANG_EXTS.has(ext) ? maskScripts(baseMasked) : baseMasked;
  const isJsx = JSX_EXTS.has(ext);
  const segments = [];

  if (isMarkup) {
    // a. Text nodes between tags
    for (const m of markupMasked.matchAll(/>([^<>]+)</g)) {
      const start = m.index + 1;
      const cleaned = m[1].replace(/\{[^{}]*\}/g, blankNonNewlines);
      if (!LETTER_RE.test(cleaned)) continue;
      if (isJsx && /[;=]|&&|\|\|/.test(cleaned)) continue;
      segments.push({ text: cleaned, offset: start });
    }

    // b. Visible HTML/JSX attributes
    for (const m of markupMasked.matchAll(/\b(?:placeholder|title|aria-label|alt|label)\s*=\s*(["'])(.*?)\1/g)) {
      const full = m[0];
      const val = m[2];
      if (!LETTER_RE.test(val)) continue;
      const valueOffset = m.index + full.indexOf(m[1]) + 1;
      segments.push({ text: val, offset: valueOffset });
    }
  }

  // c. String literals across non-style files (skip script content already unmasked for JSX)
  for (const m of baseMasked.matchAll(/(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) {
    const raw = m[2];
    const cleaned = raw.replace(/\$\{[^}]*\}/g, blankNonNewlines);
    if (!LETTER_RE.test(cleaned)) continue;
    const lineStart = baseMasked.lastIndexOf('\n', m.index - 1) + 1;
    const before = baseMasked.slice(lineStart, m.index);
    const hasHan = HAN_RE.test(cleaned);
    if (!hasHan && !COPY_PROP_PREFIX_RE.test(before)) continue;
    segments.push({ text: cleaned, offset: m.index + 1 });
  }

  return { segments, markupMasked };
}

function normalizeCtaLabel(inner) {
  return inner
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{[^{}]*\}/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s→›»>!！.。…]+|[\s→›»>!！.。…]+$/g, '')
    .trim();
}

export function lintCopy(text, { ext = '', isMarkup = false, copyConfig = null } = {}) {
  const findings = [];
  const seen = new Set();
  const phraseRules = compilePhraseRules(copyConfig);
  const { segments, markupMasked } = collectSegments(text, { ext, isMarkup });

  function pushFinding(rule, id, severity, index, message) {
    const key = `${rule}:${id}:${index}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({ rule, severity, index, message });
  }

  for (const seg of segments) {
    // 1. no-ai-copy-phrase
    for (const entry of phraseRules) {
      entry.re.lastIndex = 0;
      for (const m of seg.text.matchAll(entry.re)) {
        const absIndex = seg.offset + m.index;
        pushFinding(
          'no-ai-copy-phrase',
          entry.id,
          'warn',
          absIndex,
          `AI-flavored copy "${m[0]}": ${entry.hint} (see references/copy-voice.md).`,
        );
      }
    }

    // 3. no-generic-error
    const errMatch = seg.text.match(GENERIC_ERROR_RE);
    if (errMatch && !RECOVERY_HINT_RE.test(seg.text)) {
      pushFinding(
        'no-generic-error',
        'generic',
        'advisory',
        seg.offset + errMatch.index,
        `Generic error "${errMatch[0]}" gives no recovery step; state what failed and what the user can do next.`,
      );
    }

    // 4. no-negative-parallel
    const negMatch = seg.text.match(NEGATIVE_PARALLEL_RE);
    if (negMatch) {
      pushFinding(
        'no-negative-parallel',
        'parallel',
        'advisory',
        seg.offset + negMatch.index,
        `Negative parallelism "${negMatch[0]}" reads like AI hype; state what it is or does directly.`,
      );
    }

    // 5. no-triad-slogan
    const triadMatch = seg.text.match(CJK_TRIAD_RE) ?? seg.text.match(EN_TRIAD_RE);
    if (triadMatch) {
      pushFinding(
        'no-triad-slogan',
        'triad',
        'advisory',
        seg.offset + triadMatch.index,
        `Triad slogan "${triadMatch[0]}"; keep only the single claim you can back with evidence.`,
      );
    }

    // 6. cjk-latin-spacing (first hit per segment)
    const spacingMatch = seg.text.match(CJK_LATIN_ADJACENT_RE);
    if (spacingMatch) {
      pushFinding(
        'cjk-latin-spacing',
        'spacing',
        'advisory',
        seg.offset + spacingMatch.index,
        `Missing space between CJK and Latin/number near "${spacingMatch[0]}"; add spacing or set allow: [cjk-latin-spacing] in DESIGN.md.`,
      );
    }
  }

  // 2. no-vague-cta (markup only)
  if (isMarkup) {
    const ctaRe = /<(button|a|Button|Link)\b(?:[^>{]|\{[^}]*\})*>([\s\S]*?)<\/\1>/g;
    for (const m of markupMasked.matchAll(ctaRe)) {
      const label = normalizeCtaLabel(m[2]);
      if (!label) continue;
      if (VAGUE_CTAS.has(label.toLowerCase())) {
        pushFinding(
          'no-vague-cta',
          label.toLowerCase(),
          'warn',
          m.index,
          `Vague CTA "${label}"; name the concrete action and object (e.g. "导出 CSV", "Create project").`,
        );
      }
    }
  }

  return findings;
}
