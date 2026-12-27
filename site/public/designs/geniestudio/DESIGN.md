---
schema: plasticine-design/v1
name: "Geniestudio"
mode: persuade
dials:
  variance: 7
  motion: 4
  density: 4
colors:
  bg: "oklch(0.966 0.017 248.0)"
  surface: "oklch(0.992 0.004 236.5)"
  surface-raised: "oklch(1.000 0.000 89.9)"
  surface-recessed: "oklch(0.937 0.031 252.7)"
  border: "oklch(0.899 0.035 250.9)"
  ink: "oklch(0.158 0.012 260.6)"
  ink-muted: "oklch(0.460 0.017 264.4)"
  fog: "oklch(0.676 0.013 264.5)"
  accent: "oklch(0.230 0.021 264.0)"
  accent-ink: "oklch(1.000 0.000 89.9)"
  iris: "oklch(0.669 0.184 248.8)"
  iris-deep: "oklch(0.544 0.199 257.7)"
  lavender: "oklch(0.941 0.035 305.5)"
  mint: "oklch(0.943 0.044 161.7)"
  powder: "oklch(0.916 0.044 245.1)"
typography:
  display: "'Plus Jakarta Sans', 'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Geist', 'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'Geist Mono', 'JetBrains Mono', ui-monospace, monospace"
  base-size: "16px"
  line-height: 1.4
radius:
  sm: "16px"
  md: "24px"
  lg: "32px"
  full: "9999px"
motion:
  fast: "160ms"
  base: "280ms"
  exit: "160ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: quiet-minimal
  theme: light
  summary: "淡天蓝画布与大圆角白卡工作室：克制字重超大标题、鲜蓝单笔强调与局部粉紫分镜块。"
  tagline: "Soft daylight notebook. Pale sky canvas, 32px white cards, restrained medium-weight display type, and a vivid blue stroke."
  fonts: "Plus Jakarta Sans / Geist"
  swatches: ["#ebf5ff", "#ffffff", "#0a0d12", "#0099ff", "#f1e6ff"]
---

# Geniestudio — Style Reference
> Soft daylight notebook — generous margins and a single bold blue stroke.

**Theme:** light

An airy daylight-studio visual language: a pale sky-blue canvas (`#ebf5ff`) holds near-white `32px`-radius cards while deep charcoal pills (`#181d27`) supply the only dense visual anchor. Display typography stays sculpted and calm at fixed weight `500` — never shouting with heavy bold weights — paired with tight negative tracking (`-0.025em` to `-0.02em`). Soft pastel tiles (`#f1e6ff` lavender, `#d3f6e3` mint, `#cce7ff` powder blue) bring playful warmth to individual storyboard blocks alongside a single vivid sky-blue stroke (`#0099ff`).

## Motion Thesis

- **Focal Moment（主角时刻）**：点击场景药丸时，4 张 `32px` 大圆角分镜卡在淡天蓝画布上执行真实 FLIP 错峰滑动重排，并同步重绘主标题下唯一鲜蓝 `#0099ff` 单笔下划线描边（`stroke-dashoffset`）。
- **Continuity（状态连续性）**：顶部场景药丸采用 `clip-path` 深炭滑块指示条连续滑移；主舞台内的局部粉紫 `#f1e6ff` 焦点块随切换平移缩放承接不同分镜，底部时间线游标同步扫动。
- **Feedback（即时触感）**：深炭主胶囊与分镜卡响应 `160ms` 轻压与克制 `spring` 落位（过冲 ≤ 18%），导出操作弹出利落底部 Toast。
- **Budget（性能与频率预算）**：全部动效严格限定于 `transform`、`opacity`、`clip-path`、`stroke-dashoffset` 与色阶，零布局属性过渡、零持续循环；全局遵守 `prefers-reduced-motion: reduce`。

## Colors

| Name | Value | Role |
|------|-------|------|
| Sky Tint | `oklch(0.966 0.017 248.0)` (`#ebf5ff`) | Global daylight page canvas |
| Paper White | `oklch(0.992 0.004 236.5)` (`#fafdff`) | Primary `32px` card surface |
| Pure White | `oklch(1.000 0.000 89.9)` (`#ffffff`) | Elevated frame inner surface and pill highlights |
| Recessed Sky | `oklch(0.937 0.031 252.7)` (`#dcecff`) | Inactive track, quiet badge fill |
| Sky Rule | `oklch(0.899 0.035 250.9)` (`#cde0f5`) | Subtle outline border when delineation is needed |
| Ink | `oklch(0.158 0.012 260.6)` (`#0a0d12`) | Primary display headlines and strong emphasis |
| Charcoal | `oklch(0.230 0.021 264.0)` (`#181d27`) | Filled dark pill buttons — the sole dense visual anchor |
| Graphite | `oklch(0.460 0.017 264.4)` (`#535862`) | Body copy and secondary labels (`>= 6.4:1` on Sky Tint) |
| Fog | `oklch(0.676 0.013 264.5)` (`#93979f`) | Subtle timestamps, inactive frame indices |
| Sky Blue | `oklch(0.669 0.184 248.8)` (`#0099ff`) | Single vivid accent — inline highlight mark, active playhead, outline stroke |
| Iris Deep | `oklch(0.544 0.199 257.7)` (`#0069e0`) | High-contrast active blue text and crisp stroke pair |
| Lavender Wash | `oklch(0.941 0.035 305.5)` (`#f1e6ff`) | Local pastel block for featured storyboard scene |
| Mint Wash | `oklch(0.943 0.044 161.7)` (`#d3f6e3`) | Secondary pastel scene indicator |
| Powder Blue | `oklch(0.916 0.044 245.1)` (`#cce7ff`) | Soft accent chip and quiet wash block |

## Typography

### Plus Jakarta Sans (Aeonik-style geometric) — Display & Headings
Fixed strictly at weight `500` — never bold (`600+`). Large serene titles (`44–72px` at hero scale, `28–36px` inside cards) with `-0.02em` to `-0.03em` tracking create an engraved, calm studio voice.
- **Weights:** 400, 500
- **Sizes:** 24, 32, 44, 56, 72
- **Line height:** 1.04–1.20
- **Letter spacing:** `-0.028em` at display, `-0.020em` at headings

### Geist — UI, Navigation, Pills & Body
Workhorse weight `500` for buttons, pills, and labels; `400` for explanatory captions. Tight `-0.01em` tracking ties the UI to the display face.
- **Substitute:** Inter
- **Weights:** 400, 500
- **Sizes:** 12, 13, 14, 16, 18

### Geist Mono — Timecodes & Frame Counters
Rendered with `tabular-nums` for `00:04.12`, frame ratios, and camera easing readouts.

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing |
|------|--------|--------|------|-------------|----------------|
| caption | Geist | 500 | 12px | 1.35 | -0.1px |
| body-sm | Geist | 400 | 14px | 1.35 | -0.14px |
| body | Geist | 400 | 16px | 1.40 | -0.16px |
| subheading | Geist | 500 | 18px | 1.33 | -0.18px |
| heading-sm | Plus Jakarta Sans | 500 | 24px | 1.17 | -0.48px |
| heading | Plus Jakarta Sans | 500 | 32px | 1.15 | -0.64px |
| display | Plus Jakarta Sans | 500 | 56px | 1.04 | -1.56px |

## Spacing & Layout

**Base unit:** 8px

**Density:** airy studio

- **Page max-width:** 1200px
- **Section gap:** 48–80px
- **Card padding:** 28–40px
- **Element gap:** 16–24px

### Border Radius

- **inputs & small controls:** 16px
- **media frames:** 24px
- **primary cards:** 32px
- **pills & tags:** 9999px

## Components

### Primary Dark Pill Button
Background `#181d27`, text `#ffffff`, radius `9999px`, padding `10px 24px`, font `14–15px` Geist weight `500`, tight dark edge ring (`0 0 0 1px #0a0d12, 0 1px 2px rgba(10,13,18,0.28)`). The lone heavy ink mark on the airy sky canvas.

### Scene Pill Selector
Radius `9999px`, padding `7px 14px`, font `13px` Geist weight `500`. Inactive pills sit on `#fafdff` / `#dcecff`; active pill flips cleanly to `#181d27` with `#ffffff` ink or receives a crisp `#0099ff` dot indicator.

### Studio Card (`32px` radius)
Background `#fafdff`, radius `32px`, borderless or ultra-faint edge — depth comes from the cool hue jump between `#ebf5ff` canvas and `#fafdff` card paper, never heavy drop shadows.

### Pastel Storyboard Tile
Flat pastel surface (`#f1e6ff` lavender, `#d3f6e3` mint, or `#cce7ff` powder blue) at `32px` radius. Selected tile introduces a crisp `2px` `#0099ff` outline ring — never a muddy glow.

### Single Blue Accent Stroke
`#0099ff` reserved strictly for one focal highlight word, the active storyboard playhead line, or a clean `2px` frame ring.

## Do's and Don'ts

### Do
- Keep display headlines at fixed weight `500` — the soft engraved weight is essential to the studio feel.
- Use `32px` radius on content cards and `9999px` on buttons and scene pills.
- Rely on `#ebf5ff` canvas vs. `#fafdff` card contrast instead of heavy box-shadows.
- Pair `#181d27` dark pills with at most one vivid `#0099ff` stroke per focal area.
- Limit pastel washes to one or two calm tints per view so the sky ground stays dominant.

### Don't
- Don't set headlines to bold `700/800`.
- Don't use `#0099ff` as the main filled CTA button background — keep primary CTAs charcoal `#181d27`.
- Don't introduce sharp `0–4px` corners anywhere on the board.
- Don't stack loud neon gradients or dark-mode glow halos.
- Don't cram dense tables into a studio canvas — give every frame room to breathe.

## Elevation

- **Cards:** Flat surface contrast (`#fafdff` on `#ebf5ff`), zero drop shadow.
- **Primary Pill Button:** `0 0 0 1px #0a0d12, 0 1px 2px rgba(10,13,18,0.28)`.
- **Featured Frame:** Crisp `2px solid #0099ff` outline ring when active.

## Surfaces

- **Sky Canvas** (`#ebf5ff`) — Pale ambient studio paper.
- **Paper Card** (`#fafdff`) — Elevated content frame.
- **Lavender Block** (`#f1e6ff`) — Soft featured scene accent wash.
- **Pure White** (`#ffffff`) — Active thumbnail mat and inset preview stage.

## Imagery

Playful minimal geometric illustrations — clouds, keyframes, Bezier curves, stacked rounded shapes, and camera viewfinders rendered in clean inline SVG using the sky, lavender, mint, and `#0099ff` palette. No stock photography.

## Similar Brands

- **Linear** — Calm negative-tracked medium-weight typography and sparse accent discipline.
- **Framer** — Pastel-washed playful geometry resting on a quiet tinted studio canvas.
- **Pitch** — Charcoal pill CTAs anchored against airy light presentation surfaces.
