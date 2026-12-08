# plasticine-design 技能规格说明

## 背景与目标

现有 UI 设计类 Agent 技能分散在多个仓库（Google 官方前端设计套件、`oil-oil/oil-ui`、`pbakaus/impeccable`、`nextlevelbuilder/ui-ux-pro-max-skill` 以及多套前端组件/动效/光影生态），安装繁琐且容易产生上下文膨胀与规则冲突。

本功能在 `Plasticine-Yang/skills` 中新增 `design` 分组与单一技能 `plasticine-design`，通过一行命令即可安装：

```bash
npx skills@latest add Plasticine-Yang/skills --skill plasticine-design
```

目标是在遵循仓库 `writing-for-agents` 原则的前提下，将各家方案提炼为一套薄路由、按需渐进披露、Node.js 22+ 零外部依赖的 UI 设计与验收系统。

## 已锁定的设计决策

1. **仅手动触发**：`SKILL.md` frontmatter 设置 `disable-model-invocation: true`，`description` 保持面向人类的一句话摘要；同步分发 `agents/openai.yaml`（`policy.allow_implicit_invocation: false`）。零常驻上下文开销，与仓库既有技能策略一致。
2. **轻量 Node 22+ 三件套脚本**：内置 `scripts/design-tokens.mjs`、`scripts/lint-ui.mjs`、`scripts/shoot.mjs`，全部基于 Node.js 22+ 原生模块实现，零 npm 外部依赖，不引入 Python 运行时或大体积 CSV 检索库。
3. **技术栈中立按需路由**：前端生态（`shadcn/ui`、`tweakcn`、`motion-primitives`、`react-bits`、`paper-design/shaders`、`lucide`、`Liquid Glass UI`）留在外置选型参考 `references/ecosystem-stack.md` 中，不将第三方组件源码打包进技能；执行前先嗅探项目技术栈，React 栈按需推荐，其余技术栈走原生与既有组件体系。
4. **液态玻璃外置生态接入**：已核验 `https://liquidglass.onemorethink.dev/llms.txt`（仓库 `bilalgursen/liquid-glass`，MIT）。当用户明确要求液态玻璃风格且项目满足 React 19 + Tailwind CSS v4 + `@/` 别名时，指导 Agent 按官方文档通过 `shadcn@4.24.1` 安装或原样复制组件，不重实现 WebGL2 shader，并遵守“面板保持普通元素、玻璃仅用于控件”与对比度降级红线。

## 架构与目录规划

在 `.claude-plugin/marketplace.json` 新增 `design` 安装分组，声明 `./skills/design/plasticine-design`：

- `skills/design/plasticine-design/SKILL.md`：薄路由主入口（≤160 行），包含触发范围核对、6 条不可妥协的铁律、6 意图路由表（`shape` / `extract` / `recreate` / `build` / `refine` / `audit`）、视觉减法与双重验收闭环。
- `skills/design/plasticine-design/agents/openai.yaml`：Codex 显式调用策略。
- `skills/design/plasticine-design/templates/DESIGN.template.md`：标准双层契约模板（YAML tokens + Markdown 视觉原则）。
- `skills/design/plasticine-design/references/`（按分支按需读取，每次仅加载 1–2 份）：
  - `design-md-spec.md`：`DESIGN.md` 双层规范、模糊需求补全、既有项目逆向抽取与单页覆写。
  - `surface-and-dials.md`：三大界面模式（`persuade` / `operate` / `read`）、三维设计拨盘（`variance` / `motion` / `density` 1–10）、精选 OKLCH 色板与字体配对。
  - `anti-slop-and-refine.md`：反 AI 塑料味词典、视觉减法检查与精修动作词（`critique` / `polish` / `distill` / `bolder` / `quieter` / `audit`）。
  - `modern-web-a11y.md`：现代原生 CSS、弹簧物理动效、WCAG 对比度、键盘焦点与 44×44px 触控热区。
  - `ecosystem-stack.md`：四层开源生态按技术栈路由表（含 Liquid Glass UI 完整约束与选型映射）。
  - `explore-and-recreate.md`：0-to-1 按需 3 方向 HTML 对比页与截图 1:1 复刻协议。
  - `media-prompts.md`：可选外围文档，仅在需要生图/生视频视觉素材时读取。
- `skills/design/plasticine-design/scripts/`（Node 22+ 零依赖，支持独立安装及符号链接路径）：
  - `design-tokens.mjs`：校验 `DESIGN.md`、`init` 初始化模板、导出 CSS `:root` 变量或 W3C DTCG JSON。
  - `lint-ui.mjs`：本地静态反模式与基础无障碍检测，输出文本或 JSON 报告。
  - `shoot.mjs`：自动发现本机 Chromium/Chrome/Edge，经 Node 22 原生 `http` 与 CDP `WebSocket` 截取桌面（`1440x900`）与移动（`390x844`）双视口截图并采集布局溢出/断图/触控热区指标；无浏览器时优雅降级并给出宿主工具指引。

## 仓库集成与验收标准

- `.claude-plugin/marketplace.json` 新增 `design` 分组，版本号与 `package.json` 一致。
- `scripts/check-skills.mjs` 纳入 `plasticine-design` 的根目录 MIT 许可校验、全部 `references/*.md` 断链检查，以及手动调用配置（`disable-model-invocation: true` 与 `agents/openai.yaml`）校验。
- 新增 `scripts/check-plasticine-design.mjs`，覆盖 `design-tokens.mjs`、`lint-ui.mjs`、`shoot.mjs`（含本地文件规划、dry-run、符号链接调用与导出函数单测），接入 `package.json` 的 `check` 脚本与 `scripts/check-install.mjs` 的独立安装后校验。
- 更新 `README.md` 说明 **Design** 分组与 `plasticine-design` 安装用法。
- `./scripts/project check` 与 `./scripts/project check-install` 全部通过；实现与 ticket 状态以中文 commit 提交。
