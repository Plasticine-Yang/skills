---
schema: plasticine-design/v1
name: "Plover"
mode: operate
dials:
  variance: 5
  motion: 6
  density: 6
colors:
  bg: "oklch(0.958 0.009 67.7)"
  surface: "oklch(0.986 0.005 78.3)"
  surface-raised: "oklch(0.996 0.002 80.0)"
  surface-recessed: "oklch(0.928 0.004 17.2)"
  border: "oklch(0.865 0.014 295.0)"
  ink: "oklch(0.235 0.028 282.0)"
  ink-muted: "oklch(0.455 0.024 285.0)"
  accent: "oklch(0.525 0.142 44.0)"
  accent-ink: "oklch(0.988 0.004 78.0)"
  danger: "oklch(0.515 0.180 25.0)"
  success: "oklch(0.485 0.135 157.0)"
  frame: "oklch(0.289 0.035 281.7)"
  peach: "oklch(0.784 0.133 48.5)"
  lavender: "oklch(0.737 0.079 303.5)"
  butter: "oklch(0.839 0.149 86.9)"
dark:
  bg: "oklch(0.137 0.009 285.1)"
  surface: "oklch(0.196 0.014 291.6)"
  surface-raised: "oklch(0.245 0.022 290.0)"
  surface-recessed: "oklch(0.160 0.017 290.1)"
  border: "oklch(0.341 0.033 294.2)"
  ink: "oklch(0.968 0.006 75.0)"
  ink-muted: "oklch(0.735 0.018 292.0)"
  accent: "oklch(0.786 0.132 48.3)"
  accent-ink: "oklch(0.165 0.020 288.0)"
  danger: "oklch(0.700 0.145 24.0)"
  success: "oklch(0.725 0.150 156.0)"
  lavender: "oklch(0.763 0.087 299.6)"
  butter: "oklch(0.845 0.144 85.0)"
typography:
  display: "'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "14px"
  line-height: 1.45
radius:
  sm: "12px"
  md: "18px"
  lg: "28px"
  full: "9999px"
motion:
  fast: "140ms"
  base: "260ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: tactile-workspace
  theme: dual
  summary: "暖白与曜石双态个人钱包：超大余额锚点、悬浮透明金属卡堆、翻转冻结管理与柔彩环形支出分布。"
  tagline: "Warm ivory and obsidian dual-mode wallet with floating frosted cards, flip-and-freeze controls, and pastel spending donut."
  fonts: "Plus Jakarta Sans / Inter"
  swatches: ["#f5f0eb", "#28293c", "#fd9d69", "#b49ed3", "#f4c344"]
---

# Plover

> Sculpted ivory meets twilight slate in a serene dual-mode wallet featuring floating frosted cards, tactile flip-to-freeze controls, and pastel spending rings.

## Visual North Star

- **产品定位与受众**：面向注重美学秩序、多卡消费与即时转账体验的个人财富管理桌面应用。默认呈现温润的暖白画布悬浮于深靛青外框之上，一键平滑切换至深邃曜石夜间模式，让高额资产与日常小额账单都显得轻盈而可信。
- **材质隐喻与标志性母题**：磨砂丙烯酸薄片与柔雾金属卡面（Frosted Acrylic & Satin Alloy）。标志性母题为「三张呈微角度错落悬浮的透明卡堆」配以桃橙、薰衣草紫与奶油黄三枚低饱和柔彩数据色，打破传统金融仪表的冰冷刚硬。
- **单一视觉锚点**：左上角无边框直接落于画布的超大字号 `Available balance` 数字读数（`$1,284,560`），右侧悬浮倾斜金属卡堆为其提供视觉张力与空间景深，底部三栏图表与流水构成稳固基线。
- **色彩与层次分工**：暖白（亮态）或曜石紫黑（暗态）承担 85% 以上的视觉面积；桃橙（`accent`）用于主激活胶囊、消费环最大扇区与卡片冻结提示；薰衣草紫（`lavender`）与奶油黄（`butter`）仅用于分类占比、渐变曲线与进度条，不侵占操作控件层级。

## Colors

| Token | Light（Warm Ivory） | Dark（Obsidian Slate） | Role |
|-------|---------------------|------------------------|------|
| `bg` | `oklch(0.958 0.009 67.7)` | `oklch(0.137 0.009 285.1)` | 主应用暖白画布 / 暗态深曜石外框衬底 |
| `surface` | `oklch(0.986 0.005 78.3)` | `oklch(0.196 0.014 291.6)` | 悬浮卡片、工具面板与内容容器 |
| `surface-raised` | `oklch(0.996 0.002 80.0)` | `oklch(0.245 0.022 290.0)` | 胶囊按钮、悬浮图例与输入面板 |
| `surface-recessed` | `oklch(0.928 0.004 17.2)` | `oklch(0.160 0.017 290.1)` | 快捷转账托盘与未激活轨道 |
| `border` | `oklch(0.865 0.014 295.0)` | `oklch(0.341 0.033 294.2)` | 1px 磨砂描边与分隔发丝 |
| `ink` | `oklch(0.235 0.028 282.0)` | `oklch(0.968 0.006 75.0)` | 超大余额、标题与交易主金额 |
| `ink-muted` | `oklch(0.455 0.024 285.0)` | `oklch(0.735 0.018 292.0)` | 次级说明、时间、卡号标签与未激活 tab |
| `accent` | `oklch(0.525 0.142 44.0)` | `oklch(0.786 0.132 48.3)` | 实心强调控件与激活态高对比色标 |
| `accent-ink` | `oklch(0.988 0.004 78.0)` | `oklch(0.165 0.020 288.0)` | 强调色实心按钮与胶囊上的高对比文字 |
| `danger` | `oklch(0.515 0.180 25.0)` | `oklch(0.700 0.145 24.0)` | 卡片风险与超支提醒 |
| `success` | `oklch(0.485 0.135 157.0)` | `oklch(0.725 0.150 156.0)` | 正向入账与已解冻反馈 |
| `frame` | `oklch(0.289 0.035 281.7)` | `oklch(0.137 0.009 285.1)` | 桌面亮态外围深靛青展示衬底 |
| `peach` | `oklch(0.784 0.133 48.5)` | `oklch(0.786 0.132 48.3)` | 柔彩消费环主扇区与渐变进度条 |
| `lavender` | `oklch(0.737 0.079 303.5)` | `oklch(0.763 0.087 299.6)` | 第二分类环、趋势主曲线与卡面晕染 |
| `butter` | `oklch(0.839 0.149 86.9)` | `oklch(0.845 0.144 85.0)` | 第三分类环与健康支出进度 |

双态所有必填对比度组合均已通过 WCAG AA：`ink/bg`（亮 13.7:1 / 暗 17.5:1）、`ink/surface`（亮 15.0:1 / 暗 15.8:1）、`ink-muted/bg`（亮 6.7:1 / 暗 8.6:1）、`ink-muted/surface`（亮 7.3:1 / 暗 7.8:1）、`accent-ink/accent`（亮 5.1:1 / 暗 8.9:1）。

## Typography

- **Display**：`'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif` —— 用于超大号余额锚点（`56px–62px`，字重 700，字距 `-0.04em`）、品牌字标与卡面金额。
- **Body**：`'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif` —— 用于顶部导航、快捷转账、图表标签与交易流水（基础字号 `14px`，行高 `1.45`）。
- **Mono / Numerals**：`'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace` —— 配合 `font-variant-numeric: tabular-nums` 渲染卡号、余额明细与实时曲线悬浮读数。

## Spacing & Layout

- 遵循 **4px 基础栅格**，外框留白 `18px`，主面板圆角 `28px`，内边距 `24px 28px`。
- **桌面工作台骨架（1280×720 满屏比例）**：
  - 顶栏（`52px` 高）：左为几何折纸品牌标 `plover` 与居中白胶囊导航（`Wallet / Cards / Insights`）；右为搜索、通知、亮/暗主题月亮/太阳切换与用户头像胶囊。
  - 上半主区：左列 `Available balance` 超大金额锚点与双小圆环子指标（`On cards` / `Credit line`）；中区错落倾斜悬浮三张磨砂透明金属卡（`Cirrus` / `Meridian` / `Loom`）；右列磨砂灰底 `Quick send` 竖排联系人选择器 + 金额输入与圆形发送按钮。
  - 下半三栏分析区（`Wallet` 视图）：左为 `Spending split` 桃橙/薰衣草/奶油黄三色粗环形图与底部悬浮玻璃标签；中为 `Cost chart`（`Weekly / Monthly / Annually` 切换 + 平滑渐变曲线 + 横向对比条）；右为 `Transactions` 近期流水。
  - **`Cards` 视图**：三张等宽卡片陈列，每张支持点击 3D 翻转查看背面安全码、独立 `Freeze` 冻结开关（冻结时呈现冰霜斜纹遮罩与锁定标）及消费权限切换开关（`Online payments / Contactless / Spend abroad`）。

## Components

1. **悬浮倾斜透明卡堆**：采用半透明玻璃底、1px 亮边缘高光与轻柔薰衣草/桃橙径向晕染；悬停或点击任意卡片可平滑抬起或直接切换至 `Cards` 管理页。
2. **双态卡片管理（Flip & Freeze）**：`Cards` 视图中每张卡采用 CSS `transform-style: preserve-3d` 翻转展示卡背 CVV 与签发信息；点击 `Freeze` 即刻锁定卡面并弹出底部紧凑提示 Toast。
3. **柔彩 `Spending split` 环形图**：采用带间隙的 SVG 圆弧分段，点击任一分类切片或底部玻璃贴片即实时联动中央百分比、金额与高亮状态。
4. **`Cost chart` 平滑曲线与周期分段**：支持 `Weekly / Monthly / Annually` 切换，曲线与下方横向桃紫渐变条平滑重绘，高点挂载深色胶囊读数标签。
5. **快捷转账 `Quick send` 与 Toast**：选择竖排头像联系人，调整金额点击黑色发送按钮即刻扣减总余额、插入新交易记录并在右下弹出柔和圆角 Toast。

## Motion Thesis

- **主角时刻**：`Wallet ↔ Cards` 共享元素 FLIP 叠卡飞行（3 张同一组 DOM 卡平滑解旋飞入三列网格，并携带冻结结霜态逆向飞回）、中卡 3D Y 轴翻面与由中心向外扩散的冰霜冻结（`clip-path: circle(0% -> 150%)`）。
- **状态连续性**：通用过渡遵循 `cubic-bezier(0.22, 1, 0.36, 1)`（`140ms / 260ms / 140ms`），翻卡、冻结徽章落位与 Toast 滑入采用克制微回弹 `spring: cubic-bezier(0.34, 1.18, 0.64, 1)`（过冲 ≤ 18%）。
- **数据与材质渐染**：`Quick send` 余额采用 `rAF` + `ease-out` 连续滚变（`400ms`），`Cost chart` 曲线/面积与浮标采用同点数顶点插值变形（`450ms`），亮/曜石暗主题在 `420ms` 内丝滑渐染。
- **频率预算与降级**：所有动画仅由交互与视图切换触发，禁止 `transition: all` 与布局属性动画；仅在 `@media (prefers-reduced-motion: reduce)` 内降级非必要位移与形变。

## Do's & Don'ts

- **Do**：在 `Wallet` 视图保留超大 `Available balance` 与悬浮卡堆之间的呼吸留白；让桃橙、薰衣草紫与奶油黄三色始终保持柔彩低饱和感。
- **Do**：所有金额与卡号使用 `tabular-nums`；高亮胶囊文字统一选用高对比深墨 `accent-ink`。
- **Don't**：禁止使用刺眼荧光紫或纯黑死白硬边；禁止使用 Emoji、裸原生表单控件或 `ease-in` 缓动。
- **Don't**：禁止在静态仪表上堆积过多高对比黑色按钮；`Quick send` 发送键与悬浮数据标签已构成足够清晰的视觉重心。
