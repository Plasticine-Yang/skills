---
schema: plasticine-design/v1
name: "Flying Papers"
mode: persuade
dials:
  variance: 8
  motion: 5
  density: 4
allow:
  - no-ai-purple-slop
colors:
  bg: "oklch(0.636 0.085 284.5)"
  surface: "oklch(0.972 0.006 59.7)"
  surface-raised: "oklch(0.990 0.003 60.0)"
  surface-recessed: "oklch(0.515 0.091 283.5)"
  border: "oklch(0.000 0.000 0.0)"
  ink: "oklch(0.000 0.000 0.0)"
  ink-muted: "oklch(0.218 0.000 89.9)"
  accent: "oklch(0.218 0.000 89.9)"
  accent-ink: "oklch(0.923 0.185 107.2)"
  lilac: "oklch(0.515 0.091 283.5)"
  yellow: "oklch(0.923 0.185 107.2)"
  butter: "oklch(0.866 0.119 83.1)"
  pink: "oklch(0.858 0.064 26.8)"
  matcha: "oklch(0.808 0.074 125.1)"
  magenta: "oklch(0.569 0.151 336.3)"
  red: "oklch(0.572 0.171 23.1)"
typography:
  display: "'Syne', 'Anton', 'Arial Black', 'PingFang SC', sans-serif"
  body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "15px"
  line-height: 1.35
radius:
  sm: "4px"
  md: "6px"
  pill: "100px"
motion:
  fast: "140ms"
  base: "260ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: playful-craft
  theme: light
  summary: "灰紫孔版海报舞台：满屏超粗展示标题、粗黑描边零投影结构、荧光黄与蜜桃粉纸屑叠卡与印章。"
  tagline: "Saturday-morning risograph stage. Dusk violet canvas, ultra-bold poster type, hard black outlines, neon yellow and bubblegum confetti cards."
  fonts: "超粗展示无衬线 / 等宽"
  swatches: ["#8584bd", "#61609a", "#f4ed36", "#f8c1ba", "#1a1a1a"]
---

# Flying Papers — Style Reference
> Saturday morning cartoon confessional printed on thick riso cardstock.

**Theme:** light

Flying Papers operates like a loud, cheeky print club zine pressed on heavy risograph stock: a flat dusk-violet stage (`#8584bd`), a tight cast of saturated confetti colors (hi-vis yellow, bubblegum pink, buttery yellow, matcha cream), and oversized display typography that takes over the frame. Every viewport reads as one bold poster — one monumental headline, one chunky outlined mascot peeking behind the stack, flat cardstock sheets rotated loosely, and crisp black-stroked pill actions. Zero drop shadows exist anywhere; depth comes strictly from stacking order, thick black outlines, and saturated flat color fills. Card corners stay sharp at `6px`, contrasting deliberately against `100px` pill buttons and tags.

## Motion Thesis

- **主角时刻**：点击孔版纸屑卡堆时，顶层卡纸沿真实弧线掀翻甩出并绕回卡堆底部，其余卡纸借 `spring`（过冲 ≤ 18%）错位前推补位。
- **状态连续性**：点击孔版印章或切换按钮时，印章轻抬重落并在当前前卡角落下高饱和粗描边印记，纸飞机吉祥物同步探头呼应。
- **即时触感**：粗黑描边药丸按钮仅在 `140ms` 内完成色阶反转与 `1px` 轻压位移，零投影漂浮，忠实还原厚孔版卡纸落印手感。
- **预算**：仅过渡 `transform`、`opacity` 与边框/底色，零布局属性动画与背景模糊；完整响应 `@media (prefers-reduced-motion: reduce)`。

## Colors

| Name | Value | Role |
|------|-------|------|
| Dusk Violet | `#8584bd` | Full-bleed stage canvas — the muted violet ground every poster element performs on |
| Lilac Shadow | `#61609a` | Nested deep-violet cardstock panel (paired with Bone White `#f9f5f2` ink, `5.31:1`) |
| Bone White | `#f9f5f2` | Primary light card surface, pill entry button fill, crisp text on deep lilac blocks |
| Pure Black | `#000000` | Primary `ink` on Dusk Violet (`6.03:1`), hard `2.5px` card outlines, icons, text on yellow and pink cards |
| Ink Black | `#1a1a1a` | High-contrast `accent` and `ink-muted` (`5.00:1` on Dusk Violet, `16.0:1` on Bone White) |
| Hi-Vis Yellow | `#f4ed36` | Signature poster highlight, outlined accent borders, standout confetti card surface (`17.01:1` with black) |
| Buttery Yellow | `#f9cc73` | Secondary display fill and softer warm cardstock accent |
| Bubblegum Pink | `#f8c1ba` | Warm confetti card surface and stamp accent (`13.33:1` with black) |
| Matcha Cream | `#b5c995` | Secondary sage cardstock swatch |
| Magenta Punch | `#ac4f98` | Standout print-edition accent swatch |
| Firecracker Red | `#c94245` | Risograph ink stamp & decorative band accent |

## Typography

### Ultra-Bold Display — Poster headlines and wordmark
Heavy geometric display sans (`Syne` / `Anton` / `Arial Black` fallback) at weights 800–900 with tight `0.85–0.92` line-height so multi-line words stack like solid silkscreen blocks.
- **Weights:** 800, 900
- **Sizes:** 24, 32, 64, 96, 128
- **Line height:** 0.85–0.95
- **Letter spacing:** -0.02em to 0.01em

### Tight Monospace — Receipt-like labels, tags, and stamp metadata
`JetBrains Mono` (`ui-monospace` / `SFMono-Regular` fallback) at weights 400–600 with ultra-snug leading (`1.0–1.25`) and slight letter-spacing (`0.04em`), feeling like stamped print-shop tickets.
- **Weights:** 400, 600
- **Sizes:** 12, 14
- **Line height:** 1.0–1.25

### Bold UI Sans — Pill button labels and readable card copy
`Inter` (`PingFang SC` / `Noto Sans SC` fallbacks) at weights 500–700 with `0.03em` tracking on button labels.
- **Weights:** 500, 700
- **Sizes:** 14, 15, 16
- **Line height:** 1.35

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing |
|------|--------|--------|------|-------------|----------------|
| caption | Mono | 600 | 12px | 1.15 | 0.05em |
| body | Sans | 500 | 15px | 1.35 | 0px |
| button | Sans | 700 | 15px | 1.0 | 0.04em |
| subheading | Display | 800 | 28px | 0.95 | -0.01em |
| heading | Display | 800 | 56px | 0.9 | -0.02em |
| display | Display | 900 | 108px | 0.86 | -0.02em |

## Spacing & Layout

**Base unit:** 4px

**Density:** comfortable

- **Section gap:** 40px
- **Card padding:** 18–24px
- **Element gap:** 16px

### Border Radius

- **cards:** 6px
- **buttons & tags:** 100px

## Components

### Gate Pill Button
**Role:** Primary entry/deck action

Bone White (`#f9f5f2`) fill, `2px solid #000000` border, `100px` pill radius, Pure Black (`#000000`) bold text, zero drop shadow.

### Black Ink Pill Button
**Role:** High-contrast toggle / stamp trigger

Ink Black (`#1a1a1a`) fill, `2px solid #000000` border, `100px` pill radius, Hi-Vis Yellow (`#f4ed36`) text (`17.01:1`).

### Riso Confetti Card Stack
**Role:** Interactive layered cardstock deck

Sharp `6px`-radius flat cards stacked with small intentional rotations (`-4°`, `2°`, `6°`) and `2.5px solid #000000` strokes. Front cards alternate across Hi-Vis Yellow (`#f4ed36`), Bubblegum Pink (`#f8c1ba`), Bone White (`#f9f5f2`), and Matcha Cream (`#b5c995`). Zero shadows — crisp black borders and offset color edges create depth.

### Paperplane Mascot Illustration
**Role:** Cheeky cartoon companion peeking around the card stack

Flat inline SVG with thick `2.5px` `#000000` outlines, Bone White body, Hi-Vis Yellow fold, and expressive cartoon eyes. Zero gradients, zero shading.

### Riso Print Stamp
**Role:** Rotated ink stamp badge in top corner of poster or active card

Circular/oval dashed or double-bordered `2px` SVG/CSS stamp cycling through ink colors (`#c94245` Firecracker Red, `#1a1a1a` Ink Black, `#61609a` Lilac Shadow) displaying issue number and press registration code.

### Mono Label Tag
**Role:** Print-shop metadata chip

`JetBrains Mono` `12px` uppercase, `1.5px solid #000000` border, `100px` radius, flat paper fill.

## Do's and Don'ts

### Do
- Keep the full-bleed stage canvas on Dusk Violet (`#8584bd`)
- Use sharp `6px` corners on cardstock panels and `100px` pills on buttons/tags — the contrast is signature
- Outline every structural card, button, and mascot stroke in crisp `#000000` (`2px–2.5px`)
- Guarantee AA+ contrast: Pure Black (`#000000`) on Dusk Violet (`6.03:1`), Yellow (`17.01:1`), Pink (`13.33:1`), and Bone White (`19.37:1`); Bone White (`#f9f5f2`) on deep Lilac Shadow (`5.31:1`)
- Keep all surfaces completely flat with zero drop shadows

### Don't
- Do not add `box-shadow`, blur glows, or soft gradients anywhere
- Do not wash out the dusk-violet stage into a white or cream background
- Do not round cards past `6px`
- Do not use low-contrast white or pale yellow body copy directly on `#8584bd` — use crisp dark ink on Dusk Violet, or place light text inside deep Lilac Shadow (`#61609a`) / Ink Black (`#1a1a1a`) containers
- Do not crowd more than two competing focal points into one poster frame

## Elevation

Elevation is intentionally absent. Depth comes purely from layering order, thick black outlines, and solid cardstock color blocking.

## Surfaces

- **Dusk Violet Stage** (`#8584bd`) — Full-bleed poster canvas
- **Bone White Card** (`#f9f5f2`) — Crisp light print sheet
- **Lilac Shadow Block** (`#61609a`) — Deep nested violet band for high-contrast light copy
- **Hi-Vis Yellow Card** (`#f4ed36`) — Electric primary confetti card
- **Bubblegum Pink Card** (`#f8c1ba`) — Warm secondary confetti card

## Imagery

Illustration-only: flat riso-style inline SVGs with bold `2.5px` black outlines, zero gradients, and 2–3 solid fills. A cheeky folded paperplane character peeks behind the headline while rotating cardstock tickets and registration stamps punctuate the violet stage.

## Layout

Full-bleed poster layout centered around a crisp `1200px` stage. Minimal top bar with bold wordmark, print-club issue tag, and zero clutter. The viewport divides into a massive left-aligned display headline with inline actions and a right-hand interactive stack of tilted confetti cards topped by a live risograph stamp.

## Similar Brands

- **Dazed Print Editions** — Loud risograph palette and confident full-bleed poster typography
- **Risotto Press** — Layered flat ink swatches, registration marks, and sharp cardstock edges
- **Telfar Posters** — Anti-corporate bold color blocking and pill-shaped black-on-cream controls
