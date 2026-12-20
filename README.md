# Find The Treasure

A short birthday treasure hunt that starts aboard a ship at sunset. A coordinate puzzle in the cabin unlocks the route to the island. The letter and gift messages are drafts. The final destination is a placeholder.

## Run locally

Open the repository root with your editor's static site preview or any static file server. Use localhost and enter the invitation password. Select **Remember this device** to skip the prompt in that browser on future visits. Clear the checkbox on a shared device to unlock only the current page.

### Publish and edit on GitHub

1. Push the project files to `main`, including the empty `.nojekyll` file. On GitHub, open **Settings → Pages**, choose **Deploy from a branch**, and select **main** and **/(root)**. [GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
2. To update the game from your phone, open the file on GitHub, tap the pencil icon, and commit the edit to `main`. Use **Add file → Upload files** in the appropriate folder for photos. Once Pages redeploys, reload the game. The QR code keeps pointing to the same URL.
3. Before sending the QR code, check the updated site in a private browser window. Open the invitation using the password and send the password separately.

GitHub Pages serves the files directly, including the letter, photos, gift links and coordinates. The password screen controls entry through the game interface. The plain password stays out of the files. [access.json](src/content/access.json) holds the salt and verifier.

On the ship, choose **Find the island** and select the glowing laptop. Use **Open Google Maps** to look up your guess. Paste decimal latitude and longitude in the box and press Enter or **Unlock the route**. Request hints as needed. When the route appears, choose **Set sail**, then **Search the beach** at the landing.

Use **Previous** or the left arrow to return. Use the forward button or the right arrow as soon as the scene’s required interaction is complete, even while its message is typing. Tap the message to finish it immediately. Completed messages appear in full on return, as do all messages with reduced motion enabled.

On the beach, hover, tap, or use Tab to inspect the objects. **Need a hint?** offers three clues. Select the bottle to open the letter directly. Fold it, press Escape, or tap outside to reveal a clue on the same beach and make **Go to the mountain** available. Select the glowing star above the cave to approach the gate. Tap the grid or choose **Solve the Sudoku** to enlarge the puzzle. Enter the three gold digits from top to bottom and choose **Check the code** or press Enter. Read the side quest, then choose **Enter the cave** when you’re ready.

In the treasure room, open a parcel to read its note. Select a photo to enlarge it. **Actual size** shows the original pixels. Scroll or swipe to inspect details, then select **Back to note**. Fold the note, press Escape, or tap outside to add it to the collection. The collection is visible in the treasure room. Use the side arrows or swipe across the room to reach both sets of shelves on narrow screens. Once all four gifts are collected, the last parcel appears on the central pedestal. Read its birthday note, then choose **Open your surprise** to follow the link in the same tab. Folding it leaves the parcel available to reopen.

Reloading resumes the current scene and reopens the letter at its saved position if it was open. Completed interactions, the gate unlock, and collected gifts are saved in the current browser. If browser storage is unavailable, progress lasts for the current visit. Following the last gift and using browser Back returns to the treasure room.

To start over, append `/refresh/` to the site URL. For the local preview, visit `http://127.0.0.1:8000/refresh/`. This clears saved progress and remembered access for that site path. The next unlock starts on the ship.

Changing the Sudoku answer sends a saved treasure-room visit back to the locked gate. Gifts keep their progress by ID. Added gifts need to be collected before the final parcel appears, and removed gifts leave the collection.

## Edit the content

| File                                             | Contents                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`story.json`](src/content/story.json)           | Each scene has a stable `id`, `artwork` path, `alt` image description, and `narration` paragraphs for its message or instructions. Set `nextLabel` to name the forward action when it is available. In the `bottle` scene, edit the replies in `finds`, the optional `hints`, and the cave clue in `afterLetterNarration`. Edit `unlockedNarration` for the open gate, and `revealNarration` for the final parcel. Set or increment `passageRevision` when revised copy should type again for returning players. |
| [`letter.md`](src/static/files/letter.md)        | Replace the draft with your essay and the clue to the mountain. Use `# ` for a greeting, blank lines between paragraphs, `*emphasis*` and `**bold**`. Single line breaks are preserved. Italicize the closing lines for a handwritten signature.                                                                                                                                                                                                                                                                 |
| [`navigation.json`](src/content/navigation.json) | Edit `destination.latitude`, `destination.longitude` and `toleranceMeters` (1000 for 1 km). Use decimal degrees, negative for south or west. Edit `mapsUrl` and the ordered `hints` here too.                                                                                                                                                                                                                                                                                                                    |
| [`puzzle.json`](src/content/puzzle.json)         | Sudoku image path, grid description, reading order and answer hash.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| [`gifts.json`](src/content/gifts.json)           | Edit the four gift notes and the separate `finalGift` note. Each gift ID keeps its discovery progress. See the [catalog example](codex_stg.md#gift-example) for shopping options and optional photos.                                                                                                                                                                                                                                                                                                            |

Use paths relative to `src/` for local images. Original art is in [`codex/images/`](codex/images/) and the player uses WebP copies in [`src/assets/scenes/`](src/assets/scenes/).

Changing the cabin destination or radius requires a new solve on reload. The browser saves the route unlock and hint count, and discards submitted coordinates.

## Edit gift notes

In [gifts.json](src/content/gifts.json), change each `message` to your reason for choosing that gift. Use `\n\n` between paragraphs. Keep the existing IDs when changing wording or photos.

Store photos in [src/assets/gifts/](src/assets/gifts/). Set `image.src` to a path such as `assets/gifts/purse.png` and update `image.alt` to describe it. The note fits the whole photo at its original proportions. The purse currently uses the parcel illustration and the birthday note uses the opening ship scene.

For **A Purse**, replace each placeholder `url` in its `options` array with an Amazon HTTPS link and edit the matching `label`. Add more choices by copying an option. Each opens in a new tab and the purse counts as one gift.

### Customize the last gift

Edit the `finalGift` object at the end of [gifts.json](src/content/gifts.json). Save the file and reload the game. Existing discoveries stay collected.

| Field               | What to enter                                                     |
| ------------------- | ----------------------------------------------------------------- |
| `finalGift.message` | Your personal note. Use `\n\n` for a paragraph break.             |
| `finalGift.url`     | The HTTPS birthday link. The preview uses `https://example.com/`. |
| `finalGift.label`   | The link text, currently “Open your surprise”.                    |
| `finalGift.title`   | The heading above the photo.                                      |
| `finalGift.image`   | The photo’s `src` and `alt` text.                                 |

Keep redeemable codes and payment details out of the game.

## Replace the Sudoku

1. Put a square image in [`src/assets/puzzles/`](src/assets/puzzles/). Use a grid with exactly one solution. Mark three empty cells and make their reading order clear.
2. In [`puzzle.json`](src/content/puzzle.json), update `image`, describe each row and marked cell in `alt`, and set `instruction` to match the order.
3. On the localhost or HTTPS preview, run the snippet below in your browser's developer console. Enter the three digits in order and paste the printed hash into `answerHash`. A changed hash locks the gate again.
4. Edit the gate’s `solvedNarration` in [`story.json`](src/content/story.json) if the new code changes the side quest. Reload the preview and check the code over localhost or HTTPS. Use the reset URL to replay an already unlocked gate.

```js
(async () => {
  const answer = prompt("Enter the three highlighted Sudoku digits in order");
  if (answer === null) return;
  if (!/^[0-9]{3}$/.test(answer))
    throw new Error("Enter exactly three digits.");
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(answer),
  );
  const hash = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  console.log(hash);
})();
```

The hash keeps the digits out of the published files. The static gate is a story puzzle and all published assets are accessible to visitors.

See [`codex_stg.md`](codex_stg.md) for scene requirements and status, and [`AGENTS.md`](AGENTS.md) for implementation conventions.
