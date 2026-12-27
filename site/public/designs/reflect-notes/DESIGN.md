---
schema: plasticine-design/v1
name: "Reflect Notes"
mode: persuade
dials:
  variance: 6
  motion: 5
  density: 4
allow: [no-ai-purple-slop]
colors:
  bg: "oklch(0.092 0.064 294.9)"
  surface: "oklch(0.120 0.053 295.9)"
  surface-raised: "oklch(0.186 0.100 290.4)"
  surface-recessed: "oklch(0.078 0.053 296.7)"
  border: "oklch(0.306 0.063 299.0)"
  ink: "oklch(0.957 0.036 319.1)"
  ink-muted: "oklch(0.728 0.036 310.3)"
  accent: "oklch(0.668 0.202 295.5)"
  accent-ink: "oklch(0.149 0.064 295.2)"
  iris: "oklch(0.495 0.254 287.7)"
  fog: "oklch(0.651 0.037 309.7)"
  steel: "oklch(0.442 0.029 307.8)"
typography:
  display: "'Plus Jakarta Sans', 'DM Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "15px"
  line-height: 1.5
radius:
  sm: "5px"
  md: "10px"
  lg: "16px"
  xl: "24px"
  pill: "32px"
  full: "9999px"
motion:
  fast: "150ms"
  base: "240ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: dark-observatory
  theme: dark
  summary: "星夜近黑靛紫底与薰衣草白文字：内嵌微光暗玻璃面板与星图双向链接笔记。"
  tagline: "Starlit indigo void with lavender-white ink, rim-lit dark glass panels, and constellation note linking."
  fonts: "Plus Jakarta Sans / Inter"
  swatches: ["#030014", "#10093a", "#f4f0ff", "#a8a6b7", "#9382ff"]
---

# Reflect Notes — Style Reference

> Starlit indigo cosmos — a quiet dark observatory where ideas float like constellations against a near-black violet void.

**Theme:** dark

Reflect Notes is a nocturnal thinking environment built on a near-black violet-tinted canvas (`#030014`), illuminated by lavender-white ink (`#f4f0ff`), muted lilac neutrals (`#a8a6b7`), and a single vivid lavender signal (`#9382ff`) that acts as a point of focus in the dark. The interface remains disciplined and monochromatic: depth is carved through hairline borders, tonal indigo stepping, and subtle inset rim-light highlights (`inset 0 1px 0`) rather than heavy drop shadows or diffuse colored halos. Display headings stay deliberately calm at medium weight (`500`), creating an editorial, contemplative voice rather than promotional loudness. Tight `5px` control radii contrast against `16px` dark glass cards on a `4px` spacing unit, so the entire workspace reads like a calm star chart rather than a noisy control panel.

## Motion Thesis

- **主角时刻**：点击星图节点时，与之相连的双向紫光弧线沿 `stroke-dashoffset` 描边点亮，焦点恒星配合弹簧曲线（`cubic-bezier(0.34, 1.18, 0.64, 1)`）放大落位，右侧暗玻璃日笔记面板同步执行交叉滑切。
- **状态连续性**：顶栏 `Graph / Daily / Archive` 导航配备共享滑动胶囊指示条，日笔记正文、wikilink 与反向链接在 `240ms cubic-bezier(0.22, 1, 0.36, 1)` 内以位移与透明度无缝承接，星野背景随焦点产生克制视差偏移。
- **即时触感**：导航胶囊、星图节点、日期标签与反向链接响应 `150ms` 色阶与 `scale(0.96)` 微按压反馈，保留暗玻璃 `inset` 内边缘高光过渡，禁止 `transition: all` 与彩色外发光扩散。
- **频率预算与降级**：星图连线与节点采用持久化 SVG DOM 与纯合成层动画，零重排阻塞；全局在 `@media (prefers-reduced-motion: reduce)` 下收敛位移与描边过渡。

## Colors

| Name | OKLCH | Role |
|------|-------|------|
| Void Canvas | `oklch(0.092 0.064 294.9)` | Page background, deepest astronomical canvas with violet undertone |
| Midnight Surface | `oklch(0.120 0.053 295.9)` | Primary dark glass panels, navigation pill, reading surface |
| Deep Indigo | `oklch(0.186 0.100 290.4)` | Elevated active surface, selected note row, primary deep control fill |
| Surface Recessed | `oklch(0.078 0.053 296.7)` | Inset graph wells, quiet sidebar troughs |
| Border | `oklch(0.306 0.063 299.0)` | Subtle hairline structure around glass cards and inputs |
| Lilac White | `oklch(0.957 0.036 319.1)` | Primary text, headings, active icons — lavender-cast light ink |
| Ash | `oklch(0.728 0.036 310.3)` | Secondary body copy, labels, metadata (`ink-muted`) |
| Lavender Accent | `oklch(0.668 0.202 295.5)` | Single chromatic signal for active graph nodes, backlinks, focus rings |
| Accent Ink | `oklch(0.149 0.064 295.2)` | High-contrast dark ink on solid lavender accent surfaces |
| Iris | `oklch(0.495 0.254 287.7)` | Supporting deep violet stroke for constellation connectors and subtle borders |
| Fog | `oklch(0.651 0.037 309.7)` | Tertiary labels, calendar timestamps, inactive markers |
| Steel | `oklch(0.442 0.029 307.8)` | Low-emphasis dividers, grid hairlines, inactive tracks |

Contrast verification covers all required dark pairs: `ink/bg`, `ink/surface`, `ink-muted/bg`, `ink-muted/surface`, and `accent-ink/accent` (>= 4.5:1), plus `accent/bg` (>= 3.0:1).

## Typography

- **Display (`Plus Jakarta Sans` / `DM Sans`)**：用于工作台标题、当前笔记主标题与大号日期，字重克制为 `500`（Medium），禁止常规粗黑 `700+` 喊叫感。
- **Body (`Inter`)**：用于正文段落、双向链接列表、导航胶囊与提示文案，字重 `400/500`，基础字号 `15px`，行高 `1.5`。
- **Mono (`JetBrains Mono`)**：用于日期时间戳、节点坐标编号、快捷键提示与反向链接计数，启用 `tabular-nums`。

## Spacing & Layout

- **Base unit:** `4px`
- **Density:** comfortable (`density: 4`)
- **Structure:** 顶部悬浮胶囊导航（`radius-full`）+ 中央双栏星图工作台：左侧精简日期与星图列表导航轨，主区域以非对称分栏呈现「交互式星座双向链接图谱」与「暗玻璃日笔记编辑器」，底部留出呼吸感极佳的反向链接脉络栏。
- **Border Radius:** 按钮与输入框 `5px`、次级行项 `10px`、暗玻璃主面板 `16px`、大容器 `24px`、徽章 `32px`、导航胶囊 `9999px`。

## Components

1. **Floating Navigation Pill**：居中悬浮胶囊顶栏，深色玻璃底配合 `inset 0 1px 0` 顶部微高光与极细边线；收纳品牌标识、视图切换（Graph / Daily / Archive）与状态徽章。
2. **Constellation Graph Panel**：纯内联 SVG 星图穹顶，背景铺设低透明径向深靛微晕与细密星点；节点以小圆点及 `1px` 弧线连结，支持点击或键盘切换聚焦节点并高亮一跳双向链接。
3. **Daily Note Editor Sheet**：暗玻璃笔记编辑面板，包含日期标题、可切换日条目、内联 `[[wikilink]]` 薰衣草链接胶囊与真实可编辑文本框（自定义暗色风格，无浏览器默认裸白控件）。
4. **Backlink Context Rail**：精简卡片展示当前节点被引用的上下文摘录与关联度计数，单击任意反向链接直接跳转对应星图节点。
5. **Rim-Lit Pill Badge**：使用 `32px` 圆角、极浅靛紫底色与 `inset 0 -6px 10px` 柔和内高光标注当前主题或视图状态。
6. **Hairline Divider**：使用透明向薰衣草微光渐变的 `1px` 细线分割标题与正文，替代厚重阴影与实色横条。

## Elevation

Hierarchy comes strictly from tonal stepping (`bg` → `surface` → `surface-raised`), `1px` translucent borders, and delicate inset rim lighting (`inset 0 1px 0 oklch(0.95 0.03 300 / 0.08)` and `inset 0 0 24px oklch(0.95 0.03 300 / 0.03)`). Colored outer drop-shadow halos are strictly avoided; ambient atmosphere is rendered via restrained `radial-gradient` background washes inside canvas layers.

## Do's and Don'ts

- **Do**：用 `#030014`（带靛紫冷调的近黑）作为画布底色，用薰衣草白 `#f4f0ff` 承托正文，保持星夜统一色温。
- **Do**：将 `#9382ff` 克制保留给当前星图节点、聚焦边线、双向链接标签与主操作态，单屏彩色面积保持低占比。
- **Do**：使用 `inset` 内边缘微高光与 `1px` 细边构建玻璃质感，所有 SVG 连线清晰轻盈。
- **Don't**：禁止在卡片上堆叠彩色外发光 `box-shadow` 霓虹光晕，禁止使用渐变填充文字（`background-clip: text`）。
- **Don't**：禁止在正文标题滥用 `700/800` 超粗字重或杂乱多色语义徽章；保持单色星图的静谧克制。
- **Don't**：禁止使用裸原生表单控件、Emoji 图标、`transition: all` 或无焦点环的交互元素。
