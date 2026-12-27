---
schema: plasticine-design/v1
name: "Coralline"
mode: operate
dials:
  variance: 6
  motion: 6
  density: 7
colors:
  bg: "oklch(0.216 0.017 210.8)"
  surface: "oklch(0.277 0.025 207.5)"
  surface-raised: "oklch(0.343 0.030 206.4)"
  surface-recessed: "oklch(0.180 0.013 213.8)"
  border: "oklch(0.432 0.033 207.3)"
  ink: "oklch(0.960 0.007 311.1)"
  ink-muted: "oklch(0.762 0.021 197.9)"
  accent: "oklch(0.803 0.080 177.5)"
  accent-ink: "oklch(0.223 0.025 187.1)"
  coral: "oklch(0.691 0.131 24.3)"
  amber: "oklch(0.800 0.105 81.1)"
  lagoon: "oklch(0.657 0.082 186.3)"
  deep: "oklch(0.358 0.041 217.1)"
  success: "oklch(0.781 0.109 160.4)"
  danger: "oklch(0.696 0.136 24.3)"
typography:
  display: "'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "12px"
  line-height: 1.4
radius:
  sm: "6px"
  md: "12px"
  lg: "16px"
  full: "9999px"
motion:
  fast: "140ms"
  base: "240ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: dark-observatory
  theme: dark
  summary: "深海磨砂 HUD 与珊瑚礁等深线海图：4 套图层切换、健康环与潮汐标尺。"
  tagline: "Marine reef telemetry HUD floating over bathymetric SVG charts with live layer switching and transect profiles."
  fonts: "Plus Jakarta Sans / JetBrains Mono"
  swatches: ["#0e1d1e", "#162d2e", "#7bd4bd", "#e07b72", "#dfb86b"]
---

# Coralline — Style Reference

> A field-grade marine telemetry workstation where translucent deep-sea HUD cards float directly over a luminous bathymetric reef chart.

**Theme:** dark

Coralline balances organic ocean cartography with disciplined field-instrument legibility. The full-bleed background renders shallow turquoise lagoons, submerged reef bommies, and survey transect lines as layered SVG bathymetry. Above it float calm, frosted deep-teal panels (`#162d2e` with subtle backdrop blur and crisp `1px` hairline edges) that keep every ecological metric sharp and readable in bright deck light or dusk cabin conditions. Mint seafoam (`#7bd4bd`) anchors the active map layer control and primary readings, while warm coral (`#e07b72`) highlights focal reef markers and heat-stress amber (`#dfb86b`) surfaces thermal watch alerts.

## Motion Thesis

- **主角时刻**：切换顶部 `Photo / Depth / Heat stress / Coral cover` 四个观测图层时，共享薄荷药丸滑块以弹簧曲线跟随，底层等深线、热应激与珊瑚覆盖矢量层执行 `460ms` 交叉叠化。
- **状态连续性**：点击礁盘标记（如 `Turtle Patch`、`Twin Tables`）时，珊瑚红定位环沿 `transform` 弹簧滑行，健康环弧线、海温与站点数经 `rAF` 同步滚变，底栖构成条以 `scaleX` 平滑变形。
- **即时触感**：底部潮汐样带支持 `window` 级拖拽与点击直达，深度游标实时联动距离与水深读数；按钮与站点标记响应 `140ms` 按压缩放与海玻璃边线高亮，零彩色外发光。
- **频率预算与降级**：地图图层与底栖条仅动画化 `opacity`、`transform` 与 `stroke-dashoffset`，无布局重排；全局遵循 `@media (prefers-reduced-motion: reduce)` 瞬时收敛位移与过渡。

## Colors

| Name | OKLCH | Role |
|------|-------|------|
| Abyssal Teal | `oklch(0.216 0.017 210.8)` | Base canvas fallback beneath full-bleed bathymetric map |
| HUD Deep Teal | `oklch(0.277 0.025 207.5)` | Translucent floating telemetry cards and header pills |
| HUD Raised | `oklch(0.343 0.030 206.4)` | Interactive hover rows, secondary pills, map legend wells |
| Surface Recessed | `oklch(0.180 0.013 213.8)` | Meter tracks, transect chart troughs, tide ruler bed |
| Border | `oklch(0.432 0.033 207.3)` | 1px sea-glass rim border around HUD panels and pills |
| Foam White | `oklch(0.960 0.007 311.1)` | Primary numerals, station titles, high-contrast labels |
| Mist Sage | `oklch(0.762 0.021 197.9)` | Secondary field metadata, timestamps, axes (`ink-muted`) |
| Seafoam Mint | `oklch(0.803 0.080 177.5)` | Active layer pill, reef health ring arc, healthy readings |
| Accent Ink | `oklch(0.223 0.025 187.1)` | Deep teal ink on active seafoam mint pills |
| Coral | `oklch(0.691 0.131 24.3)` | Focal site selection ring, hard coral bar, site index chip |
| Amber | `oklch(0.800 0.105 81.1)` | Alert badges, heat-stress legend band, caution threshold |
| Lagoon | `oklch(0.657 0.082 186.3)` | Mid-water chart washes, survey depth bars |
| Deep Basin | `oklch(0.358 0.041 217.1)` | Deep-water bathymetry contour fill |
| Success | `oklch(0.781 0.109 160.4)` | Normal temperature state, active diver indicators |
| Danger | `oklch(0.696 0.136 24.3)` | Bleaching threshold exceedance and high thermal stress |

Every required contrast pairing (`ink/bg`, `ink/surface`, `ink-muted/bg`, `ink-muted/surface`, `accent-ink/accent`) meets WCAG AA `>= 4.5:1`, and `accent/bg` meets `>= 3.0:1`.

## Typography

- **Display (`Plus Jakarta Sans`)**：用于品牌字标 `Coralline`、健康环中心分值 `65`、海温读数 `30.3°C` 与当前选中站点标题，字重 `500–600`。
- **Body (`Inter`)**：用于潜水员姓名、观测指标名称、图层切换标签与说明文字。
- **Mono (`JetBrains Mono`)**：用于经纬度、气瓶余压（bar）、水深（m）、潮汐标尺与底栖覆盖率百分比，统一使用 `tabular-nums`。

## Spacing & Layout

- **Base unit:** `4px`
- **Density:** high (`density: 7`)
- **Full-Bleed Field Layout (1280×720)**：
  - 底层全铺纯内联 SVG 航拍珊瑚礁等深线海图（无外链照片），含浅滩松石绿渐变、多层等深曲线、四座礁盘形态、测线点链与船只图标。
  - 顶部浮动 HUD 条：左侧品牌与航次标题；中央 4 项图层分段药丸（`Photo / Depth / Heat stress / Coral cover`）；右侧潮位、风速、能见度与时间胶囊。
  - 左侧浮动列（`226px`）：`REEF HEALTH` 环形评分卡、`SEA TEMPERATURE` 12 周折线与热胁迫警示、`DIVE TEAM` 实时潜深与余压表。
  - 右侧浮动列（`246px`）：当前选中礁盘站点详情卡（含小幅矢量礁面缩略图与多年趋势微图）、`BENTHIC COVER` 底栖构成条形矩阵。
  - 底部中央浮动潮汐与样带剖面标尺条：横向珊瑚覆盖分类散点曲线叠加可联动潮位读数。

## Components

1. **Bathymetric Layer Switcher**：高对比深海半透药丸容器，激活项切换为薄荷海沫实心底配深墨字（`accent-ink`），同步控制 4 套 SVG 地图叠加层与动态色带图例。
2. **Reef Health Ring Card**：精密圆环仪表展示百分配分，右侧 2×2 网格呈现活珊瑚比例、白化率、新生幼体与鱼类生物量。
3. **12-Week Sea Temperature Chart**：SVG 折线叠加 `Bleaching threshold` 虚线警戒线，末端异常升温段以暖珊瑚色强调并标注 Degree Heating Weeks。
4. **Dive Team Depth Gauge**：清晰单行潜水员列表，每行含缩写圆章、角色分工、水平深度槽、实时水深（m）与气瓶压力（bar）。
5. **Station Detail & Benthic Cover Card**：显示当前聚焦站点（`Central Bommie`、`Twin Tables`、`Turtle Patch`、`Ray Rock`）的珊瑚生态参数、SVG 生态剖面示意与五类底栖构成百分比条。
6. **Tide & Transect Ruler Bar**：底部水平样带高程剖面与多色底栖点阵，联动时间与潮位状态显示。

## Elevation

Floating HUD panels use semi-opaque deep-teal fills (`backdrop-filter: blur(12px)`), `1px` crisp rim borders, and a delicate top `inset 0 1px 0 oklch(0.96 0.01 190 / 0.14)` edge highlight to lift cleanly above the bright turquoise chart without heavy black drop shadows or colored halos.

## Do's and Don'ts

- **Do**：用分层 SVG 等深线、有机礁盘路径与噪点肌理营造真实航拍海图质感，零外链位图依赖。
- **Do**：为浮动深海面板保持充足不透明度（`≥ 0.78`），确保所有文字与数字在浅色松石礁面上依旧具备高对比度。
- **Do**：将暖珊瑚红与热力琥珀色严格保留给焦点礁盘环、升温阈值与警戒徽章。
- **Don't**：禁止使用外发光霓虹阴影、杂乱渐变文字、Emoji 或未修饰的原生表单控件。
- **Don't**：禁止让浮动卡片互相遮挡或挤出 `1280×720` 视口边界；保留中央足够开阔的礁盘海图视野。
