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

## AIGC Journal

Issue 02 keeps its chapter assignments, bilingual editorial copy and spread
layouts in `assets/pages/aigc.js`. Source images and project records still
belong to `assets/portfolio-data.js`. The two vacuum studies and the two mower
studies are paired only in this issue; project details and the archive reuse
the shared modal and lightbox. Optional page hooks supply the issue's colophon
and wire up its controls after the shared app has initialized.

The Process plates are examples from the published mouse study, not original
production prompts or screenshots. There are no third-party font or video
requests. The cover uses a 960px WebP derivative of the lunar mouse. The
contents previews are at most 192 CSS pixels wide and use the full composition
of their source image. Editorial plates use a 768px proof or the full original
according to their rendered width and screen density. Neither the proof nor
the layout crops the project plates. Edit the [project ID, image index] pairs
in `journalArt` in `assets/pages/aigc.js`, then run
`node scripts/build-journal-proofs.cjs` to rebuild them. The optional muted
teaser is a 640px, four-second excerpt (starting at 00:09) from the existing
mower TVC. All derivatives are in `assets/journal/`.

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
