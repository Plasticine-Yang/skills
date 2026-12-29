---
schema: plasticine-design/v1
name: Project Name
mode: operate
dials:
  variance: 3
  motion: 2
  density: 8
colors:
  bg: "oklch(0.985 0.004 240)"
  surface: "oklch(0.96 0.006 240)"
  surface-raised: "oklch(1 0 0)"
  surface-recessed: "oklch(0.935 0.007 240)"
  border: "oklch(0.89 0.008 240)"
  ink: "oklch(0.18 0.015 240)"
  ink-muted: "oklch(0.46 0.015 240)"
  accent: "oklch(0.54 0.16 250)"
  accent-ink: "oklch(0.99 0.002 250)"
  danger: "oklch(0.57 0.2 25)"
  success: "oklch(0.56 0.14 150)"
dark:
  bg: "oklch(0.16 0.012 245)"
  surface: "oklch(0.2 0.014 245)"
  surface-raised: "oklch(0.24 0.015 245)"
  surface-recessed: "oklch(0.135 0.011 245)"
  border: "oklch(0.32 0.014 245)"
  ink: "oklch(0.95 0.006 245)"
  ink-muted: "oklch(0.7 0.012 245)"
  accent: "oklch(0.68 0.15 250)"
  accent-ink: "oklch(0.14 0.015 250)"
typography:
  display: "'IBM Plex Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'IBM Plex Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'IBM Plex Mono', ui-monospace, monospace"
  base-size: 16px
  line-height: 1.55
radius:
  sm: 6px
  md: 10px
  lg: 14px
motion:
  fast: 140ms
  base: 220ms
  exit: 100ms
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
copy:
  voice: [直接, 克制, 具体]
  banned: []
  allowed: []
---

# Visual North Star

- **产品定位与受众**：用一句话写清核心任务、典型用户和使用环境。
- **材质隐喻与标志性母题**：声明物理/印刷材质质感、`bg` / `surface` / `surface-recessed` 三层明度分工，以及 1 个可辨识的视觉母题（如 1px 精密接缝线、编号模块刻度或虚线分割）。
- **单一视觉锚点**：指定每屏最先吸引视线的核心元素（例如顶栏状态条、数据主表或首屏排版标题），其余元素退居次级。
- **色彩与层次分工**：大面积保持中性底色，用表面明度阶梯与字重建立层次，主强调色只用于主动作与当前激活态。

## Component & Layout Rules

- 遵循 4px 基础栅格；紧凑型工具界面优先表头对齐与单行信息扫描，避免把每条记录包成独立卡片。
- **控件解剖**：明确主/次按钮几何圆角与按压反馈、输入凹槽（`surface-recessed`）与 `:focus-visible` 焦点环样式，以及无旋转圈的加载态隐喻（如骨架屏或分段进度条）。语义结构用原生 HTML，下拉框/日期/复选框/滑块禁裸原生外观。
- **动效命题（Motion Thesis）**：写清主角时刻（`operate` / `read` 留空）、状态连续性、即时触感与频率预算；消费 `--pd-motion-fast / base / exit / ease`，兑现当前 `mode` 与 `dials.motion` 基线。
- 图标全站统一使用单套线性 SVG 图标库（默认 2px 线宽），不混用风格，不以 Emoji 充当 UI 图标。
- 交互控件覆盖 `default` / `hover` / `focus-visible` / `active` / `disabled` 五态，表单校验错误紧贴字段展示。

## Voice & Copy

- **语气三词**：与 `copy.voice` 一致，每个词配一句「是 / 不是」。
- **术语表**：同一事物只用一个名字。
- **禁用词**：内置词表由 `no-ai-copy-phrase` 检查；本产品额外禁用词写进 `copy.banned`，确需使用的内置词写进 `copy.allowed`。
- **微文案职责**：按钮写「动词 + 对象」；报错写哪里失败加下一步；空态写为什么空并给一个动作；缺真实数据时留 `TODO`，不编数字。

## Anti-Slop Redlines

- **单强调色法则**：每屏主强调色面积不超过 5%–10%，只用于主动作与当前激活态。
- **默认扁平法则**：静态展示内容默认无边框阴影，仅在交互态抬升或需要明确容器边界时添加一层轻量分隔；禁止卡片套卡片。
- **风格禁用清单**：列出本风格显式禁用的字体与装饰（如禁止 `Comic Sans`、禁止紫粉渐变、渐变文字、发光光晕或全屏毛玻璃背景）。
- 单页非用户触发的入场动画只编排一次，且必须提供 `prefers-reduced-motion` 降级。

## Page Overrides

- 全局规则以本文件为唯一真相源；若个别页面需要偏离拨盘或局部色板，在 `design/pages/<page-slug>.md` 中仅写差异项，不复制整份主契约。
