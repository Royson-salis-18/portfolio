# Royson Salis — Interactive 3D CAD Portfolio (`v2.77`)

[![Live Site](https://img.shields.io/badge/Live-royson.vercel.app-ff5a36?style=for-the-badge)](https://royson.vercel.app/)
[![Portfolio Version](https://img.shields.io/badge/Version-2.77-111414?style=for-the-badge)](#version-log)
[![Legacy Archive](https://img.shields.io/badge/Legacy-v1.5.3-333638?style=for-the-badge)](v1.5.3.html)

An interactive 3D engineering portfolio styled like a dark drafting table — featuring live Three.js CAD wireframe assemblies, an interactive 3D world globe, draggable/tiltable hero blueprint cards, an embedded audio deck, and a preserved `v1.5.3` archive accessible directly inside the site.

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

- **10 Interactive 3D CAD Systems** — Scroll-driven Three.js camera flythroughs across `#rca`, `#aris`, `#armor`, `#nutri`, `#saas`, `#resume`, `#doc`, `#fund`, `#solo`, and `#pie`, with hover/click part inspection, implode-on-enter / explode-on-exit transitions, and animated data-flow packets.
- **3D Hero Constellation** — Asymmetric PCB-chamfered profile chassis paired with draggable, Shift+drag tiltable 3D blueprint sheets (`board` & `stack`) and an orbital reticle.
- **Interactive World Globe** — Custom Three.js `GEO.w` globe with occlusion core, hub arcs, dual orbital rings, and an interactive Karkala (`13.21° N, 74.99° E`) pin.
- **Curated GitHub Showcase** — Highlights 12 flagship public repositories in `#also` with the remaining 19 public tools, UI builds, and notebooks organized cleanly in a collapsible archive drawer.
- **Dual Theme & Shortcuts** — Press `B` to toggle **Blueprint Blue** mode, `/` to open the **Project Directory**, or switch into **Film Mode** for automated playback.
- **Embedded `v1.5.3` Archive** — Open the original bento/playbook portfolio inside the modal or standalone at [`v1.5.3.html`](v1.5.3.html).

---

## Project Structure

```text
portfolio/
├── index.html                  # Active root entry (v2.77)
├── v1.5.3.html                 # Legacy bento & playbook portfolio (embedded + standalone)
├── privacy.html                # Privacy & terms page
├── README.md                   # Documentation & screenshots
├── docs/
│   └── screenshots/            # README preview captures (hero, systems, globe, stack)
├── v2/
│   ├── css/
│   │   ├── style.css           # Core v2 blueprint styling
│   │   ├── v2-shell.css        # Hero 3D constellation, dock, chapters, stack & archive UI
│   │   └── desktop-experience.css # Desktop hero alignment, PCB borders & chapter cinematics
│   └── js/
│       ├── script.js           # Three.js 10-system CAD stage, world globe, #map & plate modal
│       ├── xr-interactive.js   # Component explanations shared with #stage & #md
│       ├── hero.js             # Hero live CAD canvases, drag/tilt & scroll intro stage
│       ├── v2-shell.js         # Interactive tour, shortcuts (/ & B), smooth scroll & archive viewer
│       ├── experience-wireframes.js # Per-card 3D CAD wireframes for Experience & Education
│       └── experience-audio.js # Embedded soundtrack deck
├── css/                        # Legacy v1.5.3 stylesheets
├── js/                         # Legacy v1.5.3 scripts
└── assets/                     # Shared media & audio
```

---

## Run Locally

```bash
python3 -m http.server 5502
# Open http://127.0.0.1:5502/index.html
```

---

## Version Log

- **v2.77** — Added `docs/screenshots/` previews and refreshed `README.md` for GitHub.
- **v2.75** — Widened the hero profile card (`#top .panel`) and centered `#heroRig` in the open lane over the lower plinth circle.
- **v2.73** — Organized `#also` into 12 featured public GitHub projects plus a collapsible archive drawer for 19 additional public repos (`v2.72` updated public repo count to 48 and added FastAPI/OpenCV stack tags).
- **v2.6x–v2.7x** — Added asymmetric PCB-cut hero chassis, interactive hero tour, audio deck, scroll warning gate, and Project Directory (`/`).
- **v2.3–v2.5** — Merged Location & Contact with interactive 3D world globe, CAD title-block dock navbar, and translucent Experience/Education cinematics.
- **v2.0–v2.2** — Promoted `v2` to root, embedded `v1.5.3` archive, added smooth arrow scroll, orange CAD blueprints, and free 3D drag rotation.
- **v1.5.3** — Original bento & playbook portfolio (`v1.5.3.html`).
