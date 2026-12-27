---
schema: plasticine-design/v1
name: "Ui"
mode: operate
dials:
  variance: 3
  motion: 4
  density: 7
colors:
  bg: "oklch(0.970 0.000 89.9)"
  surface: "oklch(1.000 0.000 89.9)"
  surface-raised: "oklch(0.985 0.000 89.9)"
  surface-recessed: "oklch(0.952 0.000 89.9)"
  border: "oklch(0.922 0.000 89.9)"
  ink: "oklch(0.145 0.000 89.9)"
  ink-soft: "oklch(0.205 0.000 89.9)"
  ink-muted: "oklch(0.500 0.000 89.9)"
  mid-gray: "oklch(0.556 0.000 89.9)"
  accent: "oklch(0.145 0.000 89.9)"
  accent-ink: "oklch(0.985 0.000 89.9)"
  danger: "oklch(0.583 0.239 28.5)"
typography:
  display: "'Geist', 'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Geist', 'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'Geist Mono', 'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "14px"
  line-height: 1.43
radius:
  sm: "6px"
  md: "10px"
  lg: "18px"
  xl: "24px"
motion:
  fast: "120ms"
  base: "220ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: quiet-minimal
  theme: light
  summary: "纯白与暖灰发丝框组件工作台：Geist 负字距无衬线、纯黑胶囊主控与唯一报错红。"
  tagline: "Clinical blueprint on frosted paper. Achromatic pill controls, hairline borders, and a single error red."
  fonts: "Geist / Geist Mono"
  swatches: ["#f5f5f5", "#ffffff", "#0a0a0a", "#737373", "#e7000b"]
---

# Ui — Style Reference
> Clinical blueprint on frosted paper.

**Theme:** light

A monochromatic component workshop: pure white cards, soft warm-gray surfaces, and generous rounded corners seated on crisp 1px hairline borders. The entire interface stays achromatic — deep black text, white panels, neutral gray secondary tones — with a single destructive red reserved strictly for error states and revocation actions. Typography leans on Geist's geometric neutrality with tight negative tracking on display sizes, giving every screen the calm precision of developer infrastructure rather than noisy marketing chrome.

## Motion Thesis

- **Focal Moment（主角时刻）**：保留克制的工具台气质，无装饰性首屏入场编排，将全部预算投入真实交互切换的精准刻度反馈。
- **Continuity（状态连续性）**：分段 Tab 使用纯黑遮罩层 `clip-path` 滑动指示条在标签间连续滑移（反白文字同步揭露），命令筛选切换时列表项与索引卡片执行错峰淡入微移（`stagger 32ms`）。
- **Feedback（即时触感）**：胶囊按钮按压采用 `120ms` 底色反转与轻按压；危险操作触发克制阻尼微抖动（`±4px`）与 `#e7000b` 行内校验提示滑出，点击重置利落收回恢复整洁态。
- **Budget（性能与频率预算）**：仅动画化 `transform`、`opacity`、`clip-path` 与色阶，零布局属性过渡、零循环装饰；完整遵守 `prefers-reduced-motion: reduce`。

## Colors

| Name | Value | Role |
|------|-------|------|
| Canvas | `oklch(0.970 0.000 89.9)` (`#f5f5f5`) | Page background, muted surface fills, secondary buttons |
| Paper | `oklch(1.000 0.000 89.9)` (`#ffffff`) | Card surfaces, popover panels, active tab pills |
| Surface Alt | `oklch(0.985 0.000 89.9)` (`#fafafa`) | Sidebar background, subtle elevated surface band |
| Recessed | `oklch(0.952 0.000 89.9)` (`#efefef`) | Command search well, segmented track, resting input background |
| Ink | `oklch(0.145 0.000 89.9)` (`#0a0a0a`) | Primary text, headings, filled button backgrounds, icon strokes |
| Ink Soft | `oklch(0.205 0.000 89.9)` (`#171717`) | Solid badge fills, dark secondary labels |
| Muted Ink | `oklch(0.500 0.000 89.9)` (`#636363`) | High-contrast body copy, helper labels, metadata (`>= 5.5:1` on Canvas and Paper) |
| Mid Gray | `oklch(0.556 0.000 89.9)` (`#737373`) | Icons at rest, inactive placeholders, breadcrumb separators |
| Hairline | `oklch(0.922 0.000 89.9)` (`#e5e5e5`) | Structural 1px borders, card edges, control outlines |
| Error Red | `oklch(0.583 0.239 28.5)` (`#e7000b`) | Sole chromatic accent — strictly for validation errors and destructive actions |

## Typography

### Geist — All interface and display text
Geometric letterforms with uniform stroke width create developer-tool neutrality. Body rests at 14px/400; headings range 24–48px/600 with tight negative tracking (`-0.05em` at 48px, `-0.025em` at 24–30px); controls use 13–14px/500. OpenType features `"ss01" on, "cv11" on`.
- **Substitute:** Inter
- **Weights:** 400, 500, 600
- **Sizes:** 12, 13, 14, 16, 18, 24, 30, 36, 48
- **Line height:** 1.10–1.56
- **Letter spacing:** `-0.050em` at display (48px), `-0.025em` at subheading (24–30px), `+0.050em` at uppercase caption (12px)

### Geist Mono — Shortcuts, tokens, and numeric metadata
Used for keyboard hints (`⌘K`), token values, CSS specs, and `tabular-nums` counters.
- **Substitute:** JetBrains Mono, ui-monospace
- **Weights:** 400, 500
- **Sizes:** 11, 12, 13

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing |
|------|--------|--------|------|-------------|----------------|
| caption | Geist | 500 | 12px | 1.33 | 0.6px |
| body | Geist | 400 | 14px | 1.43 | 0px |
| body-lg | Geist | 400 | 16px | 1.50 | -0.1px |
| subheading | Geist | 500 | 18px | 1.45 | -0.25px |
| heading-sm | Geist | 600 | 24px | 1.30 | -0.6px |
| heading | Geist | 600 | 30px | 1.20 | -0.75px |
| heading-lg | Geist | 600 | 36px | 1.12 | -0.9px |
| display | Geist | 600 | 48px | 1.10 | -2.4px |

## Spacing & Layout

**Base unit:** 4px

**Density:** high-density workbench

- **Page max-width:** 1280px
- **Section gap:** 48px
- **Card padding:** 20px
- **Element gap:** 8px

### Border Radius

- **small:** 6px (keyboard badges, inner tags)
- **nested:** 10px (list rows, command items, code blocks)
- **interactive:** 18px (buttons, inputs, badges, pills)
- **containers:** 24px (primary workbench cards)

## Components

### Primary Filled Button
Background `#0a0a0a`, text `#fafafa`, border none, radius `18px`, height `34–38px`, padding `0 16px`, font `13–14px` Geist weight 500. The stark dark-on-light inversion is the primary interactive anchor.

### Secondary Ghost Button
Background `#f5f5f5`, text `#0a0a0a`, no border, radius `18px`, matching height and typography. Reads as a quiet tonal sibling to the primary button.

### Outline Button
Background transparent, text `#0a0a0a`, border `1px solid #e5e5e5`, radius `18px`. Preferred inside white cards or alongside filled controls.

### Workbench Card
Background `#ffffff`, radius `24px`, border `1px solid #e5e5e5`, subtle stacked hairline elevation (`0 0 0 1px` faint ring + `1px` and `2px` neutral drop). Padding `20px`. Avoid nesting bordered cards inside cards; use recessed tonal bands (`#f5f5f5`) for internal sections.

### Input Field & Error State
Resting background `#f5f5f5`, radius `18px`, padding `8px 14px`, font `14px` weight 400, border `1px solid transparent`. Focus shifts border to `#0a0a0a` on white. Invalid state switches border to `#e7000b` with a concise inline error message below in `#e7000b`.

### Badges (Solid / Soft / Outline)
Pill geometry (`18px` radius), padding `2px 8px`, `12px` Geist weight 500. Solid uses `#171717` / `#fafafa`; soft uses `#f5f5f5` / `#171717`; outline uses transparent fill with `1px solid #e5e5e5`.

### Command Search Trigger & Filter List
Recessed `#f5f5f5` pill input paired with right-aligned mono `⌘K` shortcut chip (`6px` radius). Typing filters live primitive entries with keyboard-ready hover highlights (`10px` radius).

### Sidebar Surface
Full-height left navigation strip in `#fafafa` — one subtle tonal step brighter than the `#f5f5f5` canvas, avoiding heavy divider chrome.

### Breadcrumb Trail
Inline text with thin chevron separators (`#737373`) leading to the active segment (`#0a0a0a`). No pill fill or outer border.

### Stat Block
Purely typographic hierarchy: small muted label above a `30–40px` weight-600 `tabular-nums` metric with tight negative tracking.

## Do's and Don'ts

### Do
- Use `#0a0a0a` fill with `#fafafa` text for primary buttons so every action hierarchy stays unmistakable without brand color.
- Maintain `18px` radius on interactive pills (buttons, inputs, badges) and `24px` radius on container cards.
- Reserve `#e7000b` strictly for validation errors, destructive confirmations, and broken-state callouts.
- Stack surfaces through subtle luminance shifts (`#f5f5f5` canvas -> `#fafafa` rail -> `#ffffff` cards) paired with `1px` hairline borders.
- Keep numbers aligned with `tabular-nums` and icons rendered as crisp `1.5–1.75px` monoline SVGs.

### Don't
- Do not introduce decorative brand colors, gradients, or colored drop shadows.
- Do not mix square corners (`0px`) onto cards or pill controls.
- Do not nest bordered cards inside other bordered cards — separate inner sections with whitespace or `#f5f5f5` tonal bands.
- Do not use `#e7000b` as a promotional accent, chart series color, or hero background.
- Do not loosen display tracking above `0em` or omit `:focus-visible` outlines.

## Elevation

- **Card:** `0 0 0 1px rgba(23,23,23,0.04), 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.06)`
- **Filled Button:** None — tonal contrast defines the boundary.
- **Focused Input:** `0 0 0 1px #0a0a0a` (or `#e7000b` when invalid).

## Surfaces

- **Canvas** (`#f5f5f5`) — Global page floor.
- **Sidebar** (`#fafafa`) — Subtle elevated navigation rail.
- **Paper** (`#ffffff`) — Primary content cards and active segmented pills.
- **Recessed** (`#efefef`) — Input wells, shortcut tracks, and inner preview bays.

## Imagery

Purely UI-driven: no stock photos, no illustrations, no decorative blobs. The interface primitives themselves — controls, inputs, states, and crisp monoline SVG glyphs — form the visual identity.

## Similar Brands

- **Vercel** — Monochromatic developer surfaces, Geist typography, tight display tracking, and pill geometry.
- **Linear** — Restrained achromatic density with a single semantic cue reserved for critical states.
- **Radix Primitives** — Unopinionated headless craft presented in calm, border-first documentation layouts.
- **Cal.com** — Clean pill badges, warm-gray neutrality, and clear form-state discipline.
