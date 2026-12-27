---
schema: plasticine-design/v1
name: "Plasticine Skills — Client Desk"
mode: operate
dials:
  variance: 4
  motion: 5
  density: 7
colors:
  bg: "oklch(0.971 0.007 277.2)"
  surface: "oklch(1.000 0.000 89.9)"
  surface-raised: "oklch(0.995 0.003 286.4)"
  surface-recessed: "oklch(0.940 0.011 269.5)"
  outer-frame: "oklch(0.926 0.015 273.8)"
  border: "oklch(0.923 0.014 272.7)"
  ink: "oklch(0.203 0.014 285.1)"
  ink-muted: "oklch(0.491 0.026 274.3)"
  accent: "oklch(0.244 0.019 284.9)"
  accent-ink: "oklch(1.000 0.000 89.9)"
  lime: "oklch(0.923 0.205 118.5)"
  lime-ink: "oklch(0.242 0.063 127.8)"
  lavender: "oklch(0.897 0.024 275.3)"
  lavender-soft: "oklch(0.938 0.014 272.7)"
  mint: "oklch(0.863 0.030 156.6)"
  mint-deep: "oklch(0.825 0.040 155.8)"
  teal: "oklch(0.800 0.126 182.1)"
  teal-soft: "oklch(0.763 0.099 210.4)"
  bar-muted: "oklch(0.953 0.010 297.6)"
typography:
  display: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', 'Inter Variable', 'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Inter Variable', 'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "14px"
  line-height: 1.45
radius:
  sm: "10px"
  md: "16px"
  lg: "24px"
  full: "9999px"
motion:
  fast: "140ms"
  base: "260ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
---

# Plasticine Skills — Client Desk Workbench

> Soft fog-gray Bento workbench framed with near-black pill navigation, a lavender prism hero panel, electric lime peak highlights, frosted mint install card, and crisp teal donut telemetry.

**Theme:** light

## Visual North Star

将 Plasticine Skills GitHub Pages 从单一技能落地页重构为面向多技能扩展的 **Client Desk 产品界面工作台**。柔和雾灰外框（`outer-frame`）包裹圆角画布（`bg`），内部由纯白 `24px` 圆角 Bento 面板构成；近黑胶囊（`accent`）承担主导航与主操作，色彩严格配给在薰衣草棱镜主面板、单个荧光青柠高亮柱/徽标、磨砂薄荷 CLI 安装卡以及青绿契约分布环四处。

## Three-Layer Architecture

1. **`/` — Skills 工作台总览**：从 `.claude-plugin/marketplace.json` 与 `skills/**/SKILL.md` 自动汇聚全仓分组与技能；包含多技能目录与分组筛选、CLI 安装与 `-g` 作用域弹簧开关、`DESIGN.md` 分类柱状图与模式/明暗环形图。
2. **`/skills/plasticine-design/` — 技能详情工作台**：集中呈现 `plasticine-design` 的手动触发规格、六种意图按需路由表、三个零依赖脚本交互台、六条设计底线、安装命令与契约实样。
3. **`/designs/` — `DESIGN.md` 收藏工作台**：吸顶分类与模式/明暗筛选条 + 极简 3 列 Bento 画廊；每张卡片仅保留 **16:9 动态预览舞台、纯色块色板条、风格标题 `<h3>` 与操作栏（查看 DESIGN.md / 复制 / 打开 Demo ↗）**，剔除色值文字、中英文介绍与元数据冗余行。

## Motion Thesis

- **Focal Moment（主角时刻）**：`operate` 模式下零装饰性首屏入场，全部预算投入真实交互切换——总览页 `DESIGN.md` 契约切换 `按模式 ↔ 按明暗` 时 `rAF` 缓出滚变 KPI 数字与 SVG 环形弧长，分类柱状图通过 `scaleY` 与顶部跟随青柠徽章联动反馈。
- **Continuity（状态连续性）**：顶栏黑胶囊导航使用 `clip-path` 滑动指示层（`320ms spring`）呈现当前路由与悬停预览；`plasticine-design` 详情页脚本切换与抽屉 `<dialog>` 滑入保持空间连贯。
- **Feedback（即时触感）**：磨砂薄荷卡 `role="switch"` 作用域开关使用 `spring`（过冲 ≤ 18%）滑移并同步切换项目/全局安装命令；按钮响应 `:active` 微按压回弹并弹出右下角暗色 Toast。
- **Budget（性能与频率预算）**：仅动画化 `transform`、`opacity`、`clip-path` 与 SVG 几何属性，零布局属性过渡、零 `transition: all`、零循环装饰；全站遵循 `prefers-reduced-motion: reduce`。

## Colors & Surfaces

| Token | Role |
| --- | --- |
| `outer-frame` | 桌面端柔和雾灰外围衬底，托起圆角工作台壳体 |
| `bg` | 工作台主画布底色 |
| `surface` | 纯白 Bento 面板、左栏图标轨、胶囊控件底色 |
| `surface-recessed` | 凹槽列表项、筛选轨道、柱底色与进度轨底色（无边框分层） |
| `border` | 1px 细描边与次级胶囊边缘 |
| `ink` / `ink-muted` | 主文字与次级文字（在 `bg`、`surface` 与彩底上均守住 ≥ 4.5:1 对比度；薰衣草与薄荷底色上的正文一律使用 `ink`） |
| `accent` / `accent-ink` | 近黑激活胶囊、主操作按钮与 Toast 底色/文字 |
| `lime` / `lime-ink` | 单枚版本号/状态微标签与最高分类柱高亮，配深橄榄黑字 |
| `lavender` → `lavender-soft` | 左列跨两行棱镜主面板渐变背景 |
| `mint` → `mint-deep` | 磨砂薄荷 CLI 安装卡渐变表面 |
| `teal` / `teal-soft` | `DESIGN.md` 契约环形图主弧与次弧 |

## Typography & Spacing

- **Display & KPI**: `Plus Jakarta Sans Variable`（配 `Inter Variable` 与中文字体回退），负字距 `-0.03em`，所有数字读数启用 `tabular-nums`。
- **Body & UI**: `Inter Variable`，基础字号 `14px`，行高 `1.45`，全站最小可读字号 ≥ `12px`。
- **Mono**: `JetBrains Mono Variable`，仅用于 CLI 命令、文件路径、意图 ID、脚本名与契约片段。
- **Radius**: 仅使用 `sm` (`10px`)、`md` (`16px`)、`lg` (`24px`)、`full` (`9999px`)。
- **Touch Targets**: 移动端（≤ `768px`）所有可见交互控件均保证 ≥ `44×44px`。

## Do's and Don'ts

- **Do**: 依靠纯白与雾灰明度差组织 Bento 面板；内部子项用 `surface-recessed` 凹槽块分层；全局焦点环放在 `@layer base` 内并使用柔和圆角 `box-shadow`。
- **Don't**: 不使用卡片套卡片（双边框嵌套）、不裸写 `#hex` 色值、不在标题上方添加大写眉标药丸、不放 Emoji 充当 UI 图标、不在 `lime` 上放白字、不在 `lavender`/`mint` 彩底上铺低对比灰字。
