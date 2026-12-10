---
schema: plasticine-design/v1
name: "Acid Swiss Neo-Brutal（酸性瑞士海报）"
mode: persuade
dials:
  variance: 9
  motion: 7
  density: 6
colors:
  bg: "oklch(0.938 0.224 121)"
  surface: "oklch(1.000 0.000 0)"
  surface-raised: "oklch(0.985 0.000 0)"
  surface-recessed: "oklch(0.94 0.005 121)"
  border: "oklch(0.145 0.000 0)"
  ink: "oklch(0.145 0.000 0)"
  ink-muted: "oklch(0.269 0.000 0)"
  accent: "oklch(0.518 0.286 287)"
  accent-ink: "oklch(0.985 0.000 0)"
  danger: "oklch(0.57 0.22 25)"
  success: "oklch(0.54 0.16 145)"
dark:
  bg: "oklch(0.145 0.000 0)"
  surface: "oklch(0.20 0.004 121)"
  surface-raised: "oklch(0.25 0.005 121)"
  surface-recessed: "oklch(0.11 0.000 0)"
  border: "oklch(0.938 0.224 121)"
  ink: "oklch(0.985 0.000 0)"
  ink-muted: "oklch(0.76 0.01 121)"
  accent: "oklch(0.938 0.224 121)"
  accent-ink: "oklch(0.145 0.000 0)"
typography:
  display: "'Archivo Black', 'Syne', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Space Grotesk', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, monospace"
  base-size: 15px
  line-height: 1.58
radius:
  sm: 0px
  md: 0px
  lg: 0px
motion:
  fast: 120ms
  base: 180ms
  ease: "cubic-bezier(0.2, 0.9, 0.2, 1)"
---

# Visual North Star

- **产品定位与受众**：面向黑客松、电音节、先锋工作室与颠覆型创意工具发布页的高压瑞士新粗野海报美学。
- **材质隐喻与标志性母题**：荧光黄绿海报纸底（`bg`）配纯白阅读容块（`surface`）与电光紫动作块（`accent`）；以 `2.5px` 炭黑粗框、硬偏移实心投影（`4px 4px 0` / `7px 7px 0`）与反相贴纸标签作为标志性母题。
- **单一视觉锚点**：超粗压缩大字首屏声明配电光紫主按钮构成唯一强张力中心，长段正文必须放进纯白带框容器中保证阅读舒适度。
- **色彩与层次分工**：用纯白容器承接全部多段文字，荧光黄绿保留在画布外缘、标签与次级交互，电光紫严格保持平面实色不加模糊外发光。

## Component & Layout Rules

- **非对称瑞士网格**：`12` 列硬栅格与剧烈跨栏对比（如 `8 / 4` 或 `1.4fr / 0.85fr`），禁用客套的三列均分浮卡。
- **控件解剖**：
  - *主/次按钮*：严格 `0px` 直角配 `2.5px` 炭黑描边与 `4px 4px 0` 硬阴影；主按钮为电光紫实底白字，悬停反相为炭黑底荧光黄绿字，按压执行 `translate(3px, 3px)`。
  - *卡片与输入槽*：`surface` 纯白底配 `2.5px` 边框与 `7px 7px 0` 硬投影；输入框聚焦切换为 `4px 4px 0` 电光紫硬偏移阴影。
  - *加载状态*：分格实心块进度条或硬边斜纹条，不用柔光加载圈。
- **数字与动效**：标签与数字全量开启 `tabular-nums`；交互切换利落机械回弹（`120ms–180ms`），只动画化 `transform` 与 `opacity` 并服从 `prefers-reduced-motion`。

## Anti-Slop Redlines

- **单强调色法则**：电光紫只做平涂动作高亮，严禁使用模糊紫色霓虹外发光（`box-shadow: 0 0 25px`）或赛博渐变。
- **默认扁平法则**：禁止大圆角药丸、半透明毛玻璃浮层与软阴影；禁止把长段正文直接铺在荧光黄绿底上而不加白底框。
- **风格禁用清单**：禁止 `Inter`、纤细字体（`weight < 400`）、纤弱衬线体与手写字体；禁止 Emoji 与纯黑 `#000000`。

## Page Overrides

- 若包含文档或条款阅读子页，在 `design/pages/<page-slug>.md` 切为 `mode: read`，并将画布主容器铺白以降低长时间阅读眼疲劳。
