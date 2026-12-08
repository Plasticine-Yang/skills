# 03：实现双视口截图脚本并接通仓库检查、安装验证与文档

Status: done
Type: task
Blocked by: 01, 02

## 范围

实现零外部依赖的 `skills/design/plasticine-design/scripts/shoot.mjs`，并将 `plasticine-design` 完整接入 `.claude-plugin/marketplace.json`、`scripts/check-skills.mjs`、`scripts/check-plasticine-design.mjs`、`scripts/check-install.mjs`、`package.json` 与 `README.md`，跑通全套仓库检查与独立安装验证。

## 验收条件

- `shoot.mjs` 基于 Node 22+ 原生模块支持自动发现本机 Chromium/Chrome/Edge、内置临时静态文件服务、经 CDP WebSocket 截取桌面（`1440x900`）与移动（`390x844`）双视口 PNG，并输出水平溢出、断图、缺 `alt`、小触控热区（<44px）与控制台错误指标；支持 `--dry-run` 规划输出，无浏览器时优雅降级不崩溃。
- `.claude-plugin/marketplace.json` 新增 `design` 分组（版本同步 `package.json`）并声明 `./skills/design/plasticine-design`。
- `scripts/check-skills.mjs` 校验 `plasticine-design` 的 MIT 许可、手动调用策略与全部本地 reference 路径。
- `scripts/check-install.mjs` 验证 `Design` 分组与 `plasticine-design` 独立安装后的文件一致性及脚本运行。
- `README.md` 补充 **Design** 分组、`plasticine-design` 能力与单行安装命令。
- `./scripts/project check` 与 `./scripts/project check-install` 全部通过。

## Comments

完成：实现零外部依赖的 `skills/design/plasticine-design/scripts/shoot.mjs`（自动发现本机 Chromium、本地静态服务、Node 22 原生 WebSocket CDP 双视口截图、目标视口宽度溢出判定与退出清理等待）；接入 `.claude-plugin/marketplace.json`（新增 `design` 分组）、`scripts/check-skills.mjs`、`scripts/check-install.mjs`、`package.json` 与 `README.md`。

验证：`./scripts/project check`（4 技能校验、setup-project 校验、plasticine-design 校验含真实 Chromium 桌面+移动双视口截图与溢出/触控热区实测、13 项发布测试、版本一致性校验）与 `./scripts/project check-install`（全部分组与独立安装一致性及安装后脚本运行）全部通过。
