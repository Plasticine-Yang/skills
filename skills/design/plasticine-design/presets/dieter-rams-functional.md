---
schema: plasticine-design/v1
name: "Dieter Rams Functional（博朗工业）"
mode: operate
dials:
  variance: 4
  motion: 3
  density: 6
colors:
  bg: "oklch(0.925 0.003 265)"
  surface: "oklch(0.964 0.002 0)"
  surface-raised: "oklch(0.988 0.002 265)"
  surface-recessed: "oklch(0.902 0.005 248)"
  border: "oklch(0.832 0.009 265)"
  ink: "oklch(0.195 0.004 264)"
  ink-muted: "oklch(0.491 0.016 262)"
  accent: "oklch(0.641 0.197 39)"
  accent-ink: "oklch(0.99 0.003 39)"
  danger: "oklch(0.55 0.21 25)"
  success: "oklch(0.54 0.14 150)"
dark:
  bg: "oklch(0.16 0.008 260)"
  surface: "oklch(0.20 0.009 260)"
  surface-raised: "oklch(0.24 0.01 260)"
  surface-recessed: "oklch(0.13 0.008 260)"
  border: "oklch(0.32 0.01 260)"
  ink: "oklch(0.94 0.004 260)"
  ink-muted: "oklch(0.70 0.01 260)"
  accent: "oklch(0.69 0.18 40)"
  accent-ink: "oklch(0.14 0.01 40)"
typography:
  display: "'Geist', 'Satoshi', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Geist', 'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'IBM Plex Mono', 'Geist Mono', ui-monospace, monospace"
  base-size: 15px
  line-height: 1.55
radius:
  sm: 4px
  md: 8px
  lg: 12px
  full: 999px
motion:
  fast: 140ms
  base: 200ms
  ease: "cubic-bezier(0.25, 0.8, 0.25, 1)"
---

# Visual North Star

- **产品定位与受众**：面向音频工具、效率后台、硬件控制台与开发者工作台的精密工程界面（致敬 Braun T3 / TP1 / SK 4 工业准则）。
- **材质隐喻与标志性母题**：喷砂阳极氧化铝机身（`bg`）配加工面板（`surface`）与凹陷控制槽（`surface-recessed`）；以 `1px` 精密接缝线、扬声器点阵微孔（`radial-gradient`）与 `01 / 02` 编号模块作为标志性母题。
- **单一视觉锚点**：主控制区的信号橙触发键或实时遥测仪表读数作为唯一高饱和锚点，其余区域维持克制中性灰阶。
- **色彩与层次分工**：大面积中性工程灰承载信息，用 `1px` 接缝线与明度阶梯建立分区，信号橙只标示电源、提交与当前激活指示。

## Component & Layout Rules

- **对齐与栅格**：严格对齐 `4px` / `8px` 硬件模数；高密度操作区优先 `1px` 接缝分割线，避免冗余多层卡片套娃与通用三列居中 SaaS 浮卡。
- **控件解剖**：
  - *主触发键*：胶囊（`--pd-radius-full`）或 `6px` 工业倒角，信号橙实底，按压执行 `translateY(1px)` 机械段落回馈。
  - *次机械键*：`surface` 底色配 `1px` 接缝边框，激活态转为轻微内凹阴影。
  - *输入与滑块槽*：`surface-recessed` 内凹槽配 `4px` 圆角，上方置等宽大写标签；`:focus-visible` 呈现贴合圆角的 `1.5px` 信号橙锐利轮廓环。
  - *状态与加载*：`6px` 圆形指示灯配等宽文本；加载采用水平分段刻度条或静态灰阶骨架块，不用旋转圆环。
- **字体与图标**：所有数字、计时器与计数器开启 `tabular-nums`；全站使用单套 `1.5px`–`2px` 线性 SVG 图标，禁用 Emoji。

## Anti-Slop Redlines

- **单强调色法则**：信号橙面积严格控制在视口 5% 以内，禁止引入第二个竞争性高饱和装饰色。
- **默认扁平法则**：静态模块只靠 `1px` 接缝与表面明度分层，禁止大扩散彩色阴影与浮动抽象装饰块。
- **风格禁用清单**：禁止 `Inter`、衬线体与手写字体；禁止紫粉渐变、渐变文字、发光光晕、假毛玻璃以及纯黑 `#000000`。
- 单页非交互入场零多余编排；动态指示仅用于真实运行态遥测，并服从 `prefers-reduced-motion`。

## Page Overrides

- 若站点包含品牌发布页，在 `design/pages/<page-slug>.md` 覆写 `mode: persuade` 与对应拨盘，保持博朗工业材质语言不变。
