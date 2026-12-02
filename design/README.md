# JanusLabs design kit

The design system lives in [../DESIGN.md](../DESIGN.md). This folder holds the art and brand files it references.

Figma source: https://www.figma.com/design/m79A23yc3Buddd8rCE5Kai (pages: Landing with desktop 1440 and mobile 390 sections, Logo, Components & Assets).

| Folder | Contents |
|---|---|
| `01-hero/` | `hero-colonnade-ascii-glitch@2x.jpg` (2880x1640) is the hero background. There's also a 1440 version and a plain engraved colonnade. |
| `02-janus/` | Janus bust engraved and duotone, gold-seam Janus engraved, and gold-seam Janus as ASCII on obsidian for the Q-Day section. |
| `03-scenes/` | Engraved sea arches, used as the footer art. |
| `04-brand/` | Gate mark SVGs: ink on parchment, parchment on ink, parchment on obsidian. |
| `05-figma-previews/` | Figma exports. Desktop: `landing-desktop-1440.png`, `logo-system.png`. Mobile at 2x (390 design width): `mobile-landing-390.png` (full scroll), `mobile-state-a-menu.png`, `mobile-state-b-scrolled.png`, `mobile-state-c-intent-sheet.png`. |
| `tools/make_assets.py` | Rebuilds the engraved and ASCII treatments from source photos: `python make_assets.py <src_dir> <out_dir>`. Sources are named `1.jpg` to `8.jpg` in moodboard order. |

The moodboard references and unprocessed source photos aren't committed because they belong to other people. Only the processed brand art ships here.

The mark's eye and seam cut-outs are filled with the background colour, so use the SVG that matches the surface it sits on.
