# AGENTS.md — The Lost Treasure

## Project direction

The Lost Treasure is a personalized birthday treasure hunt starring the creator’s girlfriend. The creator speaks directly to her in short, affectionate, playful messages. She solves a challenge to locate an island, searches its beach for a hidden bottle, completes a personal challenge to open the letter, finds the mountain entrance, solves the Sudoku gate, and collects gifts before following the final birthday surprise link.

Keep cinematic full-screen illustrations and deliberate discovery animations. Use direct instructions throughout the adventure and reserve longer personal writing for the letter and gift notes. The storm, shipwreck, fictional ribbon backstory, and references to picking up the oars are retired. New puzzle details and personal content are tracked in the plan until settled with the creator.

Read [codex_stg.md](codex_stg.md) for the scene requirements, planned work, and current status. Put near-term tasks and open questions there. Record durable implementation decisions here and keep [README.md](README.md) focused on running the project and editing its content. A requirement supplied for an individual scene takes precedence for that scene.

## Implementation conventions

- The deployment target is GitHub Pages. Serve the repository root using semantic HTML, CSS, and native JavaScript modules. All gameplay and progress handling run in the browser. The project has no build step or runtime dependencies. Follow the static preview instructions in the README.
- Keep the entry point in root `index.html` and the reset route in `refresh/index.html`, browser modules in `src/scripts/`, and styles in `src/styles/`. Add scene modules when their behavior warrants them. Reuse the scene layout and shared controls.
- Keep source artwork in `codex/images/`. Put the web-ready files used by the game in `src/assets/`, with scene artwork under `src/assets/scenes/`. Preserve the originals when resizing or compressing delivery copies.
- Keep story, puzzle, and gift JSON in `src/content/`. Load the long personal letter from `src/static/files/letter.md`. Use placeholders until the creator supplies personal content. The final gift links to the creator's external birthday surprise.
- Use stable lowercase kebab-case IDs for scenes and gifts. Keep those IDs stable when reordering or renaming entries. Reference local assets with paths relative to `src/`, such as `assets/scenes/01-ship.webp`. Keep page, script, content, and asset URLs relative so the game works under a GitHub Pages repository path.
- Omit scene headings. Use the creator’s direct invitation, arrival message, and brief challenge instructions. Closing the letter keeps the beach visible and types the mountain clue. Next takes her to the mountain.
- Type each passage continuously. Keep Next and the right arrow blocked until the passage is fully displayed. Save completion per passage, including the separate mountain clue. Show completed passages immediately on return. Previous and Next change scenes only. Require the island challenge, bottle discovery, personal challenge, letter interaction, mountain approach, and gate solution before their respective first advances. Navigation must not bypass these requirements, including on reload. Preserve unlocks and the collection when revisiting scenes.
- Keep scene, challenge, bottle, letter, gate, and collection progress in `src/scripts/progress.js`. Save stable IDs under the versioned key for the current site path. Reconcile them with current content and keep the game playable in memory when browser storage is unavailable. The directory route `/refresh/` under the site path resets the adventure.
- Keep interactive objects and their artwork in the same coordinate system. The cabin, beach and mountain use a shared `.painting` layer cropped to the viewport. Use focusable buttons for objects and let an open dialog own keyboard input.
- Keep the cabin destination, tolerance, Google Maps URL and personal hints in `src/content/navigation.json`. Check distance locally. Save only the route identifier and hint count for this challenge. Recheck the unlock when the destination or tolerance changes.
- Use a static Sudoku image and one three-digit answer field at the gate. Follow the README to generate the SHA-256 digest in the browser and put it in `src/content/puzzle.json`. A correct submission reveals the side quest. **Enter the cave** opens the gate once the message finishes. Save the solved code and opened gate separately. Scope the unlock to the site path and current answer hash, with in-memory fallback when local storage is unavailable.
- Follow the catalog format in [codex_stg.md](codex_stg.md). Each ordinary gift gets one object and one collection entry, regardless of the number of shopping options. Collect it when its note closes. Show the collection in the cave. Reveal the separate final link only when all ordinary gifts have been found.

## Visual and interaction conventions

- Let detailed environments fill the viewport. Use a legible serif for narration, restrained scene overlays, and antique parchment and lettering for the clue.
- Animate what belongs in each environment. Use a gentle swell on the voyage and a route reveal when the island challenge succeeds. Keep the beach still so the bottle draws attention. Match the direction, lighting, and scale of the artwork. Give discoveries room to land with deliberate motion, especially the letter unfolding and the gate opening.
- Keep the interactions focused on exploration and challenges. Give the bottle, mountain, and treasure objects visible cues on hover and focus, and make them discoverable on touch screens. Keep the bottle partially concealed for the hunt and provide progressive hints without an immediate revealing sparkle. Hidden objects must remain reachable by keyboard and on narrow screens. Keep each interaction keyboard accessible.
- Use a shared palette for narration and analogous controls. Define shared colors and typography alongside the styles that use them in `src/styles/`. Keep scene framing and effects with the corresponding scene styles.
- Support desktop and mobile layouts. Check artwork cropping, text legibility, and controls at narrow widths. Respect reduced-motion preferences when introducing transitions or effects.

## Working on the project

Read the relevant scene requirements and inspect its art before changing the UI. Work scene by scene. Each iteration should leave a playable path through the current scene. Deliver a local preview with steps to try it, checks performed, and any temporary content or transitions. Review the result with the creator before moving to the next iteration. Verify the normal player path and any affected backtracking, unlocks, and data-driven content. Update `codex_stg.md` when completed work or plans change, and update this file when a durable convention changes.
