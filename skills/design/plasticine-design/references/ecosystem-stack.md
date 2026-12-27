# 外置前端生态按栈选型路由

本技能不将任何前端组件库打包进技能本体，也不预设框架。选用生态前，先检查项目真实技术栈。

## 1. 先嗅探，再选型

按顺序检查项目根目录配置：
1. `package.json`：确认框架（`react` / `next` / `vue` / `nuxt` / `svelte` / `astro` / `@angular/core`）、React 主版本（是否 `19`）、Tailwind CSS 主版本（是否 `v4`）及已有组件库（`antd`、`@mui/material`、`@radix-ui/*`、`@headlessui/*`、`element-plus` 等）。
2. `tsconfig.json` / `jsconfig.json` / `vite.config.*`：确认路径别名（如 `@/*`）。
3. 非 Web 项目标志：`pubspec.yaml`（Flutter）、`*.xcodeproj` / `Package.swift`（SwiftUI）、`app.json` + `react-native`（React Native）。

原则：**已有成熟组件库的项目默认沿用并统一其主题变量，不无故引入第二套组件体系。**

## 2. 四层开源生态按需路由表

| 生态层 | React + Tailwind 新项目推荐 | 非 React 或已有体系策略 | 克制红线 |
| --- | --- | --- | --- |
| **1. 组件底座** | `shadcn/ui`（源码直接进入仓库，完全可控） | 沿用既有组件库；Vue 用 Radix Vue / Reka UI，Svelte 用 Bits UI / Melt UI，静态页可用原生 `<dialog>` + Popover API | `<select>`、`date`、`checkbox`、`radio`、`range` 禁用裸露浏览器默认外观，必须使用组件库或 `appearance: none` 定制；禁止手搓无障碍残缺的浮层 |
| **2. 主题与变量** | `tweakcn` 思路调试圆角与 OKLCH 配色后沉淀进 `DESIGN.md`，经 `design-tokens.mjs` 输出 CSS 变量 | 直接用 `DESIGN.md` + `design-tokens.mjs export --format css` 驱动 `:root` 变量 | 业务组件源码不裸写散落 hex |
| **3. 交互与动效** | 三层阶梯：① CSS-first（`--pd-motion-*` 与 View Transitions）；② 弹簧/`layoutId`/`AnimatePresence` 用 `motion/react` 或 `motion-primitives`；③ `motion >= 8` 强编排按需用 GSAP 或 `react-bits` | 优先原生 CSS 过渡、View Transitions 与 `animation-timeline: view()`，必要时用框架内置过渡 | 遵循 [动效编排](motion-choreography.md) 与 `prefers-reduced-motion`；禁 `useState` 驱动每帧动画 |
| **4. 图标与氛围光影** | `lucide-react` 统一 2px 线性 SVG 图标；高 `variance` 营销首屏按需局部用 `paper-design/shaders` | 同生态单套 SVG 图标（如 `lucide` / `lucide-vue-next`）；氛围背景用轻量 CSS 径向渐变 | 禁止 Emoji 充当 UI 图标；`operate` 后台禁用重型 WebGL 背景 Shader |
