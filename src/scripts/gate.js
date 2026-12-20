import { getProgress, saveProgress } from "./progress.js";

const dialog = document.getElementById("puzzle");
const form = document.getElementById("lock");
const digits = document.getElementById("digits");
const grid = document.getElementById("grid");
const feedback = document.getElementById("feedback");
const solve = document.getElementById("solve");

async function loadPuzzle() {
  const response = await fetch(new URL("../content/puzzle.json", import.meta.url), { cache: "no-cache" });
  if (!response.ok) throw new Error("Puzzle request failed: " + response.status);
  const puzzle = await response.json();
  if (!puzzle.image || !puzzle.alt || !puzzle.instruction || !/^[0-9a-f]{64}$/.test(puzzle.answerHash)) {
    throw new Error("Incomplete puzzle configuration");
  }
  return puzzle;
}

export async function hasGateUnlock() {
  return Boolean(getProgress().gateHash) && matchesPuzzle(await loadPuzzle()) && getProgress().gateOpened;
}

function matchesPuzzle(puzzle) {
  const { gateHash } = getProgress();
  if (gateHash === puzzle.answerHash) return true;
  if (gateHash) saveProgress(current => current.gateHash === gateHash ? { gateHash: null, gateOpened: false } : {});
  return false;
}

function clearFeedback() {
  digits.removeAttribute("aria-invalid");
  feedback.textContent = "";
}

function rejectEntry(message) {
  digits.setAttribute("aria-invalid", "true");
  feedback.textContent = message;
  digits.focus();
  digits.select();
}

digits.oninput = clearFeedback;
document.getElementById("close-puzzle").onclick = () => dialog.close();
dialog.onclick = event => {
  if (event.target === dialog) dialog.close();
};

async function hashAnswer(answer) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(answer));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

function bindPuzzle(frame, puzzle, onSolved) {
  const submit = form.querySelector('[type="submit"]');
  form.reset();
  document.getElementById("instruction").textContent = puzzle.instruction;
  solve.onclick = () => {
    if (frame.parentElement?.getAttribute("aria-busy") !== "false") return;
    clearFeedback();
    dialog.showModal();
    if (matchMedia("(pointer: fine)").matches) digits.focus();
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const answer = digits.value.trim();
    if (!/^[0-9]{3}$/.test(answer)) {
      rejectEntry("Enter exactly three digits.");
      return;
    }
    submit.disabled = true;
    try {
      const hash = await hashAnswer(answer);
      if (!dialog.open || !frame.isConnected || digits.value.trim() !== answer) return;
      if (hash !== puzzle.answerHash) {
        rejectEntry("Something’s off. Check the three gold squares from top to bottom.");
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
          grid.animate({ filter: ["none", "brightness(0.5)", "none"] }, 480);
          frame.animate({ filter: ["none", "brightness(0.45)", "none"] }, 600);
        }
        return;
      }
      saveProgress({ gateHash: hash, gateOpened: false });
      form.reset();
      dialog.close();
      solve.hidden = true;
      onSolved();
    } catch (error) {
      console.error(error);
      feedback.textContent = "The gate needs a secure connection. Open this page over HTTPS or localhost.";
    } finally {
      submit.disabled = false;
    }
  };
}

export async function prepareGate(frame, image, cave, onSolved) {
  const puzzle = await loadPuzzle();
  const painting = document.createElement("div");
  painting.className = "painting";
  const doorway = document.createElement("div");
  doorway.className = "doorway";
  const view = new Image();
  view.alt = "";
  view.src = new URL(cave.artwork, new URL("../", import.meta.url)).href;
  doorway.append(view);
  painting.append(image, doorway);
  frame.append(painting);

  const solved = matchesPuzzle(puzzle);
  if (solved && getProgress().gateOpened) {
    image.alt = "Golden light spills through the open gate.";
    frame.classList.add("unlocked");
    return;
  }

  const slab = document.createElement("div");
  slab.className = "slab";
  slab.style.backgroundImage = 'url("' + image.src + '")';
  doorway.append(slab);
  if (solved) {
    frame.classList.add("ready-to-open");
    return;
  }

  grid.src = new URL(puzzle.image, new URL("../", import.meta.url)).href;
  grid.alt = puzzle.alt;
  await grid.decode();
  const button = document.createElement("button");
  button.className = "inlay";
  button.setAttribute("aria-label", "Enlarge the Sudoku and enter the three digits");
  button.setAttribute("aria-haspopup", "dialog");
  const thumbnail = new Image();
  thumbnail.src = grid.src;
  thumbnail.alt = "";
  button.append(thumbnail);
  button.onclick = () => solve.click();
  slab.append(button);
  bindPuzzle(frame, puzzle, () => {
    button.hidden = true;
    frame.classList.add("ready-to-open");
    onSolved();
  });
  return button;
}

export async function openGate(frame, reducedMotion) {
  const slab = frame.querySelector(".slab");
  slab.inert = true;
  frame.classList.remove("ready-to-open");
  frame.classList.add("unlocked");
  if (!reducedMotion.matches) {
    const lift = slab.animate(
      { transform: ["translateY(0)", "translateY(-102%)"] },
      { delay: 1250, duration: 1550, easing: "cubic-bezier(.52,.02,.28,1)", fill: "forwards" }
    );
    await lift.finished;
  }
  slab.remove();
}

