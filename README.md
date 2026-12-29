# Portfolio: Francisco Rodríguez

Personal portfolio site. Public companion to my CV.

Live at https://franrguezcer.github.io/portfolio/

## Stack

- Astro 5, deployed to GitHub Pages.
- Three.js for the scroll-driven journey, with static maps when WebGL is unavailable.
- Plain CSS with local Hanken Grotesk and Geist Mono fonts.
- TypeScript (strict) for the runtime scripts and the bilingual data module.

## Structure

```
src/
├── data/         # site.ts (content), types.ts (interfaces)
├── layouts/      # BaseLayout.astro for projects and the 404
├── components/   # IslandWork, Education, Finale, Navbar, Footer
├── scripts/      # orbit/*, theme, lang, a11y, backToTop
├── styles/       # orbit.css and chapter styles, global.css for reading pages
└── pages/        # index, work/[slug], 404

public/
├── orbit/        # maps, textures and fallback images
├── cv/           # Francisco_Rodriguez_CV_{en,es}.pdf
├── icons/        # local stack SVGs (mask-image)
└── img/          # favicons, OG image, banner
```

Journey copy lives in `src/pages/index.astro` and its components. Project descriptions live in `src/data/site.ts`.

## Functionality

The home page follows a 12-stop journey from Earth to La Palma and back into orbit. Scroll or use the itinerary to jump to a stop. Direct links include `#experiencia`, `#formacion`, `#ull`, `#uoc`, `#cursos`, `#contacto` and `#cv`. Open GRANTECAN on the map for the three projects at `/work/<slug>/`. The ES/EN preference persists across pages. Project and 404 pages also offer a light reading theme.

## Accessibility

The journey supports native scrolling, keyboard controls, touch and `prefers-reduced-motion`. On the reading pages, the accessibility panel provides font scaling, simulated colorblind filters and a cursor magnifier. See the [design audit](AUDITORIA-DISENO.md) for the scope of testing.

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:4321/portfolio/.

## License

MIT
