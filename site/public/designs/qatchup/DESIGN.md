---
schema: plasticine-design/v1
name: "Qatchup"
mode: persuade
dials:
  variance: 5
  motion: 4
  density: 4
colors:
  bg: "oklch(0.985 0.000 89.9)"
  surface: "oklch(1.000 0.000 89.9)"
  surface-raised: "oklch(0.967 0.001 286.4)"
  surface-recessed: "oklch(0.947 0.004 286.3)"
  border: "oklch(0.920 0.004 286.3)"
  border-strong: "oklch(0.521 0.000 89.9)"
  fog: "oklch(0.683 0.000 89.9)"
  ash: "oklch(0.764 0.000 89.9)"
  mist: "oklch(0.845 0.000 89.9)"
  ink: "oklch(0.134 0.000 89.9)"
  ink-soft: "oklch(0.252 0.000 89.9)"
  ink-muted: "oklch(0.464 0.000 89.9)"
  accent: "oklch(0.281 0.000 89.9)"
  accent-ink: "oklch(0.985 0.000 89.9)"
typography:
  display: "'Inter', 'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif"
  body: "'Inter', 'PingFang SC', 'Noto Sans SC', sans-serif"
  script: "'Caveat', 'Kalam', 'Patrick Hand', cursive"
  mono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace"
  base-size: "16px"
  line-height: 1.5
radius:
  sm: "12px"
  md: "16px"
  lg: "32px"
  full: "999px"
motion:
  fast: "150ms"
  base: "260ms"
  exit: "140ms"
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring: "cubic-bezier(0.34, 1.18, 0.64, 1)"
gallery:
  category: quiet-minimal
  theme: light
  summary: "近无彩灰阶暖纸书信风：负字距无衬线、细影悬浮卡、胶囊按钮与唯一手写体签名。"
  tagline: "Ink on warm paper, whispered quietly. Layered hairline shadows, tight sans type, and a single handwritten signature."
  fonts: "Inter / Caveat"
  swatches: ["#fafafa", "#f4f4f5", "#080808", "#696969", "#cccccc"]
---

# Qatchup — Style Reference
> Ink on warm paper, whispered quietly.

**Theme:** light

A near-achromatic canvas built on calm typographic restraint: fine gray grid paper under warm white `#fafafa`, tight negative-tracked sans headlines at weight 400, pill-shaped controls, and 32px cards lifted by whisper-thin layered shadows rather than heavy color fills. A single handwritten script face appears once as a human signature — bringing warmth and quiet personality into an otherwise architectural rhythm.

## Motion Thesis

- **Focal Moment（主角时刻）**：轻回复确认后插入柔纸回复气泡，并触发全页唯一手写体签名的 SVG 路径 `stroke-dashoffset` 书写感描边绘制，将克制灰阶书信落点收束于一笔温润落款。
- **Continuity（状态连续性）**：点击好友近况行时，条目轻抬升并承接右侧信笺的平滑淡出滑入切卡（`translateY` + `opacity`），让抽换便笺的先后次序清晰连续。
- **Feedback（即时触感）**：深浅胶囊按钮与轻回复药丸响应 `150ms` 轻按压与 `spring`（过冲 ≤ 18%）微落位，选中态、气泡插入与 `Replied` 时间标同步联动。
- **Budget（性能与频率预算）**：仅动画化 `transform`、`opacity`、`stroke-dashoffset` 与色阶，零布局属性过渡、零持续背景动画；严格支持 `prefers-reduced-motion: reduce`。

## Colors

| Name | Value | Role |
|------|-------|------|
| Bone | `oklch(0.985 0.000 89.9)` (`#fafafa`) | Primary page canvas and warm white base |
| Paper | `oklch(1.000 0.000 89.9)` (`#ffffff`) | Floating note card surface |
| Cream | `oklch(0.967 0.001 286.4)` (`#f4f4f5`) | Secondary pill fill, subtle hover wash, nested option band |
| Recessed | `oklch(0.947 0.004 286.3)` (`#ededf0`) | Active row highlight, input slot |
| Charcoal | `oklch(0.134 0.000 89.9)` (`#080808`) | Display headings and primary wordmark |
| Graphite | `oklch(0.252 0.000 89.9)` (`#222222`) | Primary body text and icon strokes |
| Mid Ink | `oklch(0.281 0.000 89.9)` (`#292929`) | Dark pill primary button fill |
| Muted Ink | `oklch(0.464 0.000 89.9)` (`#595959`) | High-contrast secondary copy and metadata (`>= 6.7:1` on Bone) |
| Steel | `oklch(0.521 0.000 89.9)` (`#696969`) | Structural line accents, inactive icons |
| Fog | `oklch(0.683 0.000 89.9)` (`#999999`) | Tertiary timestamps and faint rules |
| Ash | `oklch(0.764 0.000 89.9)` (`#b2b2b2`) | Subtle inner separators |
| Mist | `oklch(0.845 0.000 89.9)` (`#cccccc`) | Soft shadow edge reference |
| Silk | `oklch(0.920 0.004 286.3)` (`#e4e4e7`) | Hairline dividers and faint background graph lines |

## Typography

### Inter (Aspekta-style grotesque) — Primary UI and display face
Headlines at 40–56px stay light and composed at weight 400 with tight negative tracking (`-0.035em` to `-0.020em`) so phrases lock together as quiet typographic blocks. Body copy sits at 15–16px weight 400; weight 500 is reserved strictly for buttons, names, and brief emphasis. OpenType features `"ss01" on, "cv11" on`.
- **Weights:** 400, 500
- **Sizes:** 12, 14, 16, 18, 24, 32, 40, 48, 56
- **Line height:** 1.14–1.56
- **Letter spacing:** `-0.035em` at 56px, `-0.030em` at 48px, `-0.020em` at 40px, `-0.011em` at 18px, `-0.010em` at 16px

### Caveat (handwritten script) — Single human signature accent
Used exactly once per viewport as a handwritten sign-off or warm whisper — never stacked into dense UI copy or navigation.
- **Substitute:** Kalam, Patrick Hand
- **Weights:** 400, 500
- **Sizes:** 28–34px
- **Line height:** 1.25

### Type Scale

| Role | Family | Weight | Size | Line Height | Letter Spacing |
|------|--------|--------|------|-------------|----------------|
| caption | Inter | 400 | 12px | 1.50 | -0.12px |
| body-sm | Inter | 400 | 14px | 1.45 | -0.14px |
| body | Inter | 400 | 16px | 1.50 | -0.16px |
| body-lg | Inter | 400 | 18px | 1.55 | -0.20px |
| heading-sm | Inter | 400 | 24px | 1.35 | -0.38px |
| heading | Inter | 400 | 32px | 1.25 | -0.54px |
| display | Inter | 400 | 48px | 1.14 | -1.44px |
| signature | Caveat | 500 | 30px | 1.20 | -0.30px |

## Spacing & Layout

**Base unit:** 4px

**Density:** airy, comfortable

- **Page max-width:** 1160px
- **Section gap:** 64–96px
- **Card padding:** 24–32px
- **Element gap:** 10–16px

### Border Radius

- **small-images:** 12px
- **frames:** 16px
- **cards:** 32px
- **buttons & pills:** 999px

## Components

### Dark Pill Button
Background `#292929`, text `#fafafa`, `14–15px` weight 500, radius `999px`, padding `10px 22px`. No heavy border or chromatic glow — dark fill alone carries the primary CTA.

### Light Pill Button
Background `#f4f4f5`, text `#292929`, radius `999px`, matching padding and weight. Pairs calmly beside the dark pill.

### Floating Note Card
Surface `#ffffff` over `#fafafa`, radius `32px`, padding `24–32px`. Layered whisper elevation: `0 0 0 1px rgba(19,19,22,0.05), 0 2px 3px rgba(0,0,0,0.03), 0 8px 24px rgba(34,42,53,0.05), 0 1px 1px rgba(0,0,0,0.04)`.

### Check-in Selector Row
Horizontal pill/row combining a subtle monochrome monogram avatar, friend name (`15px` weight 500), quiet preview snippet (`13px` `#595959`), and timestamp. Active state shifts surface to `#f4f4f5` with a crisp `1px` edge.

### Subtle Graph Paper Backdrop
Extremely faint `1px` `#e4e4e7` grid pattern rendered via pure CSS `background-image` linear gradients at low opacity behind the focal composition.

### Handwritten Signature Line
Single `Caveat` phrase (e.g., `"sent from a quiet desk — maya"`) positioned inside the primary letter card footer to ground the monochrome layout with human warmth.

### Hairline Divider
`1px` horizontal rule in `#e4e4e7`, separating the letter body from the quiet reply controls.

## Do's and Don'ts

### Do
- Keep every functional UI element inside the neutral gray ramp (`#080808` to `#fafafa`).
- Use `32px` radius on primary floating cards and `999px` pill geometry on all buttons and reply tags.
- Apply tight negative tracking (`-0.03em` to `-0.035em`) on large weight-400 headlines.
- Layer card shadows starting with a `1px` hairline ring before soft low-opacity ambient drops.
- Limit the handwritten script font to a single signature moment per viewport.

### Don't
- Don't introduce bright chromatic brand buttons, neon glows, or gradient card fills.
- Don't use square `0–6px` corners on cards or action controls.
- Don't set long body paragraphs in the handwritten script font.
- Don't stack heavy bold weights (`700–800`) on headlines — weight 400 with negative tracking is the voice.
- Don't clutter cards with nested borders; let spacing and soft shadows define layers.

## Elevation

- **Floating Card:** `0 0 0 1px rgba(19,19,22,0.05), 0 2px 3px rgba(0,0,0,0.04), 0 8px 20px rgba(34,42,53,0.05), 0 1px 1px rgba(0,0,0,0.04)`
- **Elevated Focus Card:** `0 0 0 1px rgba(19,19,22,0.06), 0 18px 42px -12px rgba(47,48,55,0.08), 0 4px 10px rgba(0,0,0,0.04)`
- **Pills:** Flat tonal contrast, zero drop shadow.

## Surfaces

- **Canvas** (`#fafafa`) — Warm off-white graph-paper base.
- **Paper** (`#ffffff`) — Floating correspondence cards.
- **Cream** (`#f4f4f5`) — Secondary pills, selected check-in rows, quiet reply options.
- **Mid Ink** (`#292929`) — Primary dark pill buttons.

## Imagery

Purely typographic and monoline-geometric: monochrome initials avatars, minimal `1.5px` stroke icons, delicate CSS graph rules, and restrained line art motifs. Color is intentionally absent so tone and pacing stay whisper-quiet.

## Similar Brands

- **Linear** — Near-monochrome discipline and tight negative-tracked geometric type.
- **Stripe** — Warm neutral whites and whisper-thin layered card shadows.
- **Raycast** — Calm centered spacing and pill-shaped quiet controls.
- **Frame.io** — Editorial asymmetric two-column pacing on airy paper grounds.
