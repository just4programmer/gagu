# Find The Treasure — Scene-by-scene adventure plan

[AGENTS.md](AGENTS.md) holds durable conventions. [README.md](README.md) describes the implementation that currently runs and how to preview it.

## Status and scope

All seven phases are implemented. The treasure room is ready for review. The personal letter, gift messages, purse and final note photos, and birthday URL still need final content.

Each phase owns one numbered scene. Phase 1 also handles changes shared by the whole game. Each checkbox represents a deliverable.

- [x] Phase 1 · Ship invitation and shared changes
- [x] Phase 2 · Cabin coordinate challenge
- [x] Phase 3 · Island arrival
- [x] Phase 4 · Beach search, letter and cave clue
- [x] Phase 5 · Mountain entrance
- [x] Phase 6 · Sudoku gate
- [x] Phase 7 · Treasure room and final surprise

## Iteration workflow

1. Present the current scene’s proposed wording, player actions, visuals, and exit for review. Incorporate edits before implementing the agreed iteration.
2. Build a playable path from the previous scene through the current interaction to the next available scene. Keep the rest of the adventure usable throughout development.
3. Preview on desktop and phone. Check the normal path, keyboard and touch controls, reduced motion, reload, backtracking, and any affected unlocks. Record what was verified and any temporary content or transitions.
4. Deliver the working local preview with a short path to try it, the expected result, and any outstanding choices. Update this checklist and the README where running or editing the game changes. Review the result with the creator before moving on. A revision to the same scene gets its own playable preview.

## Direction and voice

Build a personalized treasure hunt with cinematic artwork. The creator talks directly to his girlfriend in the same affectionate, mischievous voice he would use when texting her. Keep messages short, use gentle teasing where it suits the couple, and keep the next action clear. Remove third-person narration, the storm and shipwreck, the fictional ribbon story, and the final reference to picking up the oars. A ribbon may remain as a visual detail without a fictional explanation.

Give the challenges variety. Finding the island starts with a personal riddle and a Google Maps lookup. Finding the hidden bottle opens the letter directly. The letter provides a quiet personal moment. The mountain leads to the existing Sudoku, and the cave rewards her with gifts and the final external birthday surprise. Do not add a substantial challenge between the letter and Sudoku.

The intended flow is ship invitation → island challenge → island arrival → beach search → letter over the beach → mountain → Sudoku gate → gift hunt → birthday note → external birthday website.

## Existing implementation and reuse

The current `story.json` contains seven playable scenes. Preserve retained IDs when changing copy or order.

| Current scene  | Revised role                                     | Existing assets                                                 |
| -------------- | ------------------------------------------------ | --------------------------------------------------------------- |
| `voyage`       | Direct invitation on the ship                    | `01-ship.webp`, sunlight and water effects                      |
| Former `storm` | Removed from the playable flow                   | Original artwork is retained                                    |
| `cabin`        | Unlock the route with coordinates                | `08-cabin.webp`, converted from the supplied `08 - cabin.png`   |
| `landfall`     | Congratulate her and introduce the letter search | `03-island-landing.webp`                                        |
| `bottle`       | Hidden-object search, letter and cave clue       | `04-island.webp`, `04b-bottle.webp`, `assets/beach/`, parchment |
| `mountain`     | Find the star and approach the entrance          | `05-mountain.webp`, mountain hotspot and zoom                   |
| `gate`         | Sudoku, side quest, and gate opening             | `06-rune-gate.webp`, `rune-sudoku.png`                          |
| `cave`         | Gifts, collection, final link                    | `07-treasure-cave.webp`, parcel sprite                          |

The app uses semantic HTML, CSS, native browser modules, and JSON content with no build step or runtime dependencies. GitHub Pages serves the repository root so the creator can edit files from a phone.

- `game.js` loads scenes, types passages and controls transitions and navigation.
- `beach.js` handles the bottle, optional objects and hints on the beach.
- `weather.js` provides voyage light and water glints.
- `letter.js` already provides the animated scrollable Markdown parchment and saved reading position.
- `gate.js` already provides Sudoku enlargement, answer submission, remembered unlock, and animated opening.
- `treasure.js` already supports parcels, notes, shopping choices, collection, extra shelf views, mobile panning, and a final link after all ordinary gifts.
- `progress.js` owns site-scoped saves and in-memory fallback. Resume currently enforces the cabin route, letter, mountain, and gate.
- The letter, gift notes and final destination use draft content. `birthday.json` is outside the active external final-link flow.

Preserve the typewriter, transitions, fullscreen control, shared navigation, accessibility, reduced motion, and working downstream interactions. Keep original artwork. New art belongs in `codex/images/` with delivery copies under `src/assets/`.

## Scene requirements and draft messages

### 1 · Ship invitation

Keep the girl, sunset, distant islands, and gentle voyage animation. Start directly here with a short message.

> Hey Babe ❤️
>
> Many many happy returns of the day.... Happy Birthday
>
> I've hidden a treasure (your surprise) somewhere on an island.
>
> But first, you'll have to find that island yourself.
>
> Good luck, hehe.

**Find the island** opens the cabin at any point during the invitation.

### 2 · The voyager’s cabin

> Oh wait… I forgot to tell you where the island is 😂
>
> Check the laptop, babe. You’ll have to figure this one out.

The laptop screen glows on the cabin desk. Selecting it opens the navigation panel with a personal riddle, a Google Maps link, one coordinate input, and optional progressive hints. The player works out how to get the coordinates herself. The Maps link opens separately and requests a world view centered at 0°, 0° to keep the location a surprise.

Use signed decimal latitude and longitude with optional punctuation, degree symbols or compass suffixes. Accept entries within 1,000 metres of the configured point, inclusive. Invalid entries get a format prompt. Other misses get broad distance hints with unlimited retries. Keep the target and measured distance out of the player interface.

Success reveals a dotted course on the chart and types the personal message in place of the cabin instruction.

> You got it, babe ❤️
>
> My favourite place in the whole world is wherever you are.

**Set sail** becomes available as soon as the route is solved. Save the hint count and an identifier derived from the destination and radius. Recheck the route on resume before allowing later scenes. Existing gate and gift unlocks survive this check.

### 3 · Island arrival

Use `03-island-landing.webp`. Frame the girl, rowboat, pier, and mountain to fit the screen, with the arrival message over the shore on wide screens and beneath the art in portrait.

> Congratulations, babe, you made it! ❤️
>
> Somewhere on this island, I’ve hidden a letter just for you.
>
> Find it. It’ll tell you what to do next.

**Search the beach** is available on arrival. **Previous** returns to the solved cabin.

### 4 · Beach

> Alright, babe. Let’s see if you can find my letter 👀

Keep the bottle tucked behind the driftwood with a little cork, glass and ribbon visible. The opening prompt leaves the hiding spot a surprise. Hover, keyboard focus or a tap on any of these objects shows a playful reply. She can go straight to the bottle at any time.

| Object  | Reply                                |
| ------- | ------------------------------------ |
| Shell   | Pretty, right? You can keep it.      |
| Rock    | Yes, babe. That’s a rock 😂          |
| Coconut | Hungry already?                      |
| Crab    | Leave him alone, he’s on vacation 😭 |

**Need a hint?** offers three clues on request. The first mentions keeping paper dry, the second points to a bottle near driftwood, and the third adds a glint. Reduced motion keeps it steady. The hints and playful finds reset on each visit and have no effect on the gift collection.

Selecting the bottle unfolds the parchment immediately. Use `src/static/files/letter.md` for the personal writing, signature and cave clue. Preserve the scroll position on reload or reopening. Fold the letter, press Escape or deliberately tap the backdrop to close it. A scroll ending outside the parchment keeps it open.

Stay on the beach while the next instruction types.

> Head towards the mountain and look for a cave.

Enable **Go to the mountain** when she folds the letter. Introduce the star in the mountain scene.

### 5 · Mountain

> See that glowing star? Select it to find the hidden entrance.

The turquoise star stays lit above the cave and gains a ring on hover or keyboard focus. Select the star or the surrounding rock face to zoom toward the entrance. On later visits, **Approach the gate** provides the same route. Reduced motion shows a steady star and cuts directly to the gate.

### 6 · Sudoku gate

> One last challenge, babe. Solve the Sudoku and enter the three gold digits from top to bottom.

The enlarged Sudoku keeps the original clue positions and renumbers the digits. Its unique solution gives 143 in the gold squares from top to bottom. The code hints at “I love you,” with one, four, and three letters. Use one input with a numeric phone keyboard, paste, and Enter submission. An incorrect code prompts another look at the gold squares.

> You cracked it, babe! ❤️
>
> Quick side quest before you go in. Type “143 number significance” into Google and see what comes up.

Keep the gate closed while she reads or searches. **Enter the cave** starts the rune glow and lifting animation when she’s ready. Resume the side quest after a reload if the gate has yet to open. Once opened, the gate stays open on return.

### 7 · Gift hunt and final surprise

> You did it, babe! ❤️ Open the gifts on both sides of the cave to unlock your final surprise.

Each wrapped parcel opens a parchment note with the title, photo, personal message and **Fold the note**. Select the photo to fit it to the screen. **Actual size** shows the original image with scrolling and touch panning. Closing the photo returns to the open note. Optional shopping choices open in new tabs. Collect each ordinary gift once when the note closes, including via Escape or a backdrop tap. Reopen notes through **Collection**.

| Gift                 | Stable ID      | Current photo                                 |
| -------------------- | -------------- | --------------------------------------------- |
| Walmart Card         | `walmart-card` | `walmart.png`                                 |
| Your Amex Card       | `amex-card`    | `amex.png`                                    |
| A Purse              | `purse`        | `parcel.webp` until a purse photo is supplied |
| Change Your Wardrobe | `wardrobe`     | `visa.png`                                    |

Place parcels on the middle shelves first, alternating sides across six shelves and two ledges. Keep horizontal panning, a collapsible collection and extra shelf views for catalogs beyond eight ordinary gifts.

The purse note includes two shopping choices, also available when reopened from the collection. Replace their placeholder URLs and labels with the selected Amazon listings before release.

Once all four gifts are collected, light the center pedestal and reveal the last parcel. It stays outside the inventory and count.

> One last gift, babe. This one’s my favourite ❤️

The last parcel opens a matching birthday note with the opening ship illustration as a temporary photo. **Open your surprise** saves progress and follows the configured birthday link in the same tab. Folding the note leaves the parcel available. Browser Back restores the collection and pedestal.

## Shared behavior and continuity

- Keep serif passages over restrained local shading, with shared colors and clear action controls. Omit scene headings from the player.
- Keep continuous typing, punctuation pauses, reserved text space, tap-to-finish, screen-reader announcements, and immediate completed passages on return or reduced motion.
- Previous stays available during typing. Next and the right arrow are available during typing once any required scene interaction is complete. Dialogs own keyboard input and focus. Prevent double advances and cancel abandoned animation or typing.
- Decode upcoming art and retain the current frame until it is ready. Reuse restrained crossfades and still cuts for reduced motion. Remove storm-specific timings.
- Align art and hotspots in the same coordinate system. Test portrait, landscape, narrow widths, and short viewports. Use at least 44 by 44 CSS pixel touch targets and visible focus.
- Save challenge progress through `progress.js`, scoped to the current site path with in-memory fallback. Track island completion, letter state and position, mountain approach, gate unlock, and gift collection separately.
- Resume at the earliest unmet prerequisite. Old scene saves and old letter completion must not skip new challenges. Define a migration that retains compatible gate and gift progress while routing through new prerequisites. Reconcile challenge IDs and content revisions so changed puzzles do not inherit stale completion. Final migration details belong to the corresponding phases.
- `/refresh/` under the deployment path resets the full adventure, including new challenge state. Keep reload, revisit, final-link return, and reset behavior coherent throughout implementation.

## Playable deliverables and completion checks

### Phase 1 · Ship and shared changes

**Scene 1.** Open on the existing sunset ship and gentle water movement. Type the invitation in the creator’s voice. Keep **Find the island** available throughout the invitation. Keep tap-to-finish, immediate display on revisits, and the existing reduced-motion behavior.

**Shared work.** Remove the fictional storyline across the game in one pass. Replace narrative passages, the fictional letter, the after-letter text, and the oars inscription with short functional drafts where needed. Preserve the letter’s mountain instruction. Keep usable instructions already in place. Finalize each later scene’s copy, layout, interactions, and feedback during its own phase.

Remove the playable storm, its runtime weather effects, framing, and transition timing. Preserve original artwork and retained scene IDs. Reuse the shared forward control with an optional label from each scene in `story.json` and **Next** as the fallback. Preserve **Previous**, the arrow keys, and scenes that require object interactions instead of a forward button.

**Deliverable.** A playable opening with a direct invitation and no fictional narration anywhere in the preview. The Phase 1 preview used a temporary direct link to the landing. Phase 2 added the cabin. Verify the opening on a fresh visit, navigation during typing, long labels on phones, returning to the ship, recovery of an old storm save, and the existing beach-to-cave path.

**Verified in Chrome.** Desktop and 320 px phone layouts, keyboard and touch navigation, reduced motion, continued progress from old saves, reset, letter reopening, the Sudoku, and the gift reveal. The playthrough used a repository subpath. Edited messages use `passageRevision` so completion saved for the old text does not carry over.

### Phase 2 · Cabin coordinate challenge

**Delivered.** Select the laptop, enter the coordinates, and watch the route appear before sailing to the landing. `navigation.js` handles the dialog, validation, Haversine distance, and hints. The scene uses the shared painting layer, passage controls, and navigation.

**Verified in Chrome.** Desktop, portrait and landscape touch controls, decimal and compass formats, Enter, invalid inputs, misses, 999 m and 1,001 m guesses, progressive hints, reloads, backtracking, reduced motion, changed radius, old saves, storage fallback, and reset. Played through the letter, Sudoku and gift collection under a repository subpath.

### Phase 3 · Island arrival

**Delivered.** **Set sail** crossfades from the cabin into the landing over about one second. The arrival message introduces the letter search. **Search the beach** opens the existing beach. Returning players who saw the draft message see the revised version type once.

**Verified in Chrome.** Played from ship to beach with the cabin challenge. Checked artwork and controls on desktop and portrait and landscape phones. Tested keyboard and touch, first-visit typing, returning to the solved cabin, reload on the arrival, and reduced motion.

### Phase 4 · Beach

**Delivered.** A hidden bottle, four optional beach finds, three hints and a direct path to the letter. A separate cave clue follows the fold. The letter body and signature remain placeholders.

**Verified in Chrome.** Played from the ship through the beach to the mountain under a repository subpath. Checked hover, keyboard activation, touch in portrait and landscape, hints, reduced motion, letter reopening on reload, Escape, backdrop and fold controls, navigation during typing, and backtracking.

### Phase 5 · Mountain

**Delivered.** The mountain instruction points to a persistent star. The interactive rock face follows the silhouette, and the approach zoom centers on the star.

**Verified in Chrome.** Played from the letter through the rune gate, checked the first-visit requirement, and tested the hit area on desktop and portrait and landscape phones. Checked keyboard focus and activation, touch, reduced motion, backtracking, and the saved approach.

### Phase 6 · Sudoku gate

**Delivered.** The revised Sudoku yields 143. A correct entry unlocks the side quest and waits for **Enter the cave**. The gate starts opening after she chooses to continue.

**Verified.** An exhaustive Sudoku solve found exactly one solution. Chrome passed enlargement, incomplete and incorrect entries, Enter and touch submission, waiting on the side quest, reloading before and after opening, returning from the cave, a changed puzzle, and reduced motion. Reviewed the gate and dialog on desktop and portrait and landscape phones.

### Phase 7 · Treasure room and final surprise

**Delivered.** Four shelf gifts, responsive photo notes, a persistent collection and a separate birthday note on the pedestal. The final link uses `https://example.com/` for the preview.

**Verified in Chrome.** Played from the ship through the final note under a repository subpath. Checked keyboard and touch, panning, reduced motion, collection and reveal animations, long messages, extra shelves, invalid URL retry, reload and backtracking. Simulated the external destination locally to verify same-tab navigation and browser Back. Verified all three card photos at 1536 × 1024 and tested alternate JSON values for the last note, button label and destination.

### Full playthrough before release

**Password entry.** The blurred welcome screen requires the invitation password before starting the game. Remembering the browser is optional. The repository deploys directly from `main`, and the content files are public. Before generating the QR code, verify the published URL in a private browser window.

After the seven scenes, deliver a complete preview from a fresh ship visit through the final link. Resolve remaining placeholders, check voice and pacing together, validate assets, descriptions, IDs, and links, and update the README. Test resume, reset, slow or failed loads, unavailable browser storage, and the GitHub Pages repository path. Record outstanding creator inputs if any remain. Publishing is a separate creator-directed action.

## Pacing targets

These are design estimates, not measured playtest results. Adjust after a complete playthrough.

| Activity          | Target           |
| ----------------- | ---------------- |
| Invitation        | About 15 seconds |
| Island challenge  | 2–3 minutes      |
| Arrival           | About 15 seconds |
| Bottle search     | 1–2 minutes      |
| Letter            | 2–4 minutes      |
| Mountain approach | About 20 seconds |
| Sudoku            | 5–10 minutes     |
| Gift hunt         | 3–5 minutes      |

The individual ranges total roughly 14–26 minutes. Sudoku difficulty and reading length dominate the total. Keep retries generous and the emotional pause unhurried.

## Editable files and formats

Story, cabin, letter, Sudoku and gift files are active. Retain the existing formats unless a phase explicitly needs an extension.

| File                          | What the creator edits                                                                                                                                                                                                                                                                                                                                                                             |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/content/story.json`      | Ordered `scenes` entries with `id`, `artwork`, `alt`, and `narration` paragraphs. Set `nextLabel` to name the forward action and increment `passageRevision` when changed text should type again. Edit the beach replies in `finds` and optional clues in `hints`. Use `afterLetterNarration` for the cave clue, `unlockedNarration` for the open gate and `revealNarration` for the final parcel. |
| `src/static/files/letter.md`  | The complete personal essay and clue. See the README for supported formatting.                                                                                                                                                                                                                                                                                                                     |
| `src/content/navigation.json` | Destination, tolerance in metres, Google Maps URL and ordered cabin hints. All published configuration is readable by visitors.                                                                                                                                                                                                                                                                    |
| `src/content/puzzle.json`     | Image path, accessible description, order instruction, and generated answer digest.                                                                                                                                                                                                                                                                                                                |
| `src/content/gifts.json`      | Ordinary notes in `gifts`, plus one required `finalGift` note. Change `finalGift.message` for the personal note, `finalGift.label` for the button and `finalGift.url` for the destination. The external destination supersedes the local birthday placeholder.                                                                                                                                     |

### Puzzle example

```json
{
  "image": "assets/puzzles/sudoku.webp",
  "alt": "[Describe the grid, given digits and highlighted cells]",
  "instruction": "Enter the digits in the cells marked 1, 2 and 3, in that order.",
  "answerHash": "[Generated locally as 64 lowercase hexadecimal characters]"
}
```

Changing the puzzle means replacing the image and instructions and generating a digest for the matching answer. Validate the generated digest before publishing. Store only the solved state for this puzzle in browser progress.

### Gift example

```json
{
  "gifts": [
    {
      "id": "walmart-card",
      "title": "Walmart Card",
      "image": {
        "src": "assets/gifts/walmart.png",
        "alt": "A Walmart gift card."
      },
      "message": "[Your note for this card]",
      "options": []
    },
    {
      "id": "purse",
      "title": "Purse",
      "message": "[Your note about the purse]",
      "options": [
        { "label": "Chestnut leather", "url": "https://example.com/chestnut" },
        {
          "label": "Black with a gold clasp",
          "url": "https://example.com/black"
        }
      ]
    }
  ],
  "finalGift": {
    "title": "Happy Birthday, Babe ❤️",
    "image": {
      "src": "assets/scenes/01-ship.webp",
      "alt": "The ship at sunset."
    },
    "message": "[Your birthday note]",
    "label": "Open your surprise",
    "url": "https://example.com/surprise"
  }
}
```

- Copy the first entry for each additional card, assigning a unique stable ID. Each ordinary entry requires `id`, `title`, `message`, and `options`. Use an empty array for a note alone. Each option requires a short label and HTTPS URL. Never render a raw URL as its caption.
- Optional `image` on a gift, the final note or a shopping option takes `{ "src": "assets/gifts/example.webp", "alt": "Description of the gift" }`. The scene supplies the wrapped parcel artwork automatically.
- Count one gift per ordinary entry, independent of its links. The separate `finalGift` requires `title`, `message`, `label` and an HTTPS `url`. Require at least one ordinary entry for this hunt. Check required fields, duplicate IDs, local files, placeholder values, and links before release. An invalid or missing catalog should offer retry and keep the final object hidden.

## Open decisions and creator inputs

These choices remain open within the approved overall direction. Resolve them when reviewing the corresponding scene.

- Voice. Confirm how closely to use the draft teasing, emoji, button labels, retry messages, and hints. The creator's normal texting voice guides final copy.
- Letter. Supply the personal essay, greeting and signature. Keep the cave clue consistent with the instruction after folding.
- Rewards. Replace the draft reasons, birthday note, temporary purse and birthday images, and placeholder URL.
- Progress migration. Finalize field names and challenge revision rules during implementation, preserving compatible collection and gate progress while enforcing newly introduced prerequisites.

Review the treasure room before the final content pass.
