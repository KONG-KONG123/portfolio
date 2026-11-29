# Portfolio Pages

All five pages are static HTML and work from a local file or a static host.
No client-side router or development server is required.

| Page | Entry | Page markup | Page styles |
| --- | --- | --- | --- |
| Home | `index.html` | Static markup in `index.html` | `assets/pages/home.css` |
| Keyboards | `keyboards.html` | `assets/pages/keyboards.js` | `assets/pages/keyboards.css` |
| AIGC | `aigc.html` | `assets/pages/aigc.js` | `assets/pages/aigc.css` |
| Motion | `motion.html` | `assets/pages/motion.js` | `assets/pages/motion.css` |
| NOTHING | `nothing.html` | `media/nothing/NOTHING-Phone-2-Pro.html` | Inline in `nothing.html` |

## Shared Code

- `assets/portfolio-data.js`: profile, project records and section metadata.
- `assets/portfolio.js`: shared gallery rendering, dialogs and existing interactions.
- `src/lightbox-images.js` handles previews, decoded originals and neighbour preloading.
  `npm run build:pages` embeds it in the gallery script and the standalone NOTHING document
  and updates the iframe's content version.
- `assets/pages/home.js` controls the home showreel, gallery views, and chapter transitions.
- `assets/pages.css`: main navigation and shared responsive layout rules.
- `assets/site.css`: existing visual system, retained for this structural change.
- `assets/runtime.js`: dialog focus, scrolling and visibility lifecycle.

The home page uses silent clips for gallery previews. The widescreen view loads the selected
full film when it enters the viewport. Navigation and project links work directly from the HTML.
Keyboards, AIGC and Motion supply a `createPortfolioPage()` factory with a `render()` method. Change the page's own render
function and CSS for a separate redesign, while retaining the shared dialog and
contact elements. NOTHING displays the supplied self-contained HTML in a frame
below the portfolio navigation. Its images, fonts, and interactions are embedded.
Each entry includes its own header with relative links to all five pages.

Edit the five HTML files at the project root for local double-click previews.
`npm run build:pages` generates the Cloudflare entries in `assets/entries/`
and the internal 200 mappings in `_redirects`. These entries link directly to
the public routes, including chapter fragments and the NOTHING iframe.
Keep rules for retired assets above the generated section in `_redirects`.

Double-click `run-update.bat` to rebuild the entries and publish tracked edits.
For a release with new files or a subset of edits, run `npm run build:pages`
and stage the intended sources, generated files and assets in Git first.
The script uses that selection when present. It runs `npm test` on the exact
release snapshot and checks the Pages file-size limit before committing and
pushing. Use `.\update-site.ps1 -CheckOnly` to run the same checks locally.

Keyboards, AIGC and Motion declare their data and renderers with native deferred scripts.
The browser downloads them in parallel. The final `assets/runtime.js` mounts the gallery
after they execute and retries only failed requests while the static opening stays visible.

## AIGC Journal

Issue 02 keeps its chapter assignments, bilingual editorial copy and spread
layouts in `assets/pages/aigc.js`. Source images and project records still
belong to `assets/portfolio-data.js`. The two vacuum studies and the two mower
studies are paired only in this issue; project details and the archive reuse
the shared modal and lightbox. Optional page hooks supply the issue's colophon
and wire up its controls after the shared app has initialized.

The Process plates are examples from the published mouse study, not original
production prompts or screenshots. There are no third-party font or video
requests. The cover uses responsive WebP images of the lunar mouse. The
contents previews are at most 192 CSS pixels wide and use the full composition
of their source image. Editorial plates use a 768px proof or the full original
according to their rendered width and screen density. Neither the proof nor
the layout crops the project plates. Edit the [project ID, image index] pairs
in `journalArt` in `assets/pages/aigc.js`, then run
`node scripts/build-journal-proofs.cjs` to rebuild them. The optional muted
teaser is a 640px, four-second excerpt (starting at 00:09) from the existing
mower TVC. All derivatives are in `assets/journal/`.

## Motion Screening Room

`assets/pages/motion.js` assigns the spotlight, three programmes and the
NEW 75 storyboard. Full films and stills still come from the original project
records. Filenames supply the storyboard ordering and frame labels (34 stills;
the remaining NEW 75 gallery entry is the film). The player reads optional
`role` and `tools` credits only when provided.

`assets/pages/motion-player.js` manages one ambient preview at a time and the
on-demand screening dialog. Only `motion.html` loads the player and measured
duration index. File URLs work without a server, and the opening still and
showreel link also work without JavaScript.

Edit the source in-points in `scripts/build-screening.py`. With Pillow and
imageio-ffmpeg installed, run `python scripts/build-screening.py inspect` for
a contact sheet, `build` to regenerate local media and its index, or `verify`
to check the twelve silent previews and decode both showreel formats.
The originals are not modified. Screening icons are licensed in
`assets/icons/screening/LICENSE`.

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
