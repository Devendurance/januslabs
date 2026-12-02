# Design System Inspired by JanusLabs

## 1. Visual Theme & Atmosphere
JanusLabs should feel like an old treasury that guards new technology: a Roman temple drawn as a copperplate engraving, printed in one blue ink on warm parchment, then glitched where the machine shows through. The mood is **ceremonial and exact**. Classical gravity comes from the engraved colonnades, the double-faced Janus busts and the inscription serif. Modern rigor comes from hairline drafting guides, mono labels and a light grotesk. Janus, god of gates, doorways and transitions, looks both ways at once, as JanusLabs does with an upgrade: the code being replaced and the code replacing it. That duality runs through the whole system: serif and grotesk, parchment and obsidian, engraving and ASCII, classical key and post-quantum key, joined by a single gold seam.

**Key Characteristics**
- One-ink printing: almost every illustration is rendered in Janus Ink `#1E36A8` line-engraving on Parchment `#F6F1E4`, never full color.
- ASCII and scan-line glitch used only along the centre "seam" of hero art, where the classical image dissolves into machine glyphs.
- Drafting geometry over imagery: thin orbit circles, cross-axes and 7px nodes, drawn at 1px in ink at 20–40% opacity.
- Line-art buttons: square, 1px hairline boxes with 8px drafting ticks extending past every corner, like construction lines that were never erased.
- A two-voice type system: Newsreader (serif, Light / Light Italic) for the Roman voice, Geist Light for the engineered voice, Geist Mono in `( PARENTHESES )` for labels.
- A single gold seam `#C9A24A` marks the post-quantum moment: the logo's split, the PQ-SIGN step, the guardian signature. Used sparingly, like gold leaf.
- Hairline structure instead of shadows: `#D9D0BC` rules and borders do all the separating.
- Latin and roman numerals as texture: `N° I`, `MMXXVI`, `FIG. II - IANVS BIFRONS`, `IANVS·LABS`.

## 2. Color Palette & Roles
### Primary
- **Janus Ink** - `#1E36A8` - The brand color. All engraved art, primary buttons, eyebrows, links, the logo.
- **Parchment** - `#F6F1E4` - Default page background and "paper" for every engraving.
- **Obsidian** - `#0E101A` - The Q-Day surface. Dark sections about post-quantum risk and the Janus Lens tool.

### Accent Colors
- **Seam Gold** - `#C9A24A` - The post-quantum seam. Logo split line, PQ-SIGN step, "signature verified" text. Never a fill larger than about 4px wide, except text.
- **Signal Indigo** - `#4F5DFF` - Electric highlight taken from the Colosseum line-art (IMAGE 8). Construction guides, focus rings, hover glow on links.
- **Veto Terracotta** - `#A8321E` - Losses, attacks, vetoes, destructive actions (taken from the warm robes in IMAGE 1). Incident dollar figures, error text.

### Interactive
- **Ink (rest)** - `#1E36A8` - Primary button fill, link text, line-button stroke.
- **Ink Deep (hover / pressed)** - `#131F5C` - Primary button hover fill, footer text.
- **Signal (focus)** - `#4F5DFF` - 2px focus outline, offset 3px.
- **Ink 8% wash** - `rgba(30,54,168,0.08)` - Line-button hover fill, table row hover.
- **Disabled** - `#A9B2DC` - Disabled strokes and labels (ink at about 30% on parchment).

### Neutral Scale
- **Text Primary** - `#14161F` - Headlines and primary body on parchment.
- **Text Secondary** - `#4A4D5C` - Paragraphs and descriptions.
- **Text Muted** - `#8A8C96` - Captions, the de-emphasised first words of a headline ("An upgrade"), metadata.
- **Obsidian Text** - `#E9E4D4` - All text on Obsidian (use 72% opacity for body, 45% for keys).
- **Obsidian Raised** - `#171A28` - Panels and code cards on Obsidian.
- **Obsidian Line** - `#2A2E44` - Borders and dividers on Obsidian.

### Surface & Borders
- **Parchment** - `#F6F1E4` - Page.
- **Vellum** - `#EFE7D4` - Alternate section band, form fields, brand tiles.
- **Marble** - `#FBF8F1` - Cards and raised containers (the white-card feel of IMAGE 5).
- **Hairline** - `#D9D0BC` - All 1px borders, row rules and nav underline on parchment.
- **Ink Hairline** - `rgba(30,54,168,0.22)` - Guide lines over art; `0.38` for the hero orbit; `0.6` for figure frames.

## 3. Typography Rules
### Font Family
- **Display / Roman voice:** `Newsreader` (Google Fonts, variable, optical sizes). Fallback: `"Newsreader", "Iowan Old Style", "Palatino Linotype", Georgia, serif`.
- **UI / Engineered voice:** `Geist` (Vercel, OFL). Fallback: `"Geist", "Inter Tight", "Helvetica Neue", Arial, sans-serif`.
- **Labels / data:** `Geist Mono`. Fallback: `"Geist Mono", "JetBrains Mono", ui-monospace, Menlo, monospace`.
- **Ceremonial inscription (logo seal and lapidary lockup only):** `Cinzel` Regular. Fallback: `"Cinzel", "Trajan Pro", serif`.

### Hierarchy
| Role | Font | Size | Weight | Line Height | Letter Spacing | Notes |
|---|---|---|---|---|---|---|
| Display 1 (Hero) | Geist + Newsreader Italic | 80px | 300 / Light Italic | 1.00 | -4% (serif part -2%) | Two lines, centred. Line 2 is Newsreader Light Italic in Janus Ink: "Every upgrade faces / *both ways.*" |
| Display 2 | Newsreader | 50–64px | 300 | 1.04–1.10 | -2% to -2.5% | Section statements ("Nobody broke the cryptography…"). Left-aligned in content sections, centred in CTAs. |
| Display 2 Alt (Sans) | Geist | 52px | 300 | 1.08 | -3% | Feature headers; first phrase in Text Muted `#8A8C96`, remainder `#14161F` (IMAGE 8 pattern). |
| Heading 3 | Newsreader | 26–28px | 400 | 1.12 | -1.5% | Card titles, incident names. |
| Body Large | Geist | 17–18px | 300 | 1.50–1.55 | 0 | Section lead paragraphs, max 600px wide. |
| Body Regular | Geist | 14–15px | 300 | 1.50 | 0 | Card body, descriptions. |
| Link | Geist | 14px | 400 | 1.4 | 0 | Nav links in `#14161F`; inline links Janus Ink with 1px underline at 3px offset. Footer links: Newsreader 14px Regular, Janus Ink at 85%. |
| Input | Geist | 15px | 400 | 1.4 | 0 | Field value text in `#14161F`. |
| Caption / Eyebrow | Geist Mono | 10–11px | 400 | 1.3 | +8% to +10% | UPPERCASE inside parentheses: `( WHAT JANUS GUARDS )`. Figure captions `FIG. II - …` in Text Muted. |
| Data / Code | Geist Mono | 12.5–13px | 400 | 1.6 | 0 | Intent cards, hashes, addresses. Keys at 45% opacity. |
| Numerals (Stat) | Newsreader | 40px | 300 | 1.0 | -2% | Money and figures ("$1.5B") in Veto Terracotta or Ink. |

### Principles
- Newsreader carries meaning and history (statements, names, footer), and Geist carries mechanism (UI, paragraphs, explanation). Never set both in the same weight at the same size side by side.
- Large type is always Light (300). Weight never goes above Regular (400) anywhere except the logo wordmark. Hierarchy comes from size and color, not bold.
- Italic is a gesture, used once per view: the Janus phrase ("both ways", "*Labs*"). It is always Newsreader Light Italic in Janus Ink.
- Tight negative tracking scales with size: -4% at 80px, -2% to -3% at 50px, -1.5% at 28px, 0 at 18px and below.
- Mono is for labels, data and Latin numerals only, always uppercase with +8–10% tracking, never for sentences.
- Cinzel is reserved for the seal and the `IANVS·LABS` inscription lockup, never for UI.

## 4. Component Stylings
### Buttons
**Primary Button ("Solid Line-Art")**
- Background: `#1E36A8`
- Text Color: `#F6F1E4`
- Padding: 13px 22px
- Border Radius: 0px
- Border: 1px solid `#1E36A8`, plus 8 drafting ticks: 8×1px lines extending outward from each corner along both edges, `#1E36A8` at 60%
- Font Size: 14px
- Font Weight: 400
- Font Family: Geist
- Height: 46px
- Line Height: 20px
- Icon: 14px hairline arrow `→` (1px stroke), 12px gap after label
- Hover State: background `#131F5C`; ticks grow from 8px to 14px over 240ms `cubic-bezier(.2,.7,.2,1)`; arrow shifts +3px x
- Active State: background `#131F5C`, translateY(1px), ticks back to 8px

**Secondary / Ghost Button ("Line")**
- Background: transparent
- Text Color: `#1E36A8`
- Padding: 13px 22px
- Border Radius: 0px
- Border: 1px solid `#1E36A8` + 8px corner ticks at 60%
- Font Size: 14px
- Font Weight: 400
- Font Family: Geist
- Height: 46px
- Line Height: 20px
- Hover State: background `rgba(30,54,168,0.08)`, ticks extend to 14px
- Active State: background `rgba(30,54,168,0.14)`, translateY(1px)
- On Obsidian variant: text and border `#E9E4D4`, hover background `rgba(233,228,212,0.08)`

**Tertiary Button ("Mono Link")**
- Background: none
- Text Color: `#1E36A8`
- Padding: 4px 0
- Border Radius: 0px
- Border: none; 1px bottom rule `rgba(30,54,168,0.4)` appears on hover
- Font Size: 12px
- Font Weight: 400
- Font Family: Geist Mono, uppercase, +4% tracking (e.g. `GITHUB ↗`)
- Height: 24px
- Line Height: 16px
- Hover State: rule becomes solid `#1E36A8`, color stays
- Active State: color `#131F5C`

### Cards & Containers
**Standard Card ("Condition Card", the IMAGE 5 tile)**
- Background: `#FBF8F1`
- Text Color: Title `#14161F` (Newsreader 28/400), body `#4A4D5C` (Geist 14/300)
- Padding: 28px
- Border Radius: 0px
- Border: 1px solid `#D9D0BC`
- Box Shadow: none
- Width: fluid, 4-up (about 300px at 1440), min 260px
- Height: 360px fixed in a row. Top row has the mono index `01 / Classical` plus a 28px gate glyph (arch in ink with a gold centre line); title and body sit at the bottom
- Hover State: border `#1E36A8`, glyph's dashed inner arch animates its dash offset
- Active State: background `#EFE7D4`

**Feature Card (Wide) - "Figure Frame"**
- Background: engraved image, `object-fit: cover`
- Text Color: n/a (caption below in Geist Mono 10px `#8A8C96`)
- Padding: 0 (caption 14px below)
- Border Radius: 0px
- Border: 1px solid `rgba(30,54,168,0.6)`
- Box Shadow: none
- Width: 560px (5 of 12 columns), height 640px
- Caption format: `FIG. II - IANVS BIFRONS. TWO FACES, ONE GATE.`

**Highlighted Container (the IMAGE 8 "blue tile")**
- Background: `#1E36A8`
- Text Color: `#F6F1E4` for everything, including index and body
- Padding: 28px
- Border Radius: 0px
- Border: 1px solid `#1E36A8`
- Box Shadow: none
- Width: same as Standard Card; exactly one per row, used for the post-quantum step

**Obsidian Data Card ("Janus Lens Intent Card")**
- Background: `#171A28`; Border 1px `#2A2E44`; Radius 0
- Header row: 14px 20px padding, Geist Mono 11px `+8%` uppercase, status in Seam Gold (`● AWAITING GUARDIAN`)
- Rows: 11px 20px padding; key column 150px Geist Mono 12.5px `#E9E4D4` at 45%; value Geist Mono 12.5px `#E9E4D4`; verified signature row in `#C9A24A`

### Inputs & Forms
**Text Input**
- Background: `#FBF8F1`
- Text Color: `#14161F`
- Padding: 0 16px
- Border Radius: 0px
- Border: 1px solid `#D9D0BC`
- Font: Geist 15px / 400
- Height: 48px
- Placeholder Color: `#8A8C96`
- Focus State: border `#1E36A8`, outline 2px `#4F5DFF` at 3px offset, the 8px corner ticks appear (same as buttons)
- Disabled State: background `#EFE7D4`, text `#A9B2DC`, border `#D9D0BC` dashed
- Error State: border `#A8321E`, helper text `#A8321E`

**Input Label**
- Geist Mono 11px / 400, uppercase, +8% tracking, `#1E36A8`, 8px above field, e.g. `( GUARDIAN KEY HASH )`

**Input Helper Text**
- Geist 13px / 300, `#8A8C96`, 8px below field; becomes `#A8321E` on error

### Navigation
**Primary Navigation**
- Background: `#F6F1E4` (solid, sits on top of the hero art)
- Height: 72px; padding 0 48px; bottom border 1px `#D9D0BC`
- Layout: logo lockup left (mark 30px tall + Newsreader 22px wordmark), links centred, right cluster = `GITHUB ↗` mono link + small Solid button (`Open Janus Lens`, no arrow)
- On scroll: background `rgba(246,241,228,0.86)` with `backdrop-filter: blur(10px)`

**Navigation Link**
- Geist 14px / 400, `#14161F`, gap 44px
- Hover: color `#1E36A8`, plus a 3px ink node dot appears 6px under the label (echoing the hero guide nodes)
- Active: `#1E36A8` with permanent node dot

## 5. Layout Principles
### Spacing System
Base unit **4px**; the system mostly moves in 8s.

| Token | Value | Usage |
|---|---|---|
| space-4 | 4px | Icon nudges, mono-label inner gaps |
| space-8 | 8px | Label→field, corner tick length |
| space-12 | 12px | Button label→arrow |
| space-16 | 16px | Input padding, tight stacks |
| space-24 | 24px | Card internal gaps, eyebrow→headline |
| space-32 | 32px | Paragraph→CTA group |
| space-48 | 48px | Nav side padding, guide-label inset |
| space-64 | 64px | Section header→content |
| space-96 | 96px | Column gutter in split sections |
| space-128 | 128px | Standard section vertical padding |
| space-160 | 160px | Hero breathing room, closing CTA |

### Grid & Container
- Max width **1440px** canvas, content container **1280px** (80px side margins), 12 columns, 24px gutters.
- **Hero:** full-bleed 900px tall. Nav 72px, then art 820px. A 760px orbit circle centred at (50%, 440px), horizontal and vertical axis hairlines, nodes at the 4 cardinal points, and the copy block centred on the axis. A lifecycle ticker (`PROPOSE - DELAY - PQ-SIGN - RE-CHECK - EXECUTE`) sits 36px from the bottom. Art: `design/01-hero/hero-colonnade-ascii-glitch@2x.jpg`.
- **Split section (Problem):** 5-column figure (560×640 engraved Janus bust, `design/02-janus/janus-bust-engraved.jpg`) + 7-column copy, 96px gutter, vertically centred.
- **Card grid (Conditions):** header row (headline left, 420px paragraph right, bottom-aligned), then 4 equal cards with 20px gaps, on Vellum `#EFE7D4` with hairline top and bottom rules.
- **Obsidian split (Q-Day):** fluid copy column (80px left padding, 120px vertical) + 1px gold seam + 560px full-height ASCII Janus (`design/02-janus/janus-seam-ascii-dark.jpg`).
- **Closing CTA:** centred stack: 150×268 engraved Janus (`design/02-janus/janus-seam-engraved.jpg`), 64px Newsreader statement, line, button pair.
- **Footer (exactly IMAGE 6 / Wren):** 780px tall on Parchment. Top-left: lockup, two-line Newsreader 15px description, then 30px later `JanusLabs©2026 – Every upgrade, both ways.` Top-right: three columns (Product / Company / Resources) with Newsreader 19px heads and 14px links, 56px apart. Bottom: full-bleed engraved landscape from y=260 (`design/03-scenes/sea-arches-engraved.jpg`) with a 140px parchment-to-transparent fade on top.

### Whitespace Philosophy
Generous and architectural. Sections breathe at 128px because the engraving art is dense: the illustrations carry the detail, so the layout around them stays quiet, like the wide margins of an antique folio plate. Text blocks are narrow (420–640px) and centred on drafting axes, so emptiness reads as intention, not absence. Density appears in only two places, the glitch seam and the mono data card, and both are framed by calm parchment.

### Border Radius Scale
| Token | Value | Use |
|---|---|---|
| radius-0 | 0px | Everything by default: buttons, cards, inputs, figures, panels |
| radius-2 | 2px | Inline code chips, status pills |
| radius-22% | 22% of size | App icon and favicons only (with 60% corner smoothing) |
| radius-full | 9999px | Guide nodes (7px dots), node rings (17px), avatar circles, the seal |

## 6. Depth & Elevation
| Level | Treatment | Use |
|---|---|---|
| Flat | No border, no shadow; parchment on parchment | Page body, hero copy, footer |
| Hairline | 1px `#D9D0BC` border | Cards, inputs, incident rows, nav underline |
| Ink Frame | 1px `rgba(30,54,168,0.6)` border | Figures, engraved images, the hero lifecycle ticker |
| Band | Background shift to Vellum `#EFE7D4` with hairline top and bottom rules | Alternating sections |
| Inverted | Obsidian `#0E101A` surface, raised panels `#171A28` with `#2A2E44` border | Q-Day and tool sections, modals |
| Overlay | `rgba(14,16,26,0.72)` scrim + Marble panel with 1px ink border, no blur shadow | Dialogs, the guardian signing sheet |

No drop shadows anywhere. Depth comes from paper tone, ink frames and the dark inversion, never from blur.

## 7. Do's and Don'ts
### Do
- Render every illustration as single-ink engraving (`#1E36A8` on `#F6F1E4`) or as ASCII on Obsidian; run new imagery through `design/tools/make_assets.py`.
- Keep the gold seam `#C9A24A` thin and meaningful: logo split, PQ step, verified signature.
- Use 0px radius and 1px hairlines for all UI geometry; add corner drafting ticks to buttons and focused inputs.
- Put eyebrow labels in `( UPPERCASE MONO )` with parentheses, 11px, +8% tracking.
- Set display type in Light (300) with negative tracking; italicise exactly one Janus phrase per view in Newsreader Light Italic.
- Pair every big image with a mono figure caption (`FIG. III - …`).
- Overlay hero and feature art with drafting geometry: orbit circle, axes, 7px nodes at 20–40% ink.
- Alternate Parchment → Vellum → Obsidian sections to create rhythm without shadows.

### Don't
- Don't use full-color photos of statues or skies. The original Janus and sea photos only ship after they're converted to ink.
- Don't round corners on buttons, cards or inputs, and don't add drop shadows or glassmorphism.
- Don't use bold weights (600+) in headlines or body. Hierarchy is size, color and serif/sans contrast.
- Don't use gold as a fill, background or large button color. It is a hairline, not a surface.
- Don't introduce a second accent hue (greens, purples, gradients). Signal Indigo is for guides and focus only.
- Don't apply the ASCII/glitch treatment to body sections or text. It belongs to the hero seam and Q-Day art only.
- Don't set sentences in Geist Mono or use Cinzel in UI.
- Don't center long paragraphs wider than 600px, or fill the hero with more than eyebrow, headline, one paragraph and two buttons.

## 8. Responsive Behavior
### Breakpoints
| Name | Width | Key Changes |
|---|---|---|
| Mobile | 0–767px (designed at 390) | 20px margins. Nav 67px: lockup + `MENU` mono trigger with a two-line glyph (44px hit area). Hero 700px: H1 44px/1.02, `-3.5%`; orbit R172 centred on the H1; vertical axis only (no horizontal axis on mobile); stronger halo (0.97 → 0.9 → 0); CTAs stacked full width; ticker shows 3 steps (DELAY · PQ-SIGN · EXECUTE). Statements Newsreader 34px; feature H2 Geist 32px. Conditions become a horizontal **scroll-snap carousel** (282×300 cards, 12px gap, next card peeks) with a bar pager + `01 / 04 · SWIPE →`. Q-Day: 340px ASCII band on top, 1px gold seam, then copy; intent card rows stack key over value, 3 rows visible + `SHOW ALL 7 FIELDS +`. Footer: brand block, link columns 2-up (wrap), copyright, 280px engraving. |
| Tablet | 768–1023px | 40px margins; H1 60px; problem split stacks (figure 100% × 480px first); cards 2×2; Q-Day image becomes a 320px band below copy. |
| Desktop | 1024–1439px | 64px margins; layouts as specified, H1 72px, cards 4-up from 1180px otherwise 2×2. |
| Wide | 1440px+ | Content locked at 1280px; hero art and footer engraving stay full-bleed; H1 80px. |

### Touch Targets
- Minimum 44×44px. Line-art buttons are 46px tall; on mobile they grow to 52px tall and full width.
- Recommended 48px for inputs and primary actions.
- At least 12px between adjacent targets (corner ticks may overlap visually but never the hit area). Stacked mobile buttons get a 16px gap.

### Collapsing Strategy
- **Hero:** keep the orbit and axes but scale the orbit to 80% of viewport width; the glitch art crops to the central seam (`background-position: center`).
- **Cards:** 4 → 2×2 → swipe carousel (`scroll-snap-type: x mandatory`, `scroll-padding-inline: 20px`, cards `scroll-snap-align: start`); the highlighted PQ card stays highlighted in every layout.
- **Nav (State A, menu open):** full-screen Parchment sheet that slides down in 280ms. Rows show a roman-numeral index (`I`–`V`, Geist Mono 11px) and a Newsreader Light 36px link with a hairline between each; the current page is Light Italic in Janus Ink. The primary CTA is pinned at the bottom thumb zone (34px above the home indicator). CLOSE, swipe-up and back all dismiss.
- **Scrolled (State B):** the nav compacts to 52px (`rgba(246,241,228,.92)` with a 10px backdrop blur) and shows the current section label (`§ III · CONDITIONS`) plus a 2px ink read-progress line under it. After the hero leaves the viewport, a **sticky CTA bar** slides up: parchment at 94% with blur, a 1px ink-35% top rule, a mono status row (`● DIANA TESTNET · LIVE` in gold) and a full-width Solid button. It hides on scroll-down and returns on scroll-up.
- **Intent detail (State C):** "Inspect an intent" opens a draggable bottom sheet (`#171A28`, 1px Seam Gold top rule, 36×3 grabber) over a 72% Obsidian scrim. All 7 fields stack key over value with a `COPY` action; the verified signature row is gold with a ✓. The only action is "Open in Janus Lens (desktop)". There is never a sign button on mobile, because guardian signing is offline-only.
- **Forms:** labels stay above inputs; inputs go full width; the helper text never truncates.
- **Buttons:** pairs stack vertically on mobile, primary first, both full width, ticks kept.
- **Spacing:** section padding 128 → 96 → 64px; column gutter 96 → 48 → 24px.

## 9. Agent Prompt Guide
### Quick Color Reference
- Brand / primary button / art ink: `#1E36A8`
- Primary hover / footer text: `#131F5C`
- Page background: `#F6F1E4`
- Alt band: `#EFE7D4`
- Card surface: `#FBF8F1`
- Headline text: `#14161F`
- Body text: `#4A4D5C`
- Muted / captions: `#8A8C96`
- Borders: `#D9D0BC`
- Dark section: `#0E101A` (panels `#171A28`, text `#E9E4D4`)
- PQ seam / verified: `#C9A24A`
- Guides / focus: `#4F5DFF`
- Loss / veto / error: `#A8321E`

### Iteration Guide
1. Always set `body { background: #F6F1E4; color: #14161F; font-family: "Geist", sans-serif; font-weight: 300; }`.
2. Always render H1/H2 in weight 300 with negative tracking (`-0.04em` at 80px, `-0.02em` at 50px). Use `font-family: "Newsreader"` for statements and `"Geist"` for feature headers.
3. Always italicise exactly one Janus phrase per view with `font-family: "Newsreader"; font-style: italic; font-weight: 300; color: #1E36A8;`.
4. Always use `border-radius: 0` and `border: 1px solid` for buttons, cards, inputs and figures. Never add `box-shadow`.
5. Always build buttons as line-art: 46px tall, `padding: 13px 22px`, `border: 1px solid #1E36A8`, with 8 corner ticks drawn by `::before`/`::after` linear-gradients extending 8px past each corner at 60% opacity; grow ticks to 14px on hover.
6. Always use `#1E36A8` fill + `#F6F1E4` text for the primary CTA, and transparent + `#1E36A8` text and stroke for the secondary.
7. Always write eyebrows as `( TEXT )` in Geist Mono 11px uppercase with `letter-spacing: 0.08em; color: #1E36A8`.
8. Always use the engraved/ASCII assets from `design/` (`design/01-hero/hero-colonnade-ascii-glitch@2x.jpg`, `design/02-janus/janus-bust-engraved.jpg`, `design/02-janus/janus-seam-ascii-dark.jpg`, `design/02-janus/janus-seam-engraved.jpg`, `design/03-scenes/sea-arches-engraved.jpg`). Never use the `*-original.jpg` files in UI.
9. Always draw hero guides: a 760px circle `border: 1px solid rgba(30,54,168,0.38)`, 1px axes at `rgba(30,54,168,0.22)`, 7px `#1E36A8` nodes at the 4 cardinal points, and a radial parchment halo (`radial-gradient(closest-side, rgba(246,241,228,.94), rgba(246,241,228,.8) 55%, transparent)`) behind the copy.
10. Always use `#C9A24A` only for 1–2px seams, the PQ-SIGN step and verified-signature text. Never as a background.
11. Always separate sections with tone (Parchment `#F6F1E4` → Vellum `#EFE7D4` → Obsidian `#0E101A`) and 1px `#D9D0BC` rules, with 128px vertical padding on desktop.
12. Always build the footer like Wren: lockup + two-line Newsreader 15px description + `JanusLabs©2026 – Every upgrade, both ways.` on the left, three Newsreader link columns on the right, and the full-bleed engraved sea-arches image at the bottom fading up into parchment.
