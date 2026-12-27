---
schema: plasticine-design/v1
name: "Hatch"
mode: persuade
dials:
  variance: 7
  motion: 5
  density: 4
colors:
  bg: "oklch(0.967 0.005 95.1)"
  surface: "oklch(1.000 0.000 89.9)"
  surface-raised: "oklch(1.000 0.000 89.9)"
  surface-recessed: "oklch(0.935 0.006 95.0)"
  border: "oklch(0.000 0.000 0.0)"
  border-subtle: "oklch(0.903 0.005 258.3)"
  ink: "oklch(0.000 0.000 0.0)"
  ink-muted: "oklch(0.321 0.000 89.9)"
  accent: "oklch(0.193 0.111 287.0)"
  accent-ink: "oklch(0.924 0.120 161.0)"
  mint: "oklch(0.924 0.120 161.0)"
  aubergine: "oklch(0.244 0.077 299.3)"
  sky: "oklch(0.776 0.118 251.0)"
  pink: "oklch(0.803 0.135 349.2)"
  peach: "oklch(0.878 0.088 66.3)"
typography:
  display: "'Fraunces', 'DM Serif Display', 'Recoleta', Georgia, serif"
  body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "16px"
  line-height: 1.5
radius:
  sm: "4px"
  md: "12px"
  lg: "16px"
  xl: "40px"
  pill: "9999px"
motion:
  fast: "140ms"
  base: "240ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: playful-craft
  theme: light
  summary: "手绘 zine 撞上粉彩糖果铺：奶油纸底配纯黑细框、薄荷荧光笔刷、纸屑圆点与眨眼蓝色吉祥物。"
  tagline: "Hand-drawn zine meets pastel candy store. Cream paper, crisp black outlines, mint swashes, confetti dots, and a winking blue mascot."
  fonts: "粗衬线 / Inter"
  swatches: ["#f5f4f0", "#000000", "#99ffcc", "#ff99cc", "#7bbbff"]
---

# Hatch — Style Reference
> Hand-drawn zine meets pastel candy store. A cream-paper canvas splashed with mint highlights, confetti dots, and pill-shaped CTAs, where a chunky bold serif whispers fun and a blue mascot winks from the corner.

**Theme:** light

Hatch operates as a playful creative brand on a warm cream canvas: every page reads like a hand-illustrated idea zine rather than a corporate SaaS layout. A chunky high-contrast serif at generous scale with tight negative tracking carries every headline, while a quiet grotesque handles UI and body copy. A four-color pastel quartet — mint, sky, peach, pink — punctuates the cream ground: mint green (`#99ffcc`) energizes primary action buttons and hand-drawn headline swashes, while sky, pink, and peach cycle through confetti dots, board tiles, and illustration traces. Cards, panels, and buttons lean generously rounded (`12–40px`, full pill for the persistent nav button) and stay completely flat with crisp solid black outlines and zero drop shadows. A winking blue speech-bubble mascot with pink headphones anchors the playful tone.

## Motion Thesis

- **主角时刻**：切换 `Mindmap / Storyboard / Zine Grid` 模板时，画布粉彩卡片通过 WAAPI FLIP 空间飞行重排，配合滑动模板胶囊落位新布局。
- **状态连续性**：点击薄荷/粉红/桃橙笔刷药丸时，标题高光与中心枢纽自左向右扫出粉彩刷痕，同步触发角落蓝色吉祥物眨眼与轻跳并轻推纸屑圆点。
- **即时触感**：黑框按钮与模板胶囊保持零投影扁平印刷纸感，按下仅做轻量位移与色阶响应，切换曲线采用克制 `spring`（过冲 ≤ 18%）。
- **预算**：仅过渡 `transform`、`opacity`、`stroke-dashoffset` 与色阶，零布局属性动画；完整响应 `@media (prefers-reduced-motion: reduce)`。

## Colors

| Name | Value | Role |
|------|-------|------|
| Cream Paper | `#f5f4f0` | Page background, canvas — warm off-white softening the pastel quartet |
| Pure White | `#ffffff` | Card and panel surfaces — sits cleanly against the cream ground |
| Ink Black | `#000000` | Primary text, structural borders, icon strokes, card outlines |
| Charcoal | `#222222` | Softer body text and secondary headings |
| Slate | `#333333` | Navigation links and subdued UI labels (`ink-muted`) |
| Fog | `#dddfe2` | Subtle link underlines and hairline dividers inside cards |
| Mint Splash | `#99ffcc` | Primary action button fill (with `#000000` ink, `17.53:1`), headline highlight swashes, active node emphasis |
| Plum Ink | `#160042` | Deep brand `accent` for high-contrast active badges and dark counterweight fills (`17.15:1` on cream) |
| Aubergine | `#26153f` | Deep violet outline variant and dark illustration accents |
| Sky Pop | `#7bbbff` | Mascot body fill, confetti dots, decorative board traces |
| Bubblegum | `#ff99cc` | Mascot headphones, confetti dots, alternate highlight swash |
| Peach Pop | `#ffcc99` | Warm confetti dots, alternate highlight swash, warm trace strokes |

## Typography

### Chunky Display Serif — All headlines, hero display, and nav wordmark
High-contrast bold serif (`Fraunces` / `DM Serif Display` / `Recoleta` with `Georgia` fallback) at weight 700 and tight negative tracking (`-0.028em`). Scales confidently from `28px` section headers to poster-scale hero statements.
- **Weights:** 700
- **Sizes:** 24, 32, 48, 64, 84
- **Line height:** 1.00–1.25
- **Letter spacing:** -0.028em

### Quiet Grotesque — Body copy, UI labels, buttons, nav links
Neutral sans-serif (`Inter` with `PingFang SC` / `Noto Sans SC` fallbacks) at weights 400 and 700. Keeps UI crisp and never competes with the chunky serif voice.
- **Weights:** 400, 700
- **Sizes:** 14, 16, 18, 20
- **Line height:** 1.25–1.55

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing |
|------|--------|--------|------|-------------|----------------|
| caption | Grotesque | 400 | 14px | 1.5 | 0px |
| body | Grotesque | 400 | 16px | 1.55 | 0px |
| subheading | Grotesque | 700 | 18px | 1.35 | 0px |
| heading-sm | Serif | 700 | 32px | 1.18 | -0.9px |
| heading | Serif | 700 | 48px | 1.1 | -1.34px |
| heading-lg | Serif | 700 | 64px | 1.06 | -1.79px |
| display | Serif | 700 | 84px | 1.02 | -2.35px |

## Spacing & Layout

**Base unit:** 4px

**Density:** spacious

- **Page max-width:** 1200px
- **Section gap:** 72px
- **Card padding:** 28px
- **Element gap:** 18px

### Border Radius

- **small:** 4px
- **buttons:** 12px
- **cards:** 16px
- **large panels:** 40px
- **nav pill & tags:** 9999px

## Components

### Mint CTA Button (Filled)
**Role:** Primary call-to-action in hero and board controls

Background `#99ffcc`, text `#000000`, `1.5px solid #000000` border, `12px` radius, padding `10px 18px`, font weight 700.

### Outline Button (Dark)
**Role:** Secondary action paired beside the mint button

Transparent or `#ffffff` fill, `1.5px solid #000000` border, `12px` radius, `#000000` text weight 700.

### Pill Nav CTA
**Role:** Persistent right-hand navigation action

Full `9999px` pill radius, `#99ffcc` fill, `1.5px solid #000000` border, distinguishing the persistent header action from in-page `12px`-radius buttons.

### Board Canvas Card
**Role:** Interactive doodle whiteboard preview frame

Background `#ffffff`, `2px solid #000000` border, `16px` radius, zero drop shadow. Houses editable/switchable zine templates, radiating pastel connection traces, and draggable-feeling sticker nodes.

### Highlighted Headline Swash
**Role:** Hand-drawn highlight behind headline keywords

Irregular organic brush stroke behind selected words in the serif headline (`#99ffcc` mint by default, switchable to `#ff99cc` pink or `#ffcc99` peach).

### Confetti Decoration
**Role:** Scattered playful pastel dots

Small filled circles (`6–14px`) in `#ff99cc`, `#7bbbff`, `#ffcc99`, and `#99ffcc` positioned asymmetrically around the hero headline and whiteboard corners.

### Wink Mascot Character
**Role:** Friendly corner anchor

Inline hand-drawn SVG: round Sky Pop (`#7bbbff`) speech-bubble mascot with thick `#000000` outline, pink (`#ff99cc`) headphones, twinkling cheek blush, and animated eyelid wink.

## Do's and Don'ts

### Do
- Use bold chunky serif (weight 700) for all headlines with tight negative tracking (`-0.028em`)
- Apply an irregular pastel highlight swash behind one or two keywords in the hero headline
- Keep cards crisp white (`#ffffff`) with solid black borders on the warm cream canvas (`#f5f4f0`)
- Pair the mint filled button with a black-outlined companion button
- Keep all surfaces flat with zero box-shadow

### Don't
- Do not add drop shadows or blurred glows anywhere
- Do not fill large card backgrounds with neon mint `#99ffcc` — reserve it for buttons, pills, and highlight swashes
- Do not turn sky blue, pink, or peach into primary body text colors
- Do not use serif headlines below `24px` — switch to clean grotesque for small labels and UI copy
- Do not use photographic stock imagery — keep the visual world strictly typographic and hand-illustrated

## Elevation

Hatch avoids drop shadows entirely. All hierarchy comes from cream canvas + crisp white cards + solid `#000000` borders and pastel swatch accents.

## Surfaces

- **Canvas** (`#f5f4f0`) — Warm cream paper ground
- **Card** (`#ffffff`) — Flat white whiteboard & tile surfaces
- **Mint Action** (`#99ffcc`) — Primary button fill and signature highlight swash
- **Plum Badge** (`#160042`) — High-contrast dark counterweight badge with mint text

## Imagery

Illustration-first and strictly flat. Built from three repeating graphic devices: (1) a winking blue speech-bubble mascot wearing pink headphones; (2) an interactive diagram/whiteboard panel with radiating sky, pink, and peach traces converging on a mint hub; and (3) scattered confetti circles and tiny hand-drawn star marks.

## Layout

Centered `1200px` frame over a full-bleed cream canvas. Minimal top bar with bold serif wordmark left, clean center links, and a full-pill mint button right. Inside the hero frame, a punchy headline with highlight swash and dual buttons lead directly into an interactive infinite idea zine canvas flanked by pastel confetti dots and the winking mascot in the corner.

## Similar Brands

- **Miro Creative Kits** — Friendly collaborative boards with sticker packs and soft pastel accents
- **Mailchimp** — Warm brand mascot paired with high-contrast serif headlines
- **Notion** — Flat bordered paper surfaces and calm editorial structure with playful pops
