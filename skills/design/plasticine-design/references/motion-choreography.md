# 动效编排与微交互手感（Motion Choreography）

静止不是默认安全选项。任何新建或修改 UI 的任务，均需按 `DESIGN.md` 的 `mode` 与 `dials.motion` 交付对应动效基线，让“克制”体现为精准反馈而非毫无响应的静态页面。

## 1. 编码前立项：Motion Thesis（4 行定调）

编写带交互或入场的 UI 前，先用 4 行定清本页动效命题（可写入 `DESIGN.md` 正文或当轮说明）：

1. **Focal Moment（主角时刻）**：全页唯一刻意编排的视觉时刻（`persuade` / `motion >= 4` 必填；`operate` / `read` 留空）。
2. **Continuity（状态连续性）**：需要用位移或共享指示条解释“从哪来到哪去”的弹层、Tab 或布局切换。
3. **Feedback（即时触感）**：需要立刻回应按压或状态切换的控件（按钮、开关、选卡、弹层、表单提交）。
4. **Budget（性能与频率预算）**：高频输入、快捷键切换与长列表滚动保持零阻塞；单页非交互首屏入场只编排一次。

## 2. 拨盘兑现矩阵（Motion Claimed, Motion Shown）

| `dials.motion` | 典型模式 | 必交付基线 | 边界约束 |
| --- | --- | --- | --- |
| `1–3` 克制触感 | `operate` / `read` | 按钮 `:active` 微按压（`scale(0.97)`）、弹层从 `scale(0.95)` 沿触发原点展开、控件状态过渡（`120–180ms ease-out`）、`@media (hover: hover)` 悬停隔离 | 零无故首屏入场编排、零循环装饰 |
| `4–7` 标准节奏 | `persuade` | 含 `1–3` 全部触感基线 + **1 处**首屏错峰入场（`stagger 20–40ms`，总序列 ≤ `400ms`）+ **至少 1 处**状态连续性过渡（Tab 共享指示条、弹层或滚动揭示） | 禁满屏同款 `fade-up`；若声明 `motion >= 4` 却零动效，视为未达标（补动效或下调拨盘） |
| `8–10` 强编排 | 高表达展示页 | 含 `4–7` 基线 + 滚动驱动 `animation-timeline: view()`、View Transitions 或绕过 React 渲染周期的指针物理（`useMotionValue` / `requestAnimationFrame`） | 禁 `useState` 驱动每帧重渲染；保持随时可交互 |

## 3. 时长刻度与曲线纪律

- **4 档时长**：
  - `100–150ms`：即时触感（按压、开关、Hover），消费 `--pd-motion-fast`。
  - `150–260ms`：常规状态与弹层展开，消费 `--pd-motion-base`。
  - `260–420ms`：抽屉、对话框与视图切换。
  - `450–700ms`：全页唯一主角入场编排。
- **进慢出快**：退场时长缩短至入场的 `60%–75%`，消费 `--pd-motion-exit`，关闭利落不拖泥带水。
- **曲线选择**：UI 入场与状态切换优先 `ease-out` 减速曲线（如 `cubic-bezier(0.22, 1, 0.36, 1)` 或 `cubic-bezier(0.16, 1, 0.3, 1)`）；起步发粘的 `ease-in` 会让界面显迟钝，无物理依据的回弹曲线仅在用户明确要求趣味感时使用。

## 4. 组件级微交互配方

- **按钮按压触感**：
  ```css
  .btn {
    transition: transform var(--pd-motion-fast) var(--pd-motion-ease),
                background-color var(--pd-motion-fast) var(--pd-motion-ease);
  }
  .btn:active { transform: scale(0.97); }
  ```
- **弹层 / 下拉 / Popover 原点展开**：从 `scale(0.95)` + `opacity: 0` 起步（不用 `scale(0)` 居中弹出），并将 `transform-origin` 绑定到触发元素方向（如 Radix `var(--radix-popover-content-transform-origin)`）。
- **可打断优先**：菜单、抽屉、Toast 与 Tab 切换优先使用可打断的 CSS `transition` 或弹簧物理（如 `motion/react` 临界阻尼 `{ type: "spring", stiffness: 320, damping: 28 }` 或柔和阻尼 `{ type: "spring", stiffness: 180, damping: 22 }`），避免必须播完才可逆转的死板 `@keyframes`。
- **触屏悬停隔离**：位移或阴影抬升类 `:hover` 包裹在 `@media (hover: hover) and (pointer: fine)` 中，防止移动端点击后粘滞悬停。
- **合成层属性与 SVG**：仅动画化 `transform`、`opacity`、`clip-path`，避免过渡 `width` / `height` / `top` / `left` / `margin` / `padding` / `font-size` 触发重排；SVG 变形施加在 `<g>` 并显式声明 `transform-box: fill-box; transform-origin: center;`。

## 5. 无障碍降级（必配）

所有含 `@keyframes` 或位移过渡的样式表必须附带 `@media (prefers-reduced-motion: reduce)`：移除位移、缩放与循环动画，保留极短透明度与颜色/焦点状态切换以维持语义；持续超过 5 秒的自动循环动效必须提供暂停或停止控件。
