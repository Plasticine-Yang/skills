---
schema: plasticine-design/v1
name: "Thermal Receipt（热敏单据）"
mode: read
dials:
  variance: 3
  motion: 1
  density: 6
colors:
  bg: "oklch(0.955 0.004 95)"
  surface: "oklch(0.985 0.003 95)"
  surface-raised: "oklch(0.995 0.002 95)"
  surface-recessed: "oklch(0.92 0.005 95)"
  border: "oklch(0.84 0.006 95)"
  ink: "oklch(0.17 0.005 95)"
  ink-muted: "oklch(0.45 0.008 95)"
  accent: "oklch(0.25 0.01 95)"
  accent-ink: "oklch(0.98 0.003 95)"
  danger: "oklch(0.50 0.16 25)"
  success: "oklch(0.47 0.11 155)"
dark:
  bg: "oklch(0.15 0.005 95)"
  surface: "oklch(0.19 0.006 95)"
  surface-raised: "oklch(0.23 0.007 95)"
  surface-recessed: "oklch(0.125 0.004 95)"
  border: "oklch(0.31 0.008 95)"
  ink: "oklch(0.93 0.004 95)"
  ink-muted: "oklch(0.69 0.008 95)"
  accent: "oklch(0.90 0.006 95)"
  accent-ink: "oklch(0.16 0.005 95)"
typography:
  display: "'IBM Plex Mono', 'JetBrains Mono', 'PingFang SC', 'Noto Sans SC', monospace"
  body: "'IBM Plex Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'IBM Plex Mono', 'JetBrains Mono', ui-monospace, monospace"
  base-size: 15px
  line-height: 1.65
radius:
  sm: 0px
  md: 2px
  lg: 4px
motion:
  fast: 100ms
  base: 160ms
  ease: "cubic-bezier(0.2, 0.8, 0.2, 1)"
---

# Visual North Star

- **产品定位与受众**：面向记账清单、票务凭证、日志归档与独立创作者阅读页的极轻单据排版系统。
- **材质隐喻与标志性母题**：零色相热敏纸底（`bg`）与纯白票据面（`surface`）；以 `1px dashed` 撕纸虚线、等宽账单对齐列与条码式序号作为标志性母题。
- **单一视觉锚点**：顶部票据编号与核心汇总数字行领衔视线，长段正文保持 `60–72ch` 舒适单据栏宽。
- **色彩与层次分工**：近乎无色相的黑白灰墨阶，仅在核销异常与确认回执处使用低饱和语义色，依靠字号、虚线与左右两端对齐建立秩序。

## Component & Layout Rules

- **单据栅格**：使用表格式键值行（左标签、右等宽数值）替代松散卡片墙；容器间用 `1px dashed` 或 `1px solid` 细线分割。
- **控件解剖**：
  - *主/次按钮*：`0–2px` 锐利直角配 `1px` 实线边框，主按钮采用反相高对比墨底，悬停仅做明度切换。
  - *输入槽*：`surface-recessed` 浅凹纸槽配底部或四周细边框，`:focus-visible` 显示清晰的 `2px` 墨线外环。
  - *加载状态*：使用等宽字符进度条或静态占位行，不做浮夸脉冲光效。
- **数字与图标**：金额、时间戳与流水号强制 `tabular-nums`；图标极少且保持细线几何感，禁用 Emoji。

## Anti-Slop Redlines

- **单强调色法则**：不引入鲜艳彩色装饰块，主动作只用反相墨块建立唯一视觉重心。
- **默认扁平法则**：纸面零阴影、零立体渐变，禁止把每条记录装进圆角阴影卡片。
- **风格禁用清单**：禁止大圆角药丸按钮、彩色状态徽章汤、浮夸营销修辞、紫粉渐变与毛玻璃遮罩。
- 动效仅保留极短交互反馈（`≤ 160ms`），并严格遵守 `prefers-reduced-motion`。

## Page Overrides

- 若某个导出或票据弹窗需要更紧凑信息密度，可在 `design/pages/<page-slug>.md` 中把 `dials.density` 调至 `8`。
