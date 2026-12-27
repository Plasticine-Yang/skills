---
schema: plasticine-design/v1
name: "Superr"
mode: persuade
dials:
  variance: 7
  motion: 4
  density: 3
colors:
  bg: "oklch(0.989 0.003 67.8)"
  surface: "oklch(0.957 0.012 59.6)"
  surface-raised: "oklch(1.000 0.000 89.9)"
  surface-recessed: "oklch(0.928 0.016 58.0)"
  border: "oklch(0.205 0.000 89.9)"
  border-subtle: "oklch(0.820 0.012 62.0)"
  ink: "oklch(0.235 0.041 66.8)"
  ink-muted: "oklch(0.450 0.032 62.0)"
  accent: "oklch(0.506 0.151 41.8)"
  accent-ink: "oklch(0.989 0.003 67.8)"
  marker: "oklch(0.708 0.194 44.3)"
  sienna: "oklch(0.592 0.174 42.3)"
  sticker-sky: "oklch(0.623 0.188 259.8)"
  sticker-pink: "oklch(0.735 0.216 341.9)"
  sticker-sprout: "oklch(0.723 0.192 149.6)"
  shadow-mist: "oklch(0.798 0.001 67.8)"
typography:
  display: "'Fraunces', 'Recoleta', 'DM Serif Display', Georgia, serif"
  body: "'Geist', 'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  mono: "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace"
  base-size: "16px"
  line-height: 1.5
radius:
  sm: "8px"
  md: "12px"
  lg: "20px"
  band: "56px"
motion:
  fast: "140ms"
  base: "240ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: playful-craft
  theme: light
  summary: "午后暖阳下的手作笔记本纸面：奶油底色、小写圆润衬线大标题、马克笔橙手写批注与可揭下的姓名贴纸。"
  tagline: "Warm schoolyard notebook in afternoon light. Cream paper, lowercase serif headlines, marker orange notes, and peelable name stickers."
  fonts: "圆润衬线 / Geist"
  swatches: ["#fdfbf9", "#f7efe9", "#2b1a07", "#171717", "#ff6f1e"]
---

# Superr — Style Reference
> Warm schoolyard notebook in soft afternoon light. A cream page, an orange marker uncapped, and a stack of sticker-laminated name labels waiting to be peeled.

**Theme:** light

Superr is a warm schoolyard aesthetic rendered in digital form: a cream-paper canvas, hand-marker orange as the only chromatic accent, and chunky lowercase display type that reads like a fresh notebook scrawled at full volume. The product itself sits front and center like a real physical object — leather-bound notebooks, colored pencils, sticker-laminated name labels — and these objects, not abstract UI illustrations, carry the visual work. Playful illustrated stickers (lightning bolts, bears, hearts, sparkles) scatter across the layout as bursts of personality, treated strictly as decorative punctuation rather than system icons. Every surface stays matte and soft: thin dark borders instead of solid button fills, whisper-light shadows, generous breathing room, and rounded corners that stop at 20px capsules. The result feels like opening a fresh parchi on the first day of term — unhurried, tactile, and slightly mischievous.

## Motion Thesis

- **主角时刻**：点击封面配色药丸时，马克笔橙 `#ff6f1e` 手绘下划线与弯箭头沿 `stroke-dashoffset` 顺笔势重新描边，像摊开新本子时写下的第一条圈注。
- **状态连续性**：切换封面布料配色时，笔记本封面、布脊与松紧带平滑渐染，倾斜实体笔记本经 `spring`（过冲 ≤ 18%）微倾回弹，贴纸错峰轻弹。
- **即时触感**：点击姓名贴卡片平滑更新手写名字并触发纸签轻弹，点击任意角标贴纸触发趣味微晃动，描边胶囊按钮按下保持纸面轻压反馈。
- **预算**：仅过渡 `transform`、`opacity`、`stroke-dashoffset` 与色阶，零布局属性动画与高耗循环；完整遵守 `@media (prefers-reduced-motion: reduce)`。

## Colors

| Name | Value | Role |
|------|-------|------|
| Cream Paper | `#fdfbf9` | Page canvas, card surfaces, button fills — the warm-white ground tone that makes dark borders and orange accents feel like ink and marker on paper |
| Charcoal | `#171717` | Dark borders and separators for elevated surfaces and outlined pill buttons |
| Cocoa Ink | `#2b1a07` | Headline color and decorative borders — a warmer dark inherited from notebook-leather tones instead of pure black |
| Dew Drop | `#f7efe9` | Secondary surface tint, the slightly warmer card layer sitting between the cream canvas and colored accents |
| Deep Caramel | `#a83e04` | High-contrast text and interactive `accent` (`6.06:1` on Cream Paper) used whenever readable orange links, labels, or active indicators are needed |
| Marker Orange | `#ff6f1e` | Signature decorative accent for handwritten annotations, marker underlines, and the rounded footer brand band |
| Burnt Sienna | `#ce500a` | Deeper decorative orange shade for heavy borders and script emphasis |
| Sky Sticker | `#3b82f6` | Decorative illustration accent — sticker characters, sparkle marks, and notebook cover patterns only |
| Bubblegum Sticker | `#ff66cf` | Decorative illustration accent — sticker characters and pink notebook covers only |
| Sprout Sticker | `#22c55e` | Decorative sticker accent and subtle green notebook cover / tag outline |
| Shadow Mist | `#bebcbb` | Desaturated gray under-toning card and button drop shadows |

## Typography

### Rounded Display Serif — All display, heading, and notebook title text
A rounded, slightly soft serif (`Fraunces` with `Recoleta`, `DM Serif Display`, and `Georgia` fallbacks) at weights 500–600. Lowercase is the default; at 80–104px the headline becomes a tactile object rather than a formal title.
- **Weights:** 400, 500, 600
- **Sizes:** 16, 20, 24, 28, 32, 36, 46, 104
- **Line height:** 1.04–1.50
- **Letter spacing:** normal to `-0.02em`

### Clean Grotesque — Secondary body, navigation, and UI labels
`Geist` with `Inter` / `PingFang SC` / `Noto Sans SC` fallbacks. Appears sparingly for navigation links, fine-print captions, and crisp form labels that balance the warmth of the serif.
- **Weights:** 400, 500
- **Sizes:** 14, 16, 18, 20
- **Line height:** 1.50

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing |
|------|--------|--------|------|-------------|----------------|
| caption | Grotesque | 400 | 14px | 1.5 | 0px |
| body-sm | Grotesque | 400 | 16px | 1.5 | 0px |
| body | Serif | 400 | 20px | 1.5 | 0px |
| subheading | Serif | 500 | 24px | 1.4 | 0px |
| heading-sm | Serif | 500 | 28px | 1.35 | 0px |
| heading | Serif | 600 | 36px | 1.2 | -0.01em |
| heading-lg | Serif | 600 | 46px | 1.15 | -0.01em |
| display | Serif | 600 | 104px | 1.04 | -0.02em |

## Spacing & Layout

**Base unit:** 4px

**Density:** comfortable

- **Page max-width:** 1200px
- **Section gap:** 64px
- **Card padding:** 32px
- **Element gap:** 12px

### Border Radius

- **inputs:** 8px
- **cards:** 12px
- **tags:** 20px
- **buttons:** 20px
- **footer band:** 56px

## Components

### Pill Action Button
**Role:** Primary call-to-action surface in header and hero

Cream fill (`#fdfbf9`), `1.5px` Charcoal border (`#171717`), `20px` pill radius, `28px` horizontal padding and `10px` vertical padding, `16px` weight 500 Charcoal text. Subtle `rgba(0,0,0,0.25) 0 1px 2px` paper-lift shadow. No solid colored fill — the button's identity is the crisp dark border on cream paper.

### Display Headline
**Role:** Hero and section-open titles

Rounded display serif at `68–104px`, line-height `1.04`, weight `600`, lowercase, Cocoa Ink (`#2b1a07`). Tight two-line left-aligned stack that reads as a single object.

### Handwritten Caption & Arrow
**Role:** Annotations pointing to objects ("a big blue parchi", "peel me", "fresh ink")

Slightly rotated serif italic annotation in Deep Caramel (`#a83e04`) or decorative Marker Orange (`#ff6f1e`) paired with a thin `1.5px` Charcoal curved SVG arrow with an open line arrowhead.

### Marker Highlight
**Role:** Inline emphasis on a single word inside copy

Text rendered in Deep Caramel (`#a83e04`) for crisp readability, underlined by a rough hand-drawn Marker Orange (`#ff6f1e`) SVG stroke (`3px` weight with gentle wobble).

### Physical Notebook Object
**Role:** Hero centerpiece card

Tilted `5–8°` off-axis tactile notebook with leather/cloth spine stitching, subtle elastic band, colored pencil resting alongside, and layered cream page edge. Supports switching cover colorway without layout shift.

### Name Label Sticker
**Role:** Laminated school-style sticker seated on the notebook cover

White card with `1.5px` Charcoal border, `8px` corner radius, displaying Name, Class, and Roll No. fields that update interactively.

### Sticker Illustration
**Role:** Decorative personality accents

Flat inline SVG stickers (lightning bolt, sparkle star, smiling heart, cute bear badge) using Sky Sticker blue, Bubblegum pink, Sprout green, and Marker Orange with `2px` Charcoal outlines and `5–15°` tilts.

### Footer Brand Band
**Role:** Bottom closer band

Marker Orange (`#ff6f1e`) background with `56px` asymmetric top corner radius and high-contrast Cocoa Ink (`#2b1a07`) text.

## Do's and Don'ts

### Do
- Set headlines in rounded display serif weight 600, lowercase, Cocoa Ink (`#2b1a07`), left-aligned
- Use Deep Caramel (`#a83e04`) for readable orange text/controls and Marker Orange (`#ff6f1e`) for decorative underlines, arrows, and the footer band
- Keep buttons outlined (`1.5px solid #171717` on `#fdfbf9` cream) with `20px` pill radius
- Keep the canvas at Cream Paper (`#fdfbf9`) with Dew Drop (`#f7efe9`) for recessed panels
- Scatter flat dark-outlined SVG stickers at organic angles between `5°` and `15°`

### Don't
- Do not promote Sky Sticker blue, Bubblegum pink, or Sprout green to functional buttons or links
- Do not use solid-filled primary CTA buttons — outlined dark-ink pills are the signature
- Do not capitalize hero headlines or add wide letter-spacing
- Do not use heavy drop shadows beyond `rgba(0,0,0,0.06)` on cards or `rgba(0,0,0,0.25)` on buttons
- Do not introduce gradients, glassmorphism, or glossy 3D renders

## Elevation

- **Card:** `rgba(0, 0, 0, 0.06) 0px 2px 20px 0px`
- **Button:** `rgba(0, 0, 0, 0.25) 0px 1px 2px 0px`

## Surfaces

- **Canvas** (`#fdfbf9`) — Warm cream paper background
- **Surface Tint** (`#f7efe9`) — Slightly warmer Dew Drop panel layer
- **Brand Band** (`#ff6f1e`) — Rounded bottom closer stripe

## Imagery

Object-forward and tactile. Instead of stock photography, physical notebooks, stitched cloth spines, paper edges, colored pencils, laminated name stickers, and flat dark-outlined vector stickers carry the hero frame. Hand-drawn SVG arrows and italic annotations bridge the copy and the object.

## Layout

Asymmetric two-column hero inside a `1200px` centered frame. Minimal top navigation with a small pointing-hand icon mark on the left and a single outlined pill action on the right. The left column holds the lowercase display headline, short warm deck, interactive cover/name controls, and outlined pill button; the right column showcases a large tilted notebook card with live name sticker and scattered SVG stickers.

## Similar Brands

- **Are.na** — Same warm-cream canvas, calm editorial craft, and confident dark-bordered surfaces
- **Gumroad** — Outlined pill buttons on warm paper with playful sticker accents
- **Notion** — Matte paper-like surfaces, crisp dark borders, and friendly sticker personality
- **Muji Stationery** — Tactile notebook sensibility, unhurried whitespace, and object-first presentation
