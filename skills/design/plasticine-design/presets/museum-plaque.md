---
schema: plasticine-design/v1
name: "Museum Plaque（美术馆展签）"
mode: read
dials:
  variance: 4
  motion: 1
  density: 4
colors:
  bg: "oklch(0.955 0.014 89)"
  surface: "oklch(0.979 0.012 92)"
  surface-raised: "oklch(0.992 0.008 92)"
  surface-recessed: "oklch(0.922 0.016 88)"
  border: "oklch(0.835 0.014 88)"
  ink: "oklch(0.186 0.008 95)"
  ink-muted: "oklch(0.49 0.01 92)"
  accent: "oklch(0.351 0.014 76)"
  accent-ink: "oklch(0.979 0.012 92)"
  danger: "oklch(0.50 0.15 25)"
  success: "oklch(0.47 0.10 150)"
dark:
  bg: "oklch(0.16 0.008 85)"
  surface: "oklch(0.205 0.009 85)"
  surface-raised: "oklch(0.25 0.01 85)"
  surface-recessed: "oklch(0.13 0.007 85)"
  border: "oklch(0.33 0.012 85)"
  ink: "oklch(0.94 0.012 90)"
  ink-muted: "oklch(0.70 0.012 88)"
  accent: "oklch(0.86 0.016 88)"
  accent-ink: "oklch(0.16 0.008 85)"
typography:
  display: "'Bodoni Moda', 'Songti SC', 'Noto Serif SC', serif"
  body: "'Source Serif 4', 'Songti SC', 'Noto Serif SC', serif"
  mono: "'IBM Plex Mono', ui-monospace, monospace"
  base-size: 16px
  line-height: 1.7
radius:
  sm: 0px
  md: 0px
  lg: 0px
motion:
  fast: 140ms
  base: 200ms
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
---

# Visual North Star

- **产品定位与受众**：面向美术馆导览、艺术图录、深度长文出版物与策展档案的经典展墙白体系（源自 Museum Plaque）。
- **材质隐喻与标志性母题**：美术馆石灰白展墙（`bg`）配无酸典藏卡纸（`surface`）与深铜褐墨印（`accent`）；以高反差 Didone 衬线大标题、超宽字距（`0.3em`）全大写展签微标、`1px` 极细分割线与 `0px` 绝对直角作为标志性母题。
- **单一视觉锚点**：大尺度衬线展示标题与展品题名构成唯一焦点，长段策展说明严格保持左对齐齐左不齐右（rag-right）与 `60–70ch` 舒适阅读栏宽。
- **色彩与层次分工**：米白纸阶与细线完成几乎全部空间组织，深褐炭（`accent`）只负责唯一主交互按钮或当前展项锚定。

## Component & Layout Rules

- **排印与留白秩序**：展示标题用 `Bodoni Moda`（权重 `400`，紧字距 `-0.02em`），正文用 `Source Serif 4`（行高 `1.7`），中文搭配 `Songti SC` / `Noto Serif SC`；展品编号与年份开启 `tabular-nums`。
- **控件解剖**：
  - *主/次按钮*：严格 `0px` 直角；主按钮采用深褐炭实底配典藏象牙白文字，悬停仅做轻微明度过渡；次按钮透明底配 `1px` 细边框。
  - *展签块与输入槽*：典藏卡纸底配 `1px` 极细边框或纯靠留白分割，无投影；输入框用 `surface-recessed` 浅凹纸槽与 `0px` 边线，`:focus-visible` 呈现锐利清晰的轮廓环。
  - *加载状态*：安静的文字提示或细线进度条，绝不破坏展墙静谧感。
- **图标克制**：尽量用文字与细线表意，确需图标时使用极简 `1.5px` 线性 SVG，禁用 Emoji。

## Anti-Slop Redlines

- **单强调色法则**：保持博物馆策展克制，绝不引入高饱和亮彩装饰色，只留深褐炭担当主交互强调色。
- **默认扁平法则**：零渐变、零立体阴影、零圆角卡片；靠字号对比、留白与极细分割线取代盒子堆叠。
- **风格禁用清单**：禁止圆角药丸、浮夸营销徽章、紫粉光晕、软弹跳动效与纯黑 `#000000`。
- 动效极度克制（`motion: 1`），无非交互入场动画，并严格遵守 `prefers-reduced-motion`。

## Page Overrides

- 若展览导览包含超大视觉首屏海报页，可在 `design/pages/<page-slug>.md` 覆写 `mode: persuade` 并放大展示字阶。
