import { animateWeather } from "./weather.js";
import { loadNavigation, prepareCabin } from "./navigation.js";
import { openLetter } from "./letter.js";
import { prepareBeach } from "./beach.js";
import { prepareGate, openGate, hasGateUnlock } from "./gate.js";
import { prepareTreasure } from "./treasure.js";
import { getProgress, progressWasReset, resetId, saveProgress } from "./progress.js";

const stage = document.getElementById("stage");
const story = document.getElementById("story");
const narration = document.getElementById("narration");
const announcement = document.getElementById("announcement");
const finish = document.getElementById("finish");
const previous = document.getElementById("previous");
const next = document.getElementById("next");
const nextLabel = document.getElementById("next-label");
const beachHint = document.getElementById("beach-hint");
const solve = document.getElementById("solve");
const error = document.getElementById("error");
const retry = document.getElementById("retry");
const fullscreen = document.getElementById("fullscreen");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let scenes = [];
let sceneIds;
let index = -1;
let changing = false;
let typingTimer;
let stopWeather;
let leaveTreasure;
let navigation;

const passageSuffixes = {
  afterLetterNarration: ":afterLetter",
  solvedNarration: ":solved",
  revealNarration: ":reveal"
};

function narrate(scene, passage = "narration") {
  clearTimeout(typingTimer);
  const paragraphs = scene[passage];
  const revision = scene.passageRevision ? ":v" + scene.passageRevision : "";
  const suffix = scene.id === "cabin" && passage === "unlockedNarration" ? ":route" : passageSuffixes[passage];
  const passageId = scene.id + (suffix ?? "") + revision;
  const completed = getProgress().visited.includes(passageId);
  next.disabled = true;
  announcement.textContent = paragraphs.join("\n\n");

  // The invisible suffix keeps the final line breaks while the ink appears.
  const lines = paragraphs.map(text => {
    const paragraph = document.createElement("p");
    const ink = document.createTextNode("");
    const rest = document.createElement("span");
    rest.textContent = text;
    paragraph.append(ink, rest);
    return { paragraph, ink, rest, text };
  });
  narration.replaceChildren(...lines.map(line => line.paragraph));

  function complete() {
    clearTimeout(typingTimer);
    for (const line of lines) line.paragraph.textContent = line.text;
    if (!completed) {
      saveProgress(current => ({ visited: [...new Set([...current.visited, passageId])] }));
    }
    next.disabled = next.hidden;
    if (document.activeElement === finish) {
      const object = stage.lastElementChild.querySelector(".last-parcel, button:not([hidden])");
      (object ?? (next.hidden ? previous : next)).focus({ preventScroll: true });
    }
    finish.hidden = true;
    finish.onclick = null;
  }

  if (completed || reducedMotion.matches) {
    complete();
    return;
  }

  finish.hidden = false;
  finish.onclick = complete;
  let paragraph = 0;
  let offset = 0;

  function type() {
    const { text, ink, rest } = lines[paragraph];
    const character = String.fromCodePoint(text.codePointAt(offset));
    offset += character.length;
    ink.appendData(character);
    rest.textContent = text.slice(offset);
    let delay = 35;
    if (/[.!?]/.test(character)) delay = 260;
    if (/[,;:]/.test(character)) delay = 115;
    if (offset === text.length) {
      paragraph++;
      if (paragraph === lines.length) return complete();
      offset = 0;
      delay = 440;
    }
    typingTimer = setTimeout(type, delay);
  }
  type();
}

function loadArt(scene) {
  const image = new Image();
  image.alt = scene.alt ?? "";
  image.src = new URL(scene.artwork, new URL("../", import.meta.url)).href;
  return image;
}

let upcoming;

function showMountainClue(scene) {
  beachHint.hidden = true;
  next.hidden = false;
  narrate(scene, "afterLetterNarration");
}

function addIslandObject(frame, image, scene) {
  // Keep the hit area in the same coordinate system as the uncropped painting.
  const painting = document.createElement("div");
  painting.className = "painting";
  painting.append(image);
  frame.append(painting);
  if (scene.id === "bottle") {
    return prepareBeach(painting, scene, beachHint, bottle => {
      if (changing) return;
      const firstReading = !getProgress().letterRead;
      if (firstReading && !finish.hidden) finish.click();
      openLetter(bottle, () => {
        if (firstReading && !frame.inert) {
          bottle.classList.remove("glint");
          showMountainClue(scene);
        }
      });
    });
  }

  const object = document.createElement("button");
  object.type = "button";
  object.className = scene.id;
  object.setAttribute("aria-label", "Follow the glowing star to the hidden entrance");
  object.onclick = () => {
    if (changing) return;
    if (!finish.hidden) finish.click();
    showScene(index + 1);
  };
  painting.append(object);
  return object;
}

async function showScene(target, restoreLetter = false) {
  if (changing || !scenes[target] || target === index) return;
  changing = true;
  error.hidden = true;
  stage.setAttribute("aria-busy", "true");
  const scene = scenes[target];
  try {
    const image = target === index + 1 && upcoming ? upcoming : loadArt(scene);
    upcoming = null;
    await image.decode();

    const oldFrame = stage.firstElementChild;
    const frame = document.createElement("div");
    frame.className = "frame";
    frame.dataset.scene = scene.id;
    let object;
    let treasure;
    const following = scenes[target + 1];
    if (scene.id === "cabin") {
      navigation ??= await loadNavigation();
      object = prepareCabin(frame, image, navigation, () => {
        next.hidden = false;
        narrate(scene, "unlockedNarration");
        (finish.hidden ? next : finish).focus({ preventScroll: true });
      });
    } else if (scene.id === "gate") {
      object = await prepareGate(frame, image, following, () => {
        next.hidden = false;
        narrate(scene, "solvedNarration");
        (finish.hidden ? next : finish).focus({ preventScroll: true });
      });
    } else if (scene.id === "bottle" || scene.id === "mountain") {
      object = addIslandObject(frame, image, scene);
    } else if (scene.id === "cave") {
      treasure = await prepareTreasure(frame, image, reducedMotion, () => {
        if (scene.revealNarration?.length) narrate(scene, "revealNarration");
      });
    } else {
      frame.append(image);
    }

    const focused = document.activeElement;
    const approaching = oldFrame?.dataset.scene === "mountain" && scene.id === "gate";
    const enteringCave = oldFrame?.dataset.scene === "gate" && scene.id === "cave";
    if (oldFrame) oldFrame.inert = true;
    if (enteringCave && oldFrame.querySelector(".slab")) {
      clearTimeout(typingTimer);
      story.classList.add("opening");
      await openGate(oldFrame, reducedMotion);
      story.classList.remove("opening");
    }
    if (approaching && !reducedMotion.matches) {
      const zoom = oldFrame.querySelector(".painting").animate(
        { scale: [1, 2.6], filter: ["brightness(1)", "brightness(0.22)"] },
        { duration: 850, easing: "ease-in", fill: "forwards" }
      );
      await zoom.finished;
    }
    stage.append(frame);
    stage.parentElement.dataset.scene = scene.id;
    stopWeather?.();
    stopWeather = animateWeather(frame, reducedMotion);
    leaveTreasure?.();
    leaveTreasure = treasure?.enter();
    if (!treasure && history.state?.returnToTreasure) {
      history.replaceState({ ...history.state, returnToTreasure: false }, "");
    }

    index = target;
    previous.hidden = index === 0;
    const locked = scene.id === "gate" && Boolean(object);
    const needsRoute = scene.id === "cabin" && Boolean(object);
    const progress = getProgress();
    const needsLetter = scene.id === "bottle" && !progress.letterRead;
    const needsMountain = scene.id === "mountain" && !progress.mountainVisited;
    beachHint.hidden = !needsLetter;
    if (!needsLetter) {
      beachHint.onclick = beachHint.onblur = beachHint.onkeydown = null;
    }
    solve.hidden = !locked;
    nextLabel.textContent = scene.nextLabel?.trim() || "Next";
    next.toggleAttribute("data-contextual-label", Boolean(scene.nextLabel?.trim()));
    next.hidden = !following || locked || needsRoute || needsLetter || needsMountain;
    story.hidden = false;
    if (scene.id === "bottle" && progress.letterRead) {
      showMountainClue(scene);
    } else if (scene.id === "gate" && !locked) {
      narrate(scene, frame.classList.contains("ready-to-open") ? "solvedNarration" : "unlockedNarration");
    } else if (scene.id === "cabin" && !needsRoute) {
      narrate(scene, scene.unlockedNarration ? "unlockedNarration" : "narration");
    } else if (treasure?.complete && scene.revealNarration?.length) {
      narrate(scene, "revealNarration");
    } else {
      narrate(scene);
    }
    if (focused.hidden || focused.disabled || oldFrame?.contains(focused)) {
      const target = object ?? (!finish.hidden ? finish : next.hidden ? previous : next);
      target.focus({ preventScroll: true });
    }
    saveProgress(current => ({
      sceneId: scene.id,
      visited: current.visited.filter(id => sceneIds.has(id.split(":")[0])),
      letterOpen: scene.id === "bottle" && current.letterOpen,
      mountainVisited: approaching || current.mountainVisited,
      gateOpened: enteringCave || current.gateOpened
    }));
    if (following) upcoming = loadArt(following);

    if (oldFrame && !reducedMotion.matches) {
      const arriving = oldFrame.dataset.scene === "cabin" && scene.id === "landfall";
      const fade = frame.animate({ opacity: [0, 1] }, {
        duration: arriving ? 1050 : 750,
        easing: "ease-in-out"
      });
      await fade.finished;
    }
    oldFrame?.remove();
  } catch (cause) {
    reportFailure(cause, () => showScene(target, restoreLetter));
  } finally {
    stage.setAttribute("aria-busy", "false");
    changing = false;
  }
  if (restoreLetter && scene.id === "bottle" && error.hidden && getProgress().letterOpen) {
    stage.lastElementChild.querySelector(".bottle").click();
  }
}

function reportFailure(cause, tryAgain) {
  console.error("Unable to load the story", cause);
  error.hidden = false;
  retry.onclick = tryAgain;
  retry.focus();
}

async function start() {
  error.hidden = true;
  try {
    const response = await fetch(new URL("../content/story.json", import.meta.url), { cache: "no-cache" });
    if (!response.ok) throw new Error("Story request failed: " + response.status);
    const data = await response.json();
    if (!data.scenes?.length) throw new Error("Missing story scenes");
    const validPassage = lines => Array.isArray(lines) && lines.length > 0
      && lines.every(text => typeof text === "string" && text.trim());
    for (const scene of data.scenes) {
      if (!scene.id || !scene.artwork || !validPassage(scene.narration)
        || (scene.nextLabel != null && typeof scene.nextLabel !== "string")
        || (scene.passageRevision != null && (!Number.isInteger(scene.passageRevision) || scene.passageRevision < 1))
        || (scene.id === "bottle" && (!validPassage(scene.afterLetterNarration)
          || !validPassage(scene.hints) || !validPassage(Object.values(scene.finds ?? {}))))
        || (scene.id === "cabin" && !validPassage(scene.unlockedNarration))
        || (scene.id === "gate" && (!validPassage(scene.solvedNarration) || !validPassage(scene.unlockedNarration)))
        || (scene.unlockedNarration != null && !validPassage(scene.unlockedNarration))
        || (scene.revealNarration != null && !validPassage(scene.revealNarration))) {
        throw new Error("Incomplete story entry: " + scene.id);
      }
    }
    scenes = data.scenes;
    sceneIds = new Set(scenes.map(scene => scene.id));
    const entrance = await resumeScene();
    await showScene(entrance, true);
  } catch (cause) {
    reportFailure(cause, start);
  }
}

async function resumeScene() {
  const saved = getProgress();
  const returningToTreasure = history.state?.returnToTreasure && (history.state.treasureResetId ?? null) === resetId;
  const requested = returningToTreasure ? "cave" : saved.sceneId;
  const target = scenes.findIndex(scene => scene.id === requested);
  if (target < 0) return 0;

  const cabin = scenes.findIndex(scene => scene.id === "cabin");
  if (cabin >= 0 && target > cabin) {
    navigation = await loadNavigation();
    if (saved.routeId !== navigation.id) return cabin;
  }
  const bottle = scenes.findIndex(scene => scene.id === "bottle");
  if (bottle >= 0 && target > bottle && !saved.letterRead) return bottle;
  const mountain = scenes.findIndex(scene => scene.id === "mountain");
  if (mountain >= 0 && target > mountain && !saved.mountainVisited) return mountain;
  const gate = scenes.findIndex(scene => scene.id === "gate");
  if (gate >= 0 && target > gate && !await hasGateUnlock()) return gate;
  return target;
}

function restartIfReset() {
  if (progressWasReset()) location.reload();
}

window.addEventListener("storage", restartIfReset);
window.addEventListener("pageshow", event => {
  if (event.persisted) restartIfReset();
});

previous.onclick = () => showScene(index - 1);
next.onclick = () => {
  if (!next.hidden) showScene(index + 1);
};
document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || !error.hidden || document.querySelector("dialog[open]")) return;
  if (event.key === "ArrowLeft") showScene(index - 1);
  if (event.key === "ArrowRight") next.click();
});

reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) {
    if (!finish.hidden) finish.click();
    for (const animation of stage.getAnimations({ subtree: true })) {
      if (animation.playState === "running" && animation.effect.getTiming().iterations !== Infinity) animation.finish();
    }
  }
});

if (document.fullscreenEnabled) {
  fullscreen.hidden = false;
  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      fullscreen.hidden = true;
    }
  };
  document.addEventListener("fullscreenchange", () => {
    fullscreen.setAttribute("aria-label", document.fullscreenElement ? "Exit fullscreen" : "Enter fullscreen");
  });
}

start();
