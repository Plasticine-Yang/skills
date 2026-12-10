---
name: plasticine-design
description: 面向前端与界面设计的统一工作流：定调、DESIGN.md 契约、精修减法、按栈生态选型与双视口验收。
disable-model-invocation: true
---

# Plasticine Design

仅在用户显式调用本 skill 时执行。若本次任务只涉及纯后端、接口逻辑或无视觉改动的重构，直接向用户说明范围不匹配并退出，不强行改动界面。

所有随本 skill 分发的脚本均从实际安装位置解析路径，不假定固定安装目录，运行需要 Node.js 22+（零外部依赖）。

## 六条设计底线

1. **契约先行与需求优先**：每页确立单一视觉锚点、单一界面模式（`persuade` / `operate` / `read`）与三维拨盘（`variance` / `motion` / `density`），先建立或读取 `DESIGN.md` 再写组件；用户明确指定的风格、年代感、配色或字体优先级高于反塑料味规则，禁止擅自替用户改调性。
2. **语义变量驱动**：色板、字体、圆角与间距由 `DESIGN.md` 统一输出 CSS 变量（优先 OKLCH）；业务组件内不散落裸写 hex、脱轨字体或散乱圆角。
3. **减法建立层级与精修边界**：依靠字号比例、留白与栅格对齐区分主次；初版完成后必做视觉减法，去除卡片嵌套、冗余状态标签、刻板渐变与浏览器默认拼装感。**精修保原貌，重做换世界**：`refine` / `polish` 保持既有视觉体系与业务文案，不借机偷换风格；缺少 `DESIGN.md` 不等于绿地，现存代码视觉规范优先于空缺文档。
4. **原生优先与图标统一**：优先语义 HTML 与现代原生 CSS；全站统一单套线性 SVG 图标，不以 Emoji 充当 UI 图标。
5. **克制动效与无障碍**：单页非交互入场只编排一次，尊重 `prefers-reduced-motion`；守住 WCAG AA 对比度（正文 4.5:1 / 大字 3:1）、可见 `:focus-visible` 焦点环、44×44px 触控热区与生产边界韧性。
6. **双门禁验收**：交付前必须通过静态反模式与契约漂移检测，以及桌面（`1440x900`）+ 移动（`390x844`）双视口渲染体检与视觉审图。

## 1. 嗅探项目并路由意图

先检查项目根目录的 `DESIGN.md`、`design/pages/` 与技术栈标识（`package.json`、`tsconfig.json`、`pubspec.yaml`、`*.xcodeproj` 等），绝不预设框架。随后按本次意图只读取对应参考文档（每次仅加载 1–2 份，避免上下文膨胀）：

| 意图分支 | 适用场景 | 必读参考文档 |
| --- | --- | --- |
| `shape` 新建定调 | 0-to-1 新产品、新页面，或从 `presets/` 选用起始风格 | [契约规范](references/design-md-spec.md)、[模式与拨盘](references/surface-and-dials.md)；方向未定时读 [发散与复刻](references/explore-and-recreate.md) |
| `extract` 逆向抽取 | 已有项目缺 `DESIGN.md`、导入外部规范或沉淀风格进 `presets/` | [契约规范](references/design-md-spec.md) |
| `recreate` 截图复刻 | 用户给出参考截图或线上站要求 1:1 还原 | [发散与复刻](references/explore-and-recreate.md)、[契约规范](references/design-md-spec.md) |
| `build` 契约开发 | 已有 `DESIGN.md`，新增或修改页面与组件 | 读取项目 `DESIGN.md` 及单页覆写、[反塑料味与精修](references/anti-slop-and-refine.md)，按需读 [现代 Web 与无障碍](references/modern-web-a11y.md) |
| `refine` 精修减法 | 去 AI 塑料味、`critique` / `polish` / `distill` / `bolder` / `quieter` | [反塑料味与精修](references/anti-slop-and-refine.md) |
| `audit` 体检验收 | 排查视觉溢出、对比度、键盘焦点与响应断点 | [现代 Web 与无障碍](references/modern-web-a11y.md)、[反塑料味与精修](references/anti-slop-and-refine.md) |

外置按需参考（仅在对应场景出现时读取）：
- 新建项目、引入组件/动效/图标库，或用户要求**液态玻璃（Liquid Glass）**风格时，读取 [生态选型路由](references/ecosystem-stack.md)。
- 页面需要生成摄影图、插画或首屏视频素材提示词时，读取 [媒体提示词模板](references/media-prompts.md)。

完成条件：明确当前技术栈、唯一主意图分支、是否已有 `DESIGN.md`，以及本轮需要读取的参考文档。

## 2. 建立契约与实现

1. **契约落盘或复用**：
   - 若已有 `DESIGN.md`，先完整读取它与对应 `design/pages/<page>.md`，绝不在未经用户授权时覆盖既有设计决策。
   - 若缺失 `DESIGN.md`：可用脚手架按模式或内置 `presets/` 初始化，或将外部纯文本 `DESIGN.md` 适配补齐 YAML frontmatter 后校验并导出变量：

```bash
node <skill-dir>/scripts/design-tokens.mjs presets
node <skill-dir>/scripts/design-tokens.mjs init --mode <persuade|operate|read> --out <project-root>/DESIGN.md
# 或选用内置风格预设：init --preset <slug> --name "App" --out <project-root>/DESIGN.md
node <skill-dir>/scripts/design-tokens.mjs validate <project-root>/DESIGN.md
node <skill-dir>/scripts/design-tokens.mjs export <project-root>/DESIGN.md --format css
```

2. **发散还是直出**：
   - 仅在 0-to-1 新产品或视觉方向完全开放时，按 [发散与复刻](references/explore-and-recreate.md) 产出 3 个真正不同视觉语法的方向供用户拍板，再写入 `DESIGN.md`。
   - 已有契约的迭代与局部改造直接单轨实现，不无故打断用户。

3. **按栈实现**：
   - 依据已嗅探的技术栈和 `DESIGN.md` 变量编写界面。
   - 若需引入组件、动效或液态玻璃，严格遵守 [生态选型路由](references/ecosystem-stack.md) 的前置条件与克制红线。
   - 遵循项目自身测试约定（若仓库约定不为 UI 编写单测，则用静态体检与浏览器审图验证，不额外添加 UI 单测）。

完成条件：`DESIGN.md` 通过 `design-tokens.mjs validate`，界面实现全部消费语义变量且覆盖空态、加载态、错误态与焦点态。

## 3. 视觉减法与双重验收

初版完成后，按顺序执行三步收口：

1. **视觉减法 pass**：通读界面结构，删去多余卡片边框、双层容器、装饰性标签和重复文案；定制 `::selection` / `caret-color` 等浏览器默认表面；确认每屏只有 1 个主视觉重心与 1 种主强调色。
2. **静态机械体检**：运行内置零依赖检测脚本，扫描范围**必须同时包含本次改动的页面/组件与项目全局样式目录（如 `styles/` 或入口 CSS）**，修复全部 `error` 并逐项评估 `warn` / `advisory`（支持 `--tier immediate` 轻量增量检查与 `--report-unused-ignores` 清理失效行内豁免）：

```bash
node <skill-dir>/scripts/lint-ui.mjs <modified-path> <global-styles-dir> --design <project-root>/DESIGN.md --report-unused-ignores
```

3. **双视口渲染体检与视觉审图**：将截图写入临时目录（如项目被忽略的 `.agent-tmp/plasticine-design/` 或系统临时目录，绝不污染代码仓库）；涉及表单/弹窗/输入框时传 `--click` / `--focus`，落地页或核心首屏可传 `--thesis` / `--action` 校验首屏合约：

```bash
node <skill-dir>/scripts/shoot.mjs <url-or-html-file> --out <temp-dir> --sizes desktop,mobile [--click "<selector>"] [--focus "<selector>"] [--thesis "<selector>" --action "<selector>"]
```

- 亲自读取生成的桌面（`1440x900`）与移动（`390x844`）截图以及脚本返回的 JSON 指标（水平溢出、对比度、静止隐身文本、小字号/超长行宽/跳级标题、断图、缺 `alt`、小触控热区、裸矩形聚焦框、首屏合约与控制台错误）。
- 若宿主机未检测到本机 Chromium，按 `shoot.mjs` 输出的降级指引，改用当前环境可用的浏览器工具完成双视口检查并明确说明。
- 发现排版碰撞、溢出、对比度不足或塑料味残留时，直接修完并重跑验收，直到问题清零。

完成条件：静态体检无未解释 `error`，双视口无水平溢出与遮挡碰撞，视觉质感与 `DESIGN.md` 声明的模式和拨盘一致。

## 4. 交付回报

向用户简洁报告四项事实：
1. 本轮生效的 `DESIGN.md` 模式与三维拨盘（如有变更一并说明）。
2. 减法 pass 删减或精修的关键改动。
3. 静态体检与双视口审图的结果及已修复缺陷。
4. 仍需用户确认的视觉取舍或环境限制（如有）。
