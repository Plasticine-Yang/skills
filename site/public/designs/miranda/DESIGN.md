---
schema: plasticine-design/v1
name: "Miranda"
mode: persuade
dials:
  variance: 8
  motion: 4
  density: 5
colors:
  bg: "oklch(0.903 0.006 59.6)"
  surface: "oklch(0.830 0.014 71.3)"
  surface-raised: "oklch(0.927 0.007 67.7)"
  surface-recessed: "oklch(0.790 0.015 70.8)"
  border: "oklch(0.683 0.014 71.3)"
  border-strong: "oklch(0.230 0.004 106.7)"
  ink: "oklch(0.230 0.004 106.7)"
  ink-muted: "oklch(0.397 0.011 67.5)"
  accent: "oklch(0.548 0.173 37.0)"
  accent-ink: "oklch(0.985 0.003 75.0)"
  charcoal: "oklch(0.506 0.010 67.6)"
  pure-black: "oklch(0.000 0.000 0.0)"
typography:
  display: "'Bodoni Moda', 'Playfair Display', 'Didot', Georgia, serif"
  body: "'Source Serif 4', 'Newsreader', 'Iowan Old Style', Georgia, serif"
  mono: "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace"
  base-size: "15px"
  line-height: 1.38
radius:
  sm: "3px"
  md: "8px"
  lg: "12px"
motion:
  fast: "140ms"
  base: "240ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: editorial-print
  theme: light
  summary: "老派暖羊皮数字大报：超大压缩衬线报头、细线多栏排版与余烬橙手盖印章。"
  tagline: "Old-world broadsheet on warm cream — newspaper editorial for the digital age."
  fonts: "Bodoni Moda / Source Serif 4"
  swatches: ["#e2dedb", "#cdc6be", "#1d1d1b", "#69645f", "#c03f13"]
---

# Miranda — Style Reference
> Old-world broadsheet on warm cream — newspaper editorial for the digital age.

**Theme:** light

A vintage broadsheet portfolio rendered on warm parchment stock (`#e2dedb`). Near-black ink (`#1d1d1b`) dominates text, rules, and monumental editorial banners; the cream canvas stays quiet and matte, never clinical. Display type is the brand: enormous high-contrast serifs with negative tracking and sub-`1.0` line-heights so letters nearly crowd one another, mimicking woodblock print and 19th-century poster lettering. One warm ember-orange accent (`#c03f13`) appears sparingly — a postal stamp, a NEW tag, a star mark — like a hand-stamped seal. Components stay flat and sharp-edged; depth comes from typographic scale, hairline newspaper rules, and stark ink-on-parchment contrast.

## Motion Thesis

- **主角时刻**：点击 `STAMP` 触发实体余烬橙 `#c03f13` 邮戳物理压印落位，从 `scale(1.18) rotate(-8deg)` 干脆砸落并以 `spring` 过冲回弹至 `scale(1) rotate(-4deg)`，伴随细线压痕扩散环。
- **状态连续性**：点击报头期号时，墨黑激活底块滑动切换，通栏大字报头执行 `clip-path` 横向裁切揭示，三栏细线头版稿件与雕版图版错峰滑入；右侧栏位切换时共享余烬橙游标沿条目纵轨平滑移动。
- **即时触感**：期号选项卡、栏位标题与 `STAMP` 按钮在 `140ms` 内响应反色切换与微按压（`scale(0.96)`），保持铅印大报干脆利落的机械手感。
- **预算**：仅动画化 `transform`、`opacity` 与 `clip-path`，零布局属性过渡、零持续循环动效；全页动效严格遵守 `@media (prefers-reduced-motion: reduce)` 降级。

## Colors

| Name | Value | Role |
|------|-------|------|
| Parchment | `#e2dedb` | Page background, broadsheet stock, image matte areas |
| Bone Cream | `#cdc6be` | Card surfaces, secondary inset columns slightly darker than parchment |
| Light Newsprint | `#eae6e2` | Subtle raised highlight strip for active story focus |
| Ink Black | `#1d1d1b` | Primary text, rules, nav borders, monumental display banner fills |
| Muted Ink | `#4b4641` | High-contrast secondary copy, bylines, and column metadata (`6.98:1` on Parchment, `5.51:1` on Bone Cream) |
| Charcoal | `#69645f` | Decorative rules and subdued large-scale captions only |
| Pure Black | `#000000` | Deepest structural hairline emphasis |
| Ember Orange | `#c03f13` | Single chromatic punctuation — stamp seals, NEW tags, active index stars (`3.96:1` on Parchment; `#f5f2ee`/`#fcfaf7` text on fill `>= 4.75:1`) |

## Typography

### Display Serif — Oversized banners and woodblock mastheads
High-contrast condensed display serif (`Bodoni Moda`, `Playfair Display`, `Didot`, `Georgia` fallback). Used at dramatic sizes (`48px`–`120px+`) with tight negative tracking (`-0.04em` to `-0.06em`) and compressed line-height (`0.78`–`0.92`) so headlines press tightly like handset lead type.
- **Weights:** 700, 800, 900
- **Sizes:** 32px, 48px, 68px, 86px, 118px
- **Line height:** 0.78–0.94
- **Letter spacing:** `-0.055em` to `-0.025em`

### Editorial Serif — Body text, nav, links, column descriptions
Literary old-style serif (`Source Serif 4`, `Newsreader`, `Iowan Old Style`, `Georgia` fallback) carrying every column paragraph, header label, and byline.
- **Weights:** 400, 500, 600
- **Sizes:** 13px, 15px, 16px, 19px, 24px, 32px
- **Line height:** 1.15–1.42
- **Letter spacing:** `-0.02em` to `0em`

### Mono — Issue codes, edition stamps, and archival indices
Compact monospace (`IBM Plex Mono`, `ui-monospace` fallback) for edition dates, page folios, and registration numbers.

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing |
|------|--------|--------|------|-------------|----------------|
| caption | Mono / Serif | 400 | 12px | 1.25 | 0.02em |
| body-sm | Editorial Serif | 400 | 14px | 1.38 | -0.01em |
| body | Editorial Serif | 400 | 15px | 1.4 | -0.01em |
| subheading | Editorial Serif | 500 | 20px | 1.18 | -0.02em |
| heading-sm | Display Serif | 700 | 28px | 1.02 | -0.03em |
| heading | Display Serif | 800 | 48px | 0.9 | -0.04em |
| display | Display Serif | 900 | 96px | 0.8 | -0.055em |

## Spacing & Layout

**Base unit:** 4px

**Density:** balanced

- **Page max-width:** 1440px
- **Section gap:** 36–44px
- **Card padding:** 20–24px
- **Element gap:** 12–16px

### Border Radius

- **tags:** 3px
- **buttons:** 3px
- **plates/images:** 0px
- **stamp panels:** 12px

## Components

### Editorial Masthead Bar
**Role:** Top newspaper strip

Full-width Parchment (`#e2dedb`) bar with edition location left, centered publication wordmark in Editorial Serif, and issue switcher or menu control right. Separated from the sheet by a crisp `1px solid #1d1d1b` bottom rule.

### Monumental Banner Block
**Role:** Hero / section divider masthead

Full-width Ink Black (`#1d1d1b`) band spanning the column grid with oversized compressed Display Serif lettering in Parchment (`#e2dedb`). Line-height `0.78`–`0.84` and tight negative tracking create unmistakable broadsheet impact.

### Three-Column Broadsheet Grid
**Role:** Lead story and front-page dispatches

Three equal columns divided by vertical `1px solid #1d1d1b` hairline rules. Combines engraved/geometric SVG plates (`0px` radius), drop-cap lead copy, and crisp bylines in Muted Ink (`#4b4641`).

### NEW / Edition Tag
**Role:** Freshness or section seal

Tight `3px`-radius square badge, Ember Orange (`#c03f13`) background, high-contrast warm off-white text (`#fcfaf7`). Sits inline with headline titles — the signature chromatic punctuation on the page.

### Perforated Stamp Seal
**Role:** Interactive editorial accent and issue mark

Dashed/perforated stamp border (`12px` radius) with Ember Orange (`#c03f13`) sunburst SVG mark, edition number, and archival metadata lines. Functions as a collector's seal and issue indicator.

### Drop Cap Lead Column
**Role:** Featured article opening

Oversized Display Serif drop cap anchored flush-left at the opening of the lead dispatch, floated beside tight Editorial Serif body copy.

### Issue Switcher Tabs
**Role:** Interactive edition selector

Flat sharp-cornered (`3px`) tabs separated by hairline rules. Active edition flips to Ink Black (`#1d1d1b`) fill with Parchment (`#e2dedb`) text, optionally stamped with an Ember Orange marker.

### Text Link with Underline
**Role:** Inline editorial cross-reference

Editorial Serif link in Ink Black (`#1d1d1b`), `1px` underline offset `3px`. Hover shifts cleanly to Ember Orange (`#c03f13`) or Pure Black.

## Do's and Don'ts

### Do
- Keep the canvas matte Parchment (`#e2dedb`) and inset panels Bone Cream (`#cdc6be`) — never clinical pure white.
- Set monumental banners at extreme display scale with line-height `< 0.9` and negative letter-spacing so characters lock together like woodblock print.
- Use `1px` Ink Black hairline rules horizontally and vertically to build authentic broadsheet columns.
- Reserve Ember Orange (`#c03f13`) strictly for small seals, stamps, NEW tags, and active highlights — monochrome dominance gives it power.
- Keep plates and artwork sharp-cornered (`0px` radius) and flush inside their column frame.

### Don't
- Don't add gradients, glassmorphism, or glossy blur effects.
- Don't use border-radius above `12px` anywhere — sharp geometry is the broadsheet signature.
- Don't introduce secondary saturated brand colors alongside Ember Orange.
- Don't replace display and editorial serifs with generic system sans-serifs for headlines or body paragraphs.
- Don't center-align long body paragraphs — keep newspaper columns flush-left.

## Elevation

Elevation is flat print stock with crisp hairline structure:
- **Subtle inset press:** optional directional ink shadow (`-4px 4px 0 rgba(29, 29, 27, 0.12)`) reserved strictly for pinned folio plates or highlighted clippings.

## Surfaces

- **Parchment** (`#e2dedb`) — Full-bleed broadsheet canvas
- **Bone Cream** (`#cdc6be`) — Secondary column panels and inset dispatch boxes
- **Ink Black** (`#1d1d1b`) — Monumental banner bands and active tab fills
- **Pure Black** (`#000000`) — Double-rule masthead framing

## Imagery

Artwork relies on woodcut-inspired monochrome SVG engravings, geometric registration frames, halftone-line architectural sketches, and a perforated Ember Orange (`#c03f13`) sunburst seal. All plates crop flush with `0px` corners inside column frames, evoking curated vintage broadsheet prints.

## Layout

Full-bleed matte parchment page capped at `1440px` centered. A thin masthead bar opens the sheet, immediately anchored by a three-column top strip (issue date & index / monumental serif title / interactive stamp seal), crashing into a full-width Ink Black display banner. Below the banner, a tight multi-column broadsheet spread separated by `1px` vertical rules houses the lead drop-cap story, an engraved plate, and selectable dispatch notes. Every element aligns strictly to the newspaper column grid with balanced vertical rhythm.

## Similar Brands

- **19th-Century Broadsheets** — Same warm rag paper stock, vertical column rules, and compressed woodblock display banners.
- **Architectural Print Monographs** — Same sharp-cornered plates, monochrome dominance, and single vermilion/ember collector's stamp.
- **Independent Literary Zines** — Same tactile serif pairing, drop-cap openings, and deliberate editorial pacing.
