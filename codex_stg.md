# The Lost Treasure — Scene-by-scene adventure plan

[AGENTS.md](AGENTS.md) holds durable conventions. [README.md](README.md) describes the implementation that currently runs and how to preview it.

## Status and scope

Phase 6 is implemented and ready for review. Phase 4 is on hold. The existing bottle and letter lead to the mountain, then the Sudoku gate and treasure room.

Each phase owns one numbered scene. Phase 1 also handles changes shared by the whole game. The beach has three playable iterations within Phase 4. Each checkbox represents a deliverable.

- [x] Phase 1 · Ship invitation and shared changes
- [x] Phase 2 · Cabin coordinate challenge
- [x] Phase 3 · Island arrival
- [ ] Phase 4A · Beach search and bottle discovery
- [ ] Phase 4B · Personal challenge at the bottle
- [ ] Phase 4C · Letter and mountain clue on the beach
- [x] Phase 5 · Mountain entrance
- [x] Phase 6 · Sudoku gate
- [ ] Phase 7 · Treasure room and final surprise

## Iteration workflow

1. Present the current scene’s proposed wording, player actions, visuals, and exit for review. Incorporate edits before implementing the agreed iteration.
2. Build a playable path from the previous scene through the current interaction to the next available scene. Keep the rest of the adventure usable throughout development.
3. Preview on desktop and phone. Check the normal path, keyboard and touch controls, reduced motion, reload, backtracking, and any affected unlocks. Record what was verified and any temporary content or transitions.
4. Deliver the working local preview with a short path to try it, the expected result, and any outstanding choices. Update this checklist and the README where running or editing the game changes. Review the result with the creator before moving on. A revision to the same scene gets its own playable preview.

## Direction and voice

Build a personalized treasure hunt with cinematic artwork. The creator talks directly to his girlfriend in the same affectionate, mischievous voice he would use when texting her. Keep messages short, use gentle teasing where it suits the couple, and keep the next action clear. Remove third-person narration, the storm and shipwreck, the fictional ribbon story, and the final reference to picking up the oars. A ribbon may remain as a visual detail without a fictional explanation.

Give the challenges variety. Finding the island starts with a personal riddle and a Google Maps lookup. Finding the bottle uses exploration. Opening it draws on shared memories. The letter provides a quiet personal moment. The mountain leads to the existing Sudoku, and the cave rewards her with gifts and the final external birthday surprise. Do not add a substantial challenge between the letter and Sudoku.

The intended flow is ship invitation → island challenge → island arrival → beach search → personal bottle challenge → letter over the beach → mountain → Sudoku gate → gift hunt → final external birthday website. The letter and personal challenge belong to the beach rather than requiring extra numbered scenes.

## Existing implementation and reuse

The current `story.json` contains seven playable scenes. Preserve retained IDs when changing copy or order.

| Current scene | Revised role | Existing assets |
| --- | --- | --- |
| `voyage` | Direct invitation on the ship | `01-ship.webp`, sunlight and water effects |
| Former `storm` | Removed from the playable flow | Original artwork is retained |
| `cabin` | Unlock the route with coordinates | `08-cabin.webp`, converted from the supplied `08 - cabin.png` |
| `landfall` | Congratulate her and introduce the letter search | `03-island-landing.webp` |
| `bottle` | Hidden-object search, personal challenge, letter, next instruction | `04-island.webp`, separate `04b-bottle.webp`, parchment |
| `mountain` | Find the star and approach the entrance | `05-mountain.webp`, mountain hotspot and zoom |
| `gate` | Sudoku, side quest, and gate opening | `06-rune-gate.webp`, `rune-sudoku.png` |
| `cave` | Gifts, collection, final link | `07-treasure-cave.webp`, parcel sprite |

The app uses semantic HTML, CSS, native browser modules, and JSON content with no build step or runtime dependencies. Keep the GitHub Pages repository-path support.

- `game.js` loads scenes, types passages, controls transitions and navigation, and currently opens the letter directly from the bottle. Several behaviors use scene IDs, so changing JSON alone will not implement the new challenges.
- `weather.js` provides voyage light and water glints.
- `letter.js` already provides the animated scrollable Markdown parchment and saved reading position.
- `gate.js` already provides Sudoku enlargement, answer submission, remembered unlock, and animated opening.
- `treasure.js` already supports parcels, notes, shopping choices, collection, extra shelf views, mobile panning, and a final link after all ordinary gifts.
- `progress.js` owns site-scoped saves and in-memory fallback. Resume currently enforces the cabin route, letter, mountain, and gate. Extend that ordering for the new challenges.
- Existing gift notes, letter, Sudoku, and final destination contain sample content. `birthday.json` is outside the active external final-link flow.

Preserve the typewriter, transitions, fullscreen control, shared navigation, accessibility, reduced motion, and working downstream interactions. Keep original artwork. New art belongs in `codex/images/` with delivery copies under `src/assets/`.

## Scene requirements and draft messages

### 1 · Ship invitation

Keep the girl, sunset, distant islands, and gentle voyage animation. Start directly here with a short message.

> Hey Babe ❤️
>
> I've hidden a treasure (your surprise) somewhere on an island.
>
> But first, you'll have to find that island yourself.
>
> Good luck, hehe.

**Find the island** opens the cabin once the invitation is fully displayed.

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

**Set sail** becomes available once the message finishes. Save the hint count and an identifier derived from the destination and radius. Recheck the route on resume before allowing later scenes. Existing gate and gift unlocks survive this check.

### 3 · Island arrival

Use `03-island-landing.webp`. Frame the girl, rowboat, pier, and mountain to fit the screen, with the arrival message over the shore on wide screens and beneath the art in portrait.

> Congratulations, babe, you made it! ❤️
>
> Somewhere on this island, I’ve hidden a letter just for you.
>
> Find it. It’ll tell you what to do next.

**Search the beach** opens the beach once the message finishes. **Previous** returns to the solved cabin.

### 4 · Beach

#### 4A · Beach search and sealed bottle

Keep the still beach. Its driftwood, shoreline rocks, palm roots, pier, and sand provide hiding places. The bottle is already a separate sprite, so conceal it partly behind the foreground driftwood with glass and cork visible. Final placement requires desktop and phone crop checks. Remove the immediate recurring sparkle that currently gives its position away. Keep hover and keyboard focus feedback, usable touch targets, and progressive help.

> I hope you're good at finding things 👀

Optional clickable distractions may include a coconut (“Hungry already?”), shell (“Pretty. You can keep it.”), rock (“Yes babe, that's a rock.”), and crab (“Leave him alone 😭”). These require added sprites or suitable artwork positions. They are optional, never prerequisites or required collection items.

Offer hints on request, progressing from sand, to glass, to a subtle reflection on the bottle. Ensure all possible hiding places remain reachable on narrow screens. Beach panning is an option if framing alone cannot do that, using the cave's existing approach as a reference.

Finding the bottle opens a close-up of a rolled letter secured by an antique lock.

> You really thought I'd make it that easy? 😂 Let's see how well you remember us.

Discovery and successful opening are separate progress events. Finding the bottle must not mark the letter read or expose its contents. Closing the challenge returns to the beach and allows reopening it.

#### 4B · Personal bottle challenge

Recommended working design combines cropped-photo identification with chronological ordering. Use four or five real shared memories, subject to creator selection and supplied content.

1. Show cropped photographs with a few identification choices per memory.
2. Correct identification reveals the full photograph and a short personal comment supplied by the creator.
3. Arrange the revealed memories from oldest to newest. Provide tap or button controls as well as any drag gesture.
4. When the order is correct, flip the photographs to reveal letters forming a meaningful word or nickname.
5. The revealed word opens the lock, followed by the existing letter unfolding animation. Decide whether this is automatic or requires entering the revealed word when finalizing the interaction.

The simpler version uses chronological ordering alone. Never require a hidden spelling convention or an ambiguous order. Use distinguishable memories with clear chronology. Allow retries without lives, countdowns, or penalties. Offer hints when requested.

Preserve all proposed alternatives for the creator's selection.

- Memory timeline alone uses five or six photos or illustrations. Their backs reveal a word after correct ordering.
- Two truths and a lie uses three rounds of relationship statements, releasing one lock per correct round. Statements and teasing responses come from the creator.
- An inside-joke crossword uses four or five personal clues. Highlighted squares form the opening word. Account for alternate spellings and valid answers.
- Cropped-photo identification alone reveals each complete photo after the correct choice, with a personal comment.
- A playful “How well do you know me?” quiz uses specific habits and amusing answer choices.

Illustrated objects representing memories can replace real photographs. Choose actual photos versus illustrations with the creator before preparing assets. Files deployed with the static site can be accessed independently of gameplay, so choose content appropriate for publication.

#### 4C · The letter and its closing clue

Retain the continuous parchment, unfolding animation, handwriting accents, scroll area, supported Markdown, safe rendering, load retry, and saved reading position. Replace the existing fictional letter with the creator's own writing. Let her read at her own pace. This is the long personal pause midway through the hunt, with the main birthday destination still at the final link.

Suggested ending for adaptation follows.

> Okay, enough of me being emotional. You still have a treasure to find. See that mountain behind the beach? There's a hidden entrance somewhere on it. Find the star. And yes, there's another challenge waiting for you 😂
>
> Love, your [nickname]

Fold the letter, press Escape, or deliberately select the backdrop to close it. A scroll gesture ending outside must keep it open. Stay on the beach and type the next instruction separately.

> Head towards the mountain and look for a glowing star.

Suggested next label is **Go to the mountain**. Enable it only when this instruction finishes. Reopening the letter preserves the reading position without repeating solved challenges.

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

> You did it, babe! ❤️ I've hidden a few things for you in here. Find every gift to unlock your final surprise.

Keep ordinary catalog parcels separate from the backdrop. Each opens a parchment note with title, personal message, optional images, and labeled shopping choices in new tabs. Several shopping options for one gift remain one parcel. Collect each gift exactly once when its note closes, including via Escape or backdrop.

Keep the cave collection, mobile collapsed panel, horizontal panning, stable shelf positions, and additional shelf views for catalogs beyond eight ordinary gifts. Start placement with the middle shelves, then alternate sides and heights across six shelf anchors and two ledges. Retune against replacement cave artwork if supplied. The current parcel sprite remains reusable. Its source-generation reference was the cave painting, with honey-brown paper, red ribbon, an ivory tag, and golden upper-right lighting.

After every ordinary gift is collected, illuminate the center pedestal and reveal a separate final parcel. Before then it stays out of the scene, tab order, inventory, and counts. Replace the old oars inscription with the proposed message.

> Oh, and one more thing... This one's my favourite.

The parcel links directly to the creator's external birthday website in the same tab. Save progress first. Browser Back restores the collection and final parcel without an extra confirmation screen.

## Shared behavior and continuity

- Keep serif passages over restrained local shading, with shared colors and clear action controls. Omit scene headings from the player.
- Keep continuous typing, punctuation pauses, reserved text space, tap-to-finish, screen-reader announcements, and immediate completed passages on return or reduced motion.
- Previous stays available during typing. Next and the right arrow wait for both text completion and required scene interaction. Dialogs own keyboard input and focus. Prevent double advances and cancel abandoned animation or typing.
- Decode upcoming art and retain the current frame until it is ready. Reuse restrained crossfades and still cuts for reduced motion. Remove storm-specific timings.
- Align art and hotspots in the same coordinate system. Test portrait, landscape, narrow widths, and short viewports. Use at least 44 by 44 CSS pixel touch targets and visible focus.
- Save challenge progress through `progress.js`, scoped to the current site path with in-memory fallback. Track island completion, bottle discovery, personal challenge completion, letter state and position, mountain approach, gate unlock, and gift collection separately.
- Resume at the earliest unmet prerequisite. Old scene saves and old letter completion must not skip new challenges. Define a migration that retains compatible gate and gift progress while routing through new prerequisites. Reconcile challenge IDs and content revisions so changed puzzles do not inherit stale completion. Final migration details belong to the corresponding phases.
- `/refresh/` under the deployment path resets the full adventure, including new challenge state. Keep reload, revisit, final-link return, and reset behavior coherent throughout implementation.

## Playable deliverables and completion checks

### Phase 1 · Ship and shared changes

**Scene 1.** Open on the existing sunset ship and gentle water movement. Type the invitation in the creator’s voice. Once it finishes, enable **Find the island**. Keep tap-to-finish, immediate display on revisits, and the existing reduced-motion behavior.

**Shared work.** Remove the fictional storyline across the game in one pass. Replace narrative passages, the fictional letter, the after-letter text, and the oars inscription with short functional drafts where needed. Preserve the letter’s mountain instruction. Keep usable instructions already in place. Finalize each later scene’s copy, layout, interactions, and feedback during its own phase.

Remove the playable storm, its runtime weather effects, framing, and transition timing. Preserve original artwork and retained scene IDs. Reuse the shared forward control with an optional label from each scene in `story.json` and **Next** as the fallback. Preserve **Previous**, the arrow keys, and scenes that require object interactions instead of a forward button.

**Deliverable.** A playable opening with a direct invitation and no fictional narration anywhere in the preview. The Phase 1 preview used a temporary direct link to the landing. Phase 2 added the cabin. Verify the opening on a fresh visit, disabled navigation during typing, long labels on phones, returning to the ship, recovery of an old storm save, and the existing beach-to-cave path.

**Verified in Chrome.** Desktop and 320 px phone layouts, keyboard and touch navigation, reduced motion, continued progress from old saves, reset, letter reopening, the Sudoku, and the gift reveal. The playthrough used a repository subpath. Edited messages use `passageRevision` so completion saved for the old text does not carry over.

### Phase 2 · Cabin coordinate challenge

**Delivered.** Select the laptop, enter the coordinates, and watch the route appear before sailing to the landing. `navigation.js` handles the dialog, validation, Haversine distance, and hints. The scene uses the shared painting layer, passage controls, and navigation.

**Verified in Chrome.** Desktop, portrait and landscape touch controls, decimal and compass formats, Enter, invalid inputs, misses, 999 m and 1,001 m guesses, progressive hints, reloads, backtracking, reduced motion, changed radius, old saves, storage fallback, and reset. Played through the letter, Sudoku and gift collection under a repository subpath.

### Phase 3 · Island arrival

**Delivered.** **Set sail** crossfades from the cabin into the landing over about one second. The arrival message introduces the letter search. **Search the beach** opens the existing beach. Returning players who saw the draft message see the revised version type once.

**Verified in Chrome.** Played from ship to beach with the cabin challenge. Checked artwork and controls on desktop and portrait and landscape phones. Tested keyboard and touch, first-visit typing, returning to the solved cabin, reload on the arrival, and reduced motion.

### Phase 4 · Beach

On hold. The playable preview uses the existing bottle and letter flow.

Keep the hunt, challenge, and letter in the same scene. Review each of these playable iterations separately.

**4A · Find the bottle.** Deliver a concealed bottle, progressive hints, and a close-up. Select the final placement and any optional distractions or panning after inspecting the crop. Until 4B, allow the existing letter to open from the close-up in the preview. Check that the bottle is reachable on phones and by keyboard, and that closing the close-up preserves discovery without marking the letter read. Proposed module is `bottle.js`.

**4B · Unlock the bottle.** Deliver a complete personal puzzle between discovery and the existing letter. Settle the mechanic, media, word, comments, and answer order here. Use labeled samples while awaiting personal content. Proposed module is `memory.js` with editable data in `challenges.json`. Replace the temporary direct opening from 4A. Test retries, hints, unambiguous ordering, keyboard and touch use, dismissal, partial progress, reload, and old saves. A letter load failure must allow retry without repeating a solved puzzle.

**4C · Read the letter.** Deliver the personal parchment and its closing clue using supplied writing or a marked draft. Folding keeps the beach visible while the mountain instruction types. **Go to the mountain** becomes available on completion. Check scroll position, Escape, deliberate backdrop dismissal, open-letter reload, clue reload, and reopening without repeating the challenge.

### Phase 5 · Mountain

**Delivered.** The mountain instruction points to a persistent star. The interactive rock face follows the silhouette, and the approach zoom centers on the star.

**Verified in Chrome.** Played from the letter through the rune gate, checked the first-visit requirement, and tested the hit area on desktop and portrait and landscape phones. Checked keyboard focus and activation, touch, reduced motion, backtracking, and the saved approach.

### Phase 6 · Sudoku gate

**Delivered.** The revised Sudoku yields 143. A correct entry unlocks the side quest and waits for **Enter the cave**. The gate starts opening after she chooses to continue.

**Verified.** An exhaustive Sudoku solve found exactly one solution. Chrome passed enlargement, incomplete and incorrect entries, Enter and touch submission, waiting on the side quest, reloading before and after opening, returning from the cave, a changed puzzle, and reduced motion. Reviewed the gate and dialog on desktop and portrait and landscape phones.

### Phase 7 · Treasure room and final surprise

**Deliverable.** A playable gift hunt with notes, shopping options, persistent collection, and the final parcel leading to the birthday destination. Use sample entries until the creator supplies the catalog and URL. Retune placement if replacement art changes the shelves.

Verify note dismissal, one collection entry per gift, catalog additions and removals, extra shelf views, phone reachability, final reveal timing, and browser Back from the destination.

### Full playthrough before release

After the seven scenes, deliver a complete preview from a fresh ship visit through the final link. Resolve remaining placeholders, check voice and pacing together, validate assets, descriptions, IDs, and links, and update the README. Test resume, reset, slow or failed loads, unavailable browser storage, and the GitHub Pages repository path. Record outstanding creator inputs if any remain. Publishing is a separate creator-directed action.

## Pacing targets

These are design estimates, not measured playtest results. Adjust after a complete playthrough.

| Activity | Target |
| --- | --- |
| Invitation | About 15 seconds |
| Island challenge | 2–3 minutes |
| Arrival | About 15 seconds |
| Bottle search | 1–2 minutes |
| Personal challenge | 3–5 minutes |
| Letter | 2–4 minutes |
| Mountain approach | About 20 seconds |
| Sudoku | 5–10 minutes |
| Gift hunt | 3–5 minutes |

The earlier proposal targeted approximately 17–30 minutes overall. The individual ranges allow roughly 17–31 minutes. Sudoku difficulty and reading length dominate the total. Keep retries generous and the emotional pause unhurried.

## Editable files and formats

Story, cabin, letter, Sudoku and gift files are active. The personal challenge content file is planned. Retain the existing formats unless a phase explicitly needs an extension.

| File | What the creator edits |
| --- | --- |
| `src/content/story.json` | Ordered `scenes` entries with `id`, `artwork`, `alt`, and `narration` paragraphs. Set `nextLabel` to name the forward action and increment `passageRevision` when changed text should type again. Use `afterLetterNarration` for the beach clue, `unlockedNarration` for the open gate and `revealNarration` for the final parcel. |
| `src/static/files/letter.md` | The complete personal essay and clue. See the README for supported formatting. |
| `src/content/navigation.json` | Destination, tolerance in metres, Google Maps URL and ordered cabin hints. All published configuration is readable by visitors. |
| `src/content/challenges.json` (planned) | Personalized challenge content, hints, retry messages, and stable challenge IDs. Final schema will follow the selected mechanics. |
| `src/content/puzzle.json` | Image path, accessible description, order instruction, and generated answer digest. |
| `src/content/gifts.json` | Ordinary parcels in `gifts`, plus one required `finalGift` link. The external destination supersedes the local birthday placeholder. |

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
      "id": "gift-card-01",
      "title": "[Gift card name]",
      "message": "[Your note for this card]",
      "options": []
    },
    {
      "id": "purse",
      "title": "Purse",
      "message": "[Your note about the purse]",
      "options": [
        { "label": "Chestnut leather", "url": "https://example.com/chestnut" },
        { "label": "Black with a gold clasp", "url": "https://example.com/black" }
      ]
    }
  ],
  "finalGift": {
    "label": "Open the last gift",
    "url": "https://example.com/surprise"
  }
}
```

- Copy the first entry for each additional card, assigning a unique stable ID. Each ordinary entry requires `id`, `title`, `message`, and `options`. Use an empty array for a note alone. Each option requires a short label and HTTPS URL. Never render a raw URL as its caption.
- Optional `image` on a gift or option takes `{ "src": "assets/gifts/example.webp", "alt": "Description of the gift" }`. The scene supplies the wrapped parcel artwork automatically.
- Count one gift per ordinary entry, independent of its links. With N total gifts there are N−1 ordinary entries and one separate final link. Require at least one ordinary entry for this hunt. Check required fields, duplicate IDs, local files, placeholder values, and links before release. An invalid or missing catalog should offer retry and keep the final object hidden.

## Open decisions and creator inputs

These choices remain open within the approved overall direction. Resolve them when reviewing the corresponding scene.

- Personal mechanic. Recommended cropped-photo identification plus timeline, with the simpler timeline and other alternatives above available. Confirm the revealed word and whether entering it is a separate action.
- Personal media. Real photos or illustrated memories. Supply selected memories, chronological order, answer choices, comments, descriptions, and any desired crop details.
- Voice. Confirm how closely to use the draft teasing, emoji, button labels, retry messages, and hints. The creator's normal texting voice guides final copy.
- Beach scope. Decide on optional distractions and panning after framing tests. The hidden bottle, progressive hints, and accessible discovery are core requirements.
- Letter. Supply personal essay, greeting, signature, and final mountain instruction. Remove every fictional ribbon or shipwreck reference from the current draft.
- Rewards. Supply gift titles, notes, shopping options, optional product images, final website URL, and any revised cave painting.
- Progress migration. Finalize field names and challenge revision rules during implementation, preserving compatible collection and gate progress while enforcing newly introduced prerequisites.

Review the rune gate before refining the treasure room in Phase 7.
