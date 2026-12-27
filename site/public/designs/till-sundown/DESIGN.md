---
schema: plasticine-design/v1
name: "Till Sundown"
mode: read
dials:
  variance: 6
  motion: 4
  density: 4
colors:
  bg: "oklch(0.871 0.012 84.6)"
  surface: "oklch(0.971 0.010 81.8)"
  surface-raised: "oklch(0.982 0.010 87.5)"
  surface-recessed: "oklch(0.922 0.015 77.1)"
  border: "oklch(0.833 0.008 82.0)"
  ink: "oklch(0.240 0.015 60.0)"
  ink-muted: "oklch(0.455 0.018 65.0)"
  accent: "oklch(0.535 0.135 48.0)"
  accent-ink: "oklch(0.985 0.008 82.0)"
  danger: "oklch(0.505 0.160 28.0)"
  success: "oklch(0.480 0.115 152.0)"
  apricot: "oklch(0.713 0.071 54.7)"
  dune: "oklch(0.901 0.014 74.4)"
dark:
  bg: "oklch(0.138 0.011 251.7)"
  surface: "oklch(0.213 0.008 211.1)"
  surface-raised: "oklch(0.269 0.006 91.6)"
  surface-recessed: "oklch(0.159 0.009 264.3)"
  border: "oklch(0.365 0.012 65.0)"
  ink: "oklch(0.968 0.012 88.0)"
  ink-muted: "oklch(0.735 0.016 78.0)"
  accent: "oklch(0.745 0.110 54.0)"
  accent-ink: "oklch(0.180 0.014 55.0)"
  danger: "oklch(0.695 0.140 28.0)"
  success: "oklch(0.720 0.130 154.0)"
  apricot: "oklch(0.713 0.071 54.7)"
  dune: "oklch(0.305 0.025 58.0)"
typography:
  display: "'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "14px"
  line-height: 1.55
radius:
  sm: "10px"
  md: "16px"
  lg: "24px"
  full: "9999px"
motion:
  fast: "160ms"
  base: "320ms"
  exit: "180ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: tactile-workspace
  theme: dual
  summary: "雾面信纸与沙丘黄昏慢邮台：昼夜海湾日落场景、磨砂导航与写信明信片、雨滴与雾气擦拭环境开关。"
  tagline: "Slow-post stationery desk set over misty dunes and twilight water with ambient glass-wipe, rain, and dusk toggles."
  fonts: "Plus Jakarta Sans / Inter"
  swatches: ["#f9f5ee", "#d8d4cc", "#c69778", "#272623", "#151a1b"]
---

# Till Sundown

> Frosted stationery resting above quiet dunes and drifting dusk light — a slow-post desk built for unhurried letters, rain sounds, and fading sun.

## Visual North Star

- **产品定位与受众**：面向喜欢慢节奏书信、数字明信片与沉浸式写作氛围的个人创作者。界面故意剔除消息已读与急促红点，以「今天欠四张明信片」的温柔提醒与每日落日计时，把沟通重新放回纸张的节奏。
- **材质隐喻与标志性母题**：厚磅棉质信纸（`#f9f5ee`）与带微粒雾气的毛玻璃（Frosted Glass）。标志性母题为「纯 CSS+SVG 绘成的海湾沙丘昼/暮氛围背景」+「三枚实体拨动开关（擦拭雾气、下起细雨、入暮黄昏）」，让界面本身随光线与天气呼吸。
- **单一视觉锚点**：右侧信纸主卡内的复古港湾明信片插画（在 `Today` 视图作为封面故事卡，在 `To write` 视图化身为左图右文的实体明信片书写面），其暖白底色与窗外渐暗的天色形成诗意对比。
- **色彩与层次分工**：温润奶油纸白（昼）或深岩灰墨（暮）承托 90% 文本与留白；暖陶杏色（`accent` / `apricot`）仅用于本周写作圆点热度、倒计时弧线与开启态开关，绝不破坏静谧氛围。

## Colors

| Token | Light（Misty Noon） | Dark（Sundown Dusk） | Role |
|-------|---------------------|----------------------|------|
| `bg` | `oklch(0.871 0.012 84.6)` | `oklch(0.138 0.011 251.7)` | 远景沙丘与暮色天空基调 |
| `surface` | `oklch(0.971 0.010 81.8)` | `oklch(0.213 0.008 211.1)` | 主信纸卡片与磨砂侧栏基底 |
| `surface-raised` | `oklch(0.982 0.010 87.5)` | `oklch(0.269 0.006 91.6)` | 悬浮导航选中条、明信片白边与操作胶囊 |
| `surface-recessed` | `oklch(0.922 0.015 77.1)` | `oklch(0.159 0.009 264.3)` | 邮票槽、开关轨道与分割槽位 |
| `border` | `oklch(0.833 0.008 82.0)` | `oklch(0.365 0.012 65.0)` | 1px 温润纸边与玻璃高光描边 |
| `ink` | `oklch(0.240 0.015 60.0)` | `oklch(0.968 0.012 88.0)` | 信纸标题、正文与收件人姓名 |
| `ink-muted` | `oklch(0.455 0.018 65.0)` | `oklch(0.735 0.016 78.0)` | 等待天数、副标题、地址与次级文案 |
| `accent` | `oklch(0.535 0.135 48.0)` | `oklch(0.745 0.110 54.0)` | 陶杏主强调、开关开启态与高亮进度 |
| `accent-ink` | `oklch(0.985 0.008 82.0)` | `oklch(0.180 0.014 55.0)` | 强调态上的高对比文本 |
| `danger` | `oklch(0.505 0.160 28.0)` | `oklch(0.695 0.140 28.0)` | 撤回或废弃提示 |
| `success` | `oklch(0.480 0.115 152.0)` | `oklch(0.720 0.130 154.0)` | 投递成功与已抵达状态 |
| `apricot` | `oklch(0.713 0.071 54.7)` | `oklch(0.713 0.071 54.7)` | 黄昏落日圆盘、本周写作热力圆点 |
| `dune` | `oklch(0.901 0.014 74.4)` | `oklch(0.305 0.025 58.0)` | 沙丘中景层与温润卡片描边 |

双态所有必填对比度组合均已通过 WCAG AA：`ink/surface`（亮 13.5:1 / 暗 15.2:1）、`ink-muted/surface`（亮 6.7:1 / 暗 7.6:1）、`accent-ink/accent`（亮 5.1:1 / 暗 7.9:1）。

## Typography

- **Display**：`'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif` —— 用于 `Dear,` 品牌信头、主问候语（`You owe four postcards.`）与明信片标题。
- **Body**：`'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif` —— 用于信纸正文、收件人地址、导航标签与等待天数（基础字号 `14px`，行高 `1.55`）。
- **Mono / Numerals**：`'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace` —— 配合 `font-variant-numeric: tabular-nums` 渲染落日剩余分钟、字数与邮票面值。

## Spacing & Layout

- 遵循 **4px 基础栅格**，整个应用悬浮于 100% 满屏沙丘/海湾画布中央；左栏与右卡之间保留 `18px` 呼吸间距，大圆角 `24px`。
- **桌面慢邮台骨架（1280×720 满屏比例）**：
  - 左侧悬浮双卡片：上方为磨砂主导航卡（`Dear,` 标题 + `Today / To write / Answers / Sent` 4 项入口及待办计数）；下方为环境开关卡（`Wipe the glass`、`Let it rain`、`Till sundown`）。主导航左侧边缘外挂一枚柔和圆形落日倒计时徽章（`25 min`）。
  - 右侧宽大棉白信纸主卡（随视图平滑切换内容）：
    - `Today` 视图：主标题 + 左侧大号港湾插画卡（附 `Write to Maren` 白色胶囊）+ 右侧 3 张迷你待写明信片队列 + 底部 `Written this week` 圆形热度柱点图。
    - `To write` 视图：复古左图右文明信片书写面（可真实编辑正文 + 虚线邮票框）+ 底部三枚可点击贴上的邮票贴纸 + `Send it` 投递按钮。
    - `Answers` / `Sent` 视图：极简信件摘录列表与寄出抵达记录，保留宽裕的留白与单行节奏。

## Components

1. **昼夜氛围背景层（纯 CSS + SVG）**：多层叠加的沙丘曲线、海湾倒影、远山轮廓与可缓慢移动的落日太阳圆盘；切换 `Till sundown` 时，天空从暖雾米白渐变为深暮蓝灰与暖橙地平线，太阳低垂并点亮细腻星光。
2. **三枚环境控制开关**：
   - `Wipe the glass`：切换全屏轻雾玻璃蒙版与清晰通透玻璃效果，并改变侧栏磨砂模糊层次。
   - `Let it rain`：在视口叠加轻柔斜向 SVG/CSS 雨丝与玻璃滑落水珠层，营造雨天写信氛围。
   - `Till sundown`：平滑切换暖昼雾面亮态与深暮暖橙暗态，并同步更新落日位置与左侧计时显示。
3. **明信片书写面与邮票贴纸**：点击任意邮票贴纸即以轻盈盖章动效落入明信片右上虚线框（支持更换 3 款原创几何插画邮票）；点击 `Send it` 盖上邮戳、移入 `Sent` 列表、更新左侧计数并弹出温和投递提示。
4. **本周写作热度点阵**：7 枚水平基准线上的圆点，半径与暖色深度对应每日写作分钟数（`Mo`–`Su`），当天高亮为深陶杏色。

## Motion Thesis

- **主角时刻**：`Till sundown` 以 `520ms` 连续透明度叠化将全屏沙丘海湾、落日圆盘、星光与磨砂信纸从暖雾昼态渐染为深暮暖橙夜空；同时配合 `Wipe the glass` 雾气擦除高光与 `Let it rain` 斜向雨丝及玻璃水滴滑落。
- **状态连续性**：从 `Today` 点击 `Write to Maren` 时，左侧港湾插画通过 FLIP 共享元素飞入明信片书写面；左侧导航使用共享滑动药丸指示条平滑位移；点击 `Send it` 后明信片盖戳轻滑送出并切入 `Sent` 列表。
- **即时触感**：三枚环境开关滑块、邮票贴纸（`cubic-bezier(0.34, 1.18, 0.64, 1)` 弹簧盖章贴附右上角虚线框）、操作胶囊与投递潮汐 Toast 均仅驱动 `transform`、`opacity` 与色阶变化，隔离 `@media (hover: hover)` 悬停反馈。
- **频率预算与降级**：雨丝与玻璃水滴仅在 `Let it rain` 开启时渲染运动，默认阅读首帧保持宁静零循环；完整配备 `@media (prefers-reduced-motion: reduce)` 关闭持续雨幕与位移动效。

## Do's & Don'ts

- **Do**：保留足够的信纸内部留白与轻盈字重；所有插画与风景全部用细腻分层 SVG 与 CSS 渐变构建，零外链图片依赖。
- **Do**：让三个环境开关真正改变画面气氛，确保昼夜双态文字都清晰易读。
- **Don't**：禁止使用急促的红点提示、高饱和霓虹色、Emoji 图标、裸原生表单控件或 `ease-in` 缓动。
- **Don't**：禁止在阅读与书写区塞入多余统计卡片或复杂筛选器，保持一封明信片的宁静比例。
