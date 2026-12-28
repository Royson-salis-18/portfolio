# Royson Salis — Interactive 3D CAD Portfolio (`v2.82`)

[![Live Site](https://img.shields.io/badge/Live-royson.vercel.app-ff5a36?style=for-the-badge)](https://royson.vercel.app/)
[![Portfolio Version](https://img.shields.io/badge/Version-2.82-111414?style=for-the-badge)](#version-log)
[![Build](https://img.shields.io/badge/Build-Bundled%20%26%20Minified-22c55e?style=for-the-badge)](#performance--build)
[![Legacy Archive](https://img.shields.io/badge/Legacy-v1.5.3-333638?style=for-the-badge)](v1.5.3.html)

An interactive 3D engineering portfolio styled like a matte-black & glossy-black engineering specification sheet — featuring live Three.js CAD wireframe assemblies, an interactive 3D world globe & Karkala street blueprint map, draggable/tiltable hero blueprint cards, an embedded audio deck, and a preserved `v1.5.3` archive accessible directly inside the site.

---

## Preview

### Hero Desk & 3D Blueprint Cards
![Hero Desk](docs/screenshots/hero.png)

### Interactive 3D CAD Systems (`#aris`, `#rca`, `#armor` …)
![3D CAD Systems](docs/screenshots/systems.png)

### Location & Interactive 3D World Globe
![Contact & World Globe](docs/screenshots/contact-globe.png)

### Tech Stack & Toolkit
![Tech Stack](docs/screenshots/tech-stack.png)

---

## Highlights

- **Interactive 3D CAD Systems (`#stage` & `#md`)** — Scroll-driven Three.js camera flythroughs across `#rca`, `#aris`, `#armor`, `#nutri`, `#saas`, `#resume`, `#doc`, `#fund`, `#solo`, and `#pie`, with hover/click part inspection, explode/assemble plate modals, and animated data-flow packets.
- **3D Hero Constellation & Intro** — Asymmetric PCB-chamfered profile chassis paired with draggable, `Shift+drag` tiltable 3D blueprint sheets (`board` & `stack`), a wireframe intro sequence (`intro.js`), and an interactive 3D hoodie-bot (`robot.js`).
- **Interactive 3D Globe & Karkala Blueprint Map** — Custom Three.js globe with occlusion core, hub arcs, dual orbital rings, and an interactive Karkala (`13.215° N, 74.9925° E`) beacon that opens a zoomable OpenStreetMap street-layer blueprint (`assets/karkala-streets.json`).
- **Curated GitHub Showcase** — Highlights flagship public repositories in `#also` with additional tools, UI builds, and notebooks organized in a collapsible archive drawer.
- **Soundtrack Deck & Film Mode** — Built-in **Midnight Overhaul** stereo deck (`experience-audio.js`) and automated **Film Mode** playback with adjustable pace.
- **Embedded `v1.5.3` Archive** — Open the original bento/playbook portfolio inside the modal (`X-Frame-Options: SAMEORIGIN` scoped for `/v1.5.3.html`) or standalone at [`v1.5.3.html`](v1.5.3.html).
- **Dedicated Mobile & Analytics Pages** — Lightweight mobile views under [`mobile/`](mobile/), custom [`404.html`](404.html), [`privacy.html`](privacy.html), and a Vercel serverless analytics endpoint ([`api/analytics.js`](api/analytics.js) + [`analytics.html`](analytics.html)).

---

## Keyboard Shortcuts & Controls

| Input | Action |
| :--- | :--- |
| `/` | Open the **Quick Jump Command Palette** |
| `B` | Toggle **Blueprint Blue** / dark mode |
| `Shift + Drag` (Hero cards) | 3D tilt & inspect hero blueprint sheets |
| `Scroll` / `↑` `↓` | Smooth chapter & 3D stage flythrough |
| `Esc` | Close active modal, map, or command palette |

---

## Performance & Build

The site ships with a zero-dependency Node build pipeline ([`scripts/build.mjs`](scripts/build.mjs)) and lazy-loaded geometry:

- **Lazy World Geometry (`assets/world-geo.json`)** — Extracted `272.6 KB` of inline coastline/border/river coordinates out of `v2/js/script.js` into a compact `207.0 KB` JSON file fetched asynchronously on idle or when opening the Karkala map.
- **Single-Bundle CSS & JS (`v2/dist/`)** — Combines and minifies 5 stylesheets into `v2/dist/app.min.css` (`390.3 KB → 325.1 KB`) and 12 custom scripts into `v2/dist/app.min.js` (`372.5 KB → 338.1 KB`), cutting 17+ render/network requests down to 2 local bundles plus Three.js & Anime.js.
- **Preload & Lazy Media** — Preloads `three.min.js`, caches DOM queries outside `requestAnimationFrame` in `intro.js`, and lazy-decodes offscreen images.
- **Security & Cache Headers (`vercel.json`)** — Strict CSP, HSTS, `nosniff`, immutable/SWR caching for `/v2/` and `/assets/`, and `SAMEORIGIN` framing scoped to `/v1.5.3.html`.

---

## Project Structure

```text
portfolio/
├── index.html                  # Active root entry (v2.82)
├── v1.5.3.html                 # Legacy bento & playbook portfolio (embedded + standalone)
├── DESIGN.md                   # Matte-black & glossy-black design tokens & rules
├── privacy.html                # Privacy & terms page
├── 404.html                    # Custom 404 page
├── analytics.html              # Private analytics dashboard (noindex)
├── robots.txt & sitemap.xml    # Search crawler directives
├── vercel.json                 # Security, CSP & cache headers
├── package.json                # Build & local serve scripts
├── scripts/
│   └── build.mjs               # Zero-dependency CSS/JS bundler & minifier
├── api/
│   └── analytics.js            # Serverless analytics endpoint
├── mobile/                     # Mobile-focused subpages (projects, experience, skills, contact)
├── docs/
│   └── screenshots/            # README preview captures (hero, systems, globe, stack)
├── v2/
│   ├── dist/
│   │   ├── app.min.css         # Bundled & minified stylesheet (5 -> 1)
│   │   └── app.min.js          # Bundled & minified script (12 -> 1)
│   ├── css/
│   │   ├── style.css           # Core v2 blueprint styling
│   │   ├── v2-shell.css        # Hero 3D constellation, dock, chapters, stack & archive UI
│   │   ├── desktop-experience.css # Desktop hero alignment, PCB borders & chapter cinematics
│   │   ├── unslop.css          # Matte-black & glossy-black spec-sheet polish
│   │   └── sheet.css           # Specification sheet overlay styling
│   └── js/
│       ├── script.js           # Three.js 10-system CAD stage, world globe, #map & plate modal
│       ├── intro.js            # Wireframe intro animation sequence
│       ├── xr-interactive.js   # Component explanations shared with #stage & #md
│       ├── site-motion.js      # Scroll reveal & anime.js motion hooks
│       ├── hero-motion.js      # Hero entrance & micro-interactions
│       ├── hero.js             # Hero live CAD canvases, drag/tilt & scroll stage
│       ├── robot.js            # Interactive 3D hoodie-bot canvas
│       ├── experience-wireframes.js # Per-card 3D CAD wireframes for Experience & Education
│       ├── v2-shell.js         # Interactive tour, shortcuts (/ & B), smooth scroll & archive viewer
│       ├── experience-audio.js # Embedded Midnight Overhaul soundtrack deck
│       ├── analytics.js        # Lightweight client event tracker
│       ├── sheet.js            # Specification sheet interactions
│       └── vendor/             # Local anime.umd.min.js
├── css/ & js/                  # Legacy v1.5.3 assets
└── assets/
    ├── world-geo.json          # Lazy-loaded world coastlines, borders & rivers
    ├── karkala-streets.json    # OpenStreetMap street layer for Karkala
    ├── og-image.png            # Open Graph social preview
    └── audio/                  # Soundtrack audio & cover artwork
```

---

## Local Development & Build

```bash
# Rebuild v2/dist/app.min.css and v2/dist/app.min.js after editing v2/css or v2/js
npm run build

# Serve locally (Node)
npm start

# Or serve locally (Python)
python3 -m http.server 5502
# Open http://127.0.0.1:5502/index.html
```

---

## Version Log

- **v2.82 (Optimized)** — Extracted `GEO` into lazy-loaded `assets/world-geo.json`, added `scripts/build.mjs` (`app.min.css` & `app.min.js`), cached `intro.js` DOM lookups outside rAF, fixed `/v1.5.3.html` iframe headers in `vercel.json`, and updated `README.md`.
- **v2.82** — Added `docs/screenshots/` previews and refreshed `README.md` for GitHub.
- **v2.75** — Widened the hero profile card (`#top .panel`) and centered `#heroRig` in the open lane over the lower plinth circle.
- **v2.73** — Organized `#also` into 12 featured public GitHub projects plus a collapsible archive drawer for 19 additional public repos (`v2.72` updated public repo count to 48 and added FastAPI/OpenCV stack tags).
- **v2.6x–v2.7x** — Added asymmetric PCB-cut hero chassis, interactive hero tour, audio deck, scroll warning gate, and Project Directory (`/`).
- **v2.3–v2.5** — Merged Location & Contact with interactive 3D world globe, CAD title-block dock navbar, and translucent Experience/Education cinematics.
- **v2.0–v2.2** — Promoted `v2` to root, embedded `v1.5.3` archive, added smooth arrow scroll, orange CAD blueprints, and free 3D drag rotation.
- **v1.5.3** — Original bento & playbook portfolio (`v1.5.3.html`).
