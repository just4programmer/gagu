const dialog = document.getElementById("letter");
const reading = dialog.querySelector(".reading");
const article = dialog.querySelector("article");
const failure = dialog.querySelector(".letter-error");
const fold = dialog.querySelector(".fold");
let request;
let saveTimer;

// Only create the supported Markdown elements. Authored text never becomes HTML.
function renderLetter(source) {
  const blocks = source.trim().split(/\n\s*\n/);
  const paragraphs = blocks.map(block => {
    const heading = /^# +/.test(block);
    const element = document.createElement(heading ? "h2" : "p");
    const text = block.replace(/^# +/, "");
    for (const part of text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)) {
      if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
        const emphasis = document.createElement(part.startsWith("**") ? "strong" : "em");
        emphasis.textContent = part.replace(/^\*+|\*+$/g, "");
        element.append(emphasis);
      } else {
        element.append(part);
      }
    }
    return element;
  });
  article.replaceChildren(...paragraphs);
}

function updateFade() {
  reading.classList.toggle("more", reading.scrollTop + reading.clientHeight < reading.scrollHeight - 2);
}

function saveReadingPosition() {
  clearTimeout(saveTimer);
  if (dialog.open && article.childElementCount) {
    saveProgress({ letterPosition: reading.scrollTop });
  }
}

reading.addEventListener("scroll", () => {
  updateFade();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveReadingPosition, 180);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) saveReadingPosition();
});
window.addEventListener("pagehide", saveReadingPosition);
new ResizeObserver(updateFade).observe(reading);

async function loadLetter() {
  request = new AbortController();
  const { signal } = request;
  failure.hidden = true;
  fold.disabled = true;
  reading.focus();
  article.textContent = "Opening the letter…";
  try {
    const response = await fetch(new URL("../static/files/letter.md", import.meta.url), { signal, cache: "no-cache" });
    if (!response.ok) throw new Error("Letter request failed: " + response.status);
    const text = await response.text();
    if (!text.trim()) throw new Error("Empty letter");
    renderLetter(text);
    reading.scrollTop = getProgress().letterPosition;
    updateFade();
  } catch (error) {
    if (signal.aborted) return;
    console.error(error);
    article.replaceChildren();
    failure.hidden = false;
    failure.querySelector("button").focus();
  } finally {
    if (!signal.aborted) fold.disabled = false;
  }
}

function closeLetter() {
  clearTimeout(saveTimer);
  if (article.childElementCount) {
    saveProgress({ letterOpen: false, letterRead: true, letterPosition: reading.scrollTop });
  } else {
    saveProgress({ letterOpen: false });
  }
  request?.abort();
  dialog.close();
}

failure.querySelector("button").onclick = loadLetter;
fold.onclick = closeLetter;
dialog.oncancel = event => {
  event.preventDefault();
  closeLetter();
};

// A drag out of the page, including a touch scroll, isn't a backdrop click.
let backdropStart;
dialog.onpointerdown = event => {
  backdropStart = event.target === dialog && event.button === 0 ? event : null;
};
dialog.onpointerup = event => {
  if (!backdropStart || event.target !== dialog || event.pointerId !== backdropStart.pointerId) return;
  const distance = Math.hypot(event.clientX - backdropStart.clientX, event.clientY - backdropStart.clientY);
  if (distance < 8) closeLetter();
};
dialog.onpointercancel = () => { backdropStart = null; };

export function openLetter(bottle, onRead) {
  if (dialog.open) return;
  const bounds = bottle.getBoundingClientRect();
  dialog.style.setProperty("--from-x", bounds.left + bounds.width / 2 - innerWidth / 2 + "px");
  dialog.style.setProperty("--from-y", bounds.top + bounds.height / 2 - innerHeight / 2 + "px");
  dialog.showModal();
  saveProgress({ letterOpen: true });
  dialog.onclose = () => {
    if (article.childElementCount) onRead();
  };
  if (article.childElementCount) {
    reading.scrollTop = getProgress().letterPosition;
    updateFade();
  } else {
    loadLetter();
  }
}
import { getProgress, saveProgress } from "./progress.js";

