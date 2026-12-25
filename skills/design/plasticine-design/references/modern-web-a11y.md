# 现代 Web 平台、动效手感与无障碍底线

按优先级 1→6 执行：先保可用与无障碍，再保原生性能与交互质感。

## 1. 无障碍底线（CRITICAL）

- **色彩对比度**：正文文本与背景 ≥ `4.5:1`，大号文本（≥ 18px 粗体或 ≥ 24px 常规）及 UI 边框/图标 ≥ `3:1`。若声明了 `dark` 色板，需用 `shoot.mjs --color-scheme dark` 与亮色分别核验。
- **键盘导航与焦点环**：所有交互元素支持 `Tab` / `Shift+Tab` / `Enter` / `Space` / `Esc` 操作；绝不裸写 `outline: none`，自定义焦点样式必须使用 `:focus-visible` 提供清晰高对比环。
- **语义化结构与 ARIA**：语义结构保持原生 `<button>`、`<a href>`、`<nav>`、`<main>`、`<dialog>`、`<details>`；外观失控的表单选择器（`<select>`、`date`、`time`、`checkbox`、`radio`、`range`）必须通过组件库或 `appearance: none` 全量定制；纯图标按钮必须提供 `aria-label`；装饰性 SVG 标记 `aria-hidden="true"`；所有 `<img>` 必带 `alt`（纯装饰图用 `alt=""`）。
- **表单与错误反馈**：始终提供可见 `<label>`（禁止仅用 `placeholder` 充当标签）；错误提示紧贴对应输入项并通过 `aria-describedby` 关联，提交失败时焦点移至首个错误字段或错误摘要。
- **禁止锁死缩放**：`<meta name="viewport">` 严禁包含 `user-scalable=no` 或 `maximum-scale=1`。

## 2. 触控、响应式与国际化（CRITICAL）

- **触控热区**：可点击控件尺寸不小于 `44×44px`（桌面极紧凑工具栏至少保证 `36px` 且相邻按钮间距 ≥ `8px`）。
- **移动优先断点**：至少在桌面 `1440×900` 与移动 `390×844` 两个真实视口核验，确保 `scrollWidth <= innerWidth`（零水平溢出）、无固定死宽容器撑爆小屏。
- **安全区与动态视口**：全屏容器优先使用 `100dvh` 而非 `100vh`，移动端贴边栏兼顾 `env(safe-area-inset-bottom)`。
- **逻辑属性与文本防折断**：优先用 `margin-inline` / `padding-inline` / `inset-inline-start` 便于 RTL 镜像；短标签/徽章防止意外断行溢出，长用户名或 URL 加 `min-width: 0` 与 `overflow-wrap: anywhere`。

## 3. 现代原生 CSS 优先（减少 JS 胶水）

优先使用浏览器已原生支持的现代能力，避免为简单样式引入重型脚本：

- **色彩系统**：使用 `oklch()` 定义语义色，用 `color-mix(in oklch, var(--pd-color-accent) 14%, transparent)` 派生悬停底色与浅边框，不再手算十套派生 hex。
- **排版细节**：标题使用 `text-wrap: balance` 消除孤字，长段正文用 `text-wrap: pretty`，数值与计时器统一 `font-variant-numeric: tabular-nums`，主标题用 `clamp()` 实现无断点平滑缩放。
- **组件级响应**：可复用卡片与侧栏组件优先 `@container`（Container Queries），不再强耦合全局屏幕宽度。
- **状态选择器与原生命名**：用 `:has()` 简化父容器联动样式；弹窗与浮层优先原生 `<dialog>` 与 Popover API；样式层级用 `@layer` 管理权重。
- **浏览器默认表面（Browser Surfaces）**：从 `DESIGN.md` 色板统一定制 `::selection`、`caret-color`、`text-underline-offset`、`scrollbar-color` 与表格 `tabular-nums`，消除默认浏览器控件带来的拼装感。
- **原生过渡与滚动驱动**：路由或列表状态切换优先考察 View Transitions API（`document.startViewTransition`）；渐进增强的滚动显隐可用 CSS `animation-timeline: view()` 并做好不支持时的静态兜底。

## 4. 动效物理手感（Motion Discipline）

- **合成层属性优先**：仅对 `transform`、`opacity`、`clip-path` 做动画，禁止频繁动画化 `width`、`height`、`top`、`left`、`margin` 引发回流抖动。
- **进出节奏不对称**：入场使用先快后缓的减速曲线（如 `cubic-bezier(0.22, 1, 0.36, 1)`，`180–260ms`）；退场比入场更快（`120–160ms`），不拖泥带水。
- **弹簧阻尼用于真实交互**：抽屉、开关、分段指示条等直接响应手指/指针的交互采用适度阻尼弹簧（过冲克制或临界阻尼），普通数据刷新不做弹跳。
- **强制减弱动效回退**：任何含 `@keyframes` 或长过渡的样式表必须附带 `@media (prefers-reduced-motion: reduce)`，将位移与循环动画降级为即时切换或极短淡变。

## 5. 性能与稳定渲染（HIGH）

- 媒体资源显式声明 `width` / `height` 或 `aspect-ratio`，保证累积布局偏移 `CLS < 0.1`。
- 首屏以下图片使用 `loading="lazy"` 与现代格式（WebP / AVIF）；长列表超百行考虑虚拟滚动或分页。
- 避免 `transition: all`（精确指明 `transition: transform 180ms ease, opacity 180ms ease`），防止意外触发重排或颜色闪烁。

## 6. 生产边界加固（Hardening Checklist）

只在理想演示数据下正常的界面不算可交付。上线前核对四类韧性边界：

- **极端文本与多语言**：测试 100+ 字符标题/用户名、单字或空值、CJK 与德语（+30% 文本膨胀）；按钮不用固定死宽，Flex/Grid 子项加 `min-width: 0` 防止长文本撑爆容器。
- **网络、并发与错误恢复**：提交动作在请求期间禁用并展示明确加载态，防连续点击重复提交；接口失败保留用户已填表单内容并提供清晰重试入口；空态需给出下一步引导，不只写“暂无数据”。
- **浮层逃逸与焦点闭环**：禁止把绝对定位下拉菜单/气泡关在 `overflow: hidden` 祖先内导致裁切（改用 `<dialog>`、Popover API 或 Portal）；弹窗支持 `Esc` 关闭并归还焦点。
- **手势与拖拽中断恢复**：自定义滑块、拖拽面板或横向控件条必须监听 `pointercancel`、`lostpointercapture` 与窗口 `blur`，中断后立即释放捕获并清理拖拽态，确保下次操作无需刷新即可继续。
