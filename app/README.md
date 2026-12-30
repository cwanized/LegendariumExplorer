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

The neutral [card model and native SVG renderer](src/tree/personTile/) use measured text wrapping and content-dependent heights. Portraits and symbol masks are embedded PNG data URLs, so the standalone SVG does not require external image requests. The lab is lazy-loaded; its embedded assets do not enter the normal workspace's initial bundle.

Original completed-card PNG references are preserved under `../docs/mocks/person-tile/`; existing Drawio references remain unchanged. Runtime illustrations are under [assets/person-tile/](src/assets/person-tile/).

This checkpoint does **not** integrate cards into the actual tree, add the Tools & diagnostics design dropdown, or modify placement/zoom. Those steps follow visual approval. Half-elf, Maia, and unknown species intentionally use a neutral symbol rather than guessed illustrations. Synthetic fixtures are not genealogy records.

## Preview4 Workspace

- **Find & filter:** search, metadata filters, A/B selection, and selection actions. `F` opens/focuses search; typing in a field does not trigger workspace shortcuts.
- **Inspector:** person metadata and biological lowest-common-ancestor analysis. Click or Enter/Space selects A; Shift+Click or Shift+Enter/Space selects B. Search result focus opens a readable local view.
- **Tree tools:** fit the scene, change tree appearance, or toggle content fullscreen. The additional menu contains focus mode, browser fullscreen, and PNG/JSON exports.
- **Tools & diagnostics:** dataset, layout mode, overlay controls, statistics, validation warnings, debug overlays, and reset.
- Docked panels reserve tree viewport space. On smaller screens they become bounded overlays, opened one at a time. The legend starts compact; zoom controls remain accessible.
- Preview4 wheel, button, and pinch zoom share scene-derived zoom-out limits, including visible spouse projections and House anchors. Width and height scale together; the full scene remains reachable after zooming in. Preview3 retains its existing zoom limits.

## Theme Contract

Each scope has its own persisted mode, palette, and typography:

| Scope | Owns |
| --- | --- |
| Page | Header, navigation, static information pages, Tools & diagnostics |
| Tree | SVG canvas/text/cards/connectors, tree toolbar, filter/search/selection, Inspector/LCA, legend |

**Light/Dark** use neutral colors, unless **Custom** is selected, in which case Dark derives a dark palette from the editable custom colors. **Thematic** uses the selected Tolkien, Gondor, Rohan, Mirkwood, or Imladris palette. Selecting a non-Custom preset activates Thematic. These semantics match Preview3.

**Tolkien - Parchment** is the atmospheric demo: warm canvas texture and literary headings. Use **Visit the archives** in either appearance dialog. This changes only that scope. The demo supplies its heading font; the stored heading choice returns in other modes.

Dropdowns retain their scope even when portalled. Dropdowns inside native modal dialogs are mounted inside the dialog so they remain interactive. Native dialogs contain focus, close with Escape, and restore the trigger's focus. Theme changes must not change tree-placement coordinates.

Font options are system font stacks with fallbacks; no remote font service is required.

Preview4 preferences: `legendarium.preview4.preferences.v1`. Preview3 preferences remain under `legendarium.preview3.preferences.v1`. Reset is local to the current preview; data and the other preview's preferences are untouched.

## Code Boundaries

- [Preview3App.tsx](src/Preview3App.tsx) and [Preview4App.tsx](src/Preview4App.tsx) are independent UI controllers. Each owns its interaction policy, panel behavior, theme editing, preference storage, and reset.
- [preview3/](src/preview3/) contains the original surface's header, family-page/canvas shell, and defaults. [preview4/](src/preview4/) contains the modern workspace shell, header, toolbar, appearance/native dialogs, and defaults. Neither surface imports the other.
- [tree/](src/tree/) contains the shared layout engine, scene analysis, camera geometry, PNG export, and SVG-only [TreeSvgRenderer](src/tree/TreeSvgRenderer.tsx). [useTreeModel](src/tree/useTreeModel.ts) loads datasets and builds the shared scene; it does not choose a preview or own its toolbar, panels, or saved preferences. Rendering and placement are not duplicated.
- [ui/](src/ui/) contains neutral controls, theme/portal contexts, workspace contracts, preference normalization, palette helpers, and shared base styles. Its `workspace-*` classes and CSS variables are not owned by Preview3. [Preview4App.css](src/Preview4App.css) adds only modern scoped presentation and portal overrides.
- Zoom policy remains surface-specific: Preview3 keeps its legacy limits, while Preview4 uses scene bounds and uniform scaling. The controllers share camera geometry, not a version-switching interaction controller.
- `npm run test:architecture` enforces direct and transitive import boundaries, including CSS imports. Shared modules must not depend on either preview; shared rendering/styles must not contain preview-specific switches or tokens. GUI changes must not fork or modify tree-placement algorithms just to change presentation.

## Validation

```powershell
npm run build
npm run lint
npm run test:architecture
npm run test:preview4
npx playwright test -c playwright.r3c.config.ts
npx playwright test -c playwright.r3b.config.ts
```

The Preview4 test config builds a fresh bundle and starts its own temporary server on port 4176. Its generated output stays in the ignored `test-results/preview4/` directory, separate from historical test evidence. R3C and R3B use 4175 and 4174. These configs do not reuse an existing server; run them sequentially when they share the build output.

The Preview4 suite measures all four neutral Page/Tree light-dark combinations at 4.5:1 text contrast or higher and checks scope/portal/font isolation, preference persistence, unchanged tree coordinates, keyboard selection, panel geometry, search focus scale, empty data, mobile bounds, and exports. A cross-surface regression compares the same R3C scene in both controllers and verifies independent cameras, zoom policies, and saved preferences. It is not a full WCAG certification.

The person-tile cases additionally cover hidden routing, in-memory preference isolation, Tree-accent inheritance, explicit species/fallback mapping, embedded image decoding, content/font-dependent SVG bounds, mobile containment, and at least 4.5:1 text contrast against the actual watermark in the default Light/Dark fixtures. Custom palettes and every possible font/content combination are not an accessibility certification. A route-dispatch regression covers the legacy start and `/preview` surfaces.

Known build warnings about bundle size and Vite's future native config loader are independent of this GUI overhaul.
