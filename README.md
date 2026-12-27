# Plasticine Skills

我维护的 coding-agent skills。当前提供 **Design** 分组，包含统一前端与界面设计技能 `plasticine-design`。

[官网与 DESIGN.md 收藏](https://plasticine-yang.github.io/skills/)

## 安装

```bash
npx skills@latest add Plasticine-Yang/skills
```

也可以直接指定技能名称安装（项目安装是默认选项，全局安装使用 `-g`）：

```bash
npx skills@latest add Plasticine-Yang/skills --skill plasticine-design
```

查看可安装列表：

```bash
npx skills@latest add Plasticine-Yang/skills --list
```

## Design

| Skill | 用途 |
| --- | --- |
| [plasticine-design](skills/design/plasticine-design/SKILL.md) | 面向前端与界面设计的统一工作流：定调、`DESIGN.md` 契约、精修减法、按栈生态选型与双视口验收。 |

仅允许用户手动触发：Claude Code 使用 `/plasticine-design`（frontmatter 设置 `disable-model-invocation: true`）；Codex 显式选择 skill 或输入 `$plasticine-design`（`agents/openai.yaml` 设置 `policy.allow_implicit_invocation: false`）。

主 `SKILL.md` 保持在 160 行以内作为薄路由，采用“6 意图按需加载 + 全 UI 编前必读 `anti-slop.md`”两层模型，并将精修调档拆分为 6 动作的 `refine-modes.md`（含专项补动效的 `animate`）与独立 `motion-choreography.md`；前端组件、动效与图标按项目技术栈路由推荐，不将第三方组件库打包进技能。

随 skill 分发三个零外部依赖的 Node.js 22+ 脚本：

- `scripts/design-tokens.mjs`：校验 `DESIGN.md`（含 OKLCH WCAG AA 对比度检查）并导出 CSS 变量（支持 `--themes-dir` 多主题）或 W3C DTCG JSON。
- `scripts/lint-ui.mjs`：本地静态反模式、裸原生表单控件与基础无障碍检测。
- `scripts/shoot.mjs`：自动调用本机 Chromium 经 CDP 截取桌面 `1440x900` 与移动 `390x844` 双视口（支持 `--color-scheme dark`）并采集布局溢出、对比度与触控热区指标。

当前分发的 skill 沿用仓库根目录的 [MIT 许可](LICENSE)。

## 版本与更新

直接安装仓库时获取默认分支的当前内容。跟随默认分支安装的 skills 可以使用：

```bash
npx skills@latest update
```

也可以按版本 tag 固定安装：

```bash
npx skills@latest add "Plasticine-Yang/skills#v0.5.7"
```

## 开发与检查

需要 Node.js 22 或更高版本，使用 pnpm。

```bash
./scripts/project ci
./scripts/project check
./scripts/project check-install
```

`check` 检查 skill frontmatter、分组映射、许可、包内 references、`plasticine-design` 三个脚本校验、仓库 workflow YAML 和版本一致性。`check-install` 使用锁定版本的真实 skills CLI，在临时项目中独立安装并验证所有分发文件与安装后脚本运行。

## 发版

采用 Changesets 流程，仓库内所有技能与分组共用一个版本。发布 `patch`、`minor` 或 `major` 可在已提交且干净的工作区使用统一命令：

```bash
./scripts/project release <patch|minor|major> --summary "面向用户的改动说明"
```

加 `--dry-run` 可先查看计划，操作细节见 [发布说明](docs/agents/release.md)。

License: [MIT](LICENSE)。
