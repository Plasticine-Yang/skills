---
schema: plasticine-design/v1
name: "Kids Crayon（蜡笔原色童趣）"
mode: persuade
dials:
  variance: 7
  motion: 5
  density: 3
colors:
  bg: "oklch(0.961 0.019 256)"
  surface: "oklch(1.000 0.000 0)"
  surface-raised: "oklch(1.000 0.000 0)"
  surface-recessed: "oklch(0.925 0.028 256)"
  border: "oklch(0.84 0.045 266)"
  ink: "oklch(0.316 0.115 269)"
  ink-muted: "oklch(0.49 0.09 274)"
  accent: "oklch(0.820 0.171 78)"
  accent-ink: "oklch(0.24 0.095 269)"
  danger: "oklch(0.57 0.21 25)"
  success: "oklch(0.55 0.15 150)"
dark:
  bg: "oklch(0.18 0.05 269)"
  surface: "oklch(0.23 0.06 269)"
  surface-raised: "oklch(0.28 0.065 269)"
  surface-recessed: "oklch(0.145 0.045 269)"
  border: "oklch(0.38 0.07 272)"
  ink: "oklch(0.96 0.015 256)"
  ink-muted: "oklch(0.76 0.045 266)"
  accent: "oklch(0.84 0.17 78)"
  accent-ink: "oklch(0.20 0.08 269)"
typography:
  display: "'Fredoka', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', sans-serif"
  body: "'Fredoka', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, monospace"
  base-size: 17px
  line-height: 1.55
radius:
  sm: 10px
  md: 20px
  lg: 32px
motion:
  fast: 160ms
  base: 240ms
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
---

# Visual North Star

- **产品定位与受众**：面向儿童启蒙、互动学习应用与趣味消费展示页的明快蜡笔原色系统（源自 Kids Crayon）。
- **材质隐喻与标志性母题**：晴空浅蓝画纸（`bg`）配纯白大圆角卡片（`surface`）与深靛蓝墨水文字；以饱满圆润几何（`10px/20px/32px`）、大字号亲和字体与超大触控热区作为标志性母题。
- **单一视觉锚点**：高明度蜡笔黄主行动按钮与大号趣味标题领衔首屏，周围留出充足浅蓝负空间保证画面清爽不杂乱。
- **色彩与层次分工**：大面积浅蓝与纯白保持画纸通透感，蜡笔黄作为唯一高亮交互焦点，深靛蓝墨保障文字与按钮标签 ≥ 4.5:1 对比度。

## Component & Layout Rules

- **超大易点交互**：所有可点按钮与卡片热区高度建议 ≥ `48px`（底线 `44×44px`），留足间距防误触。
- **控件解剖**：
  - *主/次按钮*：`20px` 饱满圆角（`--pd-radius-md`），主按钮为蜡笔黄实底配深靛蓝文字（严禁用浅白字配亮黄底导致对比度不足）；次按钮纯白底配浅靛蓝描边。
  - *卡片与输入槽*：外层卡片 `32px` 大圆角（`--pd-radius-lg`）素面呈现；输入框使用 `surface-recessed` 浅蓝槽与 `10px` 圆角，聚焦显示贴合圆角的清晰靛蓝轮廓环。
  - *加载状态*：温和分步色块或骨架占位，避免刺眼高频闪烁。
- **字体与图标**：优先圆润现代无衬线 `Fredoka` 搭中文圆体/黑体回退；图标保持统一粗细线性 SVG，禁用杂乱 Emoji 替代按钮图标。

## Anti-Slop Redlines

- **单强调色法则**：尽管属儿童趣味风格，依然严格守住单强调色纪律——每屏只用蜡笔黄驱动主动作，禁止堆砌彩虹色块与多色徽章汤。
- **默认扁平法则**：采用干净平涂色块与大圆角建立亲和力，禁止叠加廉价立体塑料渐变、霓虹外发光与层层套娃卡片。
- **风格禁用清单**：禁止在蜡笔黄底上放纯白小字（必须配深靛蓝 `accent-ink`）、禁止尖锐小圆角与冰冷密排表格风。
- 动效保持轻快清晰（`160ms–240ms`），首屏只编排一次入场并尊重 `prefers-reduced-motion`。

## Page Overrides

- 若站点包含家长管理后台或账单设置页，可在 `design/pages/<page-slug>.md` 切换 `mode: operate` 并收紧圆角至 `8px/12px`。
