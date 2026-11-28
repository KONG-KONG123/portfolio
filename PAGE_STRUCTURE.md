# Portfolio Pages

All four pages are static HTML and work from a local file or a static host.
No client-side router or development server is required.

| Page | Entry | Page markup | Page styles |
| --- | --- | --- | --- |
| Home | `index.html` | `assets/pages/home.js` | `assets/pages/home.css` |
| Keyboards | `keyboards.html` | `assets/pages/keyboards.js` | `assets/pages/keyboards.css` |
| AIGC | `aigc.html` | `assets/pages/aigc.js` | `assets/pages/aigc.css` |
| Motion | `motion.html` | `assets/pages/motion.js` | `assets/pages/motion.css` |

## Shared Code

- `assets/portfolio-data.js`: profile, project records and section metadata.
- `assets/portfolio.js`: shared gallery rendering, dialogs and existing interactions.
- `assets/folder-images.js`: the home page's image-wall pool; other pages do not load it.
- `assets/pages.css`: four-page navigation and shared responsive layout rules.
- `assets/site.css`: existing visual system, retained for this structural change.
- `assets/runtime.js`: dialog focus, scrolling and visibility lifecycle.

Each page supplies `window.PortfolioPage.render()`. Change the page's own render
function and CSS for a separate redesign, while retaining the shared dialog and
contact elements. Keep relative links between the four HTML files. The header
markup is intentionally available in each HTML entry; navigation changes must
be applied to all four entries (covered by tests).

## Checks

```text
npm run build:effects
npm run build:media
npm test
python scripts/verify-media.py
```

Commit generated `assets/effects.js` and `assets/media-info.js`
alongside their sources. Tests cover every page, file-URL initialization, project
media, nested dialogs, contact shortcuts and contact layout rules.
DOM tests do not replace a real-browser layout review.
