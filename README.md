# Royson Salis — Portfolio (v2.74)

Interactive 3D blueprint portfolio with a preserved legacy archive (`v1.5.3`) accessible inside the site.

## Structure

```
portfolio/
├── index.html          # Active root entry (v2.17)
├── v1.5.3.html         # Legacy bento & playbook portfolio (embedded + standalone)
├── README.md           # Project structure & version history
├── v2/
│   ├── css/
│   │   ├── style.css       # Core v2 blueprint styling
│   │   └── v2-shell.css    # Hero 3D constellation, dock, chapters, stack & archive UI
│   └── js/
│       ├── script.js       # Three.js 10-system CAD stage, world globe, #map & plate modal
│       ├── xr-interactive.js # Component explanations (shared with #stage & #md)
│       ├── hero.js         # Hero live CAD canvases, drag-and-drop, move-snap intro stage
│       └── v2-shell.js     # Legacy archive viewer, smooth arrow scroll, chapter 3D cinematics
├── css/                # Legacy v1.5.3 stylesheets
├── js/                 # Legacy v1.5.3 scripts
├── assets/             # Shared media
├── pages/              # Additional pages
└── legacy-backup/      # Original unedited v2 source snapshot
```

## Version Log

- **v2.17** — Reorganized project into `v2/css/` & `v2/js/`, added crisp HiDPI (`dpr: 3`) rendering without blurry bitmap upscaling, and move-snap detent transitions in the sticky hero intro stage.
- **v2.16** — Spaced out hero cards (`~52px` gap between large sheets), softened 3D tilt, and raised contrast/type size.
- **v2.15** — Sticky `260vh` scroll-driven hero card introduction stage (`#heroTrack`).
- **v2.14** — Solid orange Quick Contact buttons, multi-layer 3D slab thickness, and scroll-linked parallax.
- **v2.13** — Curved precision corners, drag-and-drop hero cards, and single-line headers.
- **v2.12** — Asymmetric floating 3D hero cluster with orbital blueprint ring.
- **v2.11** — Clean `index.html` rebuild fixing missing `#map`/`#mc` and stuck `000` loader.
- **v2.10** — 3D quick-jump cards, animated Quick Contact bar, scroll notice, and orange `↑ TOP` button.
- **v2.9** — Upgraded blueprint Tech Stack grid, replaced single-project KPI with `₹4L` grant, merged certs into `#also`, removed playbook.
- **v2.8 / v2.8.1** — Unique per-card CAD icons (graduation cap for education), synced arrival/exit motion, translucent `#experience` backdrop over globe.
- **v2.7 / v2.6.1 / v2.6** — Larger cards, 3-way 3D explode, center spotlight, and glowing timeline spine.
- **v2.5** — Solid blueprint chapter surfaces and globe fade-out into chapters.
- **v2.4 / v2.3.2 / v2.3.1 / v2.3** — Merged Location & Contact with real `GEO.w` 3D world globe (occlusion core, hub arcs, dual orbits, small interactive Karkala pin) and CAD title-block dock navbar.
- **v2.2.x / v2.1.x / v2.0.x** — Made `v2` the root view with embedded `v1.5.3` archive, smooth arrow-key scroll, orange 3D blueprints, aligned flow-polyline packet dots, and free 3D drag rotation.
- **v1.5.3** — Original bento & playbook portfolio (`v1.5.3.html`).
