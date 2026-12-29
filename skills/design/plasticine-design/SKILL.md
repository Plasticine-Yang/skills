---
name: plasticine-design
description: 面向前端与界面设计的统一工作流：定调、DESIGN.md 契约、动效编排、编前反塑料味门禁、精修减法、按栈生态选型与双视口验收。
disable-model-invocation: true
---

# Plasticine Design

仅在用户显式调用本 skill 时执行。若本次任务只涉及纯后端、接口逻辑或无视觉改动的重构，直接向用户说明范围不匹配并退出，不强行改动界面。

所有随本 skill 分发的脚本均需要 **Node.js 22+（零外部依赖）**，运行时从实际安装位置解析 `<skill-dir>`：Claude Code 自动展开 `${CLAUDE_SKILL_DIR}`；其他宿主将其替换为本 `SKILL.md` 所在绝对目录（如 `~/.agents/skills/plasticine-design` 或 `~/.claude/skills/plasticine-design`），并在首次执行前用 `test -f "<skill-dir>/scripts/lint-ui.mjs"` 确认一次。

## 六条设计底线

1. **契约先行与需求优先**：每页确立单一视觉锚点、单一界面模式（`persuade` / `operate` / `read`）与三维拨盘（`variance` / `motion` / `density`），先建立或读取 `DESIGN.md` 再写组件；用户明确指定的风格、年代感、配色或字体优先级高于默认拒收规则，禁止擅自替用户改调性。
2. **语义变量驱动**：色板、字体、圆角与间距由 `DESIGN.md` 统一输出 CSS 变量（优先 OKLCH）；业务组件内不散落裸写 hex、脱轨字体或散乱圆角。
3. **减法建立层级与精修边界**：依靠字号比例、留白与栅格对齐区分主次；初版完成后必做视觉减法。**精修保原貌，重做换世界**：`refine` / `polish` 保持既有视觉体系与业务文案，不借机偷换风格；缺少 `DESIGN.md` 不等于绿地，现存代码视觉规范优先于空缺文档。
4. **语义原生与控件定制**：语义结构（`<button>`、`<a href>`、`<nav>`、`<main>`、`<dialog>`、`<details>`）保持原生 HTML；外观失控的表单选择器（`<select>`、`date`、`time`、`checkbox`、`radio`、`range`）禁止裸露浏览器默认外观，改用组件库或 `appearance: none` 全量定制。全站统一单套线性 SVG 图标，不以 Emoji 充当 UI 图标。
5. **有目的动效与无障碍**：静止不是默认安全选项。按 `dials.motion` 交付基础触感微反馈（`1–3`）与单次主角编排（`>= 4`），尊重 `prefers-reduced-motion`；守住 WCAG AA 对比度（正文与按钮字/底 ≥ 4.5:1，大字与非文本控件 ≥ 3:1）、可见 `:focus-visible` 焦点环、44×44px 触控热区与生产边界韧性。
6. **硬证据双门禁验收**：交付前必须实跑静态体检与桌面（`1440x900`）+ 移动（`390x844`）双视口渲染体检（含暗色主题核验，如有 `dark:`），在回报中贴出真实命令输出计数，严禁口头代跑。

## 1. 嗅探项目并路由意图

先检查项目根目录的 `DESIGN.md`、`design/pages/` 与技术栈标识（`package.json`、`tsconfig.json`、`pubspec.yaml`、`*.xcodeproj` 等），绝不预设框架。

**加载规则**：
1. 按唯一主意图只读取下表对应参考文档。
2. **只要本轮会新建或修改 UI（除纯抽契约的 `extract` 外），编写或修改任何 UI 代码前必须立即读取 [反塑料味底线](references/anti-slop.md)。**
3. 本轮新写或改写成段界面文案（首屏标题、功能介绍、空态、报错、引导）时，写文案前读取 [文案去 AI 味](references/copy-voice.md)。

| 意图分支 | 适用场景 | 必读参考文档 | `anti-slop.md` |
| --- | --- | --- | --- |
| `shape` 新建定调 | 0-to-1 新产品或新页面定调并落地实现 | [契约规范](references/design-md-spec.md)、[模式与拨盘](references/surface-and-dials.md)、[动效编排](references/motion-choreography.md)；方向未定时读 [发散与复刻](references/explore-and-recreate.md) | 编码前必读 |
| `extract` 逆向抽取 | 已有项目缺 `DESIGN.md` 或导入外部规范 | [契约规范](references/design-md-spec.md) | 跳过（不写 UI） |
| `recreate` 截图复刻 | 用户给出参考截图或线上站要求 1:1 还原 | [发散与复刻](references/explore-and-recreate.md)、[契约规范](references/design-md-spec.md) | 编码前必读 |
| `build` 契约开发 | 已有 `DESIGN.md`，新增或修改页面与组件 | 读取项目 `DESIGN.md` 及单页覆写，按需读 [动效编排](references/motion-choreography.md)、[现代 Web 与无障碍](references/modern-web-a11y.md) | 编码前必读 |
| `refine` 精修减法 | `critique` / `polish` / `distill` / `bolder` / `quieter` / `animate` / `clarify` | [精修动作模式](references/refine-modes.md)（`animate` 同时读 [动效编排](references/motion-choreography.md)，`clarify` 同时读 [文案去 AI 味](references/copy-voice.md)） | 编码前必读 |
| `audit` 体检验收 | 专项排查视觉溢出、对比度、焦点与响应断点 | [现代 Web 与无障碍](references/modern-web-a11y.md) | 必读核对 |

外置按需参考（仅在对应场景出现时读取）：
- 新建项目、引入组件/动效/图标库或替换裸原生表单选择器时，读取 [生态选型路由](references/ecosystem-stack.md)。
- 页面需要生成摄影图、插画或首屏视频素材提示词时，读取 [媒体提示词模板](references/media-prompts.md)。

完成条件：明确当前技术栈、唯一主意图分支、是否已有 `DESIGN.md`，以及本轮应加载的参考文档。

## 2. 建立契约与实现

1. **契约落盘或复用**：
   - 已有 `DESIGN.md` 时，完整读取它与对应 `design/pages/<page>.md`，未经授权绝不覆盖。
   - 缺失 `DESIGN.md` 时：若仅为局部精修，先沿用现存代码风格；0-to-1 新建则按模式初始化（或适配导入外部 `DESIGN.md`），校验会自动执行 WCAG AA 对比度检查：

```bash
node <skill-dir>/scripts/design-tokens.mjs init --mode <persuade|operate|read> --out <project-root>/DESIGN.md
node <skill-dir>/scripts/design-tokens.mjs validate <project-root>/DESIGN.md
node <skill-dir>/scripts/design-tokens.mjs export <project-root>/DESIGN.md --format css
```

2. **发散还是直出**：仅在 0-to-1 且视觉方向完全开放时，按 [发散与复刻](references/explore-and-recreate.md) 产出 3 个真正不同视觉语法的方向供用户拍板，再写入 `DESIGN.md`；其余情况单轨实现。
3. **按栈实现与实时快检**：按 `DESIGN.md` 变量编写界面（覆盖空态、加载态、错误态与焦点态），遵守项目自身测试约定（不额外添加 UI 单测）。编辑期间可随时对单文件跑轻量即时体检：`node <skill-dir>/scripts/lint-ui.mjs <file> --tier immediate --quiet-clean`。

完成条件：`DESIGN.md`（如有）通过 `validate` 且零对比度 `error`，界面消费语义变量并已避开裸原生表单控件。

## 3. 视觉减法与双重验收

初版完成后，按顺序执行三步硬收口：

1. **视觉减法 pass**：逐项对照 [反塑料味底线](references/anti-slop.md) 的病灶词典与 7 步减法清单，删去冗余边框/嵌套/徽章/眉标，清掉裸原生聚焦框与裸原生表单控件，收口浏览器默认表面。
2. **静态机械体检**：修复全部 `error` 并逐项评估 `warn` / `advisory`（有失效豁免时一并清理）：

```bash
# 项目级（同时扫描改动文件与全局样式目录）
node <skill-dir>/scripts/lint-ui.mjs <modified-path> <global-styles-dir> --design <project-root>/DESIGN.md --report-unused-ignores
# 0-to-1 单文件页（尚无 DESIGN.md 或独立样式目录）
node <skill-dir>/scripts/lint-ui.mjs <page-file.html> --report-unused-ignores
```

3. **双视口渲染体检与视觉审图**：截图写入临时目录（如 `.agent-tmp/plasticine-design/` 或系统临时目录，绝不污染仓库）；涉及表单/弹窗/输入框时传 `--click` / `--focus`，核心首屏传 `--thesis` / `--action`，若 `DESIGN.md` 声明了 `dark:` 则额外加 `--color-scheme dark` 复检：

```bash
node <skill-dir>/scripts/shoot.mjs <url-or-html-file> --out <temp-dir> --sizes desktop,mobile [--click "<selector>"] [--focus "<selector>"] [--thesis "<selector>" --action "<selector>"] [--color-scheme dark]
```

- 亲自读取生成的桌面与移动截图及 `report.json`；若未检测到本机 Chromium，按 `shoot.mjs` 降级指引改用环境内浏览器工具完成双视口检查并明确说明。

完成条件：`lint-ui.mjs` 零未解释 `error`；`shoot.mjs` 双视口（及暗色模式）零水平溢出、零对比度不足（`lowContrastCount === 0`）、零断图、零静止隐身卡死（`hiddenAtRest.suspicious === false`）、核对 `motionSignals` 符合 `dials.motion` 预期，且零控制台报错。

## 4. 硬证据交付回报

向用户简洁报告四项事实（严禁省略实跑数据）：
1. 本轮生效的 `DESIGN.md` 模式与三维拨盘（如有变更一并说明）。
2. 减法 pass 删减或精修的关键改动。
3. 实跑 `lint-ui.mjs` 的扫描文件数、`error / warn / advisory` 计数，以及 `shoot.mjs` 双视口（含暗色，如有）关键指标与已修复缺陷。
4. 仍需用户确认的视觉取舍或环境限制（如有）。
