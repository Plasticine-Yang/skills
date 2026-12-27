---
schema: plasticine-design/v1
name: "Claude"
mode: persuade
dials:
  variance: 5
  motion: 4
  density: 4
colors:
  bg: "oklch(0.979 0.003 106.4)"
  surface: "oklch(1.000 0.000 89.9)"
  surface-raised: "oklch(1.000 0.000 89.9)"
  surface-recessed: "oklch(0.949 0.004 91.4)"
  border: "oklch(0.870 0.010 93.6)"
  border-strong: "oklch(0.779 0.003 106.5)"
  ink: "oklch(0.182 0.000 89.9)"
  ink-muted: "oklch(0.475 0.008 88.7)"
  accent: "oklch(0.182 0.000 89.9)"
  accent-ink: "oklch(0.979 0.003 106.4)"
  clay: "oklch(0.672 0.131 38.8)"
  clay-text: "oklch(0.531 0.127 37.7)"
  graphite: "oklch(0.336 0.005 106.7)"
  ashen: "oklch(0.576 0.008 88.7)"
  pebble: "oklch(0.686 0.012 95.2)"
  chalk: "oklch(0.924 0.007 97.4)"
  obsidian: "oklch(0.000 0.000 0.0)"
typography:
  display: "'Source Serif 4', 'Newsreader', Charter, Georgia, serif"
  body: "'Inter', 'IBM Plex Sans', system-ui, -apple-system, sans-serif"
  mono: "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace"
  base-size: "15px"
  line-height: 1.55
radius:
  sm: "8px"
  md: "16px"
  lg: "24px"
motion:
  fast: "150ms"
  base: "240ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: editorial-print
  theme: light
  summary: "骨白羊皮纸与碳黑墨韵：克制文学衬线标题配柔和无衬线界面，陶土橙只作呼吸感点缀。"
  tagline: "Warm parchment printed artifact — ink on bone paper, clay as the only chromatic breath."
  fonts: "Source Serif 4 / Inter"
  swatches: ["#f8f8f6", "#efeeeb", "#121212", "#7b7974", "#d97757"]
---

# Claude — Style Reference
> Warm parchment printed artifact — ink on bone paper, clay as the only chromatic breath.

**Theme:** light

A warm-paper editorial interface: off-white parchment canvas (`#f8f8f6`) replaces the usual cold-white backdrop, paired with a near-black warm charcoal (`#121212`) for typography that reads as ink on paper rather than pixels on glass. The system is deliberately monochrome — the only chromatic accent is clay orange (`#d97757`), used sparingly as a signature mark rather than a call-to-action flood. Typography carries the hierarchy: an editorial serif sets emotional headlines (rare in software UI), while a restrained humanist sans handles everything else at calm weights (`400`–`580`). Surfaces are flat with generous corner radii (`16`–`24px` on cards, `8px` on controls), minimal shadow, and hairline borders — the aesthetic of a printed reasoning notebook rather than a loud digital product.

## Motion Thesis

- **主角时刻**：点击 `New thought` 后输入栏点亮陶土橙 `#d97757` 焦点描边，示例提问与草稿回应通过 `rAF` 逐字平滑流式落墨，同时陶土橙星芒随章节切换做轻盈旋转微定格。
- **状态连续性**：左侧笔记列表配备共享墨色激活条沿纵向滑动切换，右侧阅读纸张执行 `translateY` + `opacity` 交叉过渡；`Thinking outline` 展开/收起采用 `clip-path` + WAAPI FLIP 推动下方段落滑行归位，全程零 `height` 布局过渡。
- **即时触感**：按钮、列表项与折叠触发器在 `150ms` 内响应色阶切换与微按压（`scale(0.97)`），草稿回复气泡与星芒落位辅以克制 `spring`（过冲 ≤ 25%）。
- **预算**：仅动画化 `transform`、`opacity` 与 `clip-path`，流式文本仅在触发窗口运行并即时释放；全页动效严格遵守 `@media (prefers-reduced-motion: reduce)` 降级。

## Colors

| Name | Value | Role |
|------|-------|------|
| Bone Parchment | `#f8f8f6` | Page canvas, large background areas, nav bar, secondary surfaces |
| Paper White | `#ffffff` | Elevated card surfaces, primary reading surfaces above the canvas |
| Soft Stone | `#efeeeb` | Nested card surfaces, subtle background variation, alternate section bands |
| Carbon Ink | `#121212` | Primary text, headings, primary dark button fill — warm near-black rather than pure black |
| Graphite | `#373734` | Secondary headings, button text, nav text — softer than carbon |
| Muted Ink | `#5e5c57` | High-contrast helper text, captions, and metadata (`6.28:1` on Bone Parchment, `6.68:1` on Paper White) |
| Ashen | `#7b7974` | Decorative labels and large non-critical captions only |
| Pebble | `#9c9a92` | Tertiary markers, fine rules, footer secondary labels on dark |
| Mist | `#b7b7b5` | Hairline nav dividers, subtle input outlines |
| Chalk | `#e7e6e1` | Hairline card borders, decorative illustration fills, soft background tints |
| Obsidian | `#000000` | Footer band background — the only true black on the page |
| Clay | `#d97757` | Single orange decorative accent for marks, dots, and small graphic ornaments (not primary CTA fill) |
| Clay Text | `#a84d31` | Accessible terracotta text accent (`5.24:1` on Bone Parchment) for small tags or active step indices |

## Typography

### Display Serif — Editorial headlines and notebook titles
A calm, bookish transitional serif (`Source Serif 4`, `Newsreader`, `Charter`, `Georgia` fallback). Signals thoughtfulness and editorial confidence rather than software utility.
- **Weights:** 400, 500
- **Sizes:** 24px, 30px, 44px, 52px
- **Line height:** 1.12–1.33
- **Letter spacing:** `-0.025em` at display scale, normal at 24–30px

### Interface Sans — All interface text: body copy, nav, buttons, cards, links, labels
Clean humanist sans (`Inter`, `IBM Plex Sans`, `system-ui` fallback). Weight `400` dominates; `500`–`580` marks controls and subtle emphasis. Headlines speak through proportion, not shouting weights.
- **Weights:** 400, 500, 550, 580
- **Sizes:** 11px, 12px, 14px, 15px, 16px, 24px
- **Line height:** 1.33–1.63
- **Letter spacing:** normal

### Mono — Step indices, word counts, and reasoning metadata
Subtle monospace (`IBM Plex Mono`, `ui-monospace` fallback) used strictly for index numbers and small notebook annotations.

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing |
|------|--------|--------|------|-------------|----------------|
| caption | Sans / Mono | 400 | 12px | 1.5 | 0 |
| body-sm | Sans | 400 | 14px | 1.55 | 0 |
| body | Sans | 400 | 15px | 1.6 | 0 |
| heading-sm | Serif | 400 | 24px | 1.33 | -0.01em |
| heading | Serif | 400 | 30px | 1.2 | -0.015em |
| display | Serif | 400 | 48px | 1.1 | -0.025em |

## Spacing & Layout

**Base unit:** 8px

**Density:** balanced

- **Page max-width:** 1200px
- **Section gap:** 64–80px
- **Card padding:** 28–32px
- **Element gap:** 8–12px

### Border Radius

- **nav:** 8px
- **buttons:** 8px
- **inputs:** 8px
- **nested cards:** 16px
- **elevated cards:** 24px

## Components

### Filled Dark Button
**Role:** Primary call-to-action on light surfaces

Carbon Ink (`#121212`) fill, Bone Parchment (`#f8f8f6`) text, `8px` radius, `8px 18px` padding, `14px`–`15px` sans weight `500`. Warm off-white text on dark fill keeps the button integrated into the parchment palette.

### Pill Navigation Button
**Role:** Top-level nav links in header bar

Transparent background, Graphite (`#373734`) text, no border, `8px` radius, `14px`–`15px` sans weight `500`. Active item shifts subtly to Soft Stone (`#efeeeb`) with Carbon Ink text.

### Notebook Surface Card
**Role:** Primary reading and reasoning sheet

Paper White (`#ffffff`) surface on Bone Parchment canvas, `24px` radius, `28px`–`32px` padding, hairline `1px solid #e7e6e1` border. Flat by default with a very soft warm shadow reserved only for featured or hovered sheets.

### Nested Reasoning Card
**Role:** Inner outline blocks, step summaries, and topic cards

Soft Stone (`#efeeeb`) surface, `16px` radius, comfortable padding (`16px`–`24px`), flat with no shadow. Creates a layered-paper effect against Paper White and Bone Parchment.

### Editorial Section Header
**Role:** Section title set in serif

Display Serif `30px`–`48px` weight `400`, line-height `1.12`–`1.2`, Carbon Ink (`#121212`), followed immediately by concise Muted Ink (`#5e5c57`) body prose at `15px`–`16px`.

### Footer Band
**Role:** Dark closing band

Obsidian (`#000000`) background — the only true black on the page — with Pebble (`#9c9a92`) muted links and Bone Parchment headings for a deliberate tonal break.

### Input Field / Composer
**Role:** Prompt or notebook entry field

Paper White fill, `1px solid #b7b7b5` border, `8px`–`16px` radius, `14px`–`15px` sans. Focus ring uses a crisp inset paper ring and Carbon Ink outline rather than bright blue glow.

### Reasoning Outline Accordion
**Role:** Expandable thinking steps

Hairline dividers between steps in `#e7e6e1`. Step title in Graphite (`#373734`) weight `500`; expanded rationale in Muted Ink (`#5e5c57`) and Carbon Ink (`#121212`). Step index rendered in accessible Clay Text (`#a84d31`) monospace.

### Clay Accent Mark
**Role:** Decorative brand flourish

Small Clay orange (`#d97757`) marks — radial spark, dots, thin ornament ticks — serving as the single chromatic breath in a monochrome paper system. Never used for primary button fills or large surface blocks.

### Status Badge
**Role:** Subtle inline topic or draft indicators

`8px` radius, `11px`–`12px` sans/mono weight `500`, Soft Stone (`#efeeeb`) background tint with Graphite or Clay Text foreground.

## Do's and Don'ts

### Do
- Use Bone Parchment (`#f8f8f6`) as the default page canvas — never pure white for large backgrounds.
- Set display headlines in Display Serif weight `400` and let scale and proportion carry the authority.
- Keep the palette monochrome — reserve Clay (`#d97757`) for decorative marks and editorial accents, and use `#a84d31` for small text accents requiring `>= 4.5:1` contrast.
- Use `24px` radius for elevated cards, `16px` for nested cards, and `8px` for buttons, inputs, and nav controls.
- Maintain layered paper hierarchy: Bone Parchment (`#f8f8f6`) → Paper White (`#ffffff`) → Soft Stone (`#efeeeb`).
- Keep UI text in warm grays (`#373734`, `#5e5c57`, `#7b7974`) rather than cold slate or saturated blue.

### Don't
- Don't promote Clay (`#d97757`) to primary filled CTA buttons — actions stay Carbon Ink on parchment or parchment on dark.
- Don't use pure black (`#000000`) for body text — Carbon Ink (`#121212`) reads warmer like ink.
- Don't set headlines at heavy weights (`700+`) — serif stays `400`–`500`, sans stays `<= 580`.
- Don't apply heavy drop shadows, neon glows, or decorative gradients.
- Don't introduce secondary saturated hues (blue, purple, green) for brand emphasis.
- Don't set large display headlines in the UI sans — serif is the editorial voice.

## Elevation

Elevation stays near-zero:
- **Feature Card (hover state):** `0 4px 20px rgba(18, 18, 18, 0.04)`
- **Featured Sheet:** `0 4px 24px rgba(18, 18, 18, 0.06)`

## Surfaces

- **Bone Parchment** (`#f8f8f6`) — Global canvas and quiet header ground
- **Paper White** (`#ffffff`) — Elevated reading sheets and composer cards
- **Soft Stone** (`#efeeeb`) — Nested outline steps, sidebar indices, and soft callout bands
- **Obsidian** (`#000000`) — Closing colophon band only

## Imagery

Imagery is sparse and editorial. Visual interest comes from hairline notebook rulings, geometric linear SVG diagrams, and small Clay (`#d97757`) ornamental marks reinforcing the warm printed-paper aesthetic. Icons stay monochrome Carbon Ink at consistent stroke weight. No gradients, no glow effects, no glossy 3D renders.

## Layout

Centered max-width `1200px` container on the Bone Parchment canvas. Minimal top bar: geometric mark and notebook title left, quiet nav links center, dark primary action button right. Below the header, an asymmetric two-column reading desk pairs a compact topic/archive rail (Soft Stone) against the main Paper White reasoning sheet with serif title, expandable thinking outline, and interactive prompt composer. Generous margins and flat hairline separation create a calm, printed-page cadence.

## Similar Brands

- **Print Research Journals** — Same warm off-white paper canvas, serif-led hierarchy, and restrained monochrome ink palette.
- **Minimal Knowledge Notebooks** — Same calm spacing, nested paper cards, and typography-first navigation without visual clutter.
- **Editorial Essay Platforms** — Same preference for literary display type paired with quiet humanist sans body text.
