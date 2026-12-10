# DESIGN.md 双层契约规范

`DESIGN.md` 是整个项目的唯一视觉真相源，融合机读 YAML frontmatter（严格 token）与可读 Markdown 正文（审美原则、视觉锚点与红线）。

## 1. Schema 定义（`plasticine-design/v1`）

### 必填字段

| 字段 | 类型与约束 | 用途 |
| --- | --- | --- |
| `schema` | 固定为 `plasticine-design/v1` | 版本标识与校验入口 |
| `mode` | `persuade` \| `operate` \| `read` | 决定界面审美尺度与默认边界 |
| `dials.variance` | 整数 `1`–`10` | 构图张力与非对称程度 |
| `dials.motion` | 整数 `1`–`10` | 动效强度与编排复杂度 |
| `dials.density` | 整数 `1`–`10` | 留白尺度与信息密度 |
| `colors` | 至少含 `bg`、`surface`、`ink`、`accent` | 语义色彩，优先 `oklch(L C H)` |
| `typography` | 至少含 `display`、`body` | 标题与正文字体栈（中文项目显式补 CJK 回退） |

### 推荐可选字段

- `name`：项目或产品名称。
- `colors` 扩展键：`surface-raised`、`surface-recessed`（输入凹槽与滑块轨道）、`border`、`ink-muted`、`accent-ink`、`danger`、`warning`、`success`。
- `dark`：暗色模式对应的语义色表，结构同 `colors`。
- `typography` 扩展键：`mono`、`base-size`（默认 `16px`）、`line-height`（默认 `1.55`）。
- `radius`：`sm`、`md`、`lg`（及可选 `full`）。
- `motion`：`fast`、`base`、`ease`。
- `allow`：显式豁免静态体检规则的项目级数组（例如品牌主色确为紫色时写 `allow: [no-ai-purple-slop]`）。更推荐用局部行内注释豁免（`/* pd-disable-next-line <rule>: 原因 */` 或 `<!-- pd-disable <rule>: 原因 -->`）并配合 `--report-unused-ignores` 清理失效豁免。

### 边界：产品真相 vs. 视觉契约 & 命名法则

- **产品真相不随换皮改变**：产品受众、核心任务、真实业务文案与合规约束属于产品真相；`DESIGN.md` 只管视觉决策，视觉改版不得顺手编造数据或篡改业务事实。
- **0-to-1 先种子后固化**：完全从零新建时，可先落盘方向、模式与核心色作为种子，待首版界面视觉稳定后，再把收敛后的真实字阶、圆角与配色回写固化进 `DESIGN.md`，避免事前拍脑袋造出大量未消费 token。
- **使用命名法则（Named Rules）**：在正文用简短命名法则写清关键红线（如“**单强调色法则**：主强调色面积 ≤ 5%–10%”“**默认扁平法则**：静态无阴影，仅状态抬升时加柔和阴影”），比泛泛列表更能稳定约束迭代。
- **正文具象化**：在正文写明材质隐喻、1 个视觉母题、控件解剖（主次按钮/输入槽/加载态）与风格级禁用字表，避免流于泛泛形容词。

## 2. 模糊需求补全（Enhance Brief）

当用户只给出一句模糊想法（如“做个 AI 仪表盘”或“写个高大上的落地页”）时，先补全六要素再生成 `DESIGN.md`，缺失的关键业务决定只问最影响结构的 1–2 个问题，不发长问卷：

1. **Concrete Subject**：具体解决什么产品问题，呈现哪些真实数据或内容（杜绝 `Lorem ipsum` 与空洞口号）。
2. **Audience & Context**：使用者的角色、使用频率与设备主屏（桌面常驻工具 vs 移动碎片浏览）。
3. **Primary Task**：打开页面 5 秒内最核心的一个动作。
4. **Surface Mode & Dials**：选定唯一 `mode` 与三项拨盘初始值。
5. **Visual Anchor**：整页唯一的主视觉焦点（如流体排版主标题、实时指标主卡或高密度主表）。
6. **Non-Goals**：本轮明确不做的视觉装饰（例如“不做多色徽章、不做浮动毛玻璃”）。

## 3. 逆向抽取（`extract` 流程）

当接手已有项目或参考站、但仓库缺少 `DESIGN.md` 时，按顺序沉淀：

1. 扫描全局样式与主题配置：`tailwind.config.*`、CSS `@theme` / `:root`、Design Token JSON、主布局与核心组件。
2. 提炼底色、表面色、文字色、主强调色与状态色；相近 hex 归一为 1 套语义 token，优先转 OKLCH 并注明来源。
3. 提取字体栈、圆角档位、间距基准与界面模式。
4. 写入 `DESIGN.md` 后立即运行 `design-tokens.mjs validate`。
5. 若现存代码有严重漂移（如 6 种相近灰），在正文记录收敛规则并与用户确认，不擅自改无关页面。

## 4. 外部导入与内置 `presets/` 风格库

- **单项目导入（不改 skill）**：收到社区或外部纯 Markdown `DESIGN.md`（如 `designsmd.vercel.app`、`yunn-design`）时，完整保留原文材质与反模式正文，仅在顶部补齐 `plasticine-design/v1` YAML（色号转 OKLCH，补 `mode`/`dials`/`typography`），落盘至项目根目录 `DESIGN.md` 并通过 `validate`。
- **内置 `presets/` 风格库（按需读取）**：仅当用户要求把喜爱的设计抽成长期复用预设时，整理为合法 `plasticine-design/v1` 文件写入 `<skill-dir>/presets/<slug>.md`（克制在 3–8 套高频风格，不在常规任务预加载）；新建项目时用 `presets` 查看并用 `init --preset <slug>` 初始化。

## 5. Master + Page / Theme Override 覆写机制

- 项目根目录 `DESIGN.md` 为全局主契约与默认主题；已有文件严禁未经授权用 `--force` 覆盖。
- **单页覆写**：局部页面偏离主拨盘或色板时，在 `design/pages/<page-slug>.md` 仅写差异 YAML 键与该页原则（先读主契约再覆盖同名字段）。
- **多皮肤主题切换**：仅亮/暗切换用单份 `DESIGN.md` 的 `colors` + `dark`；多风格皮肤切换时，把各皮肤差异写入 `design/themes/<slug>.md`，DOM 用 `data-skin="<slug>"` 与 `data-theme="light|dark"` 正交解耦，导出时传 `--themes-dir design/themes`。

## 6. `design-tokens.mjs` 常用命令

脚本位于 `<skill-dir>/scripts/design-tokens.mjs`：

```bash
# 1. 列出内置预设，或按模式/预设初始化（拒绝覆盖已有文件）
node <skill-dir>/scripts/design-tokens.mjs presets [--json]
node <skill-dir>/scripts/design-tokens.mjs init --mode operate --out DESIGN.md
node <skill-dir>/scripts/design-tokens.mjs init --preset dieter-rams-functional --name "App" --out DESIGN.md

# 2. 校验主契约与可选多主题目录
node <skill-dir>/scripts/design-tokens.mjs validate DESIGN.md [--themes-dir design/themes]

# 3. 导出 CSS 变量（支持 --page 单页覆写，--themes-dir 多皮肤合并，--theme-attr 默认 data-skin）
node <skill-dir>/scripts/design-tokens.mjs export DESIGN.md --format css --themes-dir design/themes --out src/styles/tokens.css

# 4. 导出 W3C DTCG JSON
node <skill-dir>/scripts/design-tokens.mjs export DESIGN.md --format dtcg --out tokens.json
```
