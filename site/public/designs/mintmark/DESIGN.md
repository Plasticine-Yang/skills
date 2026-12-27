---
schema: plasticine-design/v1
name: "Mintmark"
mode: operate
dials:
  variance: 5
  motion: 6
  density: 7
colors:
  bg: "oklch(0.904 0.007 53.4)"
  surface: "oklch(0.994 0.001 106.4)"
  surface-raised: "oklch(0.960 0.006 59.7)"
  surface-recessed: "oklch(0.934 0.003 84.6)"
  border: "oklch(0.884 0.005 67.8)"
  ink: "oklch(0.200 0.000 89.9)"
  ink-muted: "oklch(0.457 0.000 89.9)"
  accent: "oklch(0.545 0.195 34.5)"
  accent-ink: "oklch(0.994 0.001 106.4)"
  danger: "oklch(0.510 0.185 27.0)"
  success: "oklch(0.495 0.130 156.0)"
  vermilion: "oklch(0.655 0.202 34.7)"
  obsidian: "oklch(0.140 0.000 89.9)"
typography:
  display: "'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "14px"
  line-height: 1.45
radius:
  sm: "10px"
  md: "16px"
  lg: "24px"
  full: "9999px"
motion:
  fast: "140ms"
  base: "240ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: tactile-workspace
  theme: light
  summary: "纸白 Bento 财务中枢与朱砂橙主强调：顶部语音/自然语言实时问答流、深色圆形效率仪表、利润漏斗图与情绪自检。"
  tagline: "Paper-white bento finance desk with vermilion accents, live voice query drawer, dark radial gauge, and profit funnel."
  fonts: "Plus Jakarta Sans / Inter"
  swatches: ["#fdfdfc", "#e3dedb", "#f2532c", "#161616", "#f2eeea"]
---

# Mintmark

> A calm paper-white financial control desk punctuated by a single vermilion signal, an obsidian radial gauge, and a conversational natural-language ledger bar.

## Visual North Star

- **产品定位与受众**：面向初创财务负责人、工作室主理人与小团队现金流操作者的桌面端财务中枢。以干净克制的纸白 Bento 卡片承载高密度账户、发薪节奏、现金跑道与收支明细，同时在顶部引入即时可交互的自然语言与语音问答条，让复杂财务查询缩短到一句话。
- **材质隐喻与标志性母题**：温润暖灰卡纸底座（`#e3dedb`）上平铺极净棉白圆角卡片（`#fdfdfc`），表面通过微弱明度差与 1px 暖灰发丝分割建立层级，不使用厚重投影。标志性母题为「朱砂橙单点锚定（`*` 星标、核心 CTA 与漏斗底部净利核）+ 一枚深曜石圆形仪表盘的反差压舱」。
- **单一视觉锚点**：顶部右侧超大字号问答标题 `Hey, need a number?` 及其朱砂橙星号提示符，紧接下方可切换聆听声波、输入提问与展开 AI 跑道预测卡片的实时查询区；中下区由深色圆形 `Growth rate` 仪表与朱砂橙同心 `Profit funnel` 构成视觉对角平衡。
- **色彩与层次分工**：大面积保持极净纸白与暖灰中性基底；朱砂橙（`accent` / `vermilion`）严格保留给主操作按钮（`Show my tasks`）、激活的账户标点、漏斗核心圆盘、发薪点阵与折线趋势；深曜石（`obsidian`）仅用于品牌圆章、主切换开关与圆形增长仪表，制造果断的黑白橙三角秩序。

## Colors

| Token | Value | Role |
|-------|-------|------|
| `bg` | `oklch(0.904 0.007 53.4)` | 全局暖灰卡纸外框底色 |
| `surface` | `oklch(0.994 0.001 106.4)` | 主 Bento 白色圆角卡片与顶栏表面 |
| `surface-raised` | `oklch(0.960 0.006 59.7)` | 凹槽内次级浅暖卡、徽章底与默认胶囊 |
| `surface-recessed` | `oklch(0.934 0.003 84.6)` | 搜索条、标签过滤槽与进度轨道 |
| `border` | `oklch(0.884 0.005 67.8)` | 1px 暖灰发丝分隔与卡片描边 |
| `ink` | `oklch(0.200 0.000 89.9)` | 主标题、核心金额读数与正文 |
| `ink-muted` | `oklch(0.457 0.000 89.9)` | 辅标签、时间、坐标刻度与次级说明 |
| `accent` | `oklch(0.545 0.195 34.5)` | 实心按钮、文字链接等需满足 WCAG AA 的深朱砂强调色 |
| `accent-ink` | `oklch(0.994 0.001 106.4)` | 强调色实心按钮上的高对比棉白文字与图标 |
| `danger` | `oklch(0.510 0.185 27.0)` | 异常预警与高风险提示 |
| `success` | `oklch(0.495 0.130 156.0)` | 账户正常态与正向现金流标签 |
| `vermilion` | `oklch(0.655 0.202 34.7)` | 纯视觉图标点缀、折线趋势、点阵圆点与漏斗渐变核心 |
| `obsidian` | `oklch(0.140 0.000 89.9)` | 品牌圆徽、深色圆形增长仪表与主切换按钮 |

核心对比度均满足 WCAG AA：`ink/bg`（12.4:1）、`ink/surface`（16.9:1）、`ink-muted/bg`（5.3:1）、`ink-muted/surface`（7.2:1）、`accent-ink/accent`（4.65:1）。

## Typography

- **Display**：`'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif` —— 用于顶部问答主标、金额大数字、跑道月数与卡片标题（字重 600–700，字距 `-0.03em`）。
- **Body**：`'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif` —— 用于标签、筛选胶囊、活动条目与问答解析段落（基础字号 `14px`，行高 `1.45`）。
- **Mono / Numerals**：`'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace` —— 配合 `font-variant-numeric: tabular-nums` 用于金额、倒计时、点阵周期与漏斗层级数值，避免状态切换产生横向跳动。

## Spacing & Layout

- 采用 **4px 基础栅格**，卡片间距 `12px`，卡片内边距 `16px–18px`，外层舞台圆角 `24px`。
- **桌面工作台骨架（1280×720 满屏比例）**：
  - 顶部双层控制带：第一行左为品牌圆章（`m.`）与工作台标题，右为新增、主题/状态图标、通知角标、负责人头像与 `Search or jump to...`（`⌘K`）搜索框；第二行左为日历徽章（`19 Sat, December`）与朱砂橙主胶囊 `Show my tasks`，右为 `Hey, need a number? *` 问答标题、动态占位输入/声波条与圆形麦克风按钮。
  - 中部核心网格（4 列不等宽）：左为竖向 `ACCOUNTS` 切换轨 + `MINT` 账户主卡（`Receive / Send` 双态切换与月费限额）；中左为上下双卡 `Total income` 与 `Total paid`；中右为圆形 `System lock` 与深曜石圆形 `Growth rate` 效率仪表；右为 `11 days` 发薪点阵倒计时 + `Compare` 年度双柱卡，其下跨两列放置 `Main holdings` 对比折线图。
  - 底部三列分析区：左为同心圆 `Profit funnel`（净利漏斗）；中为 `Cash activity`（搜索 + 标签胶囊 + 柱状节拍图 + 业务计划列表 + `Two-step payouts` 开关）；右为 `Pulse check`（可交互五档极简表情自检卡）。

## Components

1. **顶部自然语言与语音问答条**：支持点击麦克风切换声波聆听态、快捷提问胶囊或直接输入；提交后在顶部标题下方平滑展开棉白浮层 AI 回答卡片（`RUNWAY CHECK`），呈现现金跑道月数 `14.6 mo`、依据摘要、`Pin to board` 与 `Ask a follow-up` 动作。
2. **竖向账户切轨与 `MINT` 操作卡**：左侧竖排彩色圆标（`O / T / R`）切换主账户并联动尾号与余额；内嵌 `Receive / Send` 黑白分段开关及底部月费限额快捷入口。
3. **深色圆形 `Growth rate` 仪表**：全屏唯一的深曜石圆形反差卡，外环 240° 朱砂橙弧线随数据更新，中央大号百分比数字清晰聚焦。
4. **同心圆 `Profit funnel`**：四层从淡桃暖粉过渡至纯朱砂橙的底部对齐同心圆，直观呈现营收、毛利、税前与净利（`$148.2K → $38.9K`）逐级收敛比例，并支持年份切换。
5. **发薪点阵倒计时与 `Two-step payouts` 开关**：用 20 枚圆点矩阵表达发薪周期进度；`Cash activity` 内的 `Hold to enable` / 开关按钮点击即可在安全确认态与已启用态之间平滑切换并触发顶部底部反馈。
6. **任务抽屉与情绪自检卡**：点击 `Show my tasks` 展开简洁任务清单可实时勾选完成状态并更新角标计数；右下 `Pulse check` 点击五档极简 SVG 笑脸即实时重绘中央大号表情曲线与选中提示文案。

## Motion Thesis

- **主角时刻**：以顶部语音/自然语言问答的实时多柱 SVG 声波、逐字流式输入 `"How much runway do we have?"`，到 `RUNWAY CHECK` 浮层从触发原点平滑展开（伴随迷你跑道柱图错峰生长与 `14.6 mo` 数值滚变）构成核心交互焦点。
- **状态连续性**：切换 `O / T / R` 账户时，收入、支出、月费与 `Growth rate` 圆环弧线、同心 `Profit funnel` 漏斗层级通过 `rAF` 连续插值与微缩放联动过渡，避免硬切跳变；`RUNWAY CHECK` 与任务抽屉统一沿触发原点缩放显隐。
- **即时触感**：`Two-step payouts` 开关、账户圆标、情绪自检五档笑脸与主操作按钮均配备 `:active` 按压缩放、`cubic-bezier(0.34, 1.18, 0.64, 1)` 轻落位弹簧选中与底部 Toast 弹入反馈，并隔离 `@media (hover: hover)` 悬停位移。
- **频率预算与降级**：多柱 SVG 声波仅在主动聆听态下通过 `rAF` 驱动，静态读数保持完全静止；所有过渡仅使用 `transform`、`opacity`、`stroke-dasharray` 与色阶变化，完整声明 `@media (prefers-reduced-motion: reduce)` 降级。

## Do's & Don'ts

- **Do**：金额、倒计时与百分比统一使用 `tabular-nums`；所有图标采用同粗细线性 SVG；大面积保留纸白呼吸感，仅用朱砂橙标示核心焦点。
- **Do**：保证实心按钮上的文字使用满足 AA 的深朱砂 `accent` 背景，而非直接把小白字叠在高明度亮橙上。
- **Don't**：禁止使用紫蓝科技渐变、霓虹外发光、Emoji 表情符号、裸原生表单控件、`ease-in` 缓动或卡片套嵌多层重阴影。
- **Don't**：禁止在卡片内同时摆放多个高饱和橙色按钮；每张 Bento 卡片最多保留一个主视觉焦点。
