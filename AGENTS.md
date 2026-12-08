## 发布

发布版本前读取 `docs/agents/release.md`，使用 `./scripts/project` 运行发布和检查。

## Project workflow

- 不为 UI 添加任何单元测试。UI 用浏览器、人工检查或适用的端到端测试验证；非 UI 逻辑按项目约定测试。保留并运行适用的已有检查。
- Commit 描述与正文使用中文；可保留 Conventional Commit 类型与 scope。开发完成后 commit。
- 使用 worktree 时，放在当前仓库根目录的 `.worktrees/<name>/`，确认目录被 Git ignore 后再创建。
- 截图、录屏、日志、原始下载、临时脚本和中间文件放在 `.agent-tmp/<task>/`。需要长期保留的结论和附件整理进项目正式文档目录，修正引用。
- 提交时显式暂存本次交付文件，检查 `git diff --cached --name-status` 与暂存 diff，保留未关联的用户改动和暂存状态。
