---
schema: plasticine-design/v1
name: "Phantom"
mode: persuade
dials:
  variance: 7
  motion: 5
  density: 4
allow:
  - no-ai-purple-slop
colors:
  bg: "oklch(0.992 0.003 308.4)"
  surface: "oklch(0.963 0.003 325.6)"
  surface-raised: "oklch(0.992 0.003 308.4)"
  surface-recessed: "oklch(0.932 0.003 308.4)"
  border: "oklch(0.895 0.014 295.0)"
  ink: "oklch(0.226 0.000 89.9)"
  ink-muted: "oklch(0.455 0.028 296.0)"
  accent: "oklch(0.346 0.072 294.4)"
  accent-ink: "oklch(0.916 0.042 290.0)"
  lavender: "oklch(0.916 0.042 290.0)"
  periwinkle: "oklch(0.745 0.118 289.8)"
  cornflower: "oklch(0.636 0.173 260.7)"
  butter: "oklch(0.986 0.075 107.7)"
  blush: "oklch(0.920 0.041 14.2)"
  mint: "oklch(0.720 0.143 163.3)"
dark:
  bg: "oklch(0.346 0.072 294.4)"
  surface: "oklch(0.292 0.064 294.0)"
  surface-raised: "oklch(0.402 0.074 293.0)"
  surface-recessed: "oklch(0.252 0.056 294.0)"
  border: "oklch(0.470 0.070 293.0)"
  ink: "oklch(0.992 0.003 308.4)"
  ink-muted: "oklch(0.845 0.032 292.0)"
  accent: "oklch(0.916 0.042 290.0)"
  accent-ink: "oklch(0.346 0.072 294.4)"
  lavender: "oklch(0.916 0.042 290.0)"
  periwinkle: "oklch(0.745 0.118 289.8)"
  cornflower: "oklch(0.636 0.173 260.7)"
  butter: "oklch(0.986 0.075 107.7)"
  blush: "oklch(0.920 0.041 14.2)"
  mint: "oklch(0.720 0.143 163.3)"
typography:
  display: "'DM Sans', 'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'DM Sans', 'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "15px"
  line-height: 1.4
radius:
  sm: "16px"
  md: "24px"
  lg: "32px"
  pill: "100px"
motion:
  fast: "160ms"
  base: "280ms"
  exit: "160ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: playful-craft
  theme: dual
  summary: "黄昏薰衣草糖果铺：近白纸面与深茄紫双态切换、轻盈大标题嵌入可爱幽灵字母与全胶囊几何。"
  tagline: "Lavender candy shop at dusk. Near-white daylight and deep aubergine twilight, whisper-light pill geometry, and a playful inline ghost."
  fonts: "DM Sans 轻盈体"
  swatches: ["#fdfcfe", "#e2dffe", "#ab9ff2", "#3c315b", "#ffffc4"]
---

# Phantom — Style Reference
> Lavender candy shop at dusk. A monochromatic violet world where everything is a soft pill on a near-white plane, oscillating cleanly into deep aubergine twilight, interrupted by a mischievous ghost and pastel highlights.

**Theme:** dual (light paper white + deep aubergine dusk)

Phantom is a soft, monochromatic digital-pocket world bathed in aubergine and lavender. The daylight canvas sits on near-white Paper White (`#fdfcfe`), while the dusk mode flips seamlessly into deep Aubergine (`#3c315b`), letting every surface oscillate between airy and intimate. Typography is whisper-weight (`300–400`) with tight `-0.025em` tracking so massive `64–88px` hero headlines float effortlessly without heavy bold strokes. The signature silhouette is pure capsule geometry: navigation, buttons, tags, and badges all dissolve into `100px` pills, and cards round softly to `24px`. A friendly periwinkle ghost mascot replaces a vowel right inside the display headline, adding instant mischief to an otherwise serene pastel palette accented by ghost lavender (`#e2dffe`), buttercream (`#ffffc4`), and blush mist (`#ffdadc`).

## Motion Thesis

- **主角时刻**：点击 `Dusk mode` 在 `440ms` 内让近白薰衣草亮态与深茄紫黄昏态全画布丝滑渐染，标题幽灵字母轻盈眨眼晃动。
- **状态连续性**：`Passes / Stickers / Notes` 共享全胶囊滑动指示器随 `spring`（过冲 ≤ 18%）平滑滑行并渐染粉彩底色，口袋卡面列表错峰更新。
- **即时触感**：胶囊按钮保持棉花糖般轻软微按压反馈（`160ms`），点击幽灵 SVG 或口袋胶囊皆有轻盈晃动呼应，无厚重阴影。
- **预算**：仅过渡 `transform`、`opacity` 与主题语义色阶，零布局属性动画与重绘模糊；完整响应 `@media (prefers-reduced-motion: reduce)`。

## Colors

| Token | Light（Paper） | Dark（Aubergine Dusk） | Role |
|-------|----------------|------------------------|------|
| `bg` | `#fdfcfe` | `#3c315b` | Primary canvas — near-white paper or deep aubergine twilight |
| `surface` | `#f4f2f4` | `#2f2649` | Soft content panels & pocket card frame |
| `surface-raised` | `#fdfcfe` | `#4a3d6d` | Floating pill nav & active card layer |
| `surface-recessed` | `#e9e8ea` | `#251d3a` | Muted segmented pill tracks & subtle chips |
| `border` | `#ddd9e6` | `#625484` | Whisper-thin structural borders |
| `ink` | `#1c1c1c` | `#fdfcfe` | Primary headlines & readable body copy |
| `ink-muted` | `#5d576c` | `#d2cbeb` | Secondary labels, captions, metadata |
| `accent` | `#3c315b` | `#e2dffe` | Structural high-contrast CTA & active pill (`11.52:1` light / `9.10:1` dark) |
| `accent-ink` | `#e2dffe` | `#3c315b` | Label text inside accent pills |
| `lavender` | `#e2dffe` | `#e2dffe` | Ghost Lavender primary soft button fill with subtle 4px halo |
| `periwinkle` | `#ab9ff2` | `#ab9ff2` | Inline ghost mascot & secondary pastel accent |
| `butter` | `#ffffc4` | `#ffffc4` | Buttercream candy pill highlight (paired with `#3c315b` ink) |
| `blush` | `#ffdadc` | `#ffdadc` | Blush Mist candy pill accent (paired with `#3c315b` ink) |
| `cornflower` | `#4a87f2` | `#4a87f2` | Occasional crisp blue interruption dot or badge |
| `mint` | `#2ec08b` | `#2ec08b` | Live status indicator dot |

## Typography

### Whisper-Light Geometric Sans — All display, heading, and body text
`DM Sans` (`Inter` / `PingFang SC` / `Noto Sans SC` fallbacks) at weights `300` and `400` with tight `-0.025em` letter-spacing at every size. Avoiding heavy weights (`600+`) is the defining voice of this design.
- **Weights:** 300, 400, 500 (micro badge only)
- **Sizes:** 13, 15, 16, 20, 24, 30, 64, 80, 96
- **Line height:** 1.00–1.40
- **Letter spacing:** -0.025em

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing |
|------|--------|--------|------|-------------|----------------|
| caption | DM Sans | 400 | 13px | 1.35 | -0.325px |
| body-sm | DM Sans | 400 | 15px | 1.4 | -0.375px |
| subheading | DM Sans | 300 | 20px | 1.35 | -0.5px |
| heading-sm | DM Sans | 300 | 24px | 1.25 | -0.6px |
| heading | DM Sans | 300 | 30px | 1.21 | -0.75px |
| heading-lg | DM Sans | 300 | 64px | 1.08 | -1.6px |
| display | DM Sans | 300 | 88px | 1.02 | -2.2px |

## Spacing & Layout

**Base unit:** 4px

**Density:** comfortable

- **Page max-width:** 1200px
- **Section gap:** 64px
- **Card padding:** 32–40px
- **Element gap:** 12–16px

### Border Radius

- **small elements:** 16px
- **cards:** 24px
- **large panels:** 32px
- **nav, tags & buttons:** 100px

## Components

### Pill Navigation Bar
**Role:** Floating capsule navigation header

Soft capsule container (`100px` radius) holding whisper-weight links, a pocket status dot, a crisp light/dusk aubergine toggle pill, and the primary Ghost Lavender action button.

### Ghost Lavender Primary Pill
**Role:** Signature soft CTA button

`#e2dffe` fill, `#3c315b` text (`9.10:1`), `100px` radius, gentle `0 0 4px rgba(226, 223, 254, 0.9)` violet halo.

### Inline Ghost Letter Mascot
**Role:** Playful brand signature replacing a vowel inside the hero headline

Flat Periwinkle (`#ab9ff2`) inline SVG ghost with expressive dark aubergine eyes, soft curved hem, and subtle float motion.

### Pastel Candy Pocket Cards
**Role:** Interactive pocket collection cards

Rounded `24px` flat cards with `1px` whisper border and generous padding. Switching the active pocket cycles smoothly between Ghost Lavender, Buttercream (`#ffffc4`), and Blush Mist (`#ffdadc`) accents while maintaining strict dark-aubergine legibility.

### Live Mint Status Pill
**Role:** Tiny status badge

Crisp capsule chip with `#2ec08b` live dot indicating sync/ready state.

## Do's and Don'ts

### Do
- Keep navigation, buttons, tags, and toggles strictly `100px` pills and cards at `24px` radius
- Set headlines and body copy at light weights (`300–400`) with tight `-0.025em` tracking
- Support seamless dual-theme parity between Paper White (`#fdfcfe`) and Aubergine Dusk (`#3c315b`)
- Embed the flat Periwinkle ghost SVG playfully inside the display headline
- Use pastel fills (`#e2dffe`, `#ffffc4`, `#ffdadc`) with dark `#3c315b` text so contrast exceeds `9:1`

### Don't
- Do not use heavy bold (`700+`) headings — whisper-light weight is the signature
- Do not introduce sharp corners under `16px`
- Do not add heavy drop shadows beyond the whisper `4px` lavender halo on primary pills
- Do not mix unrelated neon gradients or photographic clutter

## Elevation

- **Primary pill button:** `0 0 4px rgba(226, 223, 254, 0.85)` — everything else stays flat with `1px` hairline borders.

## Surfaces

- **Paper White** (`#fdfcfe`) — Daylight canvas
- **Bone** (`#f4f2f4`) — Soft light-mode panels
- **Aubergine Dusk** (`#3c315b`) — Twilight canvas & dark-mode hero stage
- **Ghost Lavender** (`#e2dffe`) — Primary soft CTA pill
- **Buttercream** (`#ffffc4`) — Warm candy highlight pill

## Imagery

Pure typography and a single flat periwinkle ghost mascot. No photography, no glossy 3D renders, and no busy background textures — soft negative space and pastel capsule blocks carry the entire composition.

## Layout

Centered `1200px` capsule layout. The floating pill nav sits comfortably at top with wordmark left, pill links center, and dual-mode toggle + primary lavender CTA right. Below, a light airy hero stacks the whisper-weight headline with inline ghost SVG, concise tagline, and candy-pill actions opposite an interactive stack of Wisp digital pocket cards that preview both daylight and aubergine dusk states effortlessly.

## Similar Brands

- **Rainbow** — Friendly digital-pocket feel with playful pastel pills
- **Linear** — Disciplined tight negative tracking and whisper-light geometry
- **Stripe** — Airy negative space and flat elevated pill surfaces
