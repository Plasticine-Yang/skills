# 界面模式、三维拨盘与精选起始词典

界面模式定审美方向，三维拨盘调量化参数，两者正交组合后写入 `DESIGN.md`。

## 1. 三大界面模式（Surface Modes）

| 模式 | 适用产品 | 默认拨盘区间（V / M / D） | 核心审美准则 |
| --- | --- | --- | --- |
| `persuade` 营销展示 | 官网、产品着陆页、发布页、作品集 | `variance: 6–9` / `motion: 5–8` / `density: 2–4` | 强视觉主张与记忆点；主标题用流体排版 `clamp(2.75rem, 6.5vw, 6.5rem)`、紧凑行高 `0.95–1.05`；允许首屏轻量氛围光影或精心编排的一次入场。 |
| `operate` 工具后台 | SaaS 控制台、数据分析、编辑器、内部系统 | `variance: 2–4` / `motion: 1–3` / `density: 7–9` | 清晰、稳定、熟悉感优先；工具界面的塑料味不是平淡而是“无意义的怪异”。优先单字体家族与固定 `rem` 字阶（不用 `clamp()` 流体大字）、精确对齐、`tabular-nums` 与骨架屏加载；弹窗（Modal）作为最后手段，优先内联或渐进展开，禁用重型光影与入场编排。 |
| `read` 阅读文档 | 博客、文档站、技术报告、知识库 | `variance: 3–5` / `motion: 1–2` / `density: 4–6` | 排版节奏至上；正文行宽控制在 `60–75ch`，行高不小于 `1.6`；用标题阶梯、留白与细分割线组织内容，而非把每段文章装进阴影卡片。 |

## 2. 三维设计拨盘（1–10）

### `variance`（构图张力）
- **1–3 规整稳健**：对称栅格、常规 12 列/侧栏布局、可预测信息流。
- **4–7 平衡现代**：清晰主次对比、局部 Bento 分块、适度留白节奏变化。
- **8–10 大胆非对称**：编辑部跨栏排版、超大 Display 标题、强比例反差（仅推荐 `persuade` 或高表达场景）。

### `motion`（动效强度 → 兑现见 [动效编排](motion-choreography.md)）
- **1–3 克制触感**（默认开启基础微反馈）：按钮按压 `scale(0.97)`、弹层原点展开、控件状态过渡（`120–180ms`），零首屏入场编排。
- **4–7 标准节奏**：含 `1–3` 基线 + 单次首屏错峰入场 + 状态连续性过渡（`180–280ms`）；声明却零动效视为未达标。
- **8–10 强编排表现**：含 `4–7` 基线 + `animation-timeline: view()`、View Transitions 或非重绘指针物理，严格守住 `prefers-reduced-motion`。

### `density`（信息密度 → 自动决定 `--pd-space-*` 阶梯）
- **1–3 宽裕（Spacious）**：基础单位 `8px`，区块间距 `48–96px`，卡片内边距 `24–32px`。
- **4–6 标准（Standard）**：基础单位 `6px`，区块间距 `32–64px`，卡片内边距 `16–24px`。
- **7–10 紧凑（Dense）**：基础单位 `4px`，区块间距 `16–32px`，行高紧凑、表格行高 `36–44px`、内边距 `12–16px`。

## 3. 精选 OKLCH 起始色板（反同质化校准）

下表仅作为起始校准点，而非固定皮肤。优先按真实使用环境（日间/暗室/终端场景）与产品材质微调色相 `H` 和明度，输入框与凹陷轨道搭配 `surface-recessed`，主强调色面积严格克制在视口 `5%–10%` 以内，避免在 `persuade` 展示页反射性滑入“暖米白底 + 陶土红”的新一代 AI 模板：

| 调性预设 | 适配模式 | Light (`bg` / `surface` / `ink` / `accent`) | Dark (`bg` / `surface` / `ink` / `accent`) |
| --- | --- | --- | --- |
| **Precision Slate**（冷静工程） | `operate` | `oklch(0.985 0.004 240)` / `oklch(0.96 0.006 240)` / `oklch(0.18 0.015 240)` / `oklch(0.54 0.16 250)` | `oklch(0.16 0.012 245)` / `oklch(0.2 0.014 245)` / `oklch(0.95 0.006 245)` / `oklch(0.68 0.15 250)` |
| **Editorial Paper**（冷静纸感编辑） | `read` | `oklch(0.985 0.004 245)` / `oklch(0.955 0.006 245)` / `oklch(0.19 0.012 245)` / `oklch(0.46 0.13 245)` | `oklch(0.16 0.008 245)` / `oklch(0.205 0.01 245)` / `oklch(0.94 0.006 245)` / `oklch(0.72 0.12 245)` |
| **Obsidian Signal**（暗夜展台） | `persuade` | `oklch(0.985 0.003 260)` / `oklch(0.955 0.005 260)` / `oklch(0.15 0.01 260)` / `oklch(0.49 0.135 165)` | `oklch(0.13 0.008 260)` / `oklch(0.18 0.01 260)` / `oklch(0.96 0.004 260)` / `oklch(0.76 0.15 165)` |
| **Warm Terracotta**（温润消费） | `persuade` / `read` | `oklch(0.985 0.009 70)` / `oklch(0.955 0.014 68)` / `oklch(0.22 0.02 45)` / `oklch(0.56 0.16 38)` | `oklch(0.17 0.014 45)` / `oklch(0.22 0.016 45)` / `oklch(0.94 0.01 70)` / `oklch(0.71 0.15 44)` |
| **Botanical Utility**（清爽医疗/效率） | `operate` / `read` | `oklch(0.985 0.005 150)` / `oklch(0.955 0.009 150)` / `oklch(0.2 0.018 160)` / `oklch(0.5 0.12 160)` | `oklch(0.16 0.012 160)` / `oklch(0.2 0.015 160)` / `oklch(0.94 0.008 150)` / `oklch(0.7 0.12 160)` |

### 高性格材质原型轴（反均质化参考）

确定三大界面模式后，可按产品真实气质挑选一条材质轴并写入 `DESIGN.md` 正文：
- **工业硬件（`operate`）**：哑光工程灰 + `1px` 接缝线 + 单信号橙触发键 + 凹陷输入槽。
- **热敏单据（`read`）**：零色相纸底 + `1px dashed` 撕纸虚线 + 等宽账单列对齐。
- **清水混凝土（`read` / `persuade`）**：冷暖水泥灰阶 + 锐利直角 + 大面积留白与细标尺刻度。
- **社论印刷（`read` / `persuade`）**：温润纸白 + 衬线展示标题 + 细分割线与清晰栏宽秩序。

## 4. 精选字体配对（含中文 CJK 回退）

中英混排页面必须显式声明 CJK 回退字体，避免系统回落到粗糙宋体或默认字体。注意区分模式：`operate` / `read` 可优先选用稳健单字体家族与工程无衬线；`persuade` 展示页若需求未指定，应警惕反射性默认 `Inter` / `Space Grotesk` / `Plus Jakarta Sans` / `Fraunces` 作为展示主字体，按产品真实气质挑选有辨识度的字族：

| 风格 | Display 标题 | Body 正文 | Mono 等宽 | 适配模式 |
| --- | --- | --- | --- | --- |
| 现代几何工程 | `'IBM Plex Sans', 'PingFang SC', 'Noto Sans SC', sans-serif` | `'IBM Plex Sans', 'PingFang SC', 'Noto Sans SC', sans-serif` | `'IBM Plex Mono', ui-monospace, monospace` | `operate` |
| 社论人文质感 | `'Newsreader', 'Songti SC', 'Noto Serif SC', serif` | `'Source Sans 3', 'PingFang SC', 'Noto Sans SC', sans-serif` | `'IBM Plex Mono', ui-monospace, monospace` | `read` |
| 鲜明展示表现 | `'Bricolage Grotesque', 'PingFang SC', 'Noto Sans SC', sans-serif` | `'Instrument Sans', 'PingFang SC', 'Noto Sans SC', sans-serif` | `'JetBrains Mono', ui-monospace, monospace` | `persuade` |
| 零外链原生极速 | `system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif` | `system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif` | `ui-monospace, SFMono-Regular, Menlo, monospace` | `operate` / 内网系统 |

## 5. 数据可视化选型速查

- **对比类目**：优先水平条形图（长标签不旋转）或竖直柱状图。
- **时间趋势**：折线图或面积图（系列数 ≤ 4；数据点多时关掉全量圆点）。
- **占比构成**：类别 ≤ 5 用堆叠条形图或环形图，超过 5 类改用排序条形图。
- **硬规则**：绝不单靠颜色传递含义（必须配合图例、直接数值标注或图形差异）；数字列统一开启 `font-variant-numeric: tabular-nums`。
