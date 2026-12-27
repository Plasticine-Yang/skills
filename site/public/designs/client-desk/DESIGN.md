---
schema: plasticine-design/v1
name: "Client Desk"
mode: operate
dials:
  variance: 4
  motion: 5
  density: 7
colors:
  bg: "oklch(0.971 0.007 277.2)"
  surface: "oklch(1.000 0.000 89.9)"
  surface-raised: "oklch(0.995 0.003 286.4)"
  surface-recessed: "oklch(0.940 0.011 269.5)"
  outer-frame: "oklch(0.926 0.015 273.8)"
  border: "oklch(0.923 0.014 272.7)"
  ink: "oklch(0.203 0.014 285.1)"
  ink-muted: "oklch(0.491 0.026 274.3)"
  accent: "oklch(0.244 0.019 284.9)"
  accent-ink: "oklch(1.000 0.000 89.9)"
  lime: "oklch(0.923 0.205 118.5)"
  lime-ink: "oklch(0.242 0.063 127.8)"
  lavender: "oklch(0.897 0.024 275.3)"
  lavender-soft: "oklch(0.938 0.014 272.7)"
  mint: "oklch(0.863 0.030 156.6)"
  mint-deep: "oklch(0.825 0.040 155.8)"
  teal: "oklch(0.800 0.126 182.1)"
  teal-soft: "oklch(0.763 0.099 210.4)"
typography:
  display: "'Plus Jakarta Sans', 'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "14px"
  line-height: 1.45
radius:
  sm: "10px"
  md: "16px"
  lg: "24px"
  full: "9999px"
motion:
  fast: "140ms"
  base: "260ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: quiet-minimal
  theme: light
  summary: "浅雾灰底高圆角纯白 Bento 客户工作台：黑胶囊导航、薰衣草棱镜卡、荧光青柠柱与薄荷虚拟卡。"
  tagline: "Soft fog-gray Bento client desk with black pill controls, lavender prism panel, lime highlight bars, and frosted mint card."
  fonts: "Plus Jakarta Sans / Inter"
  swatches: ["#e3e6f1", "#d8dced", "#1f1f29", "#d9f730", "#45d8c4"]
---

# Client Desk — Style Reference
> Soft fog-gray Bento desk punctuated by electric lime and frosted mint.

**Theme:** light

A calm, light-first client operations workbench framed inside a soft lavender-fog shell (`#e3e6f1` / `#f4f5fa`). Generous rounded pure-white Bento cards (`24px` radius) anchor the daily analytics view while near-black pill controls (`#1f1f29`) handle top-level navigation and the primary `Create a report` CTA. Color is rationed to three tactile accents: a soft lavender Pro plan panel featuring a sculpted geometric prism SVG, an electric lime bar highlighting the peak activity day (`#d9f730`), a frosted sage-mint virtual card surface (`#c3d8ca` → `#b2cebb`), and a crisp teal donut chart tracking contract types (`#45d8c4`).

## Motion Thesis

- **Focal Moment（主角时刻）**：`operate` 模式下无装饰性首屏入场，聚焦日期周期切换时的联动插值——周活动青柠高亮柱通过 `scaleY` 与顶部跟随徽章同步升降，KPI 读数通过 `rAF` 滚变（`186 → 214`），`Total spent` SVG 折线与面积顶点同步形变。
- **Continuity（状态连续性）**：主导航黑胶囊采用 `clip-path` 滑动指示层连续切换；虚拟卡分配条与合同类型环形弧线随周期平滑过渡，保持数据阅读焦点连贯。
- **Feedback（即时触感）**：薄荷虚拟卡 `role="switch"` 锁卡开关采用 `spring`（过冲 ≤ 18%）弹性滑移并联动磨砂卡面透明度/锁态胶囊；`Create a report` 主按钮响应按压回弹并滑出底部 Toast。
- **Budget（性能与频率预算）**：仅动画化 `transform`、`opacity`、`clip-path`、SVG 几何属性与色阶，零布局属性过渡、零循环装饰；全局遵循 `prefers-reduced-motion: reduce`。

## Colors

| Name | Value | Role |
|------|-------|------|
| Outer Frame | `oklch(0.926 0.015 273.8)` (`#e3e6f1`) | Ambient outer canvas framing the rounded application shell |
| Fog Canvas | `oklch(0.971 0.007 277.2)` (`#f4f5fa`) | Workspace background behind the Bento card grid |
| Paper | `oklch(1.000 0.000 89.9)` (`#ffffff`) | Primary Bento cards, slim left icon rail, top action buttons |
| Recessed | `oklch(0.940 0.011 269.5)` (`#e8ebf3`) | Resting bar tracks, card allocation meter tracks, pill backgrounds |
| Border | `oklch(0.923 0.014 272.7)` (`#e2e5ef`) | Crisp 1px hairline separators and secondary pill edges |
| Ink | `oklch(0.203 0.014 285.1)` (`#16161d`) | Headlines, KPI numbers, primary labels |
| Muted Ink | `oklch(0.491 0.026 274.3)` (`#5c6070`) | Subtitles, breadcrumbs, chart axis labels (`>= 5.7:1` on Fog Canvas) |
| Pill Ink (Accent) | `oklch(0.244 0.019 284.9)` (`#1f1f29`) | Active navigation pill and `Create a report` filled button |
| Electric Lime | `oklch(0.923 0.205 118.5)` (`#d9f730`) | Peak activity bar highlight, metric delta pill, Pro plan countdown tag |
| Lime Ink | `oklch(0.242 0.063 127.8)` (`#172500`) | High-contrast text seated on electric lime pills |
| Lavender | `oklch(0.897 0.024 275.3)` (`#d8dced`) | Pro plan Bento card upper tint and prism highlight |
| Lavender Soft | `oklch(0.938 0.014 272.7)` (`#e7eaf4`) | Pro plan Bento card lower gradient wash |
| Mint | `oklch(0.863 0.030 156.6)` (`#c3d8ca`) | Frosted virtual card surface highlight |
| Mint Deep | `oklch(0.825 0.040 155.8)` (`#b2cebb`) | Frosted virtual card surface corner shade |
| Teal | `oklch(0.800 0.126 182.1)` (`#45d8c4`) | Primary contract-type donut arc |
| Teal Soft | `oklch(0.763 0.099 210.4)` (`#5bc3d5`) | Secondary contract-type donut segment |

## Typography

### Plus Jakarta Sans — Display & Numeric KPIs
Used for the page title (`Client dashboard`), hero KPI metrics (`186`, `$6,010.29`, `$820.65`, `$390.00`), and card section headers. Tight negative tracking (`-0.03em`) with `tabular-nums` keeps dense numeric updates rock-steady.
- **Weights:** 500, 600, 700
- **Sizes:** 18, 22, 26, 30, 34

### Inter — Navigation, Labels & Controls
Clean geometric clarity for pill navigation, breadcrumbs, filter pills, card allocation bars, and donut legends.
- **Weights:** 400, 500, 600
- **Sizes:** 11, 12, 13, 14

### JetBrains Mono — Masked Card Numbers & Ratios
Used strictly for masked digits (`•••• 8812`), dates, and subtle numeric codes.

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing |
|------|--------|--------|------|-------------|----------------|
| micro | Inter | 500 | 11px | 1.30 | 0px |
| caption | Inter | 400 | 12px | 1.35 | 0px |
| body-sm | Inter | 500 | 13px | 1.40 | -0.05px |
| body | Inter | 400 | 14px | 1.45 | -0.1px |
| card-title | Plus Jakarta Sans | 600 | 15px | 1.30 | -0.2px |
| metric | Plus Jakarta Sans | 600 | 28px | 1.12 | -0.8px |
| metric-lg | Plus Jakarta Sans | 600 | 32px | 1.10 | -1.0px |
| page-title | Plus Jakarta Sans | 600 | 30px | 1.15 | -0.9px |

## Spacing & Layout

**Base unit:** 4px

**Density:** high-density Bento workbench

- **Shell:** Rounded floating workspace inside soft fog frame (`1280×720` fit, zero overflow).
- **Left Icon Rail:** Slim `56px` vertical white pill-rail housing clean monochrome SVG route icons.
- **Top Bar:** Brand mark left, centered-left pill nav (`Dashboard` active in `#1f1f29`, `Payments`, `Reports`), utility actions right (`+ Add manager`, avatar cluster, search/bell).
- **Main Bento Grid:** 4-column balanced layout:
  - Left tall card spanning 2 rows: `Pro plan` lavender wash panel with sculpted 3D geometric prism SVG, advantages summary, `30 days` lime countdown pill, and `Learn more` white capsule button.
  - Middle-top card: `Activity` weekly bar chart with peak day highlighted in `#d9f730` electric lime + floating percentage pill.
  - Right-top double card: `Virtual cards` KPI balance + `Primary / Reserve` allocation bars paired with the frosted mint virtual card (`$390.00`, custom lock toggle switch, masked number).
  - Middle-bottom wide card: `Total spent` monthly KPI + smooth crisp dark line chart with soft area wash.
  - Right-bottom card: `Contract type` teal donut ring (`88%`) and `Milestones / Services / Hourly` breakdown stats.

### Border Radius

- **small:** 10px (bars, inner rows, mini tags)
- **medium:** 16px (inner mint card, controls)
- **large:** 24px (Bento panels, shell frame)
- **pill:** 9999px (navigation tabs, CTAs, switches, date chips)

## Components

### Black Pill Navigation & Primary CTA
Active route tab and `Create a report` action use `#1f1f29` fill with `#ffffff` ink, radius `9999px`, zero drop shadow. Inactive routes stay clean text on transparent hover pills.

### Date Range & Utility Pills
Outlines use `1px solid #e2e5ef` on `#ffffff`, radius `9999px`, height `34px`. Clicking cycles presets (`20–27 Jan`, `13–20 Jan`, `6–13 Jan`) to dynamically update charts and totals.

### Frosted Mint Virtual Card
Surface blends `#c3d8ca` to `#b2cebb` with soft translucent corner highlight, rounded `18px`, housing `$390.00` balance, masked digits, expiry, and a custom accessible lock toggle switch (`role="switch"`).

### Electric Lime Highlight Bar & Pill
Used strictly on the single peak bar in `Activity` and two tiny micro-badges (`+8.30%`, `30 days`), paired with `#172500` high-contrast ink.

### Lavender Pro Plan Card & Prism SVG
Soft vertical gradient from `#d8dced` to `#e7eaf4` housing a clean faceted geometric diamond/prism inline SVG and a bottom white capsule CTA button (`Learn more`).

### Teal Contract Donut Ring
Pure inline SVG circular gauge (`stroke-linecap="round"`) combining `#45d8c4`, `#5bc3d5`, and `#1f1f29` over `#e8ebf3` track, paired with centered `88%` pill label and 3 aligned numeric columns below.

## Do's and Don'ts

### Do
- Ration `#d9f730` electric lime to one peak bar and tiny micro-badges so it retains sharp pop against the soft fog neutrals.
- Keep all KPI values, percentages, and card digits in `tabular-nums`.
- Frame secondary modules through subtle white vs. `#f4f5fa` contrast and crisp `1px` borders rather than heavy shadows.
- Maintain generous `24px` corners on Bento panels and `9999px` pill geometry on navigation and buttons.

### Don't
- Don't cover entire cards or buttons with electric lime `#d9f730`.
- Don't place white text directly over `#d9f730` — always use deep `#172500` ink.
- Don't add neon glow halos, heavy dark drop shadows, or harsh square corners.
- Don't nest bordered cards inside bordered cards; use tonal recesses (`#e8ebf3`) for inner bars and metrics.

## Elevation

- **Bento Cards:** Flat white surface over `#f4f5fa` fog canvas with faint `1px` hairline ring (`0 1px 2px rgba(22,22,29,0.03)`).
- **Virtual Card:** Soft tonal gradient (`#c3d8ca` → `#b2cebb`), crisp subtle rim.
- **Toast Feedback:** Sleek floating dark pill (`#1f1f29` / `#ffffff`) sliding gently from bottom-right when generating a report.

## Surfaces

- **Outer Frame** (`#e3e6f1`) — Soft cool fog mat.
- **Fog Canvas** (`#f4f5fa`) — Main workspace floor.
- **Paper** (`#ffffff`) — Pure white Bento cards and side rail.
- **Lavender** (`#d8dced` → `#e7eaf4`) — Pro plan feature panel.
- **Mint** (`#c3d8ca` → `#b2cebb`) — Frosted virtual card surface.

## Imagery

Crisp geometric inline SVGs only: a sculpted lavender-blue faceted prism inside the Pro plan card, clean `1.6px` monochrome navigation icons, circular monogram avatars, smooth sparkline/bar/donut data visualizations, and subtle virtual card chip lines.

## Similar Brands

- **Linear** — Restrained neutral framing with decisive near-black active pill controls.
- **Mercury** — Airy light-mode financial clarity, rounded white cards, and crisp `tabular-nums` hierarchy.
- **Wise** — High-visibility lime highlight accents deployed sparingly over calm neutrals.
