# Current State

## Illustrated house colours (1 January 2027)

Preview4 R3C Illustrated backgrounds mix 38% of the first matching house `color` (`#RRGGBB`) in person membership order with 62% of the active tile background. IDs, names and aliases resolve through the existing house lookup. Uncoloured memberships are skipped; without a match the theme background remains. Projections use the same person colour. Simple tiles and `banner.color` are independent.

## Preview4 zoom (1 January 2027)

The percentage between the zoom buttons shows the live SVG scale (100% = one CSS pixel per scene unit), not a percentage of the Fit view.

R3C uses the tree overlay colour at 60% opacity for eternal curves (22% when dimmed). Service links use the tree edge colour and a solid secondary stroke regardless of placement. Teaching uses the same stroke with a dash-dot pattern. The legend shares these styles.

Adaptive connectors are 25% thicker across overview, normal and close-up scales. Eternal curves match family width up to 20% zoom and gradually reach twice that width at 50%. Selection frames are unchanged. Tree text (including banner labels) is visible from 10% zoom, without changing layout. PNG exports use their own render scale.

**Last Updated: 31 December 2026 (Phase 8 review: Edain sibling spacing and generation alignment)**

## R3C Edain double wedding (31 December 2026)

Galdor now has siblings and is no longer docked at Hareth. The two marriages Galdor–Hareth and Glóredhel–Haldir use reciprocal projections. The Edain are ordered Bëor (60), Hador (65), Haleth (68), with vertical offsets 10, 11 and 12 respectively. Hador starts with Marach. This places Elwing just left of Eärendil, one generation above him, while keeping both double-wedding couples aligned. Huor and Húrin remain on the same row as Rían and Morwen. Offset roots share horizontal space across different generations, reserving cards, partner slots and connector corridors where rows overlap.

For R3C houses starting below the first row, `layout.xOffset` adds non-negative tile widths to the automatic minimum clearance (default 0). Bëor uses 5. `anchor.order` only controls packing order; it is not a distance.

## R3C late start houses (30 December 2026)

Offset start houses reserve the occupied right edge from the row above their founders downward, including partner projections and crossing family axes. Founder order and the incoming tree's left extent remain reserved. The Éothéod branch starts with Frumgar at offset 60. Eorl remains at offset 68 to align Éowyn and Éomer with Faramir and Lothíriel; Dol Amroth stays at 81.

R3 generation planning accepts `attributes.layout.rowSpan` on `ancestor` relations (positive integer, default 1). It specifies a minimum visual distance, not a count of known generations. Vidugavia → Marhari spans 9 rows and Fram → Léod spans 6. Rhovanion is packed after the Éothéod with 11 extra tile widths to align Forthwini above Frumgar without asserting a genealogical link.

R3C centres creation rows above the original founders. Negative house offsets place Eru at −11, the Valar and Melkor at −5 and the Maiar at −2 above the founders at 0. Only endpoints of `eternal_connection` without genealogical parents or children use these separate rows. Couples occupy adjacent slots. `created` is a non-genealogical overlay from the creator's bottom edge to each recipient's top edge, not a parent link.

R3C places the upper rows from top to bottom. A `served` relation points from Maia to Vala. Maiar with one visible patron form a vertical stack on the right of a single patron or outside a couple, linked by blue side branches. Each card's measured height sets the next position. Shared attendants keep their seeded row and dashed links below their patrons, e.g. Olórin between Manwë and Varda. Istari is a secondary house without an anchor. Selection-only links (including Sauron's earlier service to Aulë and the Maiar's `created` links) do not determine placement. Melian retains her Doriath card.

The seven Dwarf-fathers start separate houses after the human branches at the same height as the Elf-fathers. R3C aligns the rightmost creator with the centre of its `formed` targets, expanding gaps between groups rather than spouses and leaving extra space after Melkor. Eru remains centred above the row. Aulë's `formed` paths fan out directly beneath his card to the seven headings. Dashed `gave_life` links appear only when Eru or the corresponding Dwarf-father is selected.

Eru's three `created` links to Imin, Tata and Enel end at the top centre of their respective shared house headings in R3C. Only the named founder is the relation target. Without a visible heading, the line ends at the card.

R3C renders every `eternal_connection` with the same cubic curve, independent of role, selection and endpoint kind. The light grey strokes are 13 SVG units wide with vertical tangents at both ends. Aligned endpoints stay vertical. `gave_life` retains its dashed pattern.

Preview4 Illustrated reserves 252 SVG units above each R3C heading's original bottom edge. In [house-definitions.json](datasets/demo/house-definitions.json), add `"banner": { "shape": "stoneTablet", "color": "#302d33", "emblem": "hammer", "emblemColor": "#ffd579" }` alongside a house's `displayName`. All fields are independent and optional. The defaults are a gold star (`#e9c37a`) on a dark ribbon (`#174456`). Use a dark background for contrast with the ivory text. These are decorative choices, not claims about canonical heraldry. Simple retains the original labels.

- Shapes: `ribbon`, `shield`, `pennant`, `lozenge`, `cartouche`, `sail`, `gate`, `stoneTablet`, `roundel`, `swallowtail`, `scroll`, `kiteShield`, `gonfalon`.
- Emblems: `star`, `mountain`, `leaf`, `sun`, `crystal`, `swanShip`, `flame`, `hammer`, `anvil`, `helm`, `raven`, `gem`, `crescent`, `wolf`, `spear`, `horseHead`, `tower`, `swan`.

**Layout follow-up (accepted for now):** Revisit the paths from Eru to Imin and Enel. In Simple, they cross Estë and Varda respectively. In Illustrated, Imin's path also crosses Irmo and Gothmog, and Enel's crosses Manwë and Eönwë. Tata's path is clear in both designs. Prefer a layout adjustment that preserves the shared curve. Discuss any exception or new relation type before implementation.

## Dataset startup (30 December 2026)

Concurrent requests for the same dataset share only the in-flight load. Indexed records load in batches of up to 16 across persons, relations and events. Network errors identify the requested path; a later load fetches fresh data even after an error.

## R3C sibling spacing (30 December 2026)

For siblings with exactly one local family owner, R3C spaces the visible cards including partners and projections, rather than counting children placed under a partner elsewhere. The complete descendant bounds remain reserved against other subtrees. Planning and placement use the same calculation. Multiple local branches or a docked parent branch retain full footprint spacing.

Elros's children use `metadata.order` independently of placement: Vardamir, Tindómiel, Manwendil, Atanalcar. The three gaps measure 44 px in Simple and 80 px at Illustrated width 320.

### Deferred: nearby partner projections — Ar-Gimilzôr and Inzilbêth

Their real cards are now two rows apart. Gimilzagar's unnamed great-grandson is Inzilbêth's direct father. The `ancestor` link to him spans one visual row rather than three generations. Consider spanning additional rows before placement to align real partners when the route is clear and the shared child branch fits. Suppress reciprocal projections only when both originals can serve as parents. Otherwise retain current projections. Do not infer generation counts from office succession or stretch every `ancestor` edge.

Lindórië's original stands beside Eärendur under the 14th Lord of Andúnië. The marriage relation uses `attributes.notes` to record that Tolkien Gateway lists Inzilbêth's father as Lindórië's spouse without citing a source for the marriage. R3C renders both projections as for any marriage. Without this relation, the backlink ends in an empty slot; projection logic is unchanged.

### Deferred test case: Arvedui, Fíriel and Aranarth

In the Phase 6 demo, Fíriel's original card in Gondor is five rows below Arvedui's in Arthedain. Both have reciprocal projections. R3C places Aranarth one row below the lower original, six rows below Arvedui (1,152 px in Simple). No generations are missing.

Compare with Ar-Gimilzôr and Inzilbêth above, but neither branch from Elendil to this couple has an `ancestor` gap to stretch. Evaluate connecting the originals directly instead of using reciprocal projections. Separately, compare continuing immediately below the leading Arvedui branch with keeping children below both originals: the former would put Aranarth four rows above Fíriel's original. Check both tile designs for clear parentage and connector collisions before deciding. No placement change approved.

## R3C Compact Parent Branches (30 December 2026)

- Phase 10a: A closed branch may include one grandparent with one child, no recorded parents and no overlay links when the host lineage extends further. Gilbarad sits directly above Ivorwen, keeping Gilraen beside Arathorn II. The additional row is assigned before measuring card heights.

- [Compact branch planning](app/src/tree/r3c/compactBranches.ts) runs on the validated graph before projection and placement. A couple with shared children may attach one partner and their one or two otherwise unconnected founder parents to the other partner's deeper or branching lineage. Ties, competing attachments on the same sibling row, additional partnerships and conflicting explicit continuation choices keep normal projections.
- The shared R3C engine assigns attached generations before reserving measured row heights. Both Simple and Illustrated use the same attachment decisions.
- The host moves to the left edge of its sibling row, preserving the relative order of the remaining siblings. The partner's parents occupy reserved space one generation above the couple. Neither genealogy nor other layout modes change.
- Phase 2 demo review: Gilraen with Arathorn II, Nerdanel with Fëanor, Galdor with Hareth. Preview4 showed 188 real cards and 23 projections (previously 29), with no overlapping cards. All 18 R3C smoke tests passed, including fallback when a sibling is added.

### Deferred: Host-independent branch eligibility

The three reviewed placements are accepted. Keep the current rule unchanged pending a separate design review. Today, an additional marriage on the host side can prevent attachment even when the small branch has not changed.

Consider evaluating eligibility solely from the small branch before placement, separately from choosing the host and reserving space. Shared descendants would not count toward branch size. Review how to choose a host when both sides qualify.

Regression case for that proposal: adding a marriage to Hareth alone should leave Galdor and his parents attached. Adding a sibling to Galdor would instead expand the small branch beyond the current limit.

## Dataset Relationship Policy (30 December 2026)

- Use `marriage` for documented marriages. If sources establish only shared parenthood, record the `biological_parent` relations without inferring a marriage or partnership.
- The relation schema accepts `marriage` as used by the application and authoring tools. Leave `spouse` unused. Only consider renaming `spouse` to `partner` if research identifies an explicitly documented unmarried partnership that needs separate representation.

## Preview4 Panel Modernization and Person Search (30 December 2026)

- Following the user's feedback, Find & filter and Inspector & LCA now have a consistent Preview4 hierarchy: search first with a clear action and total-match count, expandable filters with active counts and AND/OR state, structured A/B selection, quieter action buttons, flat metadata rows, full recorded person descriptions, and Tree-themed LCA state badges. Two-person inspection stacks cards vertically instead of squeezing them side by side. Active saved filters initially expand; reset collapses them.
- The root cause of the remaining legacy appearance was shared `.workspace-panel-body` rules with `!important` backgrounds/borders. Preview4-specific scoped overrides preserve those legacy rules for Preview3 while applying quieter surfaces, borders, typography, and hover states. Page and Tree appearance remain independent; all panel styles follow the Tree scope.
- The old shared search lowercased text, required one exact substring, and took the first 40 dataset-order matches. `tree/analysis.ts` now folds Unicode accents and combining marks, case, sharp S, and punctuation; preserves negative year signs; and requires all query words across existing searchable fields. `feanor` now finds `Fëanor` without changing stored names or inventing aliases.
- Relevance ordering is exact name, name prefix, whole name word/phrase, name substring, all/some query words in the name, then metadata-only matches. Equal ranks use normalized name and ID as deterministic tie-breakers. Ranking precedes the 40-row display limit; all matches remain available for tree highlighting and auto-fit. Empty search retains the existing dataset order and filters still limit the search scope. The neutral correction also benefits Preview3's search; its controller and styling are unchanged. Typo/edit-distance fuzzy matching is not added.
- The LCA count label is now **Relations**, matching the existing edge count rather than mislabeling it as generations. The ancestor computation itself is unchanged.
- Five focused regressions cover composed/decomposed accents, multi-word queries, sharp S, signed years, ranking/ties/result limiting/filter scope, real Feanor search/clear, inspector selection, connected LCA, mixed Page/Tree themes, text contrast, and mobile containment. The initial three search cases reproduced failures before the fix. A fresh production-backed related run passed 16 cases, including previous keyboard, panel, theme, camera, cross-preview and 1,023-person checks. Focused Oxlint and both architecture tests passed. The Preview4 suite now contains 29 cases.
- Browser inspection reproduced the missing `feanor` result and then confirmed `Fëanor` first with the matching Inspector, modernized panels, and both Light/Dark Tree appearance. This follow-up is implemented and technically verified; its visual changes await the user's feedback. General accessibility and arbitrary-dataset layout correctness remain outside these focused checks.

## Person-tile Final Acceptance and Hardening (30 December 2026)

- The user approved both visual checkpoints, including the integrated Illustrated tree. The agreed feature scope is complete: Preview4 Simple/Illustrated selection, hidden card lab, preserved mock references and transparent runtime assets, Tree-accent inheritance, optional measured R3C geometry, interactions, scene-aware camera behavior, and PNG exports. Further design cosmetics are deferred.
- Final targeted review covered the Preview4 controller, neutral card model/renderer, preference normalization, and PNG cloning/export. No blocking integration defects were identified and no application-code changes were needed in this finishing pass. Preview3, other layout modes, datasets, and mock sources remain unchanged.
- Two focused browser regressions were added to `app/tests/preview4-ui.spec.ts`. Repeated real dropdown changes must settle on complete Illustrated cards and restore exact Simple geometry without browser errors. A synthetic binary tree with 1,023 people and 1,022 biological-parent relations must render every Illustrated card, retain finite/content-dependent geometry, and switch designs within a 15-second test budget. Long name/description content must fit inside a focused card at a 390 x 844 viewport without page overflow or vertical clipping.
- Both new cases passed against a fresh TypeScript/Vite production build. The large-tree design switch took 4,185 ms in the local headless run; this is one fixture measurement, not a general performance guarantee. Focused Oxlint and both architecture tests passed. The 22 earlier Preview4 cases, five geometry cases, and 16 cases each in R3C/R3B remain the previously verified unchanged application baseline; the Preview4 suite now contains 24 cases.
- Remaining intentional limits: Illustrated is available only in R3C; live cards use a uniform configured width of 320 with variable measured heights; arbitrary per-person widths and additional designs are not implemented. Half-elf, Maia, missing, and unsupported species use the neutral fallback. Custom palettes/fonts are not accessibility-certified, and these fixtures do not prove general layout/connector correctness for every genealogy. Unrelated R3C continuation work below remains separate.
- No new dependencies, commits, pushes, or deployments were made during this final pass. Only regression tests and directly related documentation were updated.

## Person-tile Second Visual Checkpoint (30 December 2026)

- Following approval of the first card lab, Preview4 now offers **Tools & diagnostics > Person tile design > Simple / Illustrated (R3C)**. Simple remains default/reset. `personTileDesign` is an optional neutral persisted field; only Preview4 exposes/uses it. Existing preference records remain compatible. Invalid saved designs are logged and restore Simple. Non-R3C modes explicitly render Simple and disable Illustrated selection, retaining the preference for return to R3C.
- The live Illustrated cards use the same SVG renderer/model as the hidden lab, with 320-wide cards and measured per-person heights. Main color is the active Tree accent. Species artwork remains sepia; unsupported/missing species use a neutral symbol. Selection, focus, keyboard interaction, spouse continuation, search, and source/warning markers remain available.
- Optional `getNodeSize(person)` plumbing in `useTreeModel` and `buildTreePipeline` supplies dimensions before R3C placement. `r3c/geometry.ts` validates sizes and row reservations; placement/projections consume measured widths/heights for canonical/real spouse cards, projected slots, family footprints, stacks, House bounds, and connector geometry. Existing connector code already consumes measured slot dimensions. No R3B repair passes, dataset modifications, or Preview3 controller changes were made. Omitted sizing preserves fixed geometry.
- Tree font changes rebuild card sizes and placement; palette-only changes preserve coordinates. Asset-free species resolution/model measurement remains in the initial bundle; the Illustrated renderer and PNGs are lazy-loaded. The shared SVG renderer receives a neutral optional card-render callback, not a preview-version switch.
- Fit and all-filtered PNG bounds include projected cards and House anchors. Illustrated zoom-out centres full-scene bounds at its limit after off-centre zoom; focused cards reserve enough height. Simple's existing zoom behavior is retained. PNG export embeds and deduplicates PNGs via SVG symbols and declares current viewport dimensions, preserving portrait/symbol pixels without repeated image payloads.
- Verification: fresh TypeScript/Vite builds and focused Oxlint passed; both architecture tests passed. All 22 Preview4 browser tests passed, including four integrated cases. Five focused server-free R3C geometry tests passed. Existing R3C and R3B browser suites each passed all 16 tests. Tests verify variable canonical/projected sizes, deterministic layouts, exact connector endpoints, invalid/incompatible sizing errors, demo box collision freedom, exact Simple geometry restoration, preferences/reset/mode gating, keyboard/spouse behavior, font rebuilds, off-centre zoom containment, actual portrait/symbol pixels in current PNGs, and all-filtered export bounds. These tests do not prove every genealogy/layout or accessibility case.
- Browser visual inspection includes the complete Illustrated demo tree (181 people, 21 projections), focused Galadriel/Celeborn family cards, and mixed Light page / Dark tree appearance. The user subsequently approved this second checkpoint; final acceptance and hardening are recorded above. Design cosmetics remain deferred.

## Person-tile First Visual Checkpoint (30 December 2026)

- `/preview4/persontile` is implemented as a hidden, lazy-loaded Preview4 lab. It is not linked from normal navigation. It compares Simple/Illustrated native SVG cards and synthetic specimens, including long and missing content, with width, font/text size, display scale, selection, and independent Tree/Page appearance controls.
- The main Illustrated color is the active Tree palette's accent. Card fill and readable ink use Tree palette tokens; the species image remains sepia and fades strongly behind text. No independent card palette is stored. The lab reads the saved Preview4 Tree theme once, and never writes Preview4 or Preview3 preferences.
- `app/src/tree/personTile/` contains neutral asset mappings, a measured text/card model, and an SVG-only renderer. Width is configured before rendering and height follows wrapped content. No HTML `foreignObject` is used. PNG portraits and alpha-mask symbols are inline data URLs; the lab's code/assets are loaded only on its route.
- Five explicit species illustration keys cover Dwarf, Elf, Hobbit, Man/Human, and Orc aliases. Half-elf, Maia, missing, and unrecognized species intentionally use a neutral symbol; House/name guesses are not used. Examples are synthetic and do not modify dataset records.
- The three original completed-card PNGs were selectively copied from `origin/fb/person-tile-styles-preview3` into `docs/mocks/person-tile/`. Existing Drawio files were already identical and remain untouched. The old branch/controller/demo CSS was not merged.
- `App.tsx` dispatches the hidden route before generic Preview4 matching. Its pre-existing conditional legacy hooks were separated into `LegacyApp` as part of safe route dispatch; legacy UI bodies are unchanged and start/preview routes are covered by a regression.
- Verification: TypeScript/Vite builds, focused Oxlint, and both architecture tests passed. All 12 existing Preview4 regressions passed; all six new lab/route regressions passed after fixing selector lookup and moving an ornament outside the text area. Tests cover real SVG text bounds, content/font scaling, PNG decoding, theme/preference isolation, mobile containment, and at least 4.5:1 text contrast against the actual watermark in the default Light/Dark fixtures. Browser screenshots include Light/Dark and Tolkien cards. These focused fixtures are not a full accessibility audit.
- This first checkpoint was approved before the second-checkpoint integration above. At the first checkpoint the live Tree renderer, placement, controllers/defaults, and settings were unchanged.

## Person-tile Asset Preparation (30 December 2026)

- The ten source mocks under `docs/mocks/template/` remain unchanged. Derived PNGs are under the neutral `app/src/assets/person-tile/` directory, ready for normal Vite asset imports rather than Preview3-specific paths.
- `species/` contains `dwarf.png`, `elf.png`, `hobbit.png`, `human.png`, and `orc.png`: 512 x 342 pixels, approximately 146-177 KiB each. The dataset label `Man` should resolve to the human illustration; these are generic species decorations, not individual likenesses.
- `symbols/` contains `birth.png`, `death.png`, `female.png`, `male.png`, and `unknown.png`: 128 x 128 pixels, approximately 1.6-3 KiB each. Black symbols retain transparent interiors and can be tinted through their alpha masks when integrated with tree themes.
- The baked checkerboard was removed with color-based matting; foreground color reduction preserves a separate antialiased alpha channel. Portraits omit the original bottom 64 pixels containing mock badges, preserve aspect ratio, and add transparent top padding.
- All ten assets have fully transparent background, opaque subject pixels, and intermediate edge alpha. PNG decoding, exact dimensions, size limits, symbol interiors, opaque portrait samples, and unchanged source hashes were checked. A contact sheet was visually inspected on light and dark backgrounds; its dark symbols demonstrate alpha-mask tinting, not additional runtime variants.
- Total runtime asset size is 855,359 bytes (approximately 835 KiB), 94.78% smaller than the source PNGs. Asset preparation alone changed no dependencies or live rendering. The hidden lab, resolver, Preview4 design dropdown, and optional dynamic R3C geometry are now implemented as described above.

## Independent Preview3 / Preview4 Surfaces (30 December 2026)

- `app/src/Preview3App.tsx` and `app/src/Preview4App.tsx` now own independent UI controllers; Preview4 no longer wraps or imports Preview3. Each retains its existing interaction/zoom policy, panel layout, theme editors, defaults, storage key, and reset behavior.
- The original canvas shell stays in `app/src/preview3/components/`; the modern shell is `app/src/preview4/Preview4Workspace.tsx`. Both compose the SVG-only renderer in `app/src/tree/TreeSvgRenderer.tsx`. The renderer has no toolbar, panels, preview selector, or preference storage.
- The shared engine, analysis, mode definitions, R3/R3B/R3C modules, and pipeline moved from `app/src/preview3/` into `app/src/tree/`. Algorithm bodies and datasets are unchanged; engine exports now use neutral Tree names. Older sections below use the historical paths; resolve those engine paths against `app/src/tree/` when continuing work.
- `app/src/tree/useTreeModel.ts` shares dataset loading, rebuilds, scene analysis, and rendered artifacts. The UI controllers retain their own camera interactions and selection/panel behavior. PNG export takes an explicit text-style option instead of inspecting a Preview4 root.
- `app/src/ui/` owns neutral controls, theme/portal contexts, contracts, palette/preference helpers, and shared base CSS. Shared classes/variables use `workspace-*`; neither surface depends on the other's stylesheet. Preview4 theme scopes use `data-ui-scope`, including portals.
- `npm run test:architecture` checks direct/transitive imports and shared CSS/rendering tokens. Preview3 and Preview4 may depend on shared modules, but not on each other; shared modules may not depend on either preview.
- The fresh pre-refactor baseline passed all 11 Preview4 browser tests. Initial R3C screenshots and geometry were captured for both surfaces in isolated browser contexts. After functional extraction, both screenshots and complete captured geometry were byte-identical to their own baselines (181 people, 21 projections, 543 connector segments).
- Final validation: fresh TypeScript/Vite production builds passed; focused Oxlint passed without warnings; both architecture tests passed; Preview4 passed all 12 browser tests (including the new cross-surface scene/camera/preferences regression); existing R3C and R3B suites each passed 16 tests. Final screenshots and captured geometry remained byte-identical to the pre-refactor baselines. These checks do not constitute a full accessibility audit or general layout proof.
- All 33 relocated engine modules were also compared against the Git baseline using parsed TypeScript ASTs: after excluding imports and normalizing renamed identifiers, their bodies were identical.
- No new visual features, tree algorithms, data changes, dependencies, commits, pushes, or deployments are part of this separation. Source/variant/Replace/Compare remains design only.

## Preview4 GUI Overhaul (29 December 2026)

Zoom follow-up: Preview4 no longer clamps the camera to the legacy 5000 x 4200 maximum. Wheel, button, and pinch zoom derive their limit from the full scene (including visible projections and House anchors), use one scale factor for both dimensions, and do not jump when zoom starts from a larger Fit view. Preview3 retains its previous zoom behavior. A focused browser regression checks the first 8% wheel step, return to full Fit bounds, stability at the limit, and aspect-ratio preservation after person focus. Verification after this fix: fresh TypeScript/Vite build, all 11 Preview4 browser tests, and focused Oxlint passed.

The GUI comparison surface is implemented on `fb/gui-redesign` at `/preview4`. `/preview3`, `/preview2`, and the existing start page remain available. No tree-placement algorithms or datasets were changed for this overhaul.

- At the original GUI overhaul, Preview4 reused the Preview3 workspace controller and SVG renderer rather than forking the genealogy/layout engine. The independent controllers and neutral shared modules described above supersede that implementation. Its shell, toolbar, appearance dialogs, defaults, and scoped styles remain in `app/src/preview4/`, `app/src/Preview4App.tsx`, and `app/src/Preview4App.css`.
- Preferences use `legendarium.preview4.preferences.v1`; they neither import nor overwrite `legendarium.preview3.preferences.v1`. The initial layout mode is R3C. Both side panels start collapsed, the legend starts compact, and diagnostics are hidden until requested. Reset affects Preview4 only.
- The default presentation is a quiet, compact explorer. Find/filter, Inspector/LCA, view fitting, zoom buttons, content fullscreen, and tree appearance are directly accessible. The additional tree menu retains focus mode, browser fullscreen, PNG export, and JSON export.
- Page appearance governs navigation, information pages, and the Tools & diagnostics dialog. Tree appearance governs the canvas, SVG text/cards/connectors, tree toolbar, filter/search/selection, Inspector/LCA, and legend. Typography and portalled dropdowns follow their own scope, including mixed light/dark combinations.
- Existing theme semantics are preserved: Light/Dark use neutral palettes unless Custom is selected; Thematic uses the selected Tolkien/Gondor/Rohan/Mirkwood/Imladris preset. Each scope retains its own editable Custom colors and fonts. Font stacks are quoted when emitted as Preview4 CSS, including names with digits.
- The Tolkien - Parchment demo adds warm canvas texture and literary headings. Select it from either appearance dialog or use **Visit the archives**; page and tree can use it independently.
- Native modal dialogs provide keyboard focus containment, Escape dismissal, and explicit focus restoration. Dropdowns opened inside a modal are portalled into that dialog. Person cards support Enter/Space for A and Shift+Enter/Space for B; `F` opens/focuses search without hijacking normal typing.
- Docked panels reserve viewport space rather than covering the tree. Opening a search result centers it at a readable local scale without moving its tree coordinates. On compact screens the panels overlay the canvas one at a time; basic touch panning, zoom controls, and pinch zoom are available.
- The SVG PNG export keeps Preview4 text colors/fonts; export filenames identify Preview4. Existing PNG resolution limits remain unchanged.

Verification:

- TypeScript/Vite production build: passed.
- Focused Oxlint checks of the implementation and Preview4 tests: passed.
- `npm run test:preview4` from `app/`: 10 browser regressions passed. Covers preference isolation, all four neutral light/dark combinations with measured text contrast of at least 4.5:1, independent fonts/colors, modal portals, parchment, unchanged node geometry through appearance changes, keyboard selection, panel space, readable search focus, empty production data, reset isolation, smartphone viewport, and PNG/JSON exports.
- `npx playwright test -c playwright.r3c.config.ts`: 16 passed.
- `npx playwright test -c playwright.r3b.config.ts`: 16 passed.
- Browser inspection includes desktop, mixed themes, the parchment demo, and a 390 x 844 smartphone viewport. These focused checks are not a full accessibility certification or proof of general tree-layout correctness.
- Existing Vite bundle-size and future native-config-loader warnings remain. No new dependencies, commits, pushes, or deployments were required. No clean-worktree claim is made.

The source-head/variant/Replace/Compare concept below is still unimplemented. Preview4 diagnostics and appearance controls are not a source-profile GUI.

## Handover and Next Slices (31 October 2026)

This section is the current continuation guide. Older dated sections below are historical context, not a claim that every earlier proposed slice has been completed.

### Verified Baseline

- At this October handover, the latest executable verification was on 28 October 2026: app build passed, R3C smoke suite passed 16/16, and the R3B comparison run passed 16/16 on the updated demo dataset. See the Preview4 section above for the newer December GUI and regression verification.
- R3C is selectable in Preview3 and has its own placement, projection artifacts, and connector model. The Canvas/UI is shared; R3B repair passes must not be copied into R3C.
- Implemented and covered by focused scenarios: parentless real spouse placement, marriage-only context with exactly one lineage-bearing spouse, Eol/Aredhel/Maeglin, visible child-band centering, vertical centered child ingress, Minyar founder selection using final tile Y, isolated-person stacks, and demo tile collision checks.
- Passing smoke tests are not proof of general layout correctness. The non-transitive relation test checks a predicate, not a complete overlapping-family layout. The isolated-stack fixture does not yet fully cover multiple Houses, primary-House aliases, name/UUID ties, or exceptional eras.
- No commit or clean-worktree claim is made here. Review `git status` before continuing; preserve existing user changes.

### Prioritized R3C Work

1. **House footprint contract:** model the complete reserved House block around the topmost visible primary-House founder/person pair, including partner/projection slots and descendants. Current root reservations and anchor centering are partial; the Tata/Tatie test checks anchor and child-band axes, not symmetric bounds of the entire House block. Cover multiple roots, later-House membership, House order, and seeded `layout.yOffset`. Do not enable late House shifting as a shortcut.
2. **Marriage-context completeness:** verify first-left, second-right, further-right policy against R3B and handle dense three-or-more-marriage cases. Current marriage-only fallback covers exactly one lineage-bearing spouse; marriages without shared biological children where both or neither partner has parents remain outside that fallback. Reserve every visible context before node coordinates are finalized; never infer biological parenthood from marriage.
3. **Asymmetric descendant branches:** preserve the new visible child-card axis while packing heavy/light sibling branches. Translate the intent of R3B two-child continuation spacing into measured, relative reservations rather than copying its fixed 640px correction. Add one-parent/one-child and unequal multi-child footprint fixtures.
4. **Full projection and connector invariants:** test both directions with exact local pair gaps, dense companion/owner projections, connected segment endpoints, all children's vertical top-center ingress, and routing corridors that do not cross tiles. Demo box collision freedom alone does not cover connector continuity or crossing quality.
5. **Shared dimensions and ruler behavior:** The December Illustrated integration now provides optional uniform-width/per-person-height geometry for R3C placement and rendering; Simple retains the October fixed-size baseline. Arbitrary per-person widths remain out of scope. `followRulerLine` is not consumed by the R3C placement entry; implement its intended behavior or explicitly disable the control for R3C after agreement.
6. **Explicit sibling/ancestry semantics:** Elmo has sibling overlays to Elwe and Olwe but no biological parents; the biological generation planner therefore places him as a separate root. Research does not establish Enel/Enelye as his direct parents. Decide how explicit sibling and non-immediate ancestry evidence influences initial layout without manufacturing parent edges. Keep this separate from source-profile filtering.
7. **Isolated stacks and general QA:** test exact first-House selection, Houses whose connected members are descendants rather than roots, late fallback nodes after house-less stacks, actual global first tile row under House offsets, era/year/name/UUID sorting, reload determinism, testing/empty prod, and desktop/mobile visuals. Then compare R3B/R3C on identical inputs and tune spacing.

R3B behavior to retain as initial-placement goals includes visible parent axes, compact siblings, cousin separation, stable local spouse corridors, parentless pairs, House geometry, and deterministic ordering. Its repeated row clearance, recentering, collision shifts, and global repair loops are mechanisms to retire, not features to port. The previous Finarfin/Earwen 888px failure disappeared after the Eol parent-edge data update without a R3B code repair; treat that as a green current scenario, not proof the underlying architecture is fixed.

### Data Research Follow-up

- Elmo's Tolkien Gateway entry describes unknown parents, descent from Enel/Enelye, and younger-brother relations to Elwe/Olwe. Do not equate non-immediate descent with direct biological parenthood or invent unnamed generations.
- Existing demo Enel/Enelye -> Elwe/Olwe biological edges should be audited too: their current direct-parent representation may compress an ancestral chain. Research and select a consistent textual variant before changing data.
- Elmo's recorded birth year 1050 conflicts with the researched 1105-1150 range; Galathil is currently also directly linked to Elmo despite the Galadhon branch. These are audit candidates, not approved corrections. Do not mix incompatible Celeborn/Elmo literary variants.
- Indis' ancestry is textually ambiguous; no parents were added. Her Minyar membership does not make her a House founder once she is placed on Finwe's spouse row.

## Source Evidence Concept (Design Only)

The current design is documented in [Canonicity: sources and person variants](docs/diagramms/canoncity.md), based on the recovered [latest discussion notes](docs/notes/canoncity-notes.md) and the subsequent user decisions. It supersedes the earlier `sourceRefs` / `workId` / central `source-catalog.json` proposal. This is documentation only: no source-head loader, variant resolver, source GUI, schema migration, or editor integration has been implemented.

### Catalog and Record Shape

- Sources have GUIDs and individual head files under `datasets/sources`, plus an index. A head contains `id`, `label`, `class`, curated `priority`, `defaultActive`, and optional `date`, `publications`, and `sets`. Source classes remain `core`, `supplementary`, `secondary`, and `fan`; Silmarillion is Core by project policy.
- For HoME, a specific chapter or essay is an independently referenceable/selectable source. Series/volume supply bibliographic context, not blanket support for mutually contradictory claims.
- Persons, relations, and retractions remain separate files. Top-level `sourceId` identifies exactly one source; absence means Core. Unknown, empty, or null explicit IDs are errors, not a Core fallback. There is no parallel `sourceRefs` model.
- Person variants have a unique file `id` and `extends` referencing the original person identity. No variant chains. Missing attributes inherit, objects merge recursively, arrays replace completely, and null explicitly removes optional values or represents a schema-allowed unknown value. Required values cannot be deleted.
- Relations use original person identities in `from` / `to`, never variant file IDs. A changed relationship requires an explicit source-local retraction of the basis relation plus a new relation; no automatic slot replacement.
- Source, variant, relation, and retraction examples, filename/index conventions, identity handling, and validation rules are in the concept document. `sourceLinks` remain separate further-reading links and never imply a source automatically.

### Interpretation and Filters

- Core is the default basis/view; users enable additional sources. Source-only new persons require their source to be active. Existing Core persons such as Elmo remain when an alternative source is disabled.
- Display modes: Replace and Compare. Replace selects the complete Core-plus-source context of the highest-priority active additional source. Compare shows all selected source contexts separately, labelled, with a shared original identity and no extra Core card for a person shown as an alternative. No separate manual main-source selector was approved.
- `priority` is a required curated integer in each source head, globally unique across all source heads. Higher wins in Replace. Duplicate or missing priorities are dataset errors, not ties resolved by date, GUID, or silent defaults. Priority does not affect truth, source class, or visibility in Compare.
- Resolve each context independently: original persons plus source deltas; basis relations minus that source's retractions plus that source's relations. Never blend attributes or parent relationships from competing sources.
- Validation and interpretation of structural edges precede initial placement. Render/selection keys must distinguish original identity from displayed context. Partner projections are not literary variants.
- Source class labels the authored source context; inherited fields/relations retain their provenance. No highest-class rule selects a literary winner and no duplicate authoritative canonicity is stored.
- URL source selection may use unique eight-character GUID prefixes; full GUIDs remain in JSON. Unknown or colliding prefixes are explicit errors.

### Source and HTML Editor Slices

1. Implement shared source-head, original-person, delta, relation, retraction, and context contracts; load indices and validate references/priorities.
2. Implement direct-base merge and source-local relationship replacement; test the synthetic Core/A/B fixture from the concept.
3. Integrate context-safe initial placement, connectors, and selection; then source controls, Replace/Compare, and URL profiles.
4. Extend the HTML Editor with source heads, partial variants, retractions, and resolved previews. Preserve unrelated metadata/attributes; never save a materialized variant as a new original person.
5. Extend `HTMLEditor/Update-HtmlEditorData.ps1` and verify JSON round trips. `HTMLEditor/data.js` is generated and must not be edited manually.
6. Research and migrate real records only after the synthetic contract works. Do not infer GUID sources from legacy canonicity, filenames, or websites. Get explicit file-change approval before each implementation slice.

### Local Run Reference

From the repository root in CMD:

```cmd
cd /d "C:\Users\TZHWACH5\_repos\github.com\LegendariumExplorer\app"
npm run dev -- --host 127.0.0.1 --port 4173 --strictPort
```

Open `http://127.0.0.1:4173/preview3` and select Mode R3C. Keep the terminal running. Vite preview requires a fresh `npm run build` and serves the built bundle rather than live source. Playwright R3B/R3C configs start their own temporary preview servers on ports 4174/4175; passing tests do not mean port 4173 is running. The existing preview task previously ran from the wrong directory; do not assume it works without checking its cwd. This handover does not assert a server is currently running.

## Source Provenance Audit (28 October 2026)

Historical audit and then-current proposal: the facts below are not revalidated, and its unknown-provenance/source-filter design is superseded by the December sourceId/Core and variant-context contract above.

- `datasets/demo`: 181 persons, 177 with external `sourceLinks`; the most common host is Tolkien Gateway (175 links). These are page citations, not structured work identifiers, and a page may summarize multiple sources.
- `datasets/demo`: 219 relations; none currently has `attributes.source`, `attributes.canonicity`, or structured work provenance.
- `datasets/testing`: 42 persons, 34 with external `sourceLinks`; 53 relations and no relation-level source/canonicity metadata. `datasets/prod` is empty.
- `person-schema.json` models external URLs and a separate canonicity status. Existing person values `unfinished_tales` and `secondary` are outside the schema's canonicity enum (`canonical`, `uncertain`, `non-canonical`, `fanon`). The enum does not encode source works.
- Source-profile filtering by work is not reliable until work provenance is modeled on both persons and relations. Current decision: Core default includes Hobbit, Lord of the Rings, and Silmarillion; Unfinished Tales is optional; records with unknown provenance remain visible/marked unresolved. Elmo remains visible in Core, while source-filtered sibling claims can remain hidden until their provenance is attributed.

## Current R3C Status (Initial Comparison Core, 27 October 2026)

R3C is now a selectable Preview3 mode intended for direct comparison with R3B. R3B remains unchanged.

Implemented:

- R3C has a separate mode definition and dispatch path under `app/src/preview3/modeR3C.ts` and `app/src/preview3/r3c/`.
- R3C owns its initial placement, visible parent-slot artifacts, spouse projection planning, child-group derivation, parent-anchor selection, and connector-model entry point. The Preview3 canvas remains shared.
- Partner tiles and projections use the same tile geometry and are included in the initial family-context footprint. When one spouse is parentless, the lineage-bearing partner owns the family context and the parentless canonical Realnode appears once beside them; no second projection is created for that marriage. Secondary and mirrored spouse contexts receive separately addressable projection slots; mirrored slots are reserved in the canonical partner's branch footprint.
- Marriage-only contexts with exactly one lineage-bearing spouse are also planned independently of biological child families. The primary parentless spouse is placed as a canonical Realnode beside the lineage-bearing partner; a non-primary context can use a projection. These marriage-only slots do not create biological parent anchors or child connectors.
- Truly isolated persons (no biological edges and no valid overlay relation) are placed in vertical initial-generation stacks. Primary-House members are placed immediately after their House root block in anchor order; house-less people are stacked at the far right. Stack order is known birth era/year, then name, then UUID; unknown birth data follows known dates. Isolated tiles are excluded from House founder-anchor selection.
- The demo data now records Eöl -> Maeglin as a biological-parent relation, so the Eöl/Aredhel family has both biological parents while Eöl remains parentless in the ancestor direction.
- Siblings in one exact biological parent family use the compact relative gap (`0.25 * tile width`). Direct first-cousin family contexts, including half-sibling parents and one-child families, reserve a larger relative gap during initial footprint planning. The relationship is pairwise and non-transitive; there is no post-placement shift.
- Each visible sibling-card band is centered on its visible parent-pair axis during initial placement. Per-child asymmetric left/right subtree footprints are included in row reservation, and the connector trunk meets the sibling bar at that axis.
- Start-House anchors use the topmost visible members of their primary House based on final placed tile Y, not the pre-spouse `rowByPersonId`. Founder pairs define the anchor axis, and biological root footprints have symmetric reservations. Full House-block symmetry across multiple roots and descendants remains unverified and incomplete. Indis remains a Minyar House member but is not treated as a founder connector after being placed beside Finwë.
- R3C uses its own orthogonal connector model. Parent routes may bend before the child, but the final segment enters vertically at the center of the child's top edge.
- An R3C whole-scene browser invariant checks same-row collisions across canonical and projected tiles in the demo dataset; the current tested scene has no overlaps.
- R3C has an isolated Playwright config and smoke suite in `app/playwright.r3c.config.ts` and `app/tests/r3c-smoke.spec.ts`.

Last validation (28 October 2026; not rerun on 31 October):

- `npm run build` in `app/`: passed.
- `npx playwright test -c playwright.r3c.config.ts`: 16 passed.
- `npx playwright test -c playwright.r3b.config.ts`: 16 passed.
- The former Finarfin/Eärwen 888px-versus-28px R3B failure passes with the current demo relation set. R3B placement code was not changed; adding the Eöl -> Maeglin parent edge changes the dataset geometry, so the exact causal contribution is not isolated.

Known R3C limitations and next work:

- Parentless Elatan/Silmariën and Eöl/Aredhel representation, a marriage-only spouse context without a shared child family, isolated House/house-less placement and chronological sorting, Tata/Tatië child-band centering, Minyar anchor founder selection without spouse-placed Indis, Gidlis/Hador-to-Galdor vertical connector ingress, cousin spacing including a one-child family, non-transitive sibling relations, both Elrond/Celebrian projection directions, and global same-row collision freedom are covered by focused tests.
- Broader cross-root and overlapping multi-marriage arrangements still need fixtures. Compare R3B and R3C visually on the same fixtures, expand collision checks beyond the demo dataset, and verify House-root symmetry across more start Houses before tuning relative spacing.
- Do not add post-placement node/slot shifting to make these cases pass; expand the initial family-context planning instead.

## Current R3B Status (28 October 2026)

Current branch and local baseline:

- Active branch: `fb/r3b-core`
- Current HEAD: `970fa49`
- The worktree contains the uncommitted R3C comparison implementation and demo data update.

Implemented projection-aware R3B architecture:

- R3B now has an early projection plan in `app/src/preview3/r3b/projectionPlan.ts`.
- Biological visible-parent slots remain keyed by family and drive biological child axes.
- Final projection slots are additionally keyed by `relationId:ownerId:companionId` so double-sided marriage contexts can be addressed independently.
- The projection plan, R3B placement artifacts, render model, and connector preparation now share explicit slot metadata instead of independently selecting an owner/companion pair.
- Parentless partner handling is generic and data-driven. A parentless partner is rendered once as a canonical main node beside the deterministic primary spouse; no person-specific exceptions are used.
- A pair of parentless shared start-house roots with shared biological children is rendered as `real + real`, without duplicate projections. House-anchor and child-axis behavior remain tied to the two canonical roots.
- R3B Playwright uses a fresh build and an isolated preview server before each run; it no longer reuses a potentially stale preview bundle.

Current validation status (verified on this HEAD):

- `npm run build` in `app/`: passed.
- `npx playwright test -c playwright.r3b.config.ts`: 16 passed.
- The previously failing `keeps both final Finarfin and Earwen projection contexts independently addressable` contract now passes on the current demo dataset. R3B source was unchanged; the dataset now includes Eöl -> Maeglin as a second biological parent relation.
- Vite reports an existing bundle-size warning: the minified main chunk is approximately 2.1 MB (637 kB gzip), above the 500 kB warning threshold.

Current projection architecture follow-up:

- Do not add another targeted clearance or person-specific placement rule.
- The directional-slot migration is only partially complete: the reverse double-sided projection context is addressable but its final reserved geometry is not yet guaranteed through placement to rendering.
- First perform a single contract-level diagnosis of the mirrored context across projection plan, placement reservation, final layout artifacts, render geometry, and connector anchors.
- Any future repair must make both visible contexts of a double-sided marriage real placement reservations before final geometry. A collision must move the generic conflicting local layout block, never detach a reserved context tile from its owner.
- Keep late collision clearance only for explicitly unplanned supplemental projections.
- The current R3B smoke suite is green, but both directions of the double-sided marriage still require continued visual and geometry scrutiny on broader fixtures.

Locked R3B policy decisions:

- R3B projections are a normal marriage-context mechanism, not person-specific render hacks.
- Double-sided marriages keep both visible contexts; each context needs its own deterministic reservation.
- No code may special-case names, UUIDs, or curated people. Regression examples are tests only.
- The R3B FRS remains the binding specification; `genealogytree.pdf` is technical reference material only.

## Historical R3B Handover Snapshot (19 September 2026)

Current active branch:

- `fb/r3b-core`

Relevant recent branch/commit state:

- `fb/r3b-core` contains:
	- `97ad298` `docs(r3b): add frs v1 and implementation plan`
	- `8ea1987` `feat(r3b): add initial mode and layout slices`
- `preview3-hard-grid-raster` remains the pre-R3B baseline at `5b81373` (`after clean up, stable`)
- `fb/person-tile-styles-preview3` contains the separate person-tile demo/style work
- One stash still exists on the person-tile branch:
	- `stash@{0}`: `person-tile-preview3-split`

Current R3B document anchors:

- `PRD/TREE_LOGIKUPDATE/R3B-FRS-V1.md`
- `PRD/TREE_LOGIKUPDATE/R3B-implementation-plan.md`

What is already implemented on `fb/r3b-core`:

- R3B exists as a separate selectable Preview3 mode.
- R3B has its own namespace under `app/src/preview3/r3b/`.
- Slice 1 is in place: separate mode wiring and separate pipeline entry.
- Slice 2 is in place: separate R3B spouse-projection handling and parent-anchor selection.
- Slice 3 is in place: separate R3B layout path with asymmetric multi-marriage placement (`first left`, `second right`, `further right`) and intentionally reduced post-layout correction budget.
- Slice 4 progressed substantially: R3B-specific render derivation for house anchors and biological child groups now consumes R3B artifacts instead of reconstructing them loosely from generic render state.
- House-subtree offsets are now active in modeR3B, but without double-applying vertical house `yOffset`; generation seeding remains the source of the vertical house offset behavior.
- R3B now keeps a central projection-placement resolver under `app/src/preview3/r3b/projections.ts` and explicit projection-placement decision metadata under `app/src/preview3/r3b/types.ts`.
- R3B now carries early `visibleParentSlotsByFamily` artifacts in placement state. These slots are already used in the placement core for visible family midpoint / child-axis decisions.
- Several targeted local core rules are now in place and green-validated:
	- Hurin / Morwen child-band and Hurin / Huor projection corridor stabilization
	- Elrond / Elros spacing plus Elros -> Vardame vertical alignment
	- Aragorn / Arwen projection no longer overlapping Vardame
	- final same-row de-overlap after later horizontal family passes
	- dense same-row cousin separation for the Finwe / Feanor / Fingolfin / Finarfin descendant class via local subtree compaction + local cousin-gap enforcement
	- Feanor descendant row now reads as a compact sibling cohort with a larger first-cousin gap instead of interleaving with Fingolfin descendants
	- parentless partner projections (current verified examples: Celeborn / Galadriel, Eol / Aredhel, Elenwe / Turgon) now stay local to the anchored branch instead of drifting far outward on the same horizontal lane

Current uncommitted work on `fb/r3b-core`:

- modified: `currentState.md`
- modified: `app/src/App.tsx`
- modified: `app/src/preview3/r3b/placement.ts`
- modified: `app/src/preview3/r3b/projections.ts`
- modified: `app/src/preview3/r3b/renderModel.ts`
- modified: `app/src/preview3/r3b/types.ts`
- modified: `app/tests/r3b-smoke.spec.ts`

Current validation status:

- `npm run build` in `app/` is green on the current local R3B core state.
- `npx playwright test -c playwright.r3b.config.ts` is green with 11/11 tests on the current local R3B smoke suite.
- Important workflow note: for manual browser review on `http://127.0.0.1:4173/preview3`, rebuild first; otherwise Vite preview can still serve an older bundle than the last Playwright run.

Important current product/architecture decisions for the next agent:

- `genealogytree.pdf` is a technical reference for family-tree representation patterns, but the R3B FRS is the binding project-specific source of truth.
- In R3B, spouse projection is the default for marriage contexts.
- Projection suppression is allowed only for explicit special cases, notably local clean inline cases such as Silmarien/Elatan.
- R3B is intended to become a separate implementation, not just a permanent alias of R3.
- Current architecture assessment: projection as a concept is still considered correct, but its placement is too late in the pipeline. The next larger intended direction is to move from `projection derived after layout` toward `projection-aware family placement`, where visible partner slots are part of early placement rather than mostly repaired later.

Most important current finding about visual quality:

- The current R3B overall appearance is materially improved over the earlier `fb/r3b-core` checkpoint, and the former dense same-generation Feanor/Fingolfin/Finarfin interleaving problem is now locally controlled.
- The hard overlap problem in R3B is largely reduced. The current remaining spacing issue has shifted one level upward: some upper-family reservations are still wider than visually ideal, especially the gap before the leftmost Finarfin child block (`Aredhel -> Finrod`) even though both local sibling cohorts are now compact.
- A broad same-row family-gap pass was tried and explicitly rejected because it reopened already-green Hurin/Rian and Elrond/Celebrian cases.
- The preferred direction remains: local explicit core rules, not global post-filters.
- The former major projection-drift class is now improved locally: current verified projection gaps for Turgon/Elenwe, Aredhel/Eol, and Galadriel/Celeborn are back down to a local 28px class instead of large same-row outward drift.
- New current projection-quality note: the local projection fix trades large horizontal drift for a denser local packing pattern. In visually busy zones (current screenshot class around Fingolfin / Earwen / Luthien / projected Beren and projected Finarfin) projections can now remain semantically local but still feel too tightly stacked.
- This means the primary open projection issue is no longer `drift too far away`, but `local projection packing is too dense / not distributed intelligently enough`.

What R3B currently already respects versus not yet:

- already respected:
	- person ordering through shared R3 ordering helpers
	- house `anchor.order` through shared cluster helpers
	- house `layout.yOffset` as seeded generation/row input through shared generation helpers
- already newly respected:
	- visible family midpoint from early `visibleParentSlotsByFamily` artifacts in placement
	- projection-first local spouse corridors for the validated Hurin / Huor and Aragorn / Arwen classes
	- Elros / Vardame local vertical single-parent alignment
	- compact same-row sibling cohorts with explicit larger cousin gap in the Feanor descendant row class
	- local partner-projection locality for the current Celeborn / Eol / Elenwe regression class
- not yet active in modeR3B:
	- `applyHouseSubtreeVerticalOffset`
	- `applyHouseOrderXResolution`
	- broader disconnected-component or global stabilization passes
	- a broader generic upper-family span tightening rule for visually oversized inter-family reservations
	- a smarter local projection-packing rule that can spread nearby projections in a small local search area instead of only stacking them tightly in a narrow vertical lane cluster

Recommended next working mode:

- Keep working from concrete visual examples and classify whether the issue is:
	- sibling spread
	- child-band centering
	- cluster spacing
	- house-anchor/house-cluster positioning
	- projection/suppression policy
- The former primary dense-row sibling/cousin cohort issue is improved locally and should now be treated as green for the Feanor-row regression case.
- The current primary unresolved categories are:
	- upper-family / family-span reservation being wider than visually ideal (`Aredhel -> Finrod` class)
	- overly dense local projection packing in busy branches even when projection locality is correct (`Fingolfin / Earwen / Luthien / projected Beren` screenshot class)
	- broader architectural mismatch: projection need is known from tree semantics early, but final projection placement is still partly deferred until after main node placement

Recommended next implementation priorities after visual feedback:

1. Keep the current green R3B baseline stable and avoid broad new global end-passes.
2. Continue using early `visibleParentSlotsByFamily` in the placement core before expanding their direct render-model authority again.
3. Next preferred spacing slice: tighten oversized upper-family reservations in the initial R3B family-span/child-span heuristics rather than adding another broad same-row pass. The current concrete class to follow is the large `Aredhel -> Finrod` gap, which appears to come from upstream family/subtree span reservation, not from the new cousin-gap pass.
4. Next preferred projection-quality slice: improve local projection packing so nearby projections can choose among several local candidate slots instead of only a narrow vertical lane stack. The current concrete screenshot class to follow is Fingolfin / Earwen / Luthien with projected Finarfin and projected Beren.
5. Next larger handover-ready architecture adjustment to pursue: move from `projection derived after layout` toward `projection-aware family placement`, where the need for projection and its visible slot are treated as first-class placement artifacts earlier in the R3B pipeline rather than primarily post-placement render heuristics.
6. If that larger adjustment is pursued, the expected optimization targets in the same conversion are:
	- shrink or remove most of the current projection-collision clearance logic in `app/src/preview3/r3b/projections.ts`
	- reduce the need for projected corridor / projected row cleanup passes in `app/src/preview3/r3b/placement.ts`
	- make `visibleParentSlotsByFamily` the authoritative placement/render contract instead of a partly heuristic intermediate
	- stabilize child-band centering against the final visible parent geometry so later re-centering passes can become smaller
	- keep only narrow fallback heuristics for true exceptional collisions instead of using them as the primary slot-finding mechanism
7. Only after those local slices or the larger projection-aware conversion reconsider whether any former R3 stabilization behavior should return as an explicit, local R3B core rule.

Handover-ready multi-slice migration plan for the projection-aware conversion (the 10-point direction should be treated as intended scope, even if execution is split across more than 3 slices):

1. Slice A - projection requirement model:
	- introduce an explicit early artifact for `projection requirements` / `visible partner slots` per family or marriage
	- each requirement should at least encode: owner, companion, preferred side, slot class, policy / reason, and whether the slot is mandatory for visible family geometry
	- primary covered goals:
		- visible partner slots as first-class artifacts
		- projection demand decided early per relationship
		- special cases moved into explicit policy rather than scattered late heuristics

2. Slice B - authoritative visible parent slot contract:
	- replace the current partly heuristic `visibleParentSlotsByFamily` role with an authoritative placement/render contract
	- placement, render-model derivation, and connector preparation should all consume the same slot artifact instead of recomputing similar projection geometry independently
	- primary covered goals:
		- placement/render artifact convergence
		- visible slot contract becomes stable input rather than a derived convenience value

3. Slice C - family-axis and child-band placement on visible slots:
	- compute family midpoints and child-band anchor decisions directly from the authoritative visible parent slots
	- use these slots during initial placement instead of relying on later recentering to compensate for post-hoc projection movement
	- primary covered goals:
		- family axes derived from final visible parent geometry
		- child placement becomes projection-aware from the start

4. Slice D - sibling / cousin spacing on projection-aware families:
	- refit the current local sibling-compaction and cousin-gap rules to operate on families whose visible parent geometry already includes projection slots
	- verify that compact sibling cohorts and cousin separation still work once projection-aware placement is introduced earlier
	- primary covered goals:
		- sibling/cousin rules stay compatible with projection-aware family placement
		- partner locality no longer fights later spacing passes

5. Slice E - upper-family span tightening:
	- revisit family-span and child-span reservation once visible partner slots are authoritative
	- the current concrete class to follow remains the upstream oversized reservation around `Aredhel -> Finrod`
	- primary covered goals:
		- reduce oversized upper-family reservation
		- let visible slot geometry inform subtree span more directly

6. Slice F - local projection packing search:
	- replace the current narrow vertical-lane local fallback with a small local candidate search / scoring strategy
	- goal is to keep projections local without creating visually cramped stacks in busy zones
	- current concrete screenshot class remains Fingolfin / Earwen / Luthien with projected Finarfin and projected Beren
	- primary covered goals:
		- local projection packing becomes deliberate, not just first-free vertical stacking
		- projection density is optimized without reintroducing far drift

7. Slice G - projected corridor / row cleanup reduction:
	- once authoritative projection-aware placement exists, shrink or remove the current projected corridor / projected row cleanup passes that were mainly compensating for late projection placement
	- primary covered goals:
		- reduce placement repair passes
		- keep only narrow explicit guardrails where still needed

8. Slice H - projection resolver reduction in render stage:
	- reduce `app/src/preview3/r3b/projections.ts` from a primary slot-finding system to a fallback / finalization layer
	- any remaining collision handling should be treated as an exception path rather than the normal projection-placement path
	- primary covered goals:
		- collapse late projection repair complexity
		- keep render-time resolution narrow and deterministic

9. Slice I - connector-model simplification:
	- once visible slots and parent anchors are stable earlier, simplify parent-anchor selection and connector derivation to trust those artifacts directly
	- primary covered goals:
		- connector preparation becomes simpler and more deterministic
		- less duplication between placement-time visible geometry and render-time connector logic

10. Slice J - final cleanup and policy audit:
	- after the migration, audit which earlier local heuristics are now obsolete, which remain valid as guardrails, and which R3 carryovers should still stay out of R3B
	- primary covered goals:
		- retain only intentional narrow fallbacks
		- prevent the new projection-aware model from accreting legacy repair logic again

Current recommended execution order:

1. Start with slices A-C to establish the early projection-aware data contract and use it in initial family placement.
2. Follow with slices D-E so sibling/cousin behavior and upper-family reservation are re-tuned against the new slot model.
3. Use slice F for the current dense local screenshot class once the earlier slot contract is in place.
4. Only after that perform slices G-I to retire redundant late repair logic and converge placement/render behavior.
5. Finish with slice J as a policy/cleanup pass.

Concrete handover-ready definition for Slice A (recommended first architecture slice):

- Purpose:
	- introduce the first early `projection-aware` data contract without yet rewriting the full R3B placement behavior
	- establish a single early truth for `whether` a projection is needed, `why` it is needed, and `what visible slot intent` it should carry into later placement/render stages

- Scope of Slice A:
	- add explicit early projection requirement / visible slot plan types under `app/src/preview3/r3b/types.ts`
	- add a dedicated early builder module (recommended new file: `app/src/preview3/r3b/projectionPlan.ts`)
	- build these artifacts before or alongside the R3B placement plan instead of letting late render/projection code remain the first real owner of projection semantics
	- thread the resulting artifact into R3B placement artifacts in a read-only / preparatory role first

- Recommended core data concepts for Slice A:
	- `projection requirement`:
		- one entry per relationship / family context that may need a visible projected partner slot
		- should minimally carry: relation or family key, owner, companion, preferred side, policy reason, slot class, suppression state/reason, and whether the slot must be respected in placement
	- `visible partner slot plan`:
		- a placement-oriented semantic plan for the visible projection slot before final pixel geometry is chosen
		- should minimally carry: anchor family key, owner, companion, preferred side, slot class, reserve-in-placement flag

- Architectural intent of Slice A:
	- keep projection as a valid core concept
	- stop treating final projection placement heuristics as the first place where projection semantics become concrete
	- prepare for later slices where family axis, child-band geometry, sibling/cousin spacing, and connector preparation consume the same early slot contract

- What Slice A should explicitly NOT do yet:
	- do not fully rewrite child placement
	- do not remove current projection fallbacks yet
	- do not attempt the full connector-model simplification yet
	- do not force a big visual rewrite in the same slice

- Success criteria for Slice A:
	- for every current R3B projection class, the system can answer early and explicitly:
		- is a projection required?
		- who is the owner / anchored partner?
		- on which side is the intended visible slot?
		- which policy caused the projection or suppression?
		- is the slot later required to participate in placement geometry?
	- these answers exist as explicit R3B artifacts rather than only as late implicit logic in `projections.ts`

- Files most likely involved first:
	- `app/src/preview3/r3b/types.ts`
	- `app/src/preview3/r3b/projectionPlan.ts` (recommended new module)
	- `app/src/preview3/r3b/placement.ts`
	- later slices will likely touch `app/src/preview3/r3b/projections.ts` and `app/src/preview3/r3b/renderModel.ts` more heavily, but Slice A should keep them mostly behavior-stable where possible

## Preview3 Cleanup Checkpoint (Deferred, 09. August 2026)

This is intentionally parked for later continuation.

Current stable checkpoint before pause:

- Build is green (`npm run build` in `app/`).
- R2 invariants remain stable in Playwright checks:
	- Arwen/Aragorn each render as `base=1` and `projection=1`.
	- Silmarien/Elatan projection suppression is active (`projection=0`).
	- Elrond/Celebrian vertical alignment remains stable (`dy=0`).
- R2 pair-placement cleanup was progressed without changing the validated behavior:
	- explicit local pair-placement API is in place,
	- compatibility wrapper still exists,
	- pipeline uses the explicit post-layout flow.

Deferred follow-up (do later):

1. Continue semantic cleanup to reduce legacy overlap around pair-placement APIs.
2. Keep deterministic R2 flow explicit (`family cohesion -> local pair placement -> final geometry`).
3. Maintain the same guard loop per slice (`build -> Playwright invariants -> continue`).

## Step 5 Closure (05. August 2026)

The requested "step 5" continuation (final QA loop + state update + commit-readiness check) is now completed.

What was validated in this closure pass:

- Preview2 shell and core controls are present and interactive (Reset View, Export PNG, dataset select).
- Tree interaction path is still stable after the recent touch adjustments:
	- wheel/trackpad-style zoom over the tree changes SVG `viewBox`,
	- page zoom is prevented in-tree (`defaultPrevented: true`).
- Build remains green (`npm run build` in `app/`) with no new diagnostics in touched files.

Current assessment:

- Items previously listed as steps 1-4 are currently functioning well based on the latest checks and user confirmation.
- Workspace is in a practical commit-ready state for the recent Preview2 stabilization changes.

## Feedback Batches Completed (05. August 2026)

Following user-prioritized feedback order was implemented in this session:

- Batch 1 (Panel Usability & Spacing):
	- safer undocked-panel drag initiation,
	- improved panel header/title/action layout,
	- larger and clearer resize affordances.
- Batch 2 (Selection/LCA UX):
	- explicit selection count (`x/2 selected`),
	- quick actions (`Swap A/B`, per-slot `Focus`, clear flow),
	- explicit LCA state label (`Idle`, `Connected`, `No path`) plus `Center ancestor` action.
- Batch 3 (Theme/Contrast Tuning):
	- active controls inside tree panels now follow tree accent semantics,
	- improved hover/readability in search and LCA state chips.
- Batch 4 (Export/Toolbar Polish):
	- PNG menu outside-click behavior hardened via dedicated menu ref,
	- export actions now lock while PNG export is running to avoid conflicting interactions.

Validation for these batches:

- `npm run build` in `app/` passes after all four feedback batches.
- No new diagnostics reported in touched Preview2 files.

## Current Preview2 Status (04. August 2026)

The Preview2 rebuild slice has now moved from planning into implemented state for the core UX phases agreed in-session.

What was implemented in this slice:

- Persisted Preview2 preferences are now normalized defensively on read (`legendarium.preview2.preferences.v1`) to avoid partial/legacy state breakage.
- Theme semantics are now explicitly separated as agreed:
	- `light` and `dark` map to neutral default palettes.
	- `thematic` maps to the selected preset palette.
	- `custom` stays explicit via preset selection plus editor.
- `Reset settings` is now implemented with confirmation and resets only Preview2-local UI state.
- Show-in-tree interaction was adjusted to current intent: matched nodes are visibly emphasized, and optional auto-fit behavior is tied to the corresponding toggle.
- A/B selection UX was extended with explicit add/remove toggles in Search, Selection, and Inspector surfaces.
- LCA empty-state clarity was improved with a specific no-connection message when A and B are both set but not biologically connected.
- PNG export interaction was changed from select-dropdown flow to click-menu flow (`Current view` / `All filtered`).
- Header title and multiple spacing/padding/panel interaction details were refined according to the recent feedback batch.
- Primary panel resizing behavior is now extended:
	- docked: width resize
	- undocked: width + height resize

Critical runtime fix completed after implementation:

- A React hook-order runtime failure (`Rendered more hooks than during the previous render`) was fixed by moving the newly introduced auto-fit effect out of a conditional render path and ensuring stable top-level hook registration order.

Validation in this slice:

- `npm run build` in `app/` passes after Preview2 implementation and after the hook-order runtime fix.
- TypeScript diagnostics for touched Preview2 files report no current errors.

## QA Session Results (05. August 2026)

A structured manual+interactive QA session was executed against a fresh dev instance at `http://127.0.0.1:5181/preview2` (to avoid stale processes on previously occupied ports).

Validated and passing:

- Header/title + current Preview2 shell renders as expected (new state, no hook-order crash during tested flows).
- PNG export uses click-menu interaction and shows both options: `Current view` and `All filtered`.
- A/B selection toggles work in search results:
	- `Add A/B` transitions correctly to `Remove A/B`.
	- Selection summary and Inspector actions remain consistent with current state.
- LCA no-connection state message appears correctly when two biologically disconnected persons are selected.
- Reset settings flow works with confirmation prompt and returns UI state to defaults.
- Theme gating behaves correctly:
	- Editor is disabled outside `custom` preset.
	- Editor becomes enabled when preset is switched to `custom`.
- Dataset switching works across `demo`, `testing`, and `prod` without runtime failure; `prod` empty-state surfaces behave correctly.
- Panel resize behavior verified interactively:
	- docked panel width can be resized,
	- undocked panel width and height can both be resized.

Observed residual issue (known, non-blocking for this slice):

- Browser console still logs passive wheel-listener warnings during zoom interaction (`Unable to preventDefault inside passive event listener invocation`). This aligns with the existing pending todo and is not introduced by the recent Preview2 slice.

## Repository Status

First MVP is implemented and build-validated. Core genealogy data model (Beor lineage, Beren Erchamion) expanded. GUI architecture redesigned to use Primary/Secondary panel pattern.

The currently promoted remote state is:

- `origin/fb/core` at commit `c775540` (House of Beor lineage added to demo/testing)
- `origin/dev` at merge commit `c1bbb1c` (`Merge pull request #4 from cwanized/fb/core`)
- `origin/main` at merge commit `675af9a` (`Merge pull request #5 from cwanized/dev`)
- live GitHub Pages at `https://cwanized.github.io/LegendariumExplorer/`

The repository now contains the agreed top-level scaffold:

- app
- datasets
- PSModule
- docs
- scripts
- PRD
- PROMPT

## Current Preview UI Status (12. Juli 2026)

The Preview page is currently in a **POC/transitional state** after multiple iterative layout experiments.

What is currently true:

- Primary panel concept is implemented (Filter, Search, Selection & LCA, Inspector) with minimize and undock controls.
- Drag behavior for undocked primary panels exists and is working at code level.
- A separate tool-canvas concept has been introduced for tree/page controls.
- Legend behavior is improved and generally in the expected compact bottom-right style.
- Theme toggles (page/tree) are present and custom-theme popovers are reworked toward button-anchored behavior.

Known UX/layout issues still open:

- Bottom primary panels (`Search`, `Selection & LCA`) still show edge-placement problems in some view states.
- Corner rounding is not yet fully consistent in all panel corners and positions.
- Visual spacing/alignment between control strip, top-right inspector region, and tree area still needs final harmonization.

Decision now locked:

- Preview UI should be treated as **rebuild candidate** (clean reimplementation), using the learned behavior and visual intent from the current POC rather than continuing ad-hoc incremental patching.

## Authoritative Documents

- PRD/PRD-reviewed3.md: architecture source of truth
- PRD/PRD-reviewed4.md: implementation-start addendum
- PRD/setup3.md: repository setup and dataset-role rules
- PROMPT/prompt.md: implementation behavior contract

## Decisions Locked

- Identity is UUID-only.
- Canonical time format is `{ era, year } | null`.
- Biological graph validation is deterministic and fault tolerant.
- Over-parent handling ignores all biological_parent edges for the child.
- Cycle handling removes the highest lexicographic UUID edge and repeats until acyclic.
- Testing scenarios use a nested `expected` object.
- Each testing scenario declares `contract: true|false`.
- Marriage remains outside ELK layout input and is rendered either as an inline pair between canonical nodes or, when needed, as a deterministic spouse alias projection.
- Canonical Person metadata now includes optional `gender` and `species` fields.
- Canonical Person metadata now also supports ordered `sourceLinks` plus optional `portraitUrl`, `portraitSourceLabel`, and `portraitSourceUrl` fields.
- Dataset roles are now separated into `datasets/testing`, `datasets/demo`, and `datasets/prod`.

## MVP Status

Implemented:

1. App bootstrap in app with Vite, React, and TypeScript.
2. Canonical shared graph model in app/src/graph.ts.
3. Deterministic validation for missing references, self-parent edges, over-parent cases, and cycles.
4. Testing dataset seed with one contract scenario and one exploratory scenario, plus a separate valid demo showcase dataset and an empty prod dataset root.
5. First render path using ELK.js with deterministic fallback layout.
6. Warnings panel, search, click selection, shift-click two-person selection, and lowest common ancestor analysis.
7. Pan, zoom, reset view, and contract status surface in the UI.
8. PSModule manifest and module core for deterministic testing validation, dataset import, and dataset export helpers.
9. PSModule create commands for adding persons, marriages, and children into a persisted dataset.
10. App dataset switch between testing fixtures, valid demo showcase data, and the published prod dataset.
11. Demo showcase cleanup for the Earendil/Elwing branch by merging duplicate Elwing records into one canonical node.
12. Architecture docs now define spouse-side branch projection with one canonical continuation expanded by default and the opposite side collapsible by context.
13. Revised spouse rendering in the app: marriages already co-located on one generation band now stay as inline canonical pairs, while only cross-context marriages fall back to `Open line` companion alias cards.
14. Layout width tuning in the app: ELK horizontal node spacing, disconnected-component spacing, and fallback row spacing were increased so separate house starts and inline spouse pairs receive more horizontal room.
15. Inline marriage detection was corrected to use the actual gap between node boxes instead of raw X-coordinate distance, so wider house spacing no longer misclassifies Beren/Luthien, Dior/Nimloth, or Aragorn/Arwen as alias-projection cases.
16. PSModule now includes `New-LegendariumScenarioManifestSkeleton` to generate a deterministic scenario-manifest starter from the current dataset and `Test-LegendariumScenarioManifest` to verify that manifest person and relation references still exist.
17. The GUI now renders a top-right gender badge on every person card (`♂`, `♀`, or `?`), a detailed legend below the graph, and deterministic house-start anchor chips above the biological roots for each tagged house.
18. Demo and testing person fixtures now carry explicit `gender` values for the known Tolkien characters, so the new badge surface renders `♂` and `♀` instead of the fallback `?` for those entries.
19. House-start anchors now share one common top-row Y position across the graph instead of following the local height of each branch, so every house label starts from the same upper band.
20. The Tolkien fixtures now include Elros and connect both Elrond and Elros as children of Eärendil and Elwing; Elrond is no longer tagged with the `Half-elven` house and instead carries `Half-elven` as species metadata.
21. Biological child edges now render per parent-set as one shared connector: parent curves converge into a single junction, sibling groups share one horizontal bar, and only then fan out vertically to the children.
22. Demo and testing fixtures no longer treat `Half-elven` or `Reunited Kingdom` as houses for Arwen, Dior, and Eldarion, reducing misleading dashed house guides in the GUI.
23. Single-child nodes with two biological parents are now post-aligned to the parent midpoint, so the child box itself sits centered under the shared parent connector instead of only the connector doing so.
24. After single-child centering, same-generation marriages are post-aligned as inline pairs again, preserving a clean spouse gap and preventing fallback spouse-alias chips from reappearing.
25. The demo-only Elrond -> Eldarion `adoption` overlay was removed because it was fachlich incorrect and produced a misleading dashed social line in the showcase graph.
26. Person cards now expose a bottom-right source info trigger that opens a hover/click popover with authored source links, optional portrait metadata, and a best-effort preview of the primary source.
27. Source preview now follows the agreed MVP rule: only `sourceLinks[0]` is fetched for preview, the request times out quickly, and the UI falls back to the authored link list without blocking graph rendering.
28. The demo showcase people now carry explicit example `sourceLinks`, so the source popover behavior is visible and testable without synthetic UI-only fixtures.
29. Root `README.md` and `PSModule/README.md` now exist and document the current app, dataset roles, validation model, and exported PowerShell commands in English.
30. `Add-LegendariumPerson` and `Add-LegendariumChild` now accept structured `sourceLinks` plus optional portrait fields, so authored source and portrait metadata can be persisted without manual JSON editing.
31. The demo showcase now includes a small curated portrait subset for Aragorn and Elrond, each with explicit portrait provenance metadata.
32. The seeded demo portrait URLs were verified to resolve as image responses (`image/png` and `image/jpeg`), so the popover image slot is backed by real remote image assets instead of placeholder HTML links.
33. Eärendil now also carries an explicit Tolkien Gateway portrait in the demo dataset, using the direct image asset plus the media-view page as visible provenance.
34. The source popover now renders in a dedicated overlay layer at the end of the SVG, so it stays above person cards instead of being occluded by later node draws.
35. Demo and testing datasets now extend the Tolkien branch upward with Thingol and Melian as parents of Lúthien, and Tuor and Idril as parents of Eärendil, including marriage overlays for both parent pairs.
36. App asset and preview requests now derive from Vite `BASE_URL`, while the build base stays configurable through `VITE_BASE_PATH` so local root-based work remains the default and GitHub Pages-style subpath deploys can be built explicitly.
37. GitHub Actions builds now auto-derive the GitHub Pages project-site base path from `GITHUB_REPOSITORY`, and the repo now includes a Pages deployment workflow that publishes `app/dist`.
38. The Pages workflow now uses current major action versions and optionally auto-enables GitHub Pages when a `PAGES_ADMIN_TOKEN` repository secret is present; otherwise the repo must have Pages enabled once manually.
39. Runtime request paths no longer use `new URL(..., import.meta.env.BASE_URL)` because Vite `BASE_URL` is typically a path like `/LegendariumExplorer/`, not an absolute URL; dataset and preview requests now join that base as a plain path so the GitHub Pages app can boot correctly.
40. Root documentation now records the live GitHub Pages URL and the workflow now smoke-tests the built artifact for `index.html`, the root mount container, the emitted asset path, and copied demo dataset JSON before upload.
41. The live GitHub Pages deployment at `https://cwanized.github.io/LegendariumExplorer/` is now verified end-to-end by the user, including graph boot, popovers, and portrait image display.
42. Agreed branch flow for now is `fb/* -> dev -> main`, with direct commits allowed on `fb/*`, local integration testing on `dev`, and GitHub Pages deployments limited to `main` only.
43. A local `dev` branch has now been created from the current repository state, and the current uncommitted workflow/documentation changes are intentionally carried on that branch rather than being stashed.
44. A dedicated validation workflow now exists for `fb/*`, `dev`, and `main`, plus pull requests into `dev` and `main`, with stable required-check names `validate-frontend-build` and `validate-pages-path-build` prepared for branch protection.
45. The branch policy is now refined further: feature branches must use the `fb/` prefix, `dev` and `main` should require merge requests but not mandatory reviews for now, and `main` is expected to gain stricter required checks later than `dev`.
46. Demo and testing datasets now extend the Tuor branch one generation upward with Huor and Rían as biological parents of Tuor, including their marriage overlay and First Age birth/death dates.
47. The Tuor-parent dataset extension also required a follow-up JSON repair in demo and testing relations after one existing Elwing -> Elros relation object was accidentally split during insertion, which had caused the demo dataset to fail parsing in the browser.
48. The repaired Tuor-parent dataset slice has now been promoted through `dev` into `main`, and the live GitHub Pages deployment reflects that promoted state.
49. House of Beor lineage added to demo and testing datasets: Beor → Baran → Boron → Beren (the Elder) → Bregor → Barahir → Beren Erchamion, including marriage of Barahir and Emeldir as parents of Beren Erchamion (commit c775540).
50. The existing "Beren" record was clarified to "Beren Erchamion" with description "Son of Barahir, also known as Beren Erchamion" to distinguish from historical Beren (the Elder) now in the lineage.
51. GUI architecture redesigned with explicit Primary/Secondary panel separation: Secondary Panels (left/right sidebars for dev tools and quick stats) can be minimized/hidden; Primary Panels (Filter, Highlight/Analyzer, Inspector, Search) are always accessible within the Canvas area, minimizable to chip buttons but never fully hidden.
52. Four-state GUI mockup created (`docs/mocks/gui-architecture-v1.drawio`): Standard Layout (panels expanded), Minimized (chips visible), Fullscreen (secondary hidden, primary as chips), and Info (architecture reference).
53. Primary panel naming clarified: "Selection & LCA Analysis" replaces vague "Highlight & Analyze", with concrete content (1/2 person selection, LCA result with ancestor name, fade-unrelated toggle, export path action).

## Validation Status

- app build passes via npm run build in app/
- touched TypeScript and JSON files report no current diagnostics
- PSModule import plus Invoke-TestingValidation passes the contract scenario
- PSModule legacy `Invoke-DemoValidation` and `Export-DemoDataset` remain as compatibility wrappers around testing fixtures
- app build output now includes datasets under dist/datasets/testing, dist/datasets/demo, and dist/datasets/prod
- testing validation still passes after preserving the mixed regression fixture set under datasets/testing
- browser retest on the fresh 5176 dev server confirms dataset switching works across all three roles: testing shows warnings plus contract pass, demo shows the clean 12-person showcase with zero warnings, and prod starts empty
- app build passes after introducing spouse projection rendering and optional `gender`/`species` person metadata support
- browser retest on the fresh 5174 dev server confirms Beren/Luthien and Dior/Nimloth no longer render duplicate companion cards, while cross-context pairs such as Earendil/Elwing still retain alias projection where needed
- browser retest after widening the layout confirms a larger horizontal gap for inline pairs such as Beren/Luthien and more separation between disconnected house starts
- browser retest on the fresh 5175 dev server confirms only Earendil/Elwing still render as alias projection; Beren/Luthien, Dior/Nimloth, and Aragorn/Arwen now remain inline-only after the inline-gap fix
- PSModule manifest helpers validate cleanly against datasets/testing: `Test-LegendariumScenarioManifest` reports zero missing references and `New-LegendariumScenarioManifestSkeleton -Contract` emits one deterministic scenario skeleton with status `warning` and 6 ignored relations matching the current testing fixtures
- app build passes after adding the gender badges, house-start anchors, and the richer graph legend
- browser retest after dataset refresh confirms the demo graph now exposes 12 gender badges with only `♂` and `♀`, no fallback `?`, because the known demo people now include explicit `gender` metadata
- app build passes after aligning all house anchors to a shared top row and extending the Tolkien branch with Elros plus the Eärendil/Elwing parent edges to Elrond and Elros
- browser retest on the shared 5176 page confirms all current house labels render on the same top-row baseline and that both `Elrond` and `Elros` are present in the refreshed demo graph
- app build passes after switching biological lineage rendering from per-relation straight lines to grouped parent-set child connectors
- browser retest on the shared 5176 page confirms the active house labels are now limited to `Thingol`, `House of Beor`, `Hador`, and `Dunedain`, while Arwen, Dior, Elrond, and Elros expose `Half-elven` only as species metadata instead of as house anchors
- app build passes after centering single-child nodes such as Dior under the midpoint of their biological parents
- app build passes after the follow-up inline-marriage realignment; browser retest on the shared 5176 page shows zero spouse chips and a centered Dior with Nimloth, Elwing with Eärendil, and Arwen with Aragorn restored as inline-only pairs
- app build passes after removing the incorrect demo adoption edge from Elrond to Eldarion, and the refreshed demo graph no longer shows that dashed overlay line
- app build passes after adding source-link metadata support, the person source popover, and the best-effort primary-source preview endpoint
- app build passes after making dataset and source-preview requests base-path aware for configurable subpath deployments
- app build passes both locally and in a simulated GitHub Actions project-site environment without manually setting `VITE_BASE_PATH`
- app build passes again after repairing the malformed demo/testing relations JSON that had blocked browser parsing of the demo dataset
- GitHub Pages workflow was updated to current action majors and to support optional auto-enable through `PAGES_ADMIN_TOKEN`; remote validation still depends on repository-side Pages permissions and settings
- GitHub Pages runtime failure `Failed to construct 'URL': Invalid base URL` was fixed locally by switching request-path construction from URL-base resolution to path joining against `BASE_URL`
- GitHub Pages now runs successfully at the live project-site URL, and the workflow includes a pre-upload smoke test to catch missing dist assets earlier
- user verification confirms the live GitHub Pages app loads successfully and still shows working popovers plus preview images
- live GitHub Pages now also confirms the promoted Huor and Rían dataset extension after the `dev -> main` merge
- branch promotion strategy is now explicitly defined: `fb/*` for direct work, `dev` for local integration, `main` for release and Pages deploys
- branch naming is now fixed to the `fb/` prefix for direct feature work, with no mandatory reviews yet on `dev` or `main`
- remote promotion is now current through `main`; local branches on any workstation should be treated as potentially stale until refreshed with `git fetch --all --prune` plus `git pull --ff-only` on the branch you want to continue from
- CI now supports the intended branch flow without adding a second remote preview surface: `fb/*`, `dev`, and `main` all validate, while GitHub Pages still deploys from `main` only
- PowerShell roundtrip validation now confirms that authoring commands persist `sourceLinks`, `portraitUrl`, `portraitSourceLabel`, and `portraitSourceUrl` into a temporary prod dataset without touching the repository dataset roots

## Immediate Next Slice

The next implementation slice should cover:

**Preview2 Stabilization & QA (Now Highest Priority):**
1. Browser validation pass for the completed Preview2 phases (theme semantics, reset flow, selection toggles, LCA states, PNG click-menu, panel resize behavior).
2. Targeted regression checks on dataset switching (`demo/testing/prod`) with persisted state enabled.
3. Verify no reintroduction of hook-order or render-loop issues under rapid interactions (search typing, filter toggles, repeated page/theme mode switches).
4. Add/expand focused tests where practical for state normalization and selection/LCA behavior.
5. Final UI polish pass only after functional QA sign-off.

**Preview UI Rebuild (Highest Priority):**
1. Rebuild Preview page layout cleanly from scratch using current UX intent as the source of truth.
2. Preserve the existing domain behavior (selection/LCA/filter/search/inspector), but re-implement layout and interaction shell coherently.
3. Normalize primary panel geometry and corner logic across all four corners.
4. Ensure stable edge alignment of bottom and right panels within the tree canvas area.
5. Keep legend compact and readable with robust placement relative to analyzer panel.
6. Keep theme behavior clear: tree theme governs tree + primary panels; page theme governs surrounding non-tree surface.
7. Finalize custom-theme popover behavior anchored to the corresponding theme controls.

**GUI Refactor (High Priority):**
1. Implement Primary/Secondary panel architecture in `app/src/App.tsx`.
2. Create `ExplorePanel` component (Filter + Search docked).
3. Create `AnalyzerPanel` component (Selection + LCA Analysis).
4. Create `InspectorPanel` component (Info/Relations/Sources/Stats tabs).
5. Create `DevToolsPanel` component (Dataset switcher, Contract, Warnings — secondary, collapsible).
6. Implement chip-button minimize behavior for all primary panels.
7. Implement fullscreen mode with hidden secondary sidebars.
8. Add CSS transitions for panel expand/collapse.

**Data & Validation:**
9. Add automated tests for validation determinism, contract scenario evaluation, manifest helpers, and source-link schema persistence.
10. Review House of Beor lineage data against TolkienGateway or other canonical sources for accuracy.
11. Consider adding more House of Beor context (Haleth-related persons, other Edain houses).

**Later (Defer):**
12. Improve chunk size and bundle strategy around the graph stack, but defer this until a later optimization pass because current local and GitHub Pages behavior is functionally correct.
13. Decide whether app and PSModule should share one exported validation core.
14. Decide whether prod authoring should remain direct or whether a separate unpublished working dataset tier is needed later.
15. Decide whether prod should gain its own optional scenario manifest once published fixtures stabilize.
16. Refine the inline-pair versus alias-projection rule for harder cases such as multiple marriages on the same generation band.
17. Expand the curated demo portrait subset only after explicitly reviewing any further external image sources.
18. Refine spouse projection for more complex cases such as multiple marriages and branch ownership beyond the current single-pair MVP heuristic.
19. Decide later whether `dev` should gain its own remote preview path or remain local-only while `main` stays the sole GitHub Pages target.
20. Apply GitHub branch protection rules for `dev` and `main` using the now-prepared validation check names, with no mandatory reviews initially.
21. Decide later which stricter checks should become `main`-only requirements beyond the current shared validation baseline.

## Workstation Handover

Use this as the minimum restart context on another machine:

1. The release currently live on GitHub Pages is the `main` branch state at `https://cwanized.github.io/LegendariumExplorer/`.
2. The Pages path is case-sensitive; the working URL uses `/LegendariumExplorer/`.
3. `dev` already contains the integrated `fb/core` work and was promoted into `main`.
4. The most recent content change promoted through the flow is the Tuor upward extension with Huor and Rían, plus the JSON repair required to keep demo/testing relations parseable.
5. Only `main` deploys remotely; `dev` remains an integration branch without a separate Pages preview.
6. Frontend commands are run from `app/`, not from the repository root.

Recommended resync commands on another workstation:

```powershell
git fetch --all --prune
git switch main
git pull --ff-only
git switch dev
git pull --ff-only
```

If continuing feature work, branch from the refreshed baseline:

```powershell
git switch dev
git switch -c fb/<next-slice>
cd app
npm install
npm run dev
```

## Pending Todos

1. Remove redundant birth-date storage between Person.birth and biological_parent relation attributes.date.
2. Choose one canonical source for child birth timing so future edits do not require keeping duplicate values in sync.
3. Update Add-LegendariumChild so it writes the canonical birth value only once instead of mirroring it into both the person and the parent relations.
4. Implement deterministic expand/collapse for spouse-side continuation so the same descendant subtree is not fully duplicated under both spouse contexts.
5. Resolve the existing browser console issue around passive wheel listeners during graph zoom.
6. Keep the embedded PowerShell seeded dataset aligned with the on-disk demo/testing fixtures when person metadata evolves.

## Notes

- Prefer warning-plus-continue behavior over hard failures.
- Do not introduce heuristic data repair.
- Keep validation outputs deterministically sorted.
- Vite now serves `datasets/testing`, `datasets/demo`, and `datasets/prod` through /datasets/* and copies all three into the production build.
- datasets/prod starts as an empty but valid published-dataset placeholder with empty index files and an empty scenario manifest.
- datasets/testing preserves the previous mixed regression fixture set, while datasets/demo contains only the current valid visual showcase branch set.
- The Earendil/Elwing demo showcase branch now uses one Elwing id for both marriage and biological lineage; the previous duplicate Elwing node was removed from the valid showcase dataset.
- PRD and prompt now distinguish between inline canonical pairs and branch-local spouse alias projection while keeping biological_parent edges as the sole layout input.
- The current app behavior prefers inline canonical pairs whenever both spouses are already visible on the same generation band; only cross-context marriages use companion alias cards with deterministic branch ownership.
- Inline-versus-alias classification now uses the real box gap on the same generation band, not the raw left-edge delta, which keeps the rule stable when ELK spacing changes.
- The current ELK tuning also spaces disconnected components and same-band nodes more aggressively, which reduces cramped inline spouse pairs without reintroducing duplicate pair projections.
- Source preview is intentionally best-effort through the local Vite server path; when no preview is available quickly, the UI still shows the authored links and keeps the graph interactive.
- Local work should continue with the default root base path; GitHub Actions now derives the project-site subpath automatically, while `VITE_BASE_PATH` remains available for explicit overrides.
- A repository that has never enabled Pages before will still need either one manual Pages activation in GitHub or a `PAGES_ADMIN_TOKEN` secret because the default `GITHUB_TOKEN` cannot perform that admin enablement step.
- Desired GitHub governance is direct commits on `fb/*`, while `dev` and `main` should later be protected to accept changes only through pull or merge requests.
- Initial GitHub governance should not require reviews yet, but should enforce merge-request-only updates on `dev` and `main`; stricter checks are expected to arrive on `main` later.
- Remote `dev` preview remains intentionally unimplemented for now because the repository already uses the single GitHub Pages project site for `main`, and the user prefers local integration testing over artifact-only previews.
- The correct live GitHub Pages URL is `https://cwanized.github.io/LegendariumExplorer/`; the lowercase `/legendariumexplorer/` path returns 404.