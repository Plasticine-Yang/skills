---
schema: plasticine-design/v1
name: "Visual"
mode: persuade
dials:
  variance: 7
  motion: 4
  density: 4
colors:
  bg: "oklch(0.973 0.003 106.4)"
  surface: "oklch(1.000 0.000 89.9)"
  surface-raised: "oklch(1.000 0.000 89.9)"
  surface-recessed: "oklch(0.925 0.019 103.4)"
  border: "oklch(0.855 0.011 106.6)"
  border-strong: "oklch(0.455 0.021 110.8)"
  ink: "oklch(0.000 0.000 0.0)"
  ink-muted: "oklch(0.438 0.019 111.1)"
  accent: "oklch(0.291 0.011 107.0)"
  accent-ink: "oklch(1.000 0.000 89.9)"
  highlight: "oklch(0.953 0.174 106.5)"
  sage: "oklch(0.674 0.026 109.7)"
  moss: "oklch(0.736 0.021 110.0)"
  khaki: "oklch(0.716 0.068 104.1)"
typography:
  display: "'Instrument Serif', 'Fraunces', 'Iowan Old Style', Georgia, serif"
  body: "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace"
  mono: "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace"
  base-size: "15px"
  line-height: 1.5
radius:
  sm: "3px"
  md: "8px"
  lg: "12px"
motion:
  fast: "140ms"
  base: "240ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: editorial-print
  theme: light
  summary: "暖调编辑部 zine：奶白纸面、海报级高反差衬线配等宽旁注，亮黄荧光笔作唯一标记。"
  tagline: "Warm editorial zine. Cream paper, serif posters, mono marginalia, a single yellow highlighter mark."
  fonts: "编辑衬线 / 等宽"
  swatches: ["#f6f6f4", "#000000", "#2c2c26", "#979886", "#fff347"]
---

# Visual — Style Reference
> Warm editorial zine. Cream paper, serif posters, mono marginalia, a single yellow highlighter mark.

**Theme:** light

Visual speaks an editorial design dialect: a warm cream canvas (`#f6f6f4`) holds a high-contrast modern serif at near-poster sizes (64–96px) paired with monospaced UI text at 12–16px. The palette is near-monochrome — warm blacks, olive-sage neutrals, and a single vivid yellow (`#fff347`) deployed as decorative punctuation on accent bars and highlight washes. Surfaces stay flat with hairline 1px borders; visual hierarchy comes from color contrast and generous 80px section gaps, never from shadows. Components are lightweight and geometric: 8px-radius cards, 3px-radius nav, tiny all-caps mono labels, and a neutral dark button that reads as "next" rather than "buy now". The overall feel is a design museum catalog that happens to contain a product — confident, restrained, and slightly cerebral.

## Motion Thesis

- **主角时刻**：点击荧光笔按钮后，亮黄 `#fff347` 下划线遮罩沿水平方向平滑扫绘衬线主标题关键词（`transform: scaleX`），切换章节时随新稿件重新落笔校样。
- **状态连续性**：章节索引配备共享高亮指示条沿纵向轨道平滑滑动（`transform: translate3d`），主标题、副标题与图版卡片按 40–50ms 错峰进行 `translateY` + `opacity` 交叉切换；旁注抽屉从右侧平稳滑入与利落退场。
- **即时触感**：按钮、章节项与图版在 `140ms` 内完成干脆的色彩反转或微按压反馈（`scale(0.97)`），仅在指示条微落位使用克制的 `spring`（过冲 ≤ 25%），保持印刷纸面的清晰手感。
- **预算**：仅动画化 `transform`、`opacity` 与 `clip-path`，零布局属性过渡、零持续背景循环；全页动效严格遵守 `@media (prefers-reduced-motion: reduce)` 降级。

## Colors

| Name | Value | Role |
|------|-------|------|
| Vellum | `#f6f6f4` | Page background — the warm off-white that defines the entire canvas tone |
| Paper | `#ffffff` | Card surfaces, elevated panels, specimen backgrounds |
| Ink | `#000000` | Primary text, heavy structural borders, nav bar outlines |
| Carbon | `#2c2c26` | Warm near-black for dark panels, footer background, and neutral filled button fill — the only filled button in the system |
| Ash | `#d0d0c8` | Light hairline borders, card outlines, subtle dividers |
| Olive Char | `#57584b` | Mid-dark structural borders, heavier dividers between sections |
| Lichen | `#6d6e5e` | Secondary borders, decorative labels, editorial captions (use `#525347` for small readable body text >= 4.5:1) |
| Muted Ink | `#525347` | High-contrast body copy, metadata, and mono annotations against Vellum (`7.22:1`) and Paper (`7.80:1`) |
| Sage | `#979886` | Subtle metadata accents, breadcrumb ticks, low-priority decorative rules |
| Moss | `#aaab9c` | Icon strokes and fills, decorative linework |
| Bone | `#e8e7d9` | Subtle warm tint surface for tag backgrounds, soft highlight washes |
| Highlighter Yellow | `#fff347` | Single accent — decorative bars, highlight washes, emphasis marks. Appears 3–4 times per page maximum, always as a 4–6px stroke or small fill block |
| Khaki Olive | `#aaa674` | Muted accent for tag borders, secondary button outlines, warm-tinted surface washes — the restrained sibling of the highlighter |

## Typography

### Serif — All display and heading copy
A high-contrast modern editorial serif (such as `Instrument Serif`, `Fraunces`, `Reckless Neue`, `GT Sectra`, or `PP Editorial New` with `Iowan Old Style` / `Georgia` fallback). Used at poster sizes (64–96px) for hero headlines and section titles. Whisper-thin strokes at near-poster scale create authority through restraint, not volume. Tight tracking (`-0.04em` to `-0.05em`) at display sizes; line-heights under 1.1 let letterspacing do the vertical work.
- **Weights:** 300, 400
- **Sizes:** 24, 32, 48, 64, 96
- **Line height:** 0.94–1.13
- **Letter spacing:** `-0.05em` at 24px and above (`-1.2px` at 24px, `-4.8px` at 96px)

### Mono — All UI text, navigation, buttons, labels, body copy, metadata, footer links
Clean geometric monospace (`IBM Plex Mono` with `ui-monospace` / `SFMono-Regular` / `Menlo` fallback). The mono choice is deliberate — it makes every UI element feel like catalog marginalia or proofreader notation, contrasting the serif's editorial softness. Weight 400 dominates; 500 for button text; 300 reserved for large mono headings (28–48px range).
- **Weights:** 300, 400, 500
- **Sizes:** 12, 14, 16, 20, 28, 48
- **Line height:** 1.00, 1.33, 1.41, 1.50
- **Letter spacing:** `-0.03em` to `-0.067em` for tight UI labels; `-0.025em` for 20px+ mono

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing |
|------|--------|--------|------|-------------|----------------|
| caption | Mono | 400 | 12px | 17px | -0.8px |
| body-sm | Mono | 400 | 14px | 19px | -0.6px |
| body | Mono | 400 | 15px | 23px | -0.4px |
| subheading | Mono | 400 | 20px | 30px | -0.5px |
| heading-sm | Serif | 400 | 24px | 26px | -0.8px |
| heading | Serif | 400 | 32px | 34px | -1.2px |
| heading-lg | Serif | 400 | 48px | 52px | -2.0px |
| display-sm | Serif | 400 | 64px | 64px | -2.8px |
| display | Serif | 400 | 96px | 90px | -4.2px |

## Spacing & Layout

**Base unit:** 4px

**Density:** comfortable

- **Page max-width:** 1200px
- **Section gap:** 80px
- **Card padding:** 24px
- **Element gap:** 8px

### Border Radius

- **nav:** 3px
- **tags:** 3px
- **cards:** 8px
- **buttons:** 3px
- **drawers/panels:** 12px

## Components

### Top Navigation Bar
**Role:** Primary site navigation

Full-width bar on `#f6f6f4` background. Publication wordmark left, centered index links (mono 13–14px, `#000000`), primary action button right. Height ~56px. No drop shadow — separation from page via 1px `#d0d0c8` bottom border. 3px radius on all interactive elements.

### Neutral Filled Button
**Role:** Primary action trigger (Subscribe, Read Issue, Open Note)

Background `#2c2c26`, text `#ffffff`, mono 13–14px weight 500, padding 8px 16px, radius 3px. No shadow, no gradient. The only filled button in the system — its restraint is the point.

### Ghost Outline Button
**Role:** Secondary action (Toggle Highlight, Index, Colophon)

Background transparent, border 1px `#000000`, text `#000000`, mono 13–14px weight 500, padding 8px 16px, radius 3px. Sits beside the filled button with 8px gap.

### Section Eyebrow Label
**Role:** Small all-caps category marker above headlines

Mono 12px weight 500, uppercase, color `#525347`. Examples: `MONOGRAPH / NO. 14`, `INDEX / CHAPTERS`, `EDITORIAL NOTE`.

### Centered & Asymmetric Section Header
**Role:** Primary headline block for each page section

Serif display text anchored directly on the cream canvas. Display sizes (64–96px) for hero, heading-lg (48px) for feature sections, heading (32px) for sub-sections. Tight negative tracking, color `#000000`. Subtitle below in mono 14–15px, `#525347`.

### Feature Split Card
**Role:** Side-by-side feature comparison blocks

Two equal panels side by side, each on `#ffffff` with 1px `#d0d0c8` border and 8px radius. Left panel: mono typesetting specification on `#ffffff`. Right panel: dark proof sheet on `#2c2c26`. Gap between panels: 24px.

### Dark Specimen Panel
**Role:** Editorial proof showcase with dark background

Inner card with `#2c2c26` background, 8px radius, 1px `#57584b` border. Contains typographic diagrams, registration marks, and status indicators rendered in `#d0d0c8` and `#aaab9c`. Accent: `#fff347` appears as a small registration bar or active indicator.

### Plate / Article Card
**Role:** Story preview in editorial grid

8px radius, 1px `#d0d0c8` hairline or borderless directly on `#f6f6f4`, architectural/typographic plate on top, title in serif heading-sm (24px, weight 400) below, issue number and author in mono 12px `#525347`. Three-column grid with 24px gap.

### Dark Footer
**Role:** Site footer with colophon and archive links

Full-width `#2c2c26` background, text `#ffffff` and `#d0d0c8`. Multi-column layout with wordmark left, archive/colophon columns center, action button right. No border-top — the tonal shift from `#f6f6f4` to `#2c2c26` is the separator.

### Accent Bar Decoration
**Role:** Decorative yellow + black line clusters

Horizontal composition of 2–3 thin bars: one 2px `#000000` stroke, one 4px `#fff347` stroke, varying widths (40–120px). Positioned as decorative punctuation near hero headlines or section transitions. Not a functional control — pure editorial punctuation.

### Olive Tag/Badge
**Role:** Category tag, issue metadata indicator

Background transparent or `#e8e7d9`, border 1px `#aaa674`, text `#525347`, mono 12px weight 500, padding 4px 8px, radius 3px.

### Registration Grid Plate
**Role:** Typographic hero specimen

A flat hairline-grid plate or transparent checkerboard frame signaling a print proof or specimen sheet, punctuated by thin `#fff347` and `#000000` accent bars.

## Do's and Don'ts

### Do
- Use the serif at 64–96px for all hero and section headlines — thin, high-contrast strokes at poster scale are the signature
- Set page background to `#f6f6f4` and card surfaces to `#ffffff` — the warm cream is non-negotiable, never use pure `#ffffff` as the page canvas
- Pair the neutral filled button (`#2c2c26` fill, `#ffffff` text) with the ghost outline button (1px `#000000` border) with an 8px gap
- Use mono at 12–15px for all UI text, nav, buttons, and body copy — creating the proof-margin feel
- Separate sections with generous vertical rhythm and 1px hairlines, never drop shadows
- Place `#fff347` as 2–6px bars or tight text highlight washes, never as large panel backgrounds
- Use 8px radius on cards and 3px radius on buttons, tags, and nav elements — the radius contrast is deliberate

### Don't
- Don't use pure `#ffffff` as the page background — always `#f6f6f4` for the warm cream canvas
- Don't add drop shadows to cards or buttons — the system is intentionally flat
- Don't use the serif at body sizes (16px or below) — it is a display-only face; body copy must be mono
- Don't apply `#fff347` to text foregrounds, large backgrounds, or filled buttons — it is a highlight and accent mark only
- Don't use cool grays (blues or sterile neutrals) — keep the entire palette warm (olive-sage, warm blacks, cream paper)
- Don't use gradients or glassmorphism — flat color and print rules only
- Don't exceed 4 instances of `#fff347` per viewport — restraint preserves its punch

## Elevation

The system is intentionally flat. No drop shadows exist anywhere — visual hierarchy comes from three mechanisms only: (1) 1px hairline borders in `#d0d0c8` or `#57584b`, (2) color contrast between the warm cream canvas and dark `#2c2c26` panels, and (3) generous vertical whitespace. Adding shadows would break the print-catalog discipline.

## Surfaces

- **Vellum** (`#f6f6f4`) — Page background — the warm cream that defines the entire visual temperature
- **Paper** (`#ffffff`) — Card surfaces, elevated content blocks, light specimen panels
- **Carbon** (`#2c2c26`) — Dark proof panels, footer, neutral filled buttons
- **Highlighter** (`#fff347`) — Accent highlight washes — tight marker strokes only, never large surfaces
- **Bone** (`#e8e7d9`) — Subtle warm tint for tag backgrounds and soft highlight zones

## Imagery

Imagery is sparse and editorial. Hero and plate areas rely on geometric print specimens, hairline registration grids, typographic posters, and subtle checkerboard proof frames punctuated by thin `#fff347` and `#000000` accent bars. Avoid glossy stock photography or loud marketing renders; keep visuals architectural, calm, and high-key.

## Layout

Page model is max-width 1200px centered inside a full-bleed warm cream ground. The top bar is thin, flat, and separated by a 1px hairline rule. Below the nav, asymmetric magazine cover compositions pair a monumental serif poster title (with tight yellow highlighter punctuation) against a monospaced chapter index column, leading into a clean 3-column specimen plate grid and expandable editorial note drawer. The dark `#2c2c26` footer closes the issue cleanly without decorative borders.

## Similar Brands

- **Linear** — Same mono-as-body-text discipline with tight tracking, minimal palette, and hairline-border flat surfaces — though Linear runs dark and Visual runs cream
- **Stripe Press** — Same editorial warmth — serif display headlines, generous whitespace, cream paper canvas, and object-like typographic restraint
- **Rauno Freiberg** — Same mono + serif pairing, same restraint with color, same typographic confidence at poster scale
- **Arc Browser** — Same editorial-magazine-meets-product energy: serif headlines, mono UI, warm neutrals, and decorative accent marks
- **Semplice** — Same design-portfolio-meets-product language: serif display type, generous whitespace, and cream-paper zine tone
