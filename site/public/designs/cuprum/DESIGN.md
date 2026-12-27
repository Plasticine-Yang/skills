---
schema: plasticine-design/v1
name: "Cuprum"
mode: operate
dials:
  variance: 4
  motion: 6
  density: 7
colors:
  bg: "oklch(0.955 0.014 55)"
  surface: "oklch(0.980 0.008 60)"
  surface-raised: "oklch(0.994 0.004 65)"
  surface-recessed: "oklch(0.922 0.020 52)"
  border: "oklch(0.865 0.022 50)"
  ink: "oklch(0.185 0.016 40)"
  ink-muted: "oklch(0.455 0.024 45)"
  accent: "oklch(0.515 0.175 40)"
  accent-ink: "oklch(0.988 0.006 60)"
  danger: "oklch(0.505 0.175 24)"
  success: "oklch(0.485 0.135 157)"
  copper: "oklch(0.654 0.180 40.3)"
  sand: "oklch(0.901 0.022 50)"
dark:
  bg: "oklch(0.135 0.012 42)"
  surface: "oklch(0.206 0.017 34)"
  surface-raised: "oklch(0.264 0.026 49)"
  surface-recessed: "oklch(0.109 0.011 45)"
  border: "oklch(0.320 0.024 44)"
  ink: "oklch(0.972 0.008 60)"
  ink-muted: "oklch(0.702 0.020 48)"
  accent: "oklch(0.725 0.182 45.2)"
  accent-ink: "oklch(0.145 0.018 40)"
  danger: "oklch(0.681 0.139 23.4)"
  success: "oklch(0.721 0.161 157.9)"
  copper: "oklch(0.649 0.142 43.5)"
  sand: "oklch(0.296 0.029 42.4)"
typography:
  display: "'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "14px"
  line-height: 1.45
radius:
  sm: "8px"
  md: "14px"
  lg: "20px"
  full: "9999px"
motion:
  fast: "140ms"
  base: "220ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: tactile-workspace
  theme: dual
  summary: "炭黑浓缩咖啡与熔铜橙配暖白双态金融台：金属叠卡、面积曲线与数字键盘转账。"
  tagline: "Warm espresso dark and parchment light fintech desk with molten copper accents and stacked cards."
  fonts: "Plus Jakarta Sans / Inter"
  swatches: ["#1e1513", "#2f2219", "#ff7a32", "#fcf7f2", "#09c47c"]
---

# Cuprum

> Dark roasted espresso meets brushed copper hardware, paired with a calm parchment daylight desk for high-trust personal finance.

## Visual North Star

- **产品定位与受众**：面向高频现金流管理、多卡账户与轻量化投资用户的桌面端个人金融工作台。默认以浓缩咖啡暗色模式（Espresso Dark）开场，营造专注、精密、低眩光的夜间资产审阅体验；一键可切换至暖米白羊皮纸亮色模式（Parchment Light），满足日间清晰浏览。
- **材质隐喻与标志性母题**：拉丝红铜（Brushed Copper）与深烘焙炭黑皮革（Roasted Espresso）的双材质工艺。`bg`、`surface`、`surface-raised` 与 `surface-recessed` 四层同色相暖棕阶梯拉开物理厚度；标志性母题为「熔铜单色锚点 + 1px 暖色接缝高光 + 金属层叠卡槽」。
- **单一视觉锚点**：左上主卡片中的 `Total balance` 等宽大号金额读数及其下方平滑铜橙渐变面积折线图，其余模块（储蓄卡、月度投资、层叠卡与交易流水）围绕资产总览形成紧凑均衡的 Bento 节奏。
- **色彩与层次分工**：大面积保持低饱和暖炭黑（暗色）或暖米白（亮色）中性基底；熔铜橙（`accent`）严格保留给主操作按钮（`Transfer`）、当前导航高亮块与折线曲线主线；翡翠绿（`success`）专用于正收益涨跌、连续储蓄进度段与当月突出投资柱体。

## Colors

| Token | Light（Parchment） | Dark（Espresso） | Role |
|-------|--------------------|------------------|------|
| `bg` | `oklch(0.955 0.014 55)` | `oklch(0.135 0.012 42)` | 全局画布外框底色 |
| `surface` | `oklch(0.980 0.008 60)` | `oklch(0.206 0.017 34)` | 主 Bento 面板与导航轨表面 |
| `surface-raised` | `oklch(0.994 0.004 65)` | `oklch(0.264 0.026 49)` | 悬浮列表项、次级按钮、输入键盘按键 |
| `surface-recessed` | `oklch(0.922 0.020 52)` | `oklch(0.109 0.011 45)` | 凹槽搜索框、分段控制器底座 |
| `border` | `oklch(0.865 0.022 50)` | `oklch(0.320 0.024 44)` | 1px 暖色发丝分隔与控件描边 |
| `ink` | `oklch(0.185 0.016 40)` | `oklch(0.972 0.008 60)` | 标题、金额主读数与正文 |
| `ink-muted` | `oklch(0.455 0.024 45)` | `oklch(0.702 0.020 48)` | 辅标签、时间、坐标刻度与次级文案 |
| `accent` | `oklch(0.515 0.175 40)` | `oklch(0.725 0.182 45.2)` | 主行动按钮、当前导航态、折线主线 |
| `accent-ink` | `oklch(0.988 0.006 60)` | `oklch(0.145 0.018 40)` | 强调色实心按钮上的高对比文字与图标 |
| `success` | `oklch(0.485 0.135 157)` | `oklch(0.721 0.161 157.9)` | 正涨幅、储蓄连击条、当月投资高光柱 |
| `danger` | `oklch(0.505 0.175 24)` | `oklch(0.681 0.139 23.4)` | 支出金额与风险警示 |
| `copper` | `oklch(0.654 0.180 40.3)` | `oklch(0.649 0.142 43.5)` | 储蓄激励卡渐变色标与 Ember 卡缘 |
| `sand` | `oklch(0.901 0.022 50)` | `oklch(0.296 0.029 42.4)` | 次级药丸按钮与选中分段胶囊底色 |

双态所有必填对比度组合均已通过 WCAG AA 校验：`ink/bg`（亮 16.35:1 / 暗 18.46:1）、`ink/surface`（亮 17.62:1 / 暗 16.53:1）、`ink-muted/bg`（亮 6.43:1 / 暗 7.51:1）、`ink-muted/surface`（亮 6.93:1 / 暗 6.73:1）、`accent-ink/accent`（亮 5.87:1 / 暗 7.62:1）。

## Typography

- **Display**：`'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif` —— 用于卡片大额余额读数、储蓄推广标题与工作台主要数字（字重 600–700，字距 `-0.03em`）。
- **Body**：`'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif` —— 用于导航、标签、交易名称、按钮与辅助说明（基础字号 `14px`，行高 `1.45`）。
- **Mono / Numerals**：`'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace` —— 配合 `font-variant-numeric: tabular-nums` 用于金额变动、卡片余额、键盘输入与图表坐标轴，防止动态刷新引起横向抖动。

## Spacing & Layout

- 遵循 **4px 基础栅格**，模块间保持 `12px–16px` 紧凑呼吸间距，面板内边距 `18px–20px`。
- **桌面工作台骨架（1280×720 满屏比例）**：
  - 左侧固定窄图标轨（`64px` 宽），顶部放置几何铜色涡轮品牌标，中部垂直排列主导航图标，底部收纳设置与锁定入口。
  - 右侧主体采用 `header` 顶栏（`56px` 高）+ 两列非对称 Bento 网格（左侧主区 `minmax(0, 1.85fr)`，右侧操作栏 `minmax(320px, 1fr)`）。
  - 左列纵向切分为：上层跨栏 `Total balance` 面积图主卡（约 `54%` 高）；下层左右双卡——左 `Reserve` 暖铜储蓄激励卡（约 `36%` 宽），右 `Investments` 月度柱状图（约 `64%` 宽）。
  - 右列纵向切分为：上层 `My cards` 金属叠卡与转账面板（与左列上卡齐平）；下层 `Recent transactions` 近期交易流水（最多 4–5 条高密度单行记录）。

## Components

1. **左侧窄图标轨**：默认透明无边框线性图标；激活项使用实色铜橙圆角块（`radius-md`）搭配深/浅高对比图标，禁止叠加刺眼霓虹外发光。
2. **顶栏搜索与主题切换**：左侧凹槽圆角搜索条（内嵌 `⌘ + K` 快捷键徽章）；右侧圆形刷新、通知、亮/暗主题切换按钮（真实切换 `data-theme="dark" | "light"`）与用户头像胶囊。
3. **总余额面积折线卡**：左上方大号 `tabular-nums` 总资产读数与绿色涨幅百分比；右上分段周期器（`1 year / 6 month / 3 month / 1 month`）点击平滑重绘铜橙渐变 SVG 面积曲线；曲线下方配备月度 `Saving streak` 翡翠绿连续圆角进度段与图例。
4. **金属层叠双卡与快捷动作**：顶部 `+ Add new` 次级药丸；下方叠放 `Ember`、`Copper` 与 `Graphite` 金属卡，点击任意后卡即平滑切换至前置焦点态并同步卡面余额；底部并排 `Request`（暖棕次级按钮）与 `Transfer`（熔铜实心主按钮）。
5. **内嵌快速转账数字键盘面板**：点击 `Transfer` 后右卡平滑过渡为 `Send money` 抽屉——顶部圆形联系人头像选择器、超大号实时 `$` 金额读数与可用余额提示、3×4 触感按键数字键盘，以及随金额动态激活的 `Send $X to <Name>` 主按钮。发送后自动扣减总余额与当前卡余额、向交易列表头部插入新记录，并弹出底部紧凑 `Sent` Toast。
6. **储蓄激励卡（Reserve）**：全卡采用温暖铜棕色径向渐变表面，配几何层叠铜币矢量插图、简明收益文案与高对比白色圆角主按钮 `Open Reserve`。
7. **月度投资柱状图（Investments）**：标题旁含总投资额与 `Sort / Month / Year` 轻量分段控件；6 根圆角顶边柱体采用低对比暖褐渐变，当月目标柱高亮为翡翠绿纵渐变并在顶部附带胶囊数值标签。
8. **近期交易列表（Recent transactions）**：内置 `All / In / Out` 过滤分段器；每行由圆形类别 SVG 图标、商户名称与时间、右对齐 `tabular-nums` 收支金额（收入绿、支出红褐）组成，以单层浅色/暗色槽底区分行边界，禁止套嵌多重边框。

## Motion Thesis

- **主角时刻**：以周期切换时的共享药丸指示条滑动与 SVG 面积曲线顶点插值变形、余额数字滚变，以及金属叠卡弹簧切牌构成高频操作焦点；所有动作直达状态反馈，无冗长开场空转。
- **物理与形变**：叠卡重排使用 `cubic-bezier(0.34, 1.18, 0.64, 1)` 弹簧曲线配合微角度过渡；点击 `Transfer` 后卡片视图微缩淡出，`Send money` 数字键盘抽屉自下而上滑入展开，转账确认后新流水行顶部错峰滑入并弹簧升起底部熔铜 Toast。
- **即时触感**：数字键盘按键点击触发 `:active` 按压缩放（`scale(0.92)`）与底色微亮，大号金额读数随每次键入轻弹跳（`scale(1.06) → 1`），仅动画 `transform`、`opacity` 与色阶属性，禁止 `transition: all`。
- **双态渐染与降级**：深炭黑浓缩咖啡（Espresso Dark）与暖米白羊皮纸（Parchment Light）通过 `420ms cubic-bezier(0.22, 1, 0.36, 1)` 统一平滑渐染过渡背景、卡片、边框、文字与图表，并在 `@media (prefers-reduced-motion: reduce)` 下收敛为瞬时完成。

## Do's & Don'ts

- **Do**：始终以 `tabular-nums` 渲染金额、百分比与坐标数字；所有图标采用同一套 `1.75px` 线性 SVG；在暗色与亮色间通过语义 CSS 变量一次性切换。
- **Do**：保持熔铜橙面积克制（单屏 ≤ 10%），用同色相暖灰/炭黑明度差承托高密度金融信息。
- **Don't**：禁止使用紫粉渐变、霓虹模糊光晕、Emoji 图标、裸原生表单控件、`ease-in` 缓动或卡片多层嵌套描边。
- **Don't**：禁止在静态卡片上常驻旋转加载圈或无意义的呼吸脉冲圆点；所有交互按钮必须具备清晰的 `:focus-visible` 焦点环与 `aria-label`。
