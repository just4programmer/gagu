# The Lost Treasure

A short birthday treasure hunt that starts aboard a ship at sunset. A coordinate puzzle in the cabin unlocks the route to the island. The letter, gifts, and final destination use sample content.

## Run locally

Open the repository root with your editor's static site preview or any static file server. Use the localhost URL it provides so the browser can load the separate content files. All gameplay and progress handling run in the browser.

For GitHub Pages, select **Deploy from a branch** and **/(root)**. The root `index.html` loads the game at `https://<owner>.github.io/<repository>/`, and `/<repository>/refresh` resets it. [GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

On the ship, choose **Find the island** and select the glowing laptop. Use **Open Google Maps** to look up your guess. Paste decimal latitude and longitude in the box and press Enter or **Unlock the route**. Request hints as needed. When the route appears, choose **Set sail**, then **Search the beach** at the landing.

Use **Previous** or the left arrow to return. The forward button and the right arrow wait for the whole message to appear. Tap the message to finish it immediately. Completed messages appear in full on return, as do all messages with reduced motion enabled.

On the beach, select the bottle and scroll through the letter. Fold it, press Escape, or tap outside to reveal a clue on the same beach. Once the clue finishes, choose **Go to the mountain**. Select the glowing star above the cave to approach the gate. Tap the grid or choose **Solve the Sudoku** to enlarge the puzzle. Enter the three gold digits from top to bottom and choose **Check the code** or press Enter. Read the side quest, then choose **Enter the cave** when you’re ready.

In the treasure room, open a parcel to read its note. Fold the note, press Escape, or tap outside to add it to the collection. The collection is visible in the treasure room. Use the side arrows or swipe across the room to reach both sets of shelves on narrow screens. The last parcel appears on the central pedestal after the other gifts are collected.

Reloading resumes the current scene and reopens the letter at its saved position if it was open. Completed interactions, the gate unlock, and collected gifts are saved in the current browser. If browser storage is unavailable, progress lasts for the current visit. Following the last gift and using browser Back returns to the treasure room.

To start over, append `/refresh/` to the site URL. For the local preview, visit `http://127.0.0.1:8000/refresh/`. This clears the adventure's saved progress for that site path and returns you to the ship.

Changing the Sudoku answer sends a saved treasure-room visit back to the locked gate. Gifts keep their progress by ID. Added gifts need to be collected before the final parcel appears, and removed gifts leave the collection.

## Edit the content

| File | Contents |
| --- | --- |
| [`story.json`](src/content/story.json) | Each scene has a stable `id`, `artwork` path, `alt` image description, and `narration` paragraphs for its message or instructions. Set `nextLabel` to name the forward action when it is available. Edit `afterLetterNarration` for the beach clue, `unlockedNarration` for the open gate, and `revealNarration` for the final parcel. Set or increment `passageRevision` when revised copy should type again for returning players. |
| [`letter.md`](src/static/files/letter.md) | Replace the draft with your essay and the clue to the mountain. Use `# ` for a greeting, blank lines between paragraphs, `*emphasis*` and `**bold**`. Single line breaks are preserved. Italicize the closing lines for a handwritten signature. |
| [`navigation.json`](src/content/navigation.json) | Edit `destination.latitude`, `destination.longitude` and `toleranceMeters` (1000 for 1 km). Use decimal degrees, negative for south or west. Edit `mapsUrl` and the ordered `hints` here too. |
| [`puzzle.json`](src/content/puzzle.json) | Sudoku image path, grid description, reading order and answer hash. |
| [`gifts.json`](src/content/gifts.json) | Replace the sample `gifts` with your entries and set `finalGift.url` to your birthday page. Each gift ID keeps its discovery progress. See the [catalog example](codex_stg.md#gift-example) for shopping options and optional photos. |

Use paths relative to `src/` for local images. Original art is in [`codex/images/`](codex/images/) and the player uses WebP copies in [`src/assets/scenes/`](src/assets/scenes/).

Changing the cabin destination or radius requires a new solve on reload. The browser saves the route unlock and hint count, and discards submitted coordinates. Publishing this static site makes the configured coordinates in `navigation.json` readable by visitors.

## Replace the Sudoku

1. Put a square image in [`src/assets/puzzles/`](src/assets/puzzles/). Use a grid with exactly one solution. Mark three empty cells and make their reading order clear.
2. In [`puzzle.json`](src/content/puzzle.json), update `image`, describe each row and marked cell in `alt`, and set `instruction` to match the order.
3. On the localhost or HTTPS preview, run the snippet below in your browser's developer console. Enter the three digits in order and paste the printed hash into `answerHash`. A changed hash locks the gate again.
4. Edit the gate’s `solvedNarration` in [`story.json`](src/content/story.json) if the new code changes the side quest. Reload the preview and check the code over localhost or HTTPS. Use the reset URL to replay an already unlocked gate.

```js
(async () => {
  const answer = prompt("Enter the three highlighted Sudoku digits in order");
  if (answer === null) return;
  if (!/^[0-9]{3}$/.test(answer)) throw new Error("Enter exactly three digits.");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(answer));
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  console.log(hash);
})();
```

The hash keeps the digits out of the published files. The static gate is a story puzzle and all published assets are accessible to visitors.

See [`codex_stg.md`](codex_stg.md) for scene requirements and status, and [`AGENTS.md`](AGENTS.md) for implementation conventions.
