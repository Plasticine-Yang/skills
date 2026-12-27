---
schema: plasticine-design/v1
name: "Cantor"
mode: operate
dials:
  variance: 5
  motion: 5
  density: 8
allow: [no-ai-purple-slop]
colors:
  bg: "oklch(0.160 0.020 305.3)"
  surface: "oklch(0.197 0.024 303.8)"
  surface-raised: "oklch(0.237 0.038 303.3)"
  surface-recessed: "oklch(0.137 0.014 305.7)"
  border: "oklch(0.306 0.050 302.2)"
  ink: "oklch(0.952 0.032 321.0)"
  ink-muted: "oklch(0.684 0.049 308.3)"
  accent: "oklch(0.705 0.166 300.4)"
  accent-ink: "oklch(0.175 0.046 301.1)"
  iris: "oklch(0.579 0.204 296.6)"
  teal: "oklch(0.729 0.081 188.3)"
  coral: "oklch(0.692 0.133 8.7)"
  amber: "oklch(0.763 0.113 78.7)"
  success: "oklch(0.758 0.111 160.6)"
  danger: "oklch(0.673 0.152 14.4)"
typography:
  display: "'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "12px"
  line-height: 1.4
radius:
  sm: "6px"
  md: "10px"
  lg: "14px"
  full: "9999px"
motion:
  fast: "130ms"
  base: "220ms"
  exit: "120ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
gallery:
  category: dark-observatory
  theme: dark
  summary: "深黑靛紫 AI 训练观测台：轨道潜在空间点云、Loss 衰减曲线与等距 GPU 机架阵列。"
  tagline: "Deep-indigo ML training observatory with orbital latent sphere, loss curve, and isometric GPU rack telemetry."
  fonts: "Plus Jakarta Sans / JetBrains Mono"
  swatches: ["#0e0c14", "#16141e", "#f2effb", "#a690f5", "#5cbcb0"]
---

# Cantor — Style Reference

> High-density deep-indigo observatory for large-scale model training runs, pairing orbital latent-space diagnostics with crisp isometric hardware telemetry.

**Theme:** dark

Cantor is engineered for sustained low-light monitoring of multi-node training clusters. A smoky obsidian-indigo canvas (`#0e0c14`) hosts tightly packed bento telemetry panels (`#16141e`) separated by fine plum-slate borders and subtle top-edge inset highlights. Soft violet (`#a690f5`) serves as the primary signal for active run controls, utilization rings, and dominant curriculum strata, while disciplined secondary series colors—sea teal (`#5cbcb0`), dusty coral (`#de7a8a`), and muted amber (`#d8aa58`)—disambiguate data mixture layers, eval curves, and thermal alerts without visual clutter.

## Motion Thesis

- **主角时刻**：在 `Live` 运行态下，潜在空间轨道点云缓慢旋进、Loss 曲线前沿与等距 GPU 机架同步刷新波次，呈现分布式同步的精密节奏。
- **状态连续性**：在 `Util / Temp / Memory` 三种机架视图与 `Pause / Live` 状态之间切换时，柱体高度、色阶映射与顶栏计数均通过统一的 `cubic-bezier(0.22, 1, 0.36, 1)` 平滑过渡。
- **即时触感**：顶栏动作按钮、分段切换器与事件操作键在 `130ms` 内以亮度及微弱位移反馈，保持专业控制台的干脆响应。
- **频率预算与降级**：数据流采用低频节拍采样避免眩晕；无彩色外发光模糊阴影；严格遵循 `@media (prefers-reduced-motion: reduce)` 暂停装饰旋转与过渡。

## Colors

| Name | OKLCH | Role |
|------|-------|------|
| Obsidian Indigo | `oklch(0.160 0.020 305.3)` | Main application shell and chart canvas ground |
| Panel Slate | `oklch(0.197 0.024 303.8)` | Primary bento telemetry card surface |
| Panel Raised | `oklch(0.237 0.038 303.3)` | Hovered rows, segmented active pills, secondary buttons |
| Surface Recessed | `oklch(0.137 0.014 305.7)` | Progress tracks, graph plot wells, timeline troughs |
| Border | `oklch(0.306 0.050 302.2)` | 1px panel outlines and subtle chart reference lines |
| Starlight Ink | `oklch(0.952 0.032 321.0)` | Primary numerals, headings, active labels |
| Muted Violet Gray | `oklch(0.684 0.049 308.3)` | Axis ticks, micro labels, metadata (`ink-muted`) |
| Signal Lavender | `oklch(0.705 0.166 300.4)` | Primary CTA, active MFU ring arc, dominant data band |
| Accent Ink | `oklch(0.175 0.046 301.1)` | High-contrast dark ink on solid lavender primary CTA |
| Iris | `oklch(0.579 0.204 296.6)` | Secondary orbital traces and stacked chart highlight |
| Teal | `oklch(0.729 0.081 188.3)` | Eval markers, healthy node accents, code mixture band |
| Coral | `oklch(0.692 0.133 8.7)` | Math/reasoning mixture band, thermal spike markers |
| Amber | `oklch(0.763 0.113 78.7)` | Warning event indicators, books/reference mixture band |
| Success | `oklch(0.758 0.111 160.6)` | Healthy cluster status dot and positive eval deltas |
| Danger | `oklch(0.673 0.152 14.4)` | Offline node alerts and rollback annotations |

All required dark contrast pairings (`ink/bg`, `ink/surface`, `ink-muted/bg`, `ink-muted/surface`, `accent-ink/accent`) exceed `4.5:1`, and `accent/bg` exceeds `3.0:1`.

## Typography

- **Display (`Plus Jakarta Sans`)**：用于模型运行名称、核心大号读数（Tokens、Loss、MFU%）与弹窗标题，字重 `500–600`，紧字距 `-0.025em`。
- **Body (`Inter`)**：用于卡片标题、事件列表、图例与控制标签，保持清晰的小字号高密度可读性。
- **Mono (`JetBrains Mono`)**：强制用于训练步数、ETA、Learning Rate、Grad Norm、机架温度与所有坐标刻度，全量开启 `font-variant-numeric: tabular-nums`。

## Spacing & Layout

- **Base unit:** `4px`
- **Density:** high (`density: 8`)
- **Desktop Workbench Skeleton (1280×720)**：
  - 左侧固定 `48px` 极窄图标导轨（运行概览、训练拓扑、评估矩阵、数据管线、集群状态、底部设置）。
  - 右侧顶部 `48px` 运行控制条：模型代号、运行状态徽标、实时步数与进度槽、ETA、`Checkpoint now` 主按钮及 `Pause / Live` 切换按钮。
  - 主体双行 Bento 网格（`gap: 10px`）：
    - 上层左侧跨高 `RUN STATE` 轨道潜在空间点云球（含 LR、GRAD NORM、LOSS、TOK/S 四角读数与底部回放滑轨）；上层右侧依次排布 `LOSS` 衰减折线图（带 Spike 回滚注释）以及并排的 `EVALS` 微型折线评分卡与 `EVENTS` 告警事件流。
    - 下层左起依次为：`GPU HALL` 等距 3D 加速器阵列（支持 `Util / Temp / Memory` 实时切换映射）、`DATA MIXTURE` 多色课程配比堆积面积图（支持悬停读数）及 `CLUSTER VITALS` MFU 环形仪表与功耗微图。

## Components

1. **Orbital Latent Sphere**：纯 SVG 矢量构造的透视椭圆轨道与确定性伪随机点云球，叠加低透明径向深紫背景晕（非外发光阴影）与四角 `tabular-nums` 核心指标。
2. **Isometric GPU Rack Matrix**：用纯内联 SVG 等距多面体柱列模拟双列机架阵列，每根柱体依当前模式（`Util / Temp / Memory`）切换高度与色阶，高亮同步波次与异常热点节点。
3. **Loss Decay & Spike Plot**：平滑路径面积折线叠加虚线预测延伸与 Eval 离散圆点，以垂直虚线标记历史 Loss Spike 与自动回滚说明。
4. **Curriculum Stacked Area**：四至五层平滑堆积色带区分训练语料配比，鼠标悬浮或确定性剧本扫过时移动读数标尺并实时更新右上角占比标签。
5. **Eval Sparklines & Event Stream**：紧凑无多余外框的横向评分行配微型单色折线；事件行内置高对比操作按钮（如 `Drain node`）。
6. **Cluster Vitals Gauge**：精密圆弧进度环（`stroke-dasharray`）居中显示 MFU 百分比，下方紧接功耗曲线与健康节点比。

## Elevation

Panels sit flush on the obsidian-indigo field and gain subtle physical crispness strictly from `1px` structural borders (`--pd-color-border`) and `inset 0 1px 0 oklch(0.95 0.03 305 / 0.06)` top-edge highlights. External colored glow `box-shadow` halos are prohibited.

## Do's and Don'ts

- **Do**：为所有动态指标、步数与图例读数应用 `tabular-nums`，防止更新时产生横向抖动。
- **Do**：仅在运行控制按钮、MFU 弧线、主配比带等核心锚点使用 `#a690f5`，保持多图并列时的清晰主次。
- **Do**：用等距几何与清晰 SVG 矢量图例构建高密度硬件可视化，零外链图片依赖。
- **Don't**：禁止使用刺眼霓虹大外发光阴影、`transition: all`、布局属性过渡或裸原生 `<input type="range">` 外观。
- **Don't**：禁止在静态卡片内部再套多层圆角边框造成盒子嵌套噪音，禁止使用 Emoji 充当状态图标。
