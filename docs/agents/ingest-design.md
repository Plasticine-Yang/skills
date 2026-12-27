# 新增风格入库 SOP

本流程用于将新的视觉风格沉淀为可独立预览、可被 Agent 直接消费的 `DESIGN.md` 与演示页面，并同步预览媒体。所有入库内容必须彻底去来源化，使用原创文案与占位品牌名，不保留来源站点名、外链或真实第三方品牌标识。

## 输入路径（二选一）

1. **界面录屏**：从录屏中抽帧观察背景材质、色板比例、字体层级、圆角与阴影特征、交互状态与节奏曲线。
2. **外部设计规范**：从任意现有规范文档、Token 表或风格说明中提取核心色值、字体组合、间距密度、动效参数与禁用模式。

## 入库步骤

### 1. 编写 `DESIGN.md`

在 `site/public/designs/<slug>/DESIGN.md` 创建文件（`<slug>` 使用小写 kebab-case）：

- 使用 `plasticine-design/v1` YAML frontmatter，包含 `name`、`mode`（`persuade | operate | read`）、`dials`（`variance`/`motion`/`density`，1–10 整数）、`colors`（推荐 `oklch()`）、可选 `dark`、`typography`、`radius`、`motion`。
- 补充 `gallery` 元数据对象：
  - `category`：`editorial-print | playful-craft | quiet-minimal | tactile-workspace | dark-observatory`
  - `theme`：`light | dark | dual`
  - `swatches`：行内数组格式，3–6 个合法 hex 颜色（如 `["#f6f6f4", "#111111", "#8c8a7e", "#ffe84f"]`）
  - `summary`、`tagline`、`fonts`：非空字符串
- 在 YAML 下方的 Markdown 正文写明 Visual North Star、层级与版式特征、动效节奏及反 AI 廉价感红线。
- 确认正文与 YAML 均不包含任何来源站点名或外部来源链接。

### 2. 校验设计契约

```bash
node skills/design/plasticine-design/scripts/design-tokens.mjs validate site/public/designs/<slug>/DESIGN.md
```

确保零错误且各色对通过 WCAG AA 对比度校验。

### 3. 重建独立演示页

在 `site/public/designs/<slug>/demo/index.html` 编写可独立运行的静态演示页面（本地引用资源，不依赖外部不可控接口）。

为获得真实交互手感与可复现的 30fps 录屏效果，推荐实现 `window.__demoDirector` 真实交互导演协议：

```js
window.__demoDirector = {
  fps: 30,
  durationMs: 9000,
  cursorStart: { x: 960, y: 120 },
  steps: [
    // 首个交互必须在 250ms 内启动，消除开头静止死区
    { at: 180, moveTo: '#primary-tab', duration: 380, offsetX: 0, offsetY: 0 },
    { at: 600, click: '#primary-tab', pressMs: 90 },
    { at: 4600, dragTo: '#slider-handle', to: '#slider-end', duration: 680 },
    // 仅用于无点击入口的特殊准备
    // { at: 2000, run: 'window.__someAction()' },
  ],
};
```

编写 `?capture=1` 适配时请遵守以下要求：

- **禁止在 `?capture=1` 禁用 CSS `transition` 或动画**：录屏引擎通过 Chrome CDP 虚拟时钟逐帧推进真实过渡与 WAAPI/FLIP 动画。
- **禁止硬切状态**：通过真实的 `moveTo`（触发 `:hover` 预反馈）、`click`（触发 `:active` 与 `click`）与 `dragTo`（触发 `pointerdown`/`pointermove`/`pointerup`）驱动界面变化，不要用脚本直接替换 DOM 状态跳过过渡。
- **首个交互在 250ms 内启动**：避免视频开头出现静止死区。
- `?capture=1` 下仅暂停后台自动轮播/无意义循环定时器，避免与导演脚本抢占交互。
- 仍向后兼容旧的 `window.__demoCapture.seek`（`deterministic` 模式），未提供任何协议时退化为实时定时采样模式（`realtime`）。

### 4. 生成并校验画廊索引

```bash
pnpm site:check
```

该命令执行 `node scripts/site-designs.mjs --check`，校验全部 `DESIGN.md` 与 `demo/index.html`，并生成 `site/src/generated/designs.json`（已被 `.gitignore` 忽略，不提交进 Git）。

### 5. 录制预览海报与视频

先检查环境与计划列表：

```bash
node scripts/capture-demo.mjs --slug <slug> --dry-run
```

确认本机具备 Chrome/Chromium 与支持 `libx264` 的 `ffmpeg` 后执行录制：

```bash
node scripts/capture-demo.mjs --slug <slug>
```

引擎会先在注入光标前的 `t = 0` 以 2x 超采样截取静态首帧并编码为 `1280×720` 海报，再切回 1x 并基于 `window.__demoDirector` 以默认 30fps、`--crf 22` 录制真实光标轨迹与微环波纹的 MP4 视频（如需微调码率可传 `--crf <0-51>`）。

产物输出到 `site/public/previews/<slug>.webp` 与 `site/public/previews/<slug>.mp4`（均已被 `.gitignore` 忽略，不进入主分支）。

### 6. 静态检查与多视口验收

```bash
node skills/design/plasticine-design/scripts/lint-ui.mjs site/public/designs/<slug>/demo --design site/public/designs/<slug>/DESIGN.md
node skills/design/plasticine-design/scripts/shoot.mjs site/public/designs/<slug>/demo/index.html --out .agent-tmp/ingest-<slug>
```

检查桌面与移动端截图，确认无控制台错误、无水平溢出、无遮挡或低对比度问题，且页面文案与源码无来源痕迹。

### 7. 同步预览媒体与提交

预览媒体统一存放在独立的 `site-media` prerelease（不占用 `Latest` 标志，也不与正式发版版本冲突）：

```bash
pnpm site:media:upload --slug <slug> --dry-run
pnpm site:media:upload --slug <slug>
```

Git 提交仅包含：

- `site/public/designs/<slug>/DESIGN.md`
- `site/public/designs/<slug>/demo/` 下的源码与必要静态资源

提交前确认 `site/public/previews/`、`site/src/generated/` 与 `.agent-tmp/` 未被暂存。
