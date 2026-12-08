# 01：实现 plasticine-design 技能内核、模板与渐进披露参考文档

Status: done
Type: task

## 范围

创建 `skills/design/plasticine-design/` 技能目录，编写 ≤160 行薄路由 `SKILL.md`、`agents/openai.yaml`、`templates/DESIGN.template.md` 以及 7 份按需读取的 `references/*.md` 文档（涵盖 `DESIGN.md` 规范、三大界面模式 × 三维拨盘、反 AI 塑料味与精修动作词、现代 CSS 与无障碍、四层生态与 Liquid Glass UI 路由、3 方向发散与截图复刻、可选媒体提示词）。

## 验收条件

- `SKILL.md` frontmatter 设置 `name: plasticine-design`、`disable-model-invocation: true` 与面向人类的一句话 `description`，正文控制在 160 行以内。
- `agents/openai.yaml` 设置 `policy.allow_implicit_invocation: false`。
- 7 份 `references/*.md` 均存在且由 `SKILL.md` 或彼此明确指针引用，互不重复堆砌，符合 `writing-for-agents` 渐进披露与正向引导原则。
- `references/ecosystem-stack.md` 准确收录经核验的 `https://liquidglass.onemorethink.dev/llms.txt` 约束（React 19 + Tailwind v4 + `@/`、`shadcn@4.24.1` 安装、面板素面/控件玻璃、不重实现 shader）。
- `templates/DESIGN.template.md` 包含完整 `plasticine-design/v1` 双层契约字段与视觉原则示例。

## Comments

完成：创建 `skills/design/plasticine-design/`，编写 100 行薄路由 `SKILL.md`（`disable-model-invocation: true`）、`agents/openai.yaml`（`allow_implicit_invocation: false`）、`templates/DESIGN.template.md` 及 7 份按需参考文档；`references/ecosystem-stack.md` 已按核验后的 `https://liquidglass.onemorethink.dev/llms.txt` 完整写入液态玻璃前置条件、安装命令约束、依赖分层与整屏素面/控件玻璃红线。

验证：`./scripts/project check` 中 `check-skills.mjs` 校验 4 个分组、4 个技能、10 条本地 reference 路径、MIT 许可、手动调用策略及 `SKILL.md` ≤160 行约束全部通过。
