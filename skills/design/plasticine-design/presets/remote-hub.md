---
schema: plasticine-design/v1
name: "Remote Hub（远程协作青蓝）"
mode: operate
dials:
  variance: 4
  motion: 2
  density: 6
colors:
  bg: "oklch(0.961 0.007 234)"
  surface: "oklch(1.000 0.000 0)"
  surface-raised: "oklch(1.000 0.000 0)"
  surface-recessed: "oklch(0.932 0.01 234)"
  border: "oklch(0.875 0.014 238)"
  ink: "oklch(0.245 0.041 247)"
  ink-muted: "oklch(0.49 0.038 249)"
  accent: "oklch(0.689 0.109 199)"
  accent-ink: "oklch(0.18 0.035 247)"
  danger: "oklch(0.56 0.19 25)"
  success: "oklch(0.54 0.13 160)"
dark:
  bg: "oklch(0.16 0.024 247)"
  surface: "oklch(0.205 0.028 247)"
  surface-raised: "oklch(0.25 0.03 247)"
  surface-recessed: "oklch(0.13 0.02 247)"
  border: "oklch(0.32 0.03 247)"
  ink: "oklch(0.95 0.008 234)"
  ink-muted: "oklch(0.72 0.022 240)"
  accent: "oklch(0.74 0.115 199)"
  accent-ink: "oklch(0.16 0.028 247)"
typography:
  display: "'Manrope', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Manrope', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, monospace"
  base-size: 15px
  line-height: 1.55
radius:
  sm: 6px
  md: 12px
  lg: 20px
motion:
  fast: 140ms
  base: 200ms
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
---

# Visual North Star

- **产品定位与受众**：面向分布式团队仪表盘、时区协作看板与异步工作台的冷静地平线蓝青系统（源自 Remote Hub）。
- **材质隐喻与标志性母题**：清透浅冷灰蓝画布（`bg`）配纯白素面工作区（`surface`）与柔和凹陷槽（`surface-recessed`）；以大留白负空间、清晰圆角分组与全大写微距追踪标签（`0.06em`）作为标志性母题。
- **单一视觉锚点**：每屏仅有 1 处时区青（`accent`）领衔主动作，其余信息靠地平线深蓝字重与留白区分主次。
- **色彩与层次分工**：中性浅底承载呼吸感与空间秩序，单青色驱动核心交互；深蓝墨文字保证高对比扫读清晰度。

## Component & Layout Rules

- **单字体家族秩序**：全站统一 `Manrope` 搭配 `PingFang SC` / `Noto Sans SC`，靠字号阶梯与 `500`–`700` 字重建立清晰层级，时区与统计数字开启 `tabular-nums`。
- **控件解剖**：
  - *主/次按钮*：主按钮采用 `12px` 圆角（`--pd-radius-md`）、时区青实底配地平线深蓝文字（保障亮底高对比可读性）；次按钮纯白底配细灰蓝边。
  - *卡片与输入槽*：外层卡片 `20px` 圆角（`--pd-radius-lg`）素面平铺，拒绝卡片套卡片；输入框放在 `surface-recessed` 浅槽中并带清晰 `:focus-visible` 青色轮廓环。
  - *加载状态*：与表格/时间轴等宽的素面骨架条，不做旋转花哨装饰。
- **图标统一**：全站使用单套 `2px` 线性 SVG 图标，禁用 Emoji。

## Anti-Slop Redlines

- **单强调色法则**：每屏时区青只用于唯一主动作与激活状态，严禁引入第二个高亮强调色破坏克制感。
- **默认扁平法则**：体系刻意追求平涂秩序，禁止叠加彩色渐变、炫光投影或大面积假毛玻璃。
- **风格禁用清单**：禁止渐变背景、多色徽章汤、Emoji 图标与过度紧凑的杂乱边框。
- 动效保持低存在感快速过渡（`140ms–200ms`），并服从 `prefers-reduced-motion`。

## Page Overrides

- 若团队首页需承接对外介绍模块，可在 `design/pages/<page-slug>.md` 切至 `mode: persuade` 并放宽留白密度。
