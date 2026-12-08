# 02：实现 Token 校验导出与 UI 静态体检脚本及测试

Status: done
Type: task
Blocked by: 01

## 范围

在 `skills/design/plasticine-design/scripts/` 下实现零外部依赖的 Node 22+ 脚本 `design-tokens.mjs` 与 `lint-ui.mjs`，并编写自动化校验模块 `scripts/check-plasticine-design.mjs` 验证正常、边界、符号链接调用与错误分支。

## 验收条件

- `design-tokens.mjs` 支持 `validate`、`export --format css|dtcg` 与 `init --mode persuade|operate|read`，内置零依赖 YAML frontmatter 解析，支持单页覆写与暗色变量输出，非法契约返回非零退出码并给出明确错误。
- `lint-ui.mjs` 扫描 HTML/CSS/JS/TS/JSX/TSX/Vue/Svelte/Astro 文件，机械检测裸写 hex、AI 紫粉渐变、Emoji 充图标、移焦点环未补 `focus-visible`、缺 `alt`、纯图标按钮缺可访问名称、禁缩放 viewport、`prefers-reduced-motion` 缺失、卡片嵌套及 Liquid Glass 常见误用；支持 `--json` 输出。
- 两个脚本均不依赖任何第三方 npm 包，从独立安装目录和符号链接路径调用均可正常运行。
- 校验脚本覆盖 `design-tokens.mjs` 与 `lint-ui.mjs` 的核心与边界场景并全部通过。

## Comments

完成：实现零外部依赖的 Node 22+ 脚本 `skills/design/plasticine-design/scripts/design-tokens.mjs` 与 `lint-ui.mjs`，并编写 `scripts/check-plasticine-design.mjs` 覆盖三模式初始化、防覆盖/防符号链接、单页覆写合并、CSS/DTCG 导出、非法契约拒绝、12 类静态反模式检测、豁免规则与符号链接 CLI 调用。

验证：`./scripts/project check` 与 `./scripts/project check-install` 中源目录与独立安装目录均全部通过。
