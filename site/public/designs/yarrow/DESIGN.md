---
schema: plasticine-design/v1
name: "Yarrow"
mode: operate
dials:
  variance: 4
  motion: 6
  density: 7
colors:
  bg: "oklch(0.851 0.021 131.5)"
  surface: "oklch(0.994 0.001 106.4)"
  surface-raised: "oklch(0.943 0.007 124.5)"
  surface-recessed: "oklch(0.954 0.009 128.6)"
  border: "oklch(0.878 0.015 130.0)"
  ink: "oklch(0.240 0.036 158.0)"
  ink-muted: "oklch(0.450 0.028 152.0)"
  accent: "oklch(0.316 0.045 160.5)"
  accent-ink: "oklch(0.971 0.015 119.1)"
  danger: "oklch(0.515 0.175 26.0)"
  success: "oklch(0.475 0.125 148.0)"
  sprout: "oklch(0.849 0.187 127.2)"
  sprout-ink: "oklch(0.215 0.038 158.0)"
  forest-raised: "oklch(0.365 0.047 158.2)"
  sprout-soft: "oklch(0.971 0.015 119.1)"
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
  summary: "森林墨绿与嫩芽青柠医疗预约台：半圆盘体征仪、网格/列表指标切换、医生轮换与滑动确认预约。"
  tagline: "Forest-green and sprout-lime health workbench with radial weight dial, vitals grid-list toggle, and slide-to-book panel."
  fonts: "Plus Jakarta Sans / Inter"
  swatches: ["#1b392a", "#ace34b", "#f4f7ec", "#c9d1c3", "#fdfdfc"]
---

# Yarrow

> Deep botanical forest green framing crisp white clinical cards, lit by fresh sprout-lime dials and a tactile slide-to-book rail.

## Visual North Star

- **产品定位与受众**：面向关注日常体征监测、用药打卡与专科门诊预约的现代健康管理桌面台。通过深沉稳重的森林墨绿左右护栏包裹洁白清爽的病历中枢，消除传统医疗系统的冰冷焦虑感，赋予健康数据植物般的生机与信任。
- **材质隐喻与标志性母题**：药草标本纸与深绿亚麻封壳（Botanical Linen & Apothecary Paper）。标志性母题为「左右深绿锚柱（左窄图标轨 + 右 `Book a visit` 预约台）」夹持柔白居中主区，以及一抹高识别度的嫩芽青柠（`#ace34b`）用于当前日期、体征波形、用药完成标与底部滑动预约轨。
- **单一视觉锚点**：中下区 `Weight balance` 刻度半圆盘仪表与右侧 `Book a visit` 深绿预约板内的 `Slide to book` 嫩芽青柠滑轨，共同构建「读数洞察 → 一键预约」的清晰动线。
- **色彩与层次分工**：柔白与极浅鼠尾草白承担主区读数背景；森林墨绿（`accent` / `forest-raised`）收拢导航与预约决策流；嫩芽青柠（`sprout`）始终搭配深墨绿文字（`sprout-ink`），对比度远高于 WCAG AA，既清新明快又极其易读。

## Colors

| Token | Value | Role |
|-------|-------|------|
| `bg` | `oklch(0.851 0.021 131.5)` | 外围柔灰鼠尾草衬底 |
| `surface` | `oklch(0.994 0.001 106.4)` | 主区体征卡片与顶栏洁白表面 |
| `surface-raised` | `oklch(0.943 0.007 124.5)` | 主画布柔雾浅绿底板 |
| `surface-recessed` | `oklch(0.954 0.009 128.6)` | 搜索槽、用药未完成底与轻量分割 |
| `border` | `oklch(0.878 0.015 130.0)` | 1px 淡鼠尾草发丝描边 |
| `ink` | `oklch(0.240 0.036 158.0)` | 标题、体征主读数与正文 |
| `ink-muted` | `oklch(0.450 0.028 152.0)` | 单位、日期刻度、药量说明与副标 |
| `accent` | `oklch(0.316 0.045 160.5)` | 森林墨绿主结构强调（左轨、问候横幅与预约台） |
| `accent-ink` | `oklch(0.971 0.015 119.1)` | 森林绿表面上的柔白高对比文字 |
| `danger` | `oklch(0.515 0.175 26.0)` | 血糖越界点与异常提示 |
| `success` | `oklch(0.475 0.125 148.0)` | 正常区间与已完成打卡状态 |
| `sprout` | `oklch(0.849 0.187 127.2)` | 嫩芽青柠主高光（滑动预约轨、选中日期与波形） |
| `sprout-ink` | `oklch(0.215 0.038 158.0)` | 青柠色实心按钮与胶囊上的深墨绿文字（10.4:1） |
| `forest-raised` | `oklch(0.365 0.047 158.2)` | 深绿面板内的输入框、未选时段按钮与图标槽 |
| `sprout-soft` | `oklch(0.971 0.015 119.1)` | 已服用药卡片与状态浅底 |

核心对比度均远超 WCAG AA：`ink/surface`（14.4:1）、`ink/bg`（10.0:1）、`ink-muted/surface`（6.5:1）、`ink-muted/bg`（4.52:1）、`accent-ink/accent`（12.1:1）、`sprout-ink/sprout`（10.4:1）。

## Typography

- **Display**：`'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif` —— 用于问候语、心率/睡眠/血糖/体重主数值与预约标题（字重 600–700，字距 `-0.03em`）。
- **Body**：`'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif` —— 用于导航提示、药单说明、日历日期与按钮文案（基础字号 `14px`，行高 `1.45`）。
- **Mono / Numerals**：`'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace` —— 配合 `font-variant-numeric: tabular-nums` 渲染体征数值、刻度标尺与预约时段。

## Spacing & Layout

- 遵循 **4px 基础栅格**，外层容器圆角 `24px`，左图标轨宽 `58px`，右预约板宽 `296px`，主区卡片间距 `12px`。
- **桌面工作台骨架（1280×720 满屏比例）**：
  - **左森林绿图标轨**：顶部青柠色花簇品牌标，中部 5 枚主导航图标（选中项为青柠圆角块配深绿图标），底部辅助图标。
  - **居中柔白病历主区**：
    - 顶栏：胶囊搜索框 + 日期徽章 + 通知铃铛 + 患者档案胶囊（`Milo Reyes · YW-20418`）。
    - 深绿问候横幅：`Good morning, Milo` 配手绘矢量蓍草（Yarrow）剪影点缀与五档线性表情状态自检。
    - `Recent tests` 指标区：右上配备网格 ↔ 列表视图切换按钮与 `Export` 青柠主胶囊；默认 2×2 卡片网格（`Heart rate` 平滑波形、`Sleep` 月度柱状、`Blood glucose` 范围散点、`Weight balance` 刻度半圆盘），切换列表态时平滑排为 4 条横向宽行条带。
    - `Medication` 底部用药栏：显示今日已服计数（`2 of 4 taken today`），4 张横向胶囊卡支持点击一键打卡切换完成态。
  - **右森林绿预约面板（`Book a visit`）**：搜索框 + 可左右箭头切换的医生卡（`Dr. Maya Nair` / `Dr. Owen Mensah` 与经验/评分胶囊）+ 交互式月历日期矩阵 + `Select time` 时段胶囊 + 底部嫩芽青柠 `Slide to book` 滑动确认轨（完成后平滑切换为已预约凭证卡片，支持一键返回重约）。

## Components

1. **体征网格 ↔ 列表双视图**：右上角分段图标按钮实时在 2×2 卡片视图与 4 行全宽条带视图间切换，数据与图形始终保持完整可读。
2. **`Weight balance` 半圆盘刻度仪表**：使用 SVG 弧线与旋转刻度针呈现体重读数（`68.4 kg`）与目标区间高亮绿色扇区，点击 `+ Log` 可微调演示数值并即时旋转表针。
3. **用药打卡条**：每张药卡点击即可在已服（浅青柠底 + 勾选圆标）与待服（白底 + 胶囊标）之间切换，并实时更新顶部 `X of 4 taken today` 环形进度。
4. **医生切换与月历时段选择器**：点击 `<` / `>` 切换医生姓名、科室与头像首字母色标；点击日历可预约日期与 `Select time` 胶囊同步更新底部预约摘要文案。
5. **`Slide to book` 滑动确认预约**：支持鼠标/指针拖拽或键盘触发；滑过 75% 阈值后右栏平滑展开带虚线撕边、日期大字与科室信息的白纸预约凭证卡，并绘制对勾描边动画，点击 `Done` 复位。

## Motion Thesis

- **主视觉形变**：4 张体征卡在 2×2 网格与单列列表间执行真正 FLIP 位移/缩放重排，基于 `getBoundingClientRect()` 首尾测量并配合 `cubic-bezier(0.22, 1, 0.36, 1)` 滑行归位，消除瞬间闪切。
- **弹性切换与滑入**：切换医生时资料卡执行轻盈的 `translateX` + `opacity` 滑切替换；日历日期与时段胶囊选中态采用 `spring`（`cubic-bezier(0.34, 1.18, 0.64, 1)`）克制微弹落位。
- **连续数值与仪表扫动**：心率与体重读数通过 `rAF` 同步平滑滚变，`Weight balance` 半圆盘指针旋转与嫩芽青柠进度弧描边同频扫动（`420ms`），呈现连贯精密的临床仪器触感。
- **物理确认与凭证绘制**：实体 `Slide to book` 手柄支持拖拽实时跟随与青柠/森林绿填充推进，未满 75% 阈值弹簧回弹，达标吸合后平滑形变切入 `CONFIRMED` 凭证卡并播放 SVG 对勾描边动画（`stroke-dashoffset`）。

## Do's & Don'ts

- **Do**：嫩芽青柠色背景上一律搭配深森林墨绿 `accent-ink` 文字与图标，保证高对比与清脆视觉感；所有体征数值使用 `tabular-nums`。
- **Do**：用细腻的线性 SVG 绘制所有医疗图标、蓍草植物剪影与表情自检，保持圆润一致的 `1.75px` 描边。
- **Don't**：禁止使用纯白文字直接放在青柠色按钮上；禁止使用刺眼医疗蓝或警报红大面积铺底。
- **Don't**：禁止使用 Emoji、裸原生表单控件、`ease-in` 缓动或复杂多层嵌套阴影。
