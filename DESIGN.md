# Portfolio Design System (`DESIGN.md`)

## Direction
Matte-black & glossy-black engineering specification sheet for **Royson Salis** (Systems, Embedded Hardware, AI/ML & Full-Stack Engineer).
- **One bright element**: The interactive 3D CAD wireframes (`#bpSlab` globe + 13 project assemblies).
- **Quiet chrome**: Navigation, cards, and chapter sections stay matte/glossy black with `1px` neutral hairlines so the 3D models and copy lead.

## Tokens
- **Surfaces**:
  - `--bg`: `#060607` (matte black canvas)
  - `--bg2`: `#0d0e10` (glossy black / gunmetal surface)
  - Chapter cards: `#0b0c0e` with `1px solid rgba(255,255,255,.1)` hairline
- **Ink**:
  - `--ink`: `#f4f4f2` (primary white)
  - `--dim`: `#85898f` (muted technical metadata)
- **Accent**:
  - `--acc`: `#ff5a36` (sparingly reserved for 3D telemetry highlights, active dots, and primary hover states)
- **Typography**:
  - Display: `'Space Grotesk', system-ui, sans-serif` (`font-weight: 500`, `-0.03em` tracking)
  - Body: `'Manrope', system-ui, sans-serif`
  - Technical / Metrics: `'JetBrains Mono', ui-monospace, monospace` (`tabular-nums`)
- **Layout & Rhythm**:
  - Section padding: `clamp(3.5rem, 6vw, 5.5rem) clamp(1.15rem, 5vw, 5rem)`
  - Inner container: `max-width: 85rem` (`1360px`), zero inner horizontal padding
  - Default grid/stack gap: `1.15rem`

## Rules (What Not to Bring Back)
- No `Instrument Serif` italic orange headlines.
- No gradient text (`background-clip: text`), colored `box-shadow` glows, or radial background washes.
- No uppercase tracked eyebrows/labels where sentence case reads cleaner.
- No generic AI filler copy or unbacked claims.
- No `<br>` line-break hacks inside headings or paragraphs; use `max-width` / `text-wrap: balance`.
