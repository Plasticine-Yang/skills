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
- `colors` 扩展键：`surface-raised`、`border`、`ink-muted`、`accent-ink`、`danger`、`warning`、`success`。
- `dark`：暗色模式对应的语义色表，结构同 `colors`。
- `typography` 扩展键：`mono`、`base-size`（默认 `16px`）、`line-height`（默认 `1.55`）。
- `radius`：`sm`、`md`、`lg`（及可选 `full`）。
- `motion`：`fast`、`base`、`ease`。
- `allow`：显式豁免静态体检规则的数组（例如某品牌色确实是紫色时写 `allow: [ai-purple-slop]`）。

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

1. 扫描全局样式与主题配置：`tailwind.config.*`、CSS `@theme` / `:root` 变量、Design Token JSON、主布局与高频核心组件。
2. 提炼实际高频使用的底色、表面色、文字色、主强调色与状态色；将散落相近的近似 hex 归一为 1 套语义 token，优先转换为等效 OKLCH 值并注明原色来源。
3. 提取标题/正文/等宽字体栈、圆角档位、间距基准与当前界面模式。
4. 运行初始化并写入 `DESIGN.md` 后，立即执行 `design-tokens.mjs validate`，确保文件无字段缺失。
5. 若发现现有代码存在严重视觉漂移（如 6 种相近灰色、3 套按钮圆角），在 `DESIGN.md` 正文记录目标收敛规则，并与用户确认是否顺手统一，不擅自大规模重构无关页面。

## 4. Master + Page Override 覆写机制

- 项目根目录 `DESIGN.md` 为全局主契约。
- 当某个特殊页面需要局部偏离全局拨盘或色板（例如整体是 `operate` 后台，但包含一个 `persuade` 产品介绍页）时，在 `design/pages/<page-slug>.md` 中仅写需要覆写的 YAML 键与该页原则。
- 读取顺序：先读 `DESIGN.md`，再检查 `design/pages/<page-slug>.md` 并以单页字段覆盖同名主字段。
- 已有 `DESIGN.md` 严禁未经用户明确授权直接用 `--force` 覆盖重建。

## 5. `design-tokens.mjs` 常用命令

脚本位于 `<skill-dir>/scripts/design-tokens.mjs`（按实际安装路径解析）：

```bash
# 1. 按界面模式生成起始契约（若目标已存在默认拒绝覆盖）
node <skill-dir>/scripts/design-tokens.mjs init --mode operate --out DESIGN.md

# 2. 校验 YAML 字段、拨盘范围与模式一致性
node <skill-dir>/scripts/design-tokens.mjs validate DESIGN.md

# 3. 导出 CSS 变量（支持 --page 合并单页覆写，--out 写入文件）
node <skill-dir>/scripts/design-tokens.mjs export DESIGN.md --format css --out src/styles/tokens.css

# 4. 导出 W3C Design Tokens Community Group (DTCG) JSON
node <skill-dir>/scripts/design-tokens.mjs export DESIGN.md --format dtcg --out tokens.json
```
