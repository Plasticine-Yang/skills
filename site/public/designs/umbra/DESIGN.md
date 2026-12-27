---
schema: plasticine-design/v1
name: "Umbra"
mode: operate
dials:
  variance: 4
  motion: 6
  density: 6
colors:
  bg: "oklch(0.154 0.011 292.9)"
  surface: "oklch(0.196 0.015 294.7)"
  surface-raised: "oklch(0.239 0.021 291.2)"
  surface-recessed: "oklch(0.134 0.009 289.3)"
  border: "oklch(0.309 0.028 290.5)"
  ink: "oklch(0.950 0.021 320.7)"
  ink-muted: "oklch(0.693 0.037 296.5)"
  accent: "oklch(0.813 0.092 79.4)"
  accent-ink: "oklch(0.187 0.016 84.1)"
  zenith: "oklch(0.298 0.090 286.8)"
  sky: "oklch(0.716 0.116 283.7)"
  red-night: "oklch(0.624 0.167 23.4)"
typography:
  display: "'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "13px"
  line-height: 1.45
radius:
  sm: "8px"
  md: "14px"
  lg: "20px"
  full: "9999px"
motion:
  fast: "140ms"
  base: "280ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: dark-observatory
  theme: dark
  summary: "深曜石蓝黑天文观测仪：圆形星图穹顶、月相与过境弧线，内置红光暗适应夜视开关。"
  tagline: "Obsidian astronomical instrument with live star dome, moon phase, satellite pass arc, and red-light night vision mode."
  fonts: "Plus Jakarta Sans / JetBrains Mono"
  swatches: ["#0b0c10", "#14151b", "#eef0f6", "#e0bd7b", "#d95754"]
---

# Umbra — Style Reference

> A calm obsidian-slate astronomical field instrument engineered with a true red-light dark-adaptation mode for stargazing under rural skies.

**Theme:** dark

Umbra strips astronomy telemetry down to serene essentials. On a near-black obsidian ground (`#0b0c10`), softly rounded slate cards (`#14151b`) hold generous negative space around high-precision geometric visuals: a circular star-dome chart tinted with midnight indigo (`#252957`), a crescent moon terminator, a warm brass-gold satellite pass arc (`#e0bd7b`), and an interactive darkness timeline scrubber. Its signature feature is the hardware-inspired **`Night vision`** toggle in the top right, which smoothly shifts the entire instrument palette into pure low-stimulation astronomical red (`#0e0204` void, `#d95754` red signal) while expanding the limiting magnitude and visible star count overhead to reflect progressive dark adaptation.

## Motion Thesis

- **主角时刻**：拨动 `Night vision` 红光暗适应开关时，整台曜石蓝黑仪表以 `620ms` 平滑渐染为天文纯红光谱，`STARS OVERHEAD` 经 `rAF` 从 `722` 滚升至 `3,616`，暗适应进度由 `0%` 推进至 `100%`。
- **状态连续性**：通过 `window` 级拖拽 `Darkness` 时间轴滑块（如 `17:26 → 22:18`），左侧圆形星图穹顶、ISS 过境弧线光点、地面轨迹与顶部实时时钟保持连续同频联动。
- **即时触感**：夜视开关拨钮采用克制弹簧曲线（`cubic-bezier(0.34, 1.18, 0.64, 1)`），`Remind` 药丸与 7 日月相按钮在 `140ms` 内通过 `transform` 与色阶反馈，严格禁止外发光闪烁。
- **频率预算与降级**：全谱转换统一由语义 CSS 自定义属性驱动，暗弱星群仅过渡 `opacity`；全局遵循 `@media (prefers-reduced-motion: reduce)` 即时收敛全部动画与数字插值。

## Colors

| Name | OKLCH | Role |
|------|-------|------|
| Obsidian Ground | `oklch(0.154 0.011 292.9)` | Primary instrument chassis background (default sky mode) |
| Slate Panel | `oklch(0.196 0.015 294.7)` | Rounded bento instrument modules |
| Slate Raised | `oklch(0.239 0.021 291.2)` | Interactive pill buttons, switch tracks, active headers |
| Surface Recessed | `oklch(0.134 0.009 289.3)` | Darkness window trough and moon chart recess |
| Border | `oklch(0.309 0.028 290.5)` | Crisp hairline dividers and card perimeters |
| Starlight Ink | `oklch(0.950 0.021 320.7)` | Primary clock, star counts, titles, high-contrast figures |
| Mist Gray | `oklch(0.693 0.037 296.5)` | Coordinates, limiting mag labels, axes (`ink-muted`) |
| Brass Gold | `oklch(0.813 0.092 79.4)` | Satellite pass elevation arc, peak marker, warm moon rim |
| Accent Ink | `oklch(0.187 0.016 84.1)` | High-contrast dark ink on solid brass accent affordances |
| Zenith Indigo | `oklch(0.298 0.090 286.8)` | Circular star-dome deep sky radial fill |
| Sky Blue | `oklch(0.716 0.116 283.7)` | Darkness timeline horizon bar and subtle constellation lines |
| Red Night | `oklch(0.624 0.167 23.4)` | Signature dark-adaptation toggle accent and pure-red vision token |

Every required contrast pair (`ink/bg`, `ink/surface`, `ink-muted/bg`, `ink-muted/surface`, `accent-ink/accent`) satisfies WCAG AA `>= 4.5:1`, and `accent/bg` exceeds `3.0:1`. When `[data-vision="red"]` is active, CSS variables remap strictly to narrowband red-spectrum values derived from `#0e0204` through `#f0807a` to preserve observer night vision.

## Typography

- **Display (`Plus Jakarta Sans`)**：用于 `umbra` 品牌词标、星数读数 `722 / 3,618`、月相百分比 `11%`、过境倒计时 `06:58` 与暗夜时长 `8h 10m`，字重 `400–500`，体现精密仪器平静克制的数字气质。
- **Body (`Inter`)**：用于卡片标题、观测地点信息、月相名称与切换按钮标签。
- **Mono (`JetBrains Mono`)**：用于实时时钟 `22:14:32`、经纬度坐标、赤经方位角、星等（`mag 4.9 → 6.3`）与时间轴刻度，统一开启 `tabular-nums`。

## Spacing & Layout

- **Base unit:** `4px`
- **Density:** balanced (`density: 6`)
- **Instrument Grid (1280×720)**：
  - 顶部状态栏：左侧新月环品牌标 `umbra` 与观测点坐标（`Hollow Ridge · 47.21°N · 1,412 m · Bortle 3`）；右侧等宽实时时钟、暗适应读数及硬件感 **`Night vision`** 红光拨动开关。
  - 主体非对称 Bento 布局（`gap: 14px`）：
    - 左侧通高主卡（`44%` 宽）：`Tonight's sky` 圆形全天星图穹顶（N/E/S/W 方位标、地平仰角圈、主要星座连线、行星与可选卫星轨迹），底部大号 `STARS OVERHEAD` 读数配极限星等与流星雨流量。
    - 右侧两行结构（`56%` 宽）：上行并排两卡——`Moon` 照明比例、月龄大圆盘与 7 日月相小图标序列；`ISS pass` 过境倒计时、`Remind` 开关与仰角弧线；下行通宽 `Darkness` 卡片——无月晴夜时长、云量曲线、带星点微图的暗夜窗口条与可交互时间轴滑块。

## Components

1. **Night Vision Toggle**：胶囊拨动开关配左侧红色状态圆点，激活后实时切换 `data-vision="red"` 并平滑推进暗适应比例与可见星等。
2. **Circular Star Dome Chart**：纯内联 SVG 全天穹顶图，利用 `radial-gradient` 呈现天顶深靛渐变（红光态切至深绯暗底），内置可点击切换或随时间旋转的星座连线、亮星分级圆点及暗适应态才显现的暗弱星群。
3. **Moon Phase & 7-Day Strip**：高精度 SVG 晨昏线月相盘面配下方 7 日连续月相周期按钮，点击任意星期查看对应月相比例与月落参考。
4. **Satellite Pass Elevation Arc**：抛物仰角弧线配当前过境位置圆点与 `Remind` 状态切换药丸。
5. **Darkness Window Scrubber**：自定义无障碍滑块轨道（`role="slider"` / 键盘方向键支持）叠加云量折线与暗夜带，实时驱动顶部时间标签与穹顶星象预览。

## Elevation

Surfaces rely purely on tonal separation (`bg` → `surface` → `surface-raised`), crisp `1px` perimeter hairlines, and minimal `inset 0 1px 0 oklch(0.95 0.02 290 / 0.05)` top-edge highlights. Zero external glow halos or thick shadows—essential for a field instrument built around preserving human dark adaptation.

## Do's and Don'ts

- **Do**：在默认曜石态与红光夜视态之间统一通过语义 CSS 自定义属性切换，确保所有 SVG 图表、星点、曲线与边框同步响应光谱转换。
- **Do**：保留宽敞的卡片内留白与纤细清晰的字体字重（`400–500`），让仪表板在暗光户外环境下依然安静清晰。
- **Do**：为 `Night vision` 开关与 `Darkness` 滑块提供完整的键盘可达性与 `aria-*` 语义标签。
- **Don't**：禁止在红光夜视态下残留任何纯白、高饱和蓝绿或亮黄像素点。
- **Don't**：禁止使用彩色外发光阴影、呼吸闪烁圆点、Emoji 图标、`transition: all` 或裸原生滑块控件。
