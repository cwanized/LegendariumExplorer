# Legendarium Explorer Frontend

React, TypeScript, Vite, and an SVG genealogy workspace. Dataset loading, validation, and placement are shared across the comparison surfaces.

## Development

From this directory:

```powershell
npm run dev
```

Use the URL printed by Vite. Existing routes:

| Route | Purpose |
| --- | --- |
| `/` | Existing application/start page |
| `/preview2` | Earlier UI comparison |
| `/preview3` | Existing tree-mode comparison and behavior reference |
| `/preview4` | Modernized GUI with independent preferences; defaults to R3C |
| `/preview4/persontile` | Hidden native-SVG card lab; first visual checkpoint, not linked in normal navigation |

Preview4 does not replace the start page or migrate Preview3 preferences. Its header links to Preview3 for comparison. Project-site deployments honor Vite's configured base path.

## Person-tile Visual Checkpoint

Open `/preview4/persontile` directly. The lab compares Simple and Illustrated cards, with synthetic species/content fixtures, width and text-size controls, display scaling, selection, Tree/Page themes, custom Tree accent, and font choices. Missing information and long text also appear side by side.

The main Illustrated color comes from the active **Tree accent**, not a separate card palette. Card fill and readable ink also use the Tree palette; species artwork retains its sepia colors and fades behind text. Page appearance changes only the surrounding lab. The lab initially reads the saved Preview4 Tree theme, but all experiments remain in memory and never overwrite either preview's preferences.

The neutral [card model and native SVG renderer](src/tree/personTile/) use measured text wrapping and content-dependent heights. Portraits and symbol masks are embedded PNG data URLs, so the standalone SVG does not require external image requests. The lab and Illustrated renderer are lazy-loaded; their embedded assets do not enter the Simple workspace's initial bundle.

Original completed-card PNG references are preserved under `../docs/mocks/person-tile/`; existing Drawio references remain unchanged. Runtime illustrations are under [assets/person-tile/](src/assets/person-tile/).

The lab remains isolated from workspace settings. Illustrated cards are also integrated into the live R3C tree. Half-elf, Maia, and unknown species intentionally use a neutral symbol rather than guessed illustrations. Synthetic lab fixtures are not genealogy records.

## Illustrated Tree

The lab and integrated tree passed their user visual checkpoints on 30 December 2026. The agreed implementation is complete; future design refinements can use the hidden lab independently.

In `/preview4`, open **Tools & diagnostics > Person tile design > Illustrated (R3C)**. Simple remains the default and reset choice. Preview4 persists the design under its own preferences key. Other layout modes explicitly use Simple and disable Illustrated selection; the preference is retained when returning to R3C.

Illustrated cards have a configured width of 320 and content-measured heights. The optional neutral `getNodeSize(person)` callback passes sizes into R3C before placement. Family footprints, canonical/real spouse cards, projections, generation spacing, isolated stacks, House bounds, and connector endpoints use those dimensions. Missing sizing preserves the fixed Simple/Preview3 geometry. Invalid sizes, nonuniform widths, and sizing supplied to another mode produce explicit errors.

The live tree uses the same SVG card renderer as the lab, preserving selection, keyboard interaction, spouse continuation, search/focus, and warning/source markers. The main color remains the active Tree accent. Tree font changes rebuild measured geometry; palette-only changes do not. Simple and Preview3 keep their existing renderer.

Fit and PNG-all bounds include projected cards and House anchors. Illustrated zoom-out also restores full-scene containment after off-centre zooming; focused cards reserve sufficient vertical space. PNG exports preserve embedded portraits and alpha-mask symbols, deduplicating repeated PNGs into SVG definitions. Current exports declare the real viewport dimensions to preserve alignment. No new application dependencies are required.

## Preview4 Workspace

- **Find & filter:** search-first layout with clear action and total-match count, expandable metadata filters with active counts and AND/OR state, and structured A/B selection actions. Active saved filters initially expand. `F` opens/focuses search; typing in a field does not trigger workspace shortcuts.
- **Inspector & LCA:** person metadata and full recorded description, flat metadata rows, vertically stacked A/B cards, and Tree-themed ancestor state. Click or Enter/Space selects A; Shift+Click or Shift+Enter/Space selects B. Search result focus opens a readable local view. The LCA **Relations** count is the highlighted edge count, not a generation distance.
- **Tree tools:** fit the scene, change tree appearance, or toggle content fullscreen. The additional menu contains focus mode, browser fullscreen, and PNG/JSON exports.
- **Tools & diagnostics:** dataset, layout mode, Simple/Illustrated person-tile design, overlay controls, statistics, validation warnings, debug overlays, and reset.
- Docked panels reserve tree viewport space. On smaller screens they become bounded overlays, opened one at a time. The compact legend shows selection as a miniature card with the selected person's accent border. Line samples follow the layout mode and overlay setting, including ancestry gaps, marriages, service, teachers and eternal connections. Relations sharing the generic dashed line are grouped.
- Click **Legend** to expand or collapse the key. It adds a double outline for active search/filter matches, a linked spouse card for projected partners, an accent line for the common-ancestor path and a faded card for dimmed people or partner links. These hints appear only when relevant.
- R3C keeps both parents' biological relationship IDs for A/B highlighting even when a spouse is projected. Highlighted branches and links back to the original parent stay visible during searches.
- In Preview4, a single click selects a person without changing zoom or position. Double-clicking centers the card with up to 80% more visible width than clicking a search result.
- Deleting characters or clearing the people search updates the results without changing the tree's zoom or position.
- The arrow beside +/− opens a compact toolbar above the zoom row without moving it. Four arrows pan the view; the center uses the same Fit tree icon as the main toolbar. Navigation starts collapsed.
- Preview4 combines wheel input per animation frame at the latest pointer position. Small trackpad movements zoom proportionally; equal opposite steps cancel. Camera changes update the SVG viewport and navigation availability without rebuilding the scene.
- Previous/Next view beside +/− restore up to 20 previous camera positions and zoom levels, not selection or filters. Each drag, touch gesture or wheel burst counts once. A new movement after going back replaces the forward history. History clears on layout rebuild, dataset change or reload.
- The dark tree theme uses an anthracite canvas with brighter blue and gold strokes. Preview4 uses the same adaptive line weights in both themes: secondary links 0.8–3 CSS pixels, family lines 1.2–4.5 and highlighted A/B paths 2.8–7.5. Above 1:1 zoom, connectors and dash patterns gain up to 25% extra weight while selection borders stay capped at 3.6 pixels. The legend uses the same patterns at a reference scale. PNG exports use the exported viewport.
- Preview4 wheel, button, and pinch zoom share scene-derived zoom-out limits, including visible spouse projections and House anchors. Width and height scale together; the full scene remains reachable after zooming in. Preview3 retains its existing zoom limits.

## Person Search

The neutral [tree analysis](src/tree/analysis.ts) folds Unicode accents/combining marks and case, treats punctuation as separators, and maps sharp S to `ss`. Stored names are unchanged: `feanor` finds `Fëanor`. Negative year signs remain meaningful. All query words must match across the existing name, gender, species, Houses, era/year, and description fields; active filters continue to limit scope.

Results prioritize exact names, name prefixes, whole name words/phrases, name substrings, name-token matches, then metadata-only matches. Ties use normalized name and ID. Ranking occurs before the 40-result display limit; the count, highlighting, and auto-fit still include all matching people. Empty search preserves dataset order. This shared correction also benefits Preview3 without modernizing its UI. Typo/edit-distance fuzzy matching is not included.

Preview4 panel overrides remain scoped to `.preview4-root`, including the explicit overrides of legacy shared `!important` panel rules. Tree theme controls their surfaces, typography, status badges, and controls independently of Page appearance.

## Theme Contract

Each scope has its own persisted mode, palette, and typography:

| Scope | Owns |
| --- | --- |
| Page | Header, navigation, static information pages, Tools & diagnostics |
| Tree | SVG canvas/text/cards/connectors, tree toolbar, filter/search/selection, Inspector/LCA, legend |

**Light/Dark** use neutral colors, unless **Custom** is selected, in which case Dark derives a dark palette from the editable custom colors. **Thematic** uses the selected Tolkien, Gondor, Rohan, Mirkwood, or Imladris palette. Selecting a non-Custom preset activates Thematic. These semantics match Preview3.

**Tolkien - Parchment** is the atmospheric demo: warm canvas texture and literary headings. Use **Visit the archives** in either appearance dialog. This changes only that scope. The demo supplies its heading font; the stored heading choice returns in other modes.

Dropdowns retain their scope even when portalled. Dropdowns inside native modal dialogs are mounted inside the dialog so they remain interactive. Native dialogs contain focus, close with Escape, and restore the trigger's focus. Palette changes must not change tree-placement coordinates; Illustrated font changes intentionally recompute measured card geometry.

Font options are system font stacks with fallbacks; no remote font service is required.

Preview4 preferences: `legendarium.preview4.preferences.v1`. Preview3 preferences remain under `legendarium.preview3.preferences.v1`. Reset is local to the current preview; data and the other preview's preferences are untouched.

## Code Boundaries

- [Preview3App.tsx](src/Preview3App.tsx) and [Preview4App.tsx](src/Preview4App.tsx) are independent UI controllers. Each owns its interaction policy, panel behavior, theme editing, preference storage, and reset.
- [preview3/](src/preview3/) contains the original surface's header, family-page/canvas shell, and defaults. [preview4/](src/preview4/) contains the modern workspace shell, header, toolbar, appearance/native dialogs, and defaults. Neither surface imports the other.
- [tree/](src/tree/) contains the shared layout engine, scene analysis, camera geometry, PNG export, and SVG-only [TreeSvgRenderer](src/tree/TreeSvgRenderer.tsx). [useTreeModel](src/tree/useTreeModel.ts) loads datasets and builds the shared scene; it does not choose a preview or own its toolbar, panels, or saved preferences. Rendering and placement are not duplicated.
- [ui/](src/ui/) contains neutral controls, theme/portal contexts, workspace contracts, preference normalization, palette helpers, and shared base styles. Its `workspace-*` classes and CSS variables are not owned by Preview3. [Preview4App.css](src/Preview4App.css) adds only modern scoped presentation and portal overrides.
- Zoom policy remains surface-specific: Preview3 keeps its legacy limits, while Preview4 uses scene bounds and uniform scaling. The controllers share camera geometry, not a version-switching interaction controller.
- [cameraStore.ts](src/preview4/cameraStore.ts) owns Preview4 history and gesture grouping. [useCameraGestures.ts](src/preview4/useCameraGestures.ts) handles wheel, pointer, touch and navigation controls. Search and selection decisions stay in the controller. The shared viewport reads only the `CameraSource` contract in [camera.ts](src/tree/camera.ts).
- [math/](src/math/) contains neutral numeric helpers used by tree geometry, styling and UI controllers.
- `npm run test:architecture` enforces direct and transitive import boundaries, including CSS imports. Shared modules must not depend on either preview; shared rendering/styles must not contain preview-specific switches or tokens. Illustrated placement consumes neutral measured dimensions rather than adding Preview4 switches or duplicating the tree engine.

## Validation

```powershell
npm run build
npm run lint
npm run test:architecture
npm run test:preview4
npx playwright test -c tests\r3c-geometry.config.ts
npx playwright test -c playwright.r3c.config.ts
npx playwright test -c playwright.r3b.config.ts
```

The Preview4 test config builds a fresh bundle and starts its own temporary server on port 4176. Its generated output stays in the ignored `test-results/preview4/` directory, separate from historical test evidence. R3C and R3B use 4175 and 4174. These configs do not reuse an existing server; run them sequentially when they share the build output.

The Preview4 suite measures all four neutral Page/Tree light-dark combinations at 4.5:1 text contrast or higher and checks scope/portal/font isolation, preference persistence, unchanged tree coordinates, keyboard selection, panel geometry, search focus scale, empty data, mobile bounds, and exports. A cross-surface regression compares the same R3C scene in both controllers and verifies independent cameras, zoom policies, and saved preferences. It is not a full WCAG certification.

The person-tile cases additionally cover hidden routing, in-memory preference isolation, Tree-accent inheritance, explicit species/fallback mapping, embedded image decoding, content/font-dependent SVG bounds, mobile containment, and at least 4.5:1 text contrast against the actual watermark in the default Light/Dark fixtures. Custom palettes and every possible font/content combination are not an accessibility certification. A route-dispatch regression covers the legacy start and `/preview` surfaces.

Integrated cases cover design persistence/reset and non-R3C restrictions, exact Simple geometry restoration, variable canonical/projected sizes and box collisions, off-centre zoom containment, selection/spouse continuation, font-driven rebuilds, and real exported portrait/symbol pixels. All-filtered PNG bounds and image deduplication are checked. The server-free R3C geometry config covers five focused sizing/endpoint/determinism/error cases without rebuilding Vite.

Final hardening adds repeated real design-dropdown changes and a synthetic 1,023-person/1,022-relation binary tree. The latter has a 15-second Illustrated-switch budget and checks complete finite card geometry plus long-content text bounds, focused-card vertical containment, and page overflow at a 390 x 844 viewport. This is a bounded regression fixture, not a guarantee for all datasets or devices.

Search/panel regressions cover accent composition, sharp S, multi-word matching, signed years, deterministic ranking before limiting, uncapped tree matches, filter scope, actual Feanor results and clearing, Inspector/A-B/LCA behavior, mixed theme contrast, and mobile bounds.

Known build warnings about bundle size and Vite's future native config loader are independent of this GUI overhaul.
