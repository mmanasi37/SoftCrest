# SoftCrest

Cinematic marketing website for SoftCrest — a software engineering company. Built with vanilla HTML, CSS, and JavaScript. No frameworks, no dependencies.

## Live Preview

Serve the project with any static file server:

```bash
python3 -m http.server 3333
# then open http://localhost:3333
```

## Features

- **Cinematic intro screen** — Logo entrance with animated gradient bar before site reveal
- **Hero word reveal** — Title lines wipe upward with staggered clip-path animation
- **Animated particle network** — Canvas-drawn particles with mouse repulsion physics
- **Mouse parallax** — Hero content drifts with spring-based cursor tracking
- **Film grain overlay** — Animated SVG fractal noise for a cinematic texture
- **3D card tilt** — Service cards rotate on mouse with spring settle
- **Magnetic buttons** — CTAs drift toward the cursor on hover
- **Number scramble** — Stats scramble through random values before landing
- **Scroll progress bar** — Glowing gradient bar tracks page scroll position
- **Scroll reveal** — Sections and grid items fade/slide in with staggered delays
- **Active nav links** — IntersectionObserver highlights the current section
- **Dark vignette** — Radial overlay frames the screen edges

## Project Structure

```
SoftCrest/
├── index.html          # Single-page markup (Hero, Services, About, Process, Contact, Footer)
├── styles/
│   └── main.css        # All styles — tokens, layout, animations, responsive
└── scripts/
    └── main.js         # All JS — canvas, parallax, tilt, reveal, counters, form
```

## Sections

| Section | Description |
|---|---|
| Hero | Full-screen canvas background, animated title reveal, stat widget |
| Services | 6-card grid — Web Dev, AI/ML, Cloud, Mobile, Security, Transformation |
| About | Company story, animated orbital rings visual, scramble counters |
| Process | 4-step Discover → Architect → Build → Scale flow |
| Contact | Info panel + contact form with send animation |
| Footer | Brand, navigation columns, social links |

## Design System

| Token | Value |
|---|---|
| Background | `#020408` |
| Cyan accent | `#00d4ff` |
| Purple accent | `#7c3aed` |
| Display font | Syne (800) |
| Body font | Space Grotesk (400–700) |

## Browser Support

Works in all modern browsers (Chrome, Firefox, Safari, Edge). Requires ES2020+ and `IntersectionObserver`.

## License

© 2026 SoftCrest. All rights reserved.
