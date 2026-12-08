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
| **1. 组件底座** | `shadcn/ui`（源码直接进入仓库，完全可控） | 沿用既有组件库；Vue 用 Radix Vue / Reka UI，Svelte 用 Bits UI / Melt UI，静态页优先原生 `<dialog>` + Popover API | 禁止手搓无障碍残缺的下拉框、弹窗与组合框 |
| **2. 主题与变量** | `tweakcn` 思路调试圆角与 OKLCH 配色后沉淀进 `DESIGN.md`，经 `design-tokens.mjs` 输出 CSS 变量 | 直接用 `DESIGN.md` + `design-tokens.mjs export --format css` 驱动 `:root` 变量 | 业务组件源码不裸写散落 hex |
| **3. 交互与动效** | `motion-primitives`（弹簧阻尼交互原语）；`persuade` 营销页按需局部选用 `react-bits` | 优先原生 CSS View Transitions 与 `animation-timeline: view()`，必要时用框架内置过渡 | 必须支持 `prefers-reduced-motion`；单页非交互入场只编排一次 |
| **4. 图标与氛围光影** | `lucide-react` 统一 2px 线性 SVG 图标；高 `variance` 营销首屏按需局部用 `paper-design/shaders` | 同生态单套 SVG 图标（如 `lucide` / `lucide-vue-next`）；氛围背景用轻量 CSS 径向渐变 | 禁止 Emoji 充当 UI 图标；`operate` 后台禁用重型 WebGL 背景 Shader |

## 3. 液态玻璃风格专题路由（Liquid Glass UI）

当用户明确要求**液态玻璃（Liquid Glass）**视觉风格时，不要手写近似毛玻璃去仿造 WebGL2 光学折射；先核对项目前提，再按以下规则直连外置生态 **Liquid Glass UI**（`https://liquidglass.onemorethink.dev/llms.txt`，源码 `https://github.com/bilalgursen/liquid-glass`，MIT）。

### 3.1 前置条件核对

- **必须同时满足**：`React 19` + `Tailwind CSS v4` + 源码目录 `@/` 别名。
- 若当前项目不满足上述前置（例如 Vue、纯 HTML 或 React 18 / Tailwind v3）：向用户明确说明前置条件缺口，不要强行手搓移植其 WebGL2 shader；征得同意后，改用克制的分层 CSS `backdrop-filter` + 高对比文字底衬 + 细高光描边方案替代。

### 3.2 安装与定制铁律

1. **先读官方文档再动手**：安装前查阅 `https://liquidglass.onemorethink.dev/llms.txt`；若构建整页界面（工作台、编辑器、仪表盘等），**必读** `https://liquidglass.onemorethink.dev/docs/layout.md`。
2. **锁定 CLI 版本或原样复制**：按各组件文档页命令使用 `shadcn@4.24.1` 安装（**绝不使用 `shadcn@latest`**），或从 `https://github.com/bilalgursen/liquid-glass/tree/main/src/components/liquid-glass` 原样复制文件。
3. **禁止重写或简化引擎**：不要自行重实现、移植或“精简”其 WebGL2 引擎与 shader 常量，光学效果依赖原始精确参数。
4. **仅通过公开接口定制**：只用文档声明的 props 与样式钩子（`className`、`bg-*`、`text-*`、`--glass-tint`）调整外观；示例中的文案、链接与假数据必须全部替换为用户真实业务内容。

### 3.3 依赖分层与动词选型

Liquid Glass UI 按交互动词划分组件（各组件职责不重叠），引入前核对对应依赖：

| 依赖组 | 所需额外依赖 | 包含组件与对应动词 |
| --- | --- | --- |
| 零额外依赖 | 无 | `GlassButtonGroup`（share）、`GlassActionButton`（merge）、`GlassBadge`（flow）、`GlassSlideToConfirm`（drag）、`GlassCard`（hold）、`GlassAccordion`（part）、`sweepPage`（turn，来自 `glass-sweep`） |
| UI SDK 行为组 | `@ui-sdk/core`、`@ui-sdk/react` | `GlassButton`（press，路由链接用 `asChild`）、`GlassTabs`（travel，含 `GlassLens`）、`GlassSelect`（stretch，含 `GlassPopup`）、`GlassDropdownMenu`（open）、`GlassPopover`（unfold）、`GlassMenu`（grow）、`GlassSearch`（find）、`GlassInput`（type）、`GlassDialog`（rise）、`GlassToaster` / `toast()`（arrive）、`GlassDateReel` |
| 3D 物理控件组 | `@ui-sdk/core`、`@ui-sdk/react`、`three` | `controls/` 下的 `RangeSlider`（slide）、`Switch`（flip）、`Checkbox`（tick） |

### 3.4 整屏构图与克制红线

- **素面面板，玻璃控件**：大块内容面板、背景区与容器保持普通素面元素，玻璃材质只放在真实交互控件与必要浮层上，禁止整屏堆砌 `GlassCard`。
- **行高与间距统一**：同一行控件统一为 `40px` 或 `48px`（所有控件取对应 `size`）；相邻玻璃按钮间距不小于 `8px`；`GlassBadge` 只放一个短词。
- **图标与无障碍**：该组件库不内置图标，须配合项目已选图标库（如 `lucide-react` 或文档示例使用的 `@hugeicons/react`），纯图标玻璃按钮必须提供 `aria-label`。
- **可读性与降级**：玻璃控件上的文字在复杂背景上必须维持 ≥ 4.5:1 有效对比度（必要时用 `--glass-tint` 压底），并为 `prefers-reduced-transparency` / `prefers-reduced-motion` 提供稳定回退。
