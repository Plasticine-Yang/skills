---
schema: plasticine-design/v1
name: "User Interviews"
mode: persuade
dials:
  variance: 6
  motion: 4
  density: 4
colors:
  bg: "oklch(0.974 0.006 185.3)"
  surface: "oklch(0.946 0.013 202.9)"
  surface-raised: "oklch(1.000 0.000 89.9)"
  surface-recessed: "oklch(0.937 0.014 53.3)"
  border: "oklch(0.866 0.019 200.8)"
  border-strong: "oklch(0.364 0.056 198.5)"
  ink: "oklch(0.218 0.000 89.9)"
  ink-muted: "oklch(0.426 0.017 224.9)"
  accent: "oklch(0.439 0.064 198.0)"
  accent-ink: "oklch(0.985 0.003 185.0)"
  navy: "oklch(0.318 0.079 257.6)"
  pine: "oklch(0.364 0.056 198.5)"
  forest: "oklch(0.444 0.075 176.1)"
  lake: "oklch(0.524 0.074 197.6)"
  sage: "oklch(0.724 0.088 174.5)"
  mint-mist: "oklch(0.813 0.043 200.0)"
  sea-foam: "oklch(0.893 0.024 199.9)"
  rose: "oklch(0.792 0.053 348.2)"
  blush: "oklch(0.937 0.014 53.3)"
  charcoal-navy: "oklch(0.313 0.017 227.2)"
  illus-ink: "oklch(0.242 0.009 341.1)"
typography:
  display: "'Source Serif 4', 'Lora', 'Crimson Pro', Georgia, serif"
  body: "'DM Sans', 'Inter', system-ui, -apple-system, sans-serif"
  mono: "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace"
  base-size: "15px"
  line-height: 1.5
radius:
  sm: "12px"
  md: "24px"
  lg: "48px"
  full: "9999px"
motion:
  fast: "150ms"
  base: "240ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: editorial-print
  theme: light
  summary: "淡薄荷纸面上的手绘田野笔记：文学衬线与几何无衬线混排，深青绿胶囊按钮与腮红标注块。"
  tagline: "Hand-drawn research field notes on warm mint paper with deep teal pills and blush accents."
  fonts: "Source Serif 4 / DM Sans / IBM Plex Mono"
  swatches: ["#f2f8f7", "#e4f0f1", "#1c5d5f", "#d6aec1", "#16325a"]
---

# User Interviews — Style Reference
> Hand-drawn research field notes on warm paper.

**Theme:** light

A sunlit qualitative-research language built on a warm off-white canvas (`#f2f8f7`) with pale mint (`#e4f0f1`) and blush (`#f2e8e2` / `#d6aec1`) accent surfaces. Typography pairs a literary serif for editorial headlines with a geometric humanist sans for confident UI, while uppercase `IBM Plex Mono` labels with wide tracking act as section eyebrows — the overall rhythm feels like a well-edited research journal translated into a calm study desk. A deep teal (`#1c5d5f`) drives primary actions, paired with ink navy (`#16325a`) secondary buttons and dusty rose annotations that never compete for attention. Hand-drawn line illustrations and pill-shaped controls keep the interface human, flat, and warmly tactile.

## Motion Thesis

- **主角时刻**：点击受访者笔记卡或切换队列后，右侧手绘 SVG 批注线稿（粉笔荧光划线与标记圈线）沿 `stroke-dashoffset` 平滑落笔描边，配星芒弹簧显影，宛如研究员现场圈注洞察。
- **状态连续性**：筛选药丸配备以 `clip-path: inset(... round 9999px)` 驱动的共享高亮底平滑滑移；4 张田野笔记卡保持 DOM 节点复用，在筛选切换与置顶时执行真正的 **WAAPI FLIP 空间重排**。
- **即时触感**：点击 `Pin Insight` 触发按钮与卡片 `spring` 微弹置顶（过冲 ≤ 25%）、计数跳变与底部轻量 Toast 滑入；所有控件按压响应 `150ms` 内 `scale(0.97)`。
- **预算**：仅动画化 `transform`、`opacity`、`clip-path` 与 SVG `stroke-dashoffset`，零布局属性过渡、零持续循环动效；全页动效严格遵守 `@media (prefers-reduced-motion: reduce)` 降级。

## Colors

| Name | Value | Role |
|------|-------|------|
| Paper White | `#f2f8f7` | Page canvas — warm near-white with subtle mint tint, never sterile pure white |
| Card Mint | `#e4f0f1` | Primary card and panel surfaces lifting gently off the canvas |
| Blush Sand | `#f2e8e2` | Warm alternating panel surface and note background |
| Deep Teal | `#1c5d5f` | Primary filled action button (`7.03:1` on Paper White, `7.55:1` with white text) |
| Pine Shadow | `#0e4749` | Outlined ghost borders and deep teal link accents |
| Forest Floor | `#156152` | Hover and pressed state for teal primary controls |
| Lake Teal | `#2a7779` | Mid-saturation teal for decorative illustration fills and border accents |
| Sage | `#65b8a2` | Soft accent strokes, dots, and hand-drawn illustration leaves/stars |
| Ink Navy | `#16325a` | Secondary filled CTA button and alternate study-track highlights (`12.82:1` with white text) |
| Dusty Rose | `#d6aec1` | Warm highlight tags, annotation washes, and blush illustration tints |
| Mint Mist | `#a2cbcd` | Pale teal outlines and decorative washes |
| Sea Foam | `#cae1e2` | Lightest cool highlight washes behind line illustrations |
| Soft Black | `#1a1a1a` | High-contrast headline and body ink (`16.20:1` on Paper White, `14.95:1` on Card Mint) |
| Charcoal Navy | `#283338` | Primary navigation text and chip labels |
| Muted Ink | `#455156` | Accessible metadata, quotes, and secondary labels (`7.62:1` on Paper White, `7.03:1` on Card Mint) |
| Illustration Ink | `#231e21` | Hand-drawn SVG ink outlines and sketch borders |

## Typography

### Display Serif — Literary headings and pull quotes
A warm literary serif (`Source Serif 4`, `Lora`, `Crimson Pro`, `Georgia` fallback) for hero headlines, card titles, and italic pull-quote emphasis. Gives qualitative research an editorial journal feel.
- **Weights:** 400, 500, 700 (italic emphasis)
- **Sizes:** 24px, 32px, 44px, 54px
- **Line height:** 1.14–1.32
- **Letter spacing:** normal to `-0.015em`

### Geometric Sans — Primary UI and body copy
Friendly geometric humanist sans (`DM Sans`, `Inter`, `system-ui` fallback) for body prose, navigation links, buttons, and filter chips.
- **Weights:** 400, 500, 700
- **Sizes:** 12px, 13px, 14px, 15px, 16px, 18px
- **Line height:** 1.38–1.55
- **Letter spacing:** `-0.01em` at 18px+, slightly open at small labels

### IBM Plex Mono — Eyebrows, cohort IDs, and field-note tags
Always uppercase with wide tracking (`0.04em`–`0.06em`), functioning as the researcher's catalog annotation voice alongside small colored dots.
- **Weights:** 400, 500, 600
- **Sizes:** 11px, 12px, 13px, 14px
- **Line height:** 1.35–1.5

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing |
|------|--------|--------|------|-------------|----------------|
| eyebrow | Mono | 500 | 12px | 1.4 | 0.055em |
| body-sm | Sans | 400 | 14px | 1.45 | 0 |
| body | Sans | 400 | 15px | 1.5 | 0 |
| subheading | Sans | 500 | 18px | 1.4 | -0.01em |
| heading-sm | Serif | 500 | 24px | 1.28 | -0.01em |
| heading | Serif | 400 | 36px | 1.18 | -0.015em |
| display | Serif | 400 | 52px | 1.12 | -0.015em |

## Spacing & Layout

**Base unit:** 8px

**Density:** balanced

- **Page max-width:** 1200px
- **Section gap:** 64–88px
- **Card padding:** 24–28px
- **Element gap:** 8–12px

### Border Radius

- **cards:** 12px
- **note frames:** 16px–24px
- **buttons:** 48px
- **pills/chips:** 9999px

## Components

### Primary Filled Button (Deep Teal)
**Role:** Main conversion or action button

Deep Teal (`#1c5d5f`) fill, warm off-white text, `48px` pill radius, `14px` sans weight `500`, padding `10px 20px`. Hover shifts to Forest Floor (`#156152`). Use at most one primary teal CTA per viewport area.

### Secondary Filled Button (Ink Navy)
**Role:** Alternate workflow action

Ink Navy (`#16325a`) fill, warm off-white text, `48px` pill radius. Pairs cleanly with Deep Teal to indicate two distinct research tracks.

### Ghost Outline Button
**Role:** Tertiary editorial action

Transparent background, `1px solid #0e4749` border, `#0e4749` text, `48px` radius.

### Section Eyebrow Label
**Role:** Spaced mono annotation above headings

`IBM Plex Mono` `11px`–`12px` uppercase, tracking `0.055em`, preceded by a small colored dot (teal, navy, sage, or rose).

### Filter Pill Strip
**Role:** Cohort selector chips

Full pill radius (`9999px`), Card Mint (`#e4f0f1`) background, Charcoal Navy (`#283338`) text, `13px` sans weight `500`. Active pill flips to Deep Teal (`#1c5d5f`) with crisp white text.

### Field Note Card
**Role:** Interview transcript card

Flat Card Mint (`#e4f0f1`) or Blush Sand (`#f2e8e2`) surface, `12px` radius, `1px solid #c5d7d8` hairline border, zero drop shadow. Houses participant cohort code, serif pull-quote, and blush annotation tags.

### Stat Banner Strip
**Role:** Study metrics summary

Horizontal hairline-bordered strip combining bold mono numerals with uppercase labels separated by quiet vertical ticks.

### Hand-Drawn Annotation Illustration
**Role:** Human research accent visual

Inline SVG linework in `#231e21` inside soft framed windows, punctuated with selective fills of Sage (`#65b8a2`), Dusty Rose (`#d6aec1`), and Sea Foam (`#cae1e2`).

## Do's and Don'ts

### Do
- Use Paper White (`#f2f8f7`) as the warm mint-tinted canvas — never clinical `#ffffff`.
- Pair Deep Teal (`#1c5d5f`) primary pills with Ink Navy (`#16325a`) secondary pills for clear dual-track hierarchy.
- Set headlines in Display Serif (`44px`–`56px`) with selective bold-italic accents for pull-quote warmth.
- Mark section eyebrows in uppercase `IBM Plex Mono` with wide tracking and a colored dot prefix.
- Differentiate surfaces using flat color shifts (`#f2f8f7` → `#e4f0f1` → `#f2e8e2` → `#ffffff` framed cards) instead of drop shadows.

### Don't
- Don't add heavy drop shadows or frosted glass effects — flat paper layering defines the style.
- Don't use sharp square corners on buttons or chips — pill geometry (`48px` / `9999px`) is the signature.
- Don't replace the editorial serif headlines with plain UI sans.
- Don't substitute glossy stock photography for hand-drawn line art and field-note annotations.
- Don't flood large backgrounds with saturated teal or navy — keep them focused on pills and focal accents.

## Elevation

Elevation is intentionally avoided. Depth comes purely from flat surface color layering (`#f2f8f7` canvas → `#e4f0f1` mint cards → `#f2e8e2` blush notes → `#ffffff` framed excerpts) and `1px` hairline borders.

## Surfaces

- **Paper White** (`#f2f8f7`) — Global mint-tinted canvas
- **Card Mint** (`#e4f0f1`) — Primary study cards and note trays
- **Blush Sand** (`#f2e8e2`) — Warm alternating annotation blocks and quote cards
- **Dusty Rose** (`#d6aec1`) — Highlight chips, margin sticky-tabs, and sketch accents
- **Sea Foam** (`#cae1e2`) — Soft wash behind framed line-art illustrations

## Imagery

Visuals rely exclusively on hand-drawn inline SVG line illustrations in `#231e21` ink outlines with selective teal (`#65b8a2`), dusty rose (`#d6aec1`), and sea foam (`#cae1e2`) fills — depicting notebook sketches, annotated speech bubbles, waveform ticks, arrows, and star doodles. Avoid photography; the sketched human annotation is the signature.

## Layout

Centered max-width `1200px` layout on the warm mint canvas. A clean top bar pairs wordmark left, pill nav links center, and a compact Deep Teal pill button right. Below the nav, a balanced two-column qualitative study desk displays cohort filters, a serif editorial header, a mono study-metrics strip, selectable field-note cards (mint and blush alternating), and an active transcript detail panel annotated with inline hand-drawn SVG doodles.

## Similar Brands

- **Qualitative Field Journals** — Same warm paper canvas, literary serif headings paired with spaced mono catalog labels, and human annotation sketches.
- **Calm Research Notebooks** — Same flat color-layered card system with zero drop shadows and generous pill-button ergonomics.
- **Independent Essay Newsletters** — Same approachable editorial warmth balancing scholarly credibility with soft pastel accents.
