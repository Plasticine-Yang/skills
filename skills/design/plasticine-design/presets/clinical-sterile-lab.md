---
schema: plasticine-design/v1
name: "Clinical Sterile Lab（无菌实验室）"
mode: operate
dials:
  variance: 5
  motion: 4
  density: 6
colors:
  bg: "oklch(0.971 0.008 242)"
  surface: "oklch(1.000 0.000 0)"
  surface-raised: "oklch(1.000 0.000 0)"
  surface-recessed: "oklch(0.949 0.015 235)"
  border: "oklch(0.898 0.025 238)"
  ink: "oklch(0.247 0.039 243)"
  ink-muted: "oklch(0.49 0.04 240)"
  accent: "oklch(0.600 0.141 242)"
  accent-ink: "oklch(0.99 0.002 242)"
  danger: "oklch(0.546 0.195 27)"
  success: "oklch(0.56 0.14 165)"
dark:
  bg: "oklch(0.16 0.02 243)"
  surface: "oklch(0.20 0.024 243)"
  surface-raised: "oklch(0.24 0.026 243)"
  surface-recessed: "oklch(0.13 0.018 243)"
  border: "oklch(0.33 0.03 240)"
  ink: "oklch(0.95 0.008 240)"
  ink-muted: "oklch(0.72 0.02 240)"
  accent: "oklch(0.72 0.14 235)"
  accent-ink: "oklch(0.15 0.025 243)"
typography:
  display: "'Space Grotesk', 'Geist', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Geist', 'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, monospace"
  base-size: 15px
  line-height: 1.6
radius:
  sm: 4px
  md: 8px
  lg: 10px
motion:
  fast: 160ms
  base: 220ms
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
---

# Visual North Star

- **产品定位与受众**：面向生物科技、精准医疗、科研分析 SaaS 与实验室仪器监测台的 ISO-5 无菌级精密界面。
- **材质隐喻与标志性母题**：医用冷白洁净室底面（`bg`）配无菌纯白监视卡（`surface`）与生理盐水浅蓝槽（`surface-recessed`）；以极浅 `20px` 实验室测量暗网格、细冷蓝描边与 `ISO-5 // BIO-SAFE` 样本编号标签作为标志性母题。
- **单一视觉锚点**：主诊断监视卡或生理盐水蓝主操作触发区领衔视线，所有指标、图表与参数各自安放在独立边界内互不重叠。
- **色彩与层次分工**：冷白与冰蓝构成冷静无菌基调，薄荷绿只用于正常状态确认，生物警示红（`danger`）严格克制在视口 2% 以内以保留警报张力。

## Component & Layout Rules

- **测量栅格与高密表格**：对齐 `8px` 间距阶梯与 `12` 列布局；高密度实验参数表优先 `1px` 水平分割线，避免卡片套卡片。
- **控件解剖**：
  - *主/次按钮*：`4px` 克制圆角；主按钮采用生理盐水蓝实底白字，按压微降 `1px` 无荧光外光晕；次按钮白底配冷蓝细边，悬停泛出 `surface-recessed` 浅蓝。
  - *输入槽与焦点*：输入凹槽与次级表头用 `surface-recessed`，上方置等宽标签（如 `SPECIMEN_ID`）；`:focus-visible` 呈现清晰 `1.5px` 生理盐水蓝边环，校验错误紧贴下方用警示红展示。
  - *状态与加载*：方正矩形状态微标签（`4px` 圆角），加载用水平检定进度条或冷蓝骨架行，不做旋转花哨圆环。
- **数字与无障碍**：全部科研读数开启 `tabular-nums`；移动端折叠为单列并保证 `44×44px` 触控热区与零水平溢出。

## Anti-Slop Redlines

- **单强调色法则**：大面积只用生理盐水蓝作交互主色，禁止大块红色填充或糖果多色状态徽章汤。
- **默认扁平法则**：面板仅靠 `1px` 校准细线与极轻冷调阴影区分层次，禁用夸张浮卡与漂浮装饰光斑。
- **风格禁用清单**：禁止暖米棕色调、赛博霓虹紫粉渐变、衬线字体、`Inter`、Emoji 与纯黑 `#000000`。
- 动效采用干净阻尼（`160ms–220ms`），只驱动 `transform` 与 `opacity`，并严格遵守 `prefers-reduced-motion`。

## Page Overrides

- 若存在高频监测大屏子页，可在 `design/pages/<page-slug>.md` 将 `dials.density` 调至 `8` 提高同屏参数容量。
