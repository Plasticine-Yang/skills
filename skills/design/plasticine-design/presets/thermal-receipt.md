---
schema: plasticine-design/v1
name: "Thermal Receipt（热敏小票）"
mode: read
dials:
  variance: 6
  motion: 2
  density: 7
colors:
  bg: "oklch(0.959 0.005 118)"
  surface: "oklch(0.986 0.004 122)"
  surface-raised: "oklch(0.995 0.002 122)"
  surface-recessed: "oklch(0.929 0.007 116)"
  border: "oklch(0.178 0.000 0)"
  ink: "oklch(0.178 0.000 0)"
  ink-muted: "oklch(0.453 0.008 125)"
  accent: "oklch(0.178 0.000 0)"
  accent-ink: "oklch(0.986 0.004 122)"
  danger: "oklch(0.50 0.16 25)"
  success: "oklch(0.47 0.11 155)"
dark:
  bg: "oklch(0.15 0.004 118)"
  surface: "oklch(0.19 0.005 120)"
  surface-raised: "oklch(0.23 0.006 120)"
  surface-recessed: "oklch(0.125 0.004 118)"
  border: "oklch(0.86 0.004 120)"
  ink: "oklch(0.94 0.004 120)"
  ink-muted: "oklch(0.69 0.008 120)"
  accent: "oklch(0.94 0.004 120)"
  accent-ink: "oklch(0.15 0.004 118)"
typography:
  display: "'JetBrains Mono', 'Space Mono', 'PingFang SC', 'Noto Sans SC', monospace"
  body: "'IBM Plex Mono', 'JetBrains Mono', 'PingFang SC', 'Noto Sans SC', monospace"
  mono: "'JetBrains Mono', ui-monospace, monospace"
  base-size: 14px
  line-height: 1.65
radius:
  sm: 0px
  md: 0px
  lg: 0px
motion:
  fast: 80ms
  base: 120ms
  ease: "cubic-bezier(0.2, 0.8, 0.2, 1)"
---

# Visual North Star

- **产品定位与受众**：面向记账清单、票务凭证、发票核销与独立开发者作品集的 80mm 热敏纸与电子墨水极客单据界面。
- **材质隐喻与标志性母题**：零色相冷白热敏卷纸（`bg`）配新打印票面（`surface`）与浅灰噪点槽（`surface-recessed`）；以 `1.5px dashed` 撕纸虚线、点线引导账目行（`............`）与矢量条码带作为标志性母题。
- **单一视觉锚点**：顶部票据抬头（如 `TERM // 80MM`）与汇总数字行领衔视线，长文保持 `≤ 62ch` 打印栏宽。
- **色彩与层次分工**：严格零色相单色印刷体系，依靠极性反相（炭墨实底配白字）、虚线框与双细下划线建立层级与 ≥ 10:1 阅读对比度。

## Component & Layout Rules

- **绝对直角几何**：所有容器、按钮、徽章与输入框统一 `0px` 圆角，呈现利落裁切感。
- **控件解剖**：
  - *主/次按钮*：主按钮采用炭墨实底与热敏白等宽大写文字，悬停瞬间反相为白底炭墨边框（电子墨水翻转反馈）；次按钮使用 `1px dashed` 边框。
  - *票据卡片与输入槽*：`surface` 票面配 `1.5px dashed` 撕纸边框，禁用模糊投影；输入框置于 `surface-recessed` 浅凹纸槽上方配 `[ FIELD_NAME ]` 等宽标签，`:focus-visible` 呈现 `2px solid` 墨框。
  - *加载状态*：使用等宽 ASCII 进度条（如 `[██████░░░░] 62%`）或静态占位行，不做浮夸脉冲动画。
- **数字与图标**：价格、日期、序号全部强制 `tabular-nums`；图标克制且保持细线几何感，禁用 Emoji。

## Anti-Slop Redlines

- **单强调色法则**：不引入蓝/绿/紫等彩色装饰按钮或彩色徽章，强调只通过极性反相达成。
- **默认扁平法则**：纸面零渐变、零柔光投影、零圆角药丸，禁止把单据装进圆角阴影浮卡。
- **风格禁用清单**：禁止 `Inter`、装饰性衬线体与圆润童趣字体；禁止紫粉渐变、毛玻璃、浮夸营销修辞与纯黑 `#000000`。
- 动效仅保留极快电子墨水切帧（`80ms–120ms`），并严格遵守 `prefers-reduced-motion`。

## Page Overrides

- 若站点需要展示多列账目明细，可在 `design/pages/<page-slug>.md` 微调 `dials.density: 8` 保持紧凑单据扫读节奏。
