---
schema: plasticine-design/v1
name: "Octopot"
mode: operate
dials:
  variance: 6
  motion: 6
  density: 6
colors:
  bg: "oklch(0.946 0.008 74.0)"
  surface: "oklch(0.980 0.005 78.0)"
  surface-raised: "oklch(0.994 0.003 80.0)"
  surface-recessed: "oklch(0.908 0.009 75.0)"
  border: "oklch(0.862 0.010 75.0)"
  ink: "oklch(0.195 0.024 278.0)"
  ink-muted: "oklch(0.455 0.012 75.0)"
  accent: "oklch(0.525 0.168 27.5)"
  accent-ink: "oklch(0.992 0.004 75.0)"
  navy: "oklch(0.215 0.032 278.0)"
  navy-soft: "oklch(0.285 0.036 290.0)"
  coral: "oklch(0.668 0.152 28.5)"
  coral-soft: "oklch(0.915 0.036 28.0)"
  sage-light: "oklch(0.881 0.019 166.3)"
  sage-mist: "oklch(0.846 0.021 166.0)"
  sage-deep: "oklch(0.797 0.024 172.7)"
  amber: "oklch(0.755 0.125 81.0)"
  success: "oklch(0.495 0.132 156.0)"
  danger: "oklch(0.515 0.180 25.0)"
typography:
  display: "'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "14px"
  line-height: 1.45
radius:
  sm: "10px"
  md: "16px"
  lg: "22px"
  xl: "44px"
  full: "9999px"
motion:
  fast: "140ms"
  base: "280ms"
  exit: "180ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: playful-craft
  theme: light
  summary: "鼠尾草雾绿舞台与暖陶白移动点餐界面：灵动岛探出的 3D 珊瑚章鱼触手抢菜入袋、拉伸褶皱刷新与深靛悬浮胶囊底栏。"
  tagline: "Tactile bone-cream mobile ordering on a celadon mist stage, featuring a glossy coral tentacle emerging from the Dynamic Island to snatch dishes and pull-to-refresh."
  fonts: "Plus Jakarta Sans / Inter"
  swatches: ["#c0d1c9", "#f1ede8", "#171929", "#bc4238", "#e26c5d"]
---

# Octopot

> Warm stoneware bone-cream mobile ordering resting on a soft celadon mist stage, anchored by obsidian-navy floating capsules and a glossy coral tentacle that reaches out of the Dynamic Island to snatch dishes and pull the feed taut.

## Visual North Star

- **产品定位与受众**：面向夜间暖食外卖与高频移动点餐场景的触感交互界面。外层以柔和青瓷雾绿渐变舞台衬托温润暖陶白手机画布，将冰冷的列表点单转化为有温度、有物理重量感的“灶台出餐”体验。
- **材质隐喻与标志性母题**：哑光粗陶釉面（Bone-Cream Stoneware）、光滑湿润的珊瑚陶土触手（Glossy Coral Clay）与深靛黑磨砂胶囊（Obsidian-Navy Capsules）。标志性母题为“硬件灵动岛化身章鱼巢穴”——加购时触手探出抓取餐碗收回灵动岛，下拉刷新时触手扒住屏顶拉出放射状纸面张力褶皱。
- **单一视觉锚点**：首页由 `Fresh right now`（`now` 呈深陶红强调）与深夜双人餐深靛推广横幅构成视线中心，下方两列釉白餐品卡对称铺陈；详情页以居中高光餐碗台座领衔，底部深靛胶囊 `Add to bag` 嵌珊瑚红价格丸收束操作。
- **色彩与层次分工**：青瓷雾绿（`sage-light / sage-mist / sage-deep`）仅用于桌面展示外舞台；暖陶白（`bg` / `surface`）占据屏内 80% 以上面积；深靛黑（`navy`）收拢灵动岛、选中分类胶囊、悬浮底栏、深夜横幅与主 CTA；珊瑚色分双轨——高对比深陶红（`accent`）承担可读文字与价格胶囊，明润珊瑚（`coral`）仅用于 3D 触手、吉祥物点缀与深靛实时活动条上的金额高亮。

## Colors

| Token | Value | Role |
|-------|-------|------|
| `bg` | `oklch(0.946 0.008 74.0)` | 暖陶白手机屏主画布 |
| `surface` | `oklch(0.980 0.005 78.0)` | 釉白餐品卡片、未选分类胶囊与详情元数据丸 |
| `surface-raised` | `oklch(0.994 0.003 80.0)` | 底栏高亮 `Home` 内胶囊、悬浮圆按钮 |
| `surface-recessed` | `oklch(0.908 0.009 75.0)` | 分段规格槽、辣度未选槽与餐盘底影 |
| `border` | `oklch(0.862 0.010 75.0)` | 1px 温润石纹细线 |
| `ink` | `oklch(0.195 0.024 278.0)` | 深靛炭黑主标题、菜名与金额 |
| `ink-muted` | `oklch(0.455 0.012 75.0)` | 暖石灰副标题、配送地址标签与时长说明 |
| `accent` | `oklch(0.525 0.168 27.5)` | 高对比深陶红（`now`、`fresh just now`、价格丸底） |
| `accent-ink` | `oklch(0.992 0.004 75.0)` | `accent` 与 `navy` 实心按钮上的暖白文字 |
| `navy` | `oklch(0.215 0.032 278.0)` | 灵动岛、悬浮胶囊底栏、深夜横幅与主 CTA |
| `navy-soft` | `oklch(0.285 0.036 290.0)` | 深夜横幅右上柔和暗李紫渐变辉光 |
| `coral` | `oklch(0.668 0.152 28.5)` | 3D 珊瑚触手、吉祥物面孔与深靛胶囊上的亮珊瑚金额 |
| `coral-soft` | `oklch(0.915 0.036 28.0)` | 激活态辣度辣椒徽章浅底 |
| `sage-light` | `oklch(0.881 0.019 166.3)` | 桌面青瓷雾绿舞台左上高光 |
| `sage-mist` | `oklch(0.846 0.021 166.0)` | 桌面青瓷雾绿舞台中段底色 |
| `sage-deep` | `oklch(0.797 0.024 172.7)` | 桌面青瓷雾绿舞台右下沉稳色 |
| `amber` | `oklch(0.755 0.125 81.0)` | 餐品评分星标填充 |
| `success` | `oklch(0.495 0.132 156.0)` | 实时营业厨房状态圆点 |
| `danger` | `oklch(0.515 0.180 25.0)` | 异常或售罄提醒 |

所有核心文字与控件对比度均已通过 WCAG AA 校验：`ink/bg`（15.64:1）、`ink/surface`（17.30:1）、`ink-muted/bg`（6.22:1）、`ink-muted/surface`（6.88:1）、`accent-ink/accent`（5.74:1）、`accent/bg`（5.01:1）、`accent/surface`（5.54:1）、`accent-ink/navy`（17.18:1）、`coral/navy`（5.45:1）。

## Typography

- **Display**：`'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif` —— 用于 `Fresh right now` 主标、深夜横幅标题与详情页菜名（字重 700–800，字距 `-0.03em`）。
- **Body**：`'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif` —— 用于配送地址、分类胶囊、菜品卡厨房名、详情描述与底部操作栏（基础字号 `14px`，行高 `1.45`）。
- **Mono / Numerals**：`'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace` —— 配合 `font-variant-numeric: tabular-nums` 渲染金额（`₩`）、倒计时（`01:48:24`）、卡路里（`620 kcal`）与评分，杜绝滚变抖动。

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing |
|------|--------|--------|------|-------------|----------------|
| micro | Inter | 600 | 11px | 1.25 | 0.04em |
| caption | Inter | 500 | 12px | 1.4 | 0px |
| body | Inter | 400–500 | 13–14px | 1.45–1.5 | 0px |
| card-title | Plus Jakarta Sans | 700 | 13.5px | 1.25 | -0.015em |
| promo-title | Plus Jakarta Sans | 700 | 21px | 1.12 | -0.025em |
| detail-title | Plus Jakarta Sans | 800 | 24px | 1.12 | -0.03em |
| hero-title | Plus Jakarta Sans | 800 | 26px | 1.08 | -0.035em |

## Spacing & Layout

- 遵循 **4px 基础栅格**，屏内左右安全边距 `16px`，卡片网格间距 `10px`，釉白餐品卡圆角 `22px`（`lg`），外层手机框圆角 `44px`（`xl`），所有主操作按钮与导航底栏统一为全胶囊（`full`）。
- **桌面演示舞台（`1280×720` / `1440×900`）**：满屏青瓷雾绿对角渐变中居中放置一台 `328×684px` 深靛黑边框设备模型，清晰展示移动端完整点餐闭环与灵动岛触手物理交互。
- **移动端原生全屏（`≤ 520px`）**：隐藏外层设备边框、阴影与模拟状态栏时间信号，屏幕内容无缝铺满视口并保留 `16px` 边距，所有可点击按钮与胶囊满足 `44×44px` 最小触控热区。

## Components

1. **Dynamic Island 与 Live Activity 实时活动胶囊**：常态为 `102×28px` 深靛黑胶囊；加购完成后通过 `clip-path` 与缩放平滑展开为全宽实时订单条，左侧展示迷你餐碗缩略图与 `In your bag · courier on standby` / 菜名数量，右侧呈现亮珊瑚金额与件数。
2. **3D 珊瑚章鱼触手（SVG 多层高光与吸盘）**：采用多段渐变模拟圆柱高光、暖珊瑚中调与暗陶土底影，沿三次贝塞尔曲线动态排布 7 枚珠白吸盘与投影，按交互物理驱动伸出、卷绕、回缩。
3. **深夜限定深靛横幅**：深靛黑至暗李紫柔和渐变底，左上轻量 `LATE NIGHT` 标签，实时倒计时 `ends in 01:48:24`（`tabular-nums`），右侧斜置高光炸鸡瓷盘矢量插画。
4. **釉白餐品双列网格卡**：左上心形收藏按钮（独立事件不误触详情）、右上送达时长、居中多层矢量餐品图与柔影盘托，底部左为菜名与厨房副标，右为评分星标与数值。
5. **共享元素详情弹层（Detail Sheet）**：点击任一餐品卡通过 WAAPI FLIP 展开，包含居中餐碗台座、评分/耗时/距离/热量元数据丸、两行菜品描述、4 档辣椒 `HEAT` 切换、带深靛滑块的 `Regular / Large` 规格分段器、数量步进器及嵌入深陶红价格丸的 `Add to bag` 主胶囊。
6. **悬浮深靛胶囊底栏**：底部居中浮起的全胶囊导航条，当前页 `Home` 以亮暖白内胶囊包裹，右侧放置 `Search`、`Bag`（带珊瑚计数角标）与 `Account` 线性图标按钮。

## Motion Thesis

- **Focal Moment（主角时刻）**：点击 `Add to bag` 时，3D 珊瑚章鱼触手自灵动岛蜿蜒探出、珠白吸盘卷住居中餐碗并瞬间将其拽入灵动岛，随后详情页收起、灵动岛展开为 Live Activity 实时订单条并点亮底栏购物车角标。
- **Continuity（状态连续性）**：首页餐品卡至详情弹层采用 WAAPI FLIP（`clip-path` 圆角展开 + 餐碗共享飞行）；切换 `Large` 规格或增减数量时，餐碗等比微放大，`kcal` 与 `₩` 价格经 `rAF` 连续滚变。
- **Feedback（即时触感）**：下拉刷新支持真实指针拖拽阻尼位移，触手同步自灵动岛探出扒住画布并拉出放射状纸面张力褶皱；越过阈值松手后触手弹回、褶皱消散、顶部状态变为 `fresh just now` 并错峰弹出新一轮餐品卡。
- **Budget（性能与频率预算）**：全部交互动画基于 `performance.now()` / WAAPI 与合成属性（`transform`、`opacity`、`clip-path`），零布局属性过渡与无意义装饰循环；完整响应 `@media (prefers-reduced-motion: reduce)`。

## Do's and Don'ts

- **Do**：严格区分高对比深陶红 `accent`（用于可读文字与价格丸）和明润 `coral`（仅用于 3D 触手与深靛底高亮读数）。
- **Do**：所有金额、热量、评分与倒计时使用 `tabular-nums`；所有交互图标统一使用细线 SVG；隐藏浮层保持 `aria-hidden="true"`。
- **Don't**：禁止使用紫粉霓虹渐变、Emoji 充当 UI 图标、裸原生浏览器聚焦框、卡片多层嵌套或 `ease-in` 缓动。
- **Don't**：禁止在静态列表上堆叠过多高饱和红色按钮；把深陶红视觉重心集中于 `now`、`fresh just now`、价格丸与灵动岛触手。
