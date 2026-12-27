# 动效编排与微交互手感（Motion Choreography）

静止不是默认安全选项。任何新建或修改 UI 的任务，均需按 `DESIGN.md` 的 `mode` 与 `dials.motion` 交付对应动效基线，让“克制”体现为精准反馈而非毫无响应的静态页面。

## 1. 编码前立项：Motion Thesis（4 行定调）

编写带交互或入场的 UI 前，先用 4 行定清本页动效命题（可写入 `DESIGN.md` 正文或当轮说明）：

1. **Focal Moment（主角时刻）**：全页唯一刻意编排的视觉时刻（`persuade` 且 `motion >= 4` 必填；`operate` / `read` 留空）。
2. **Continuity（状态连续性）**：需要用位移或共享指示条解释“从哪来到哪去”的弹层、Tab 或布局切换。
3. **Feedback（即时触感）**：需要立刻回应按压或状态切换的控件（按钮、开关、选卡、弹层、表单提交）。
4. **Budget（性能与频率预算）**：高频输入、快捷键切换与长列表滚动保持零阻塞；单页非交互首屏入场只编排一次。

## 2. 拨盘兑现矩阵（Motion Claimed, Motion Shown）

| `dials.motion` | 典型模式 | 必交付基线 | 边界约束 |
| --- | --- | --- | --- |
| `1–3` 克制触感 | 常规 `operate` / `read` | 按钮 `:active` 微按压（`scale(0.97)`）、弹层从 `scale(0.95)` 沿触发原点展开、控件状态过渡（`120–180ms ease-out`）、`@media (hover: hover)` 悬停隔离 | 零无故首屏入场编排、零循环装饰 |
| `4–6` 精致产品交互与空间连续性 | 高工艺 `operate` / 标准 `persuade` | 含 `1–3` 基线；主视图/卡片/布局切换严禁 `display: none` 瞬移硬切，改用 **FLIP 布局形变 / 共享元素飞行 / 原点展开** + **数值与 SVG 图形插值**（`persuade` 可加 1 处首屏错峰入场，`stagger 20–40ms` ≤ `400ms`） | `operate` 仍禁无故首屏装饰入场，预算全投入真实交互反馈；声明 `motion >= 4` 却零动效视为未达标 |
| `7–10` 强编排表现 | 高表达 `persuade` / 沉浸交互 | 含 `4–6` + 滚动驱动 `animation-timeline: view()`、View Transitions API、3D 翻面或非重绘指针物理（`useMotionValue` / `rAF`） | 禁 `useState` 驱动每帧重渲染；保持随时可交互 |

## 3. 时长刻度与曲线纪律

- **4 档时长**：
  - `100–150ms`：即时触感（按压、开关、Hover），消费 `--pd-motion-fast`。
  - `150–260ms`：常规状态与弹层展开，消费 `--pd-motion-base`。
  - `260–420ms`：抽屉、对话框与视图切换。
  - `450–700ms`：全页唯一主角入场编排。
- **进慢出快**：退场时长缩短至入场的 `60%–75%`，消费 `--pd-motion-exit`，关闭利落不拖泥带水。
- **曲线选择**：常规过渡用 `ease-out`（`cubic-bezier(0.22, 1, 0.36, 1)` 或 `0.16, 1, 0.3, 1`）；禁 `ease-in`。需要轻落位反馈时可配可选 `motion.spring` token（如 `cubic-bezier(0.34, 1.18, 0.64, 1)`，过冲 ≤ 25% 即 `y1/y2 ≤ 1.25`，禁夸张果冻回弹）。

## 4. 组件与高阶产品动效 5 大工艺配方

- **基础微交互**：按钮 `.btn:active { transform: scale(0.97); }`（过渡 `transform` / `background-color`，用 `--pd-motion-fast`）；弹层从 `scale(0.95)` + `opacity: 0` 绑定触发原点展开；优先可打断 CSS `transition` 或弹簧物理（如 `{ type: "spring", stiffness: 320, damping: 28 }`）；位移/阴影 `:hover` 包进 `@media (hover: hover) and (pointer: fine)`；仅动画化 `transform` / `opacity` / `clip-path`，SVG 变形设 `transform-box: fill-box; transform-origin: center;`。
- **高阶 5 大工艺**：
  1. **空间连续性（FLIP / View Transitions）**：`First(getBoundingClientRect) → Last(切 DOM/类) → Invert(反向 translate/scale/rotate) → Play(element.animate 回 none)`，或用 `document.startViewTransition()`，替代网格↔列表、叠卡↔平铺的硬切。
  2. **数值与 SVG 图形插值**：金额/读数用 `rAF` + `ease-out` 驱动 `tabular-nums` 连续滚变（`280–450ms`）；折线/面积/柱高/仪表弧用同点数顶点插值或 `stroke-dashoffset` 形变。
  3. **触感物理与弹簧分层**：按压/落位用临界阻尼或轻回弹（`y1/y2 ≤ 1.25`），滑动解锁/拖拽手柄释放后按阈值吸合或回弹。
  4. **材质与环境光连续过渡**：明暗切换、暗适应红光、磨砂/结霜冻结态用连续色阶或 `clip-path` / `opacity` 叠化（`320–500ms`）。
  5. **操作因果链**：悬停预反馈（`100ms`）→ 按压形变（`scale(0.97)`）→ 空间落地（`240–420ms`）→ 伴随反馈（Toast 滑入 / 列表首行错峰插入）。

## 5. 无障碍降级（必配）

所有含 `@keyframes` 或位移过渡的样式表必须附带 `@media (prefers-reduced-motion: reduce)`：移除位移、缩放与循环动画，保留极短透明度与颜色/焦点状态切换以维持语义；持续超过 5 秒的自动循环动效必须提供暂停或停止控件。
