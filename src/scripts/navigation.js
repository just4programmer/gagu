import { getProgress, saveProgress } from "./progress.js";

const dialog = document.getElementById("navigation");
const form = document.getElementById("route");
const field = document.getElementById("coordinates");
const feedback = document.getElementById("route-feedback");
const hint = document.getElementById("route-hint");
const clue = document.getElementById("route-clue");

function validPoint(latitude, longitude) {
  return Number.isFinite(latitude) && Math.abs(latitude) <= 90
    && Number.isFinite(longitude) && Math.abs(longitude) <= 180;
}

export async function loadNavigation() {
  const response = await fetch(new URL("../content/navigation.json", import.meta.url), { cache: "no-cache" });
  if (!response.ok) throw new Error("Navigation request failed: " + response.status);
  const config = await response.json();
  const { latitude, longitude } = config.destination ?? {};
  if (!validPoint(latitude, longitude)
    || !Number.isFinite(config.toleranceMeters) || config.toleranceMeters <= 0
    || !Array.isArray(config.hints) || !config.hints.every(text => typeof text === "string" && text.trim())
    || new URL(config.mapsUrl).protocol !== "https:") {
    throw new Error("Incomplete navigation settings");
  }

  // A content checksum invalidates old unlocks when the point or radius changes.
  const settings = [latitude, longitude, config.toleranceMeters].join(",");
  let checksum = 0;
  for (const character of settings) {
    checksum = (Math.imul(checksum, 31) + character.charCodeAt(0)) >>> 0;
  }
  config.id = checksum.toString(36);
  return config;
}

function parsePoint(value) {
  const text = value.replaceAll("−", "-");
  // Don't mistake minutes and seconds for a second decimal coordinate.
  if (/°\s*\d+(?:\.\d+)?\s*['′]/.test(text)) return null;
  const numbers = text.match(/[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:\s*°?\s*[NSEW]\b)?/gi);
  if (!numbers || numbers.length < 2) return null;
  const [latitude, longitude] = numbers.slice(0, 2).map(part => {
    const degrees = Number.parseFloat(part);
    return /[SW]$/i.test(part) ? -Math.abs(degrees) : degrees;
  });
  return validPoint(latitude, longitude) ? { latitude, longitude } : null;
}

function distanceMeters(from, to) {
  // Haversine distance on a sphere with Earth's mean radius in metres.
  const radians = Math.PI / 180;
  const dLat = (to.latitude - from.latitude) * radians;
  const dLon = (to.longitude - from.longitude) * radians;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(from.latitude * radians)
    * Math.cos(to.latitude * radians) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(a)));
}

function distanceHint(distance, tolerance) {
  if (distance <= tolerance + 1000) return "So close, babe! Zoom in and try a nearby spot.";
  if (distance <= 10000) return "You’re getting warm. Try another spot nearby.";
  if (distance <= 100000) return "Still a little far away. Think about why I’d go there.";
  if (distance <= 1000000) return "That’s a bit of a detour. Want another guess?";
  return "Babe, where are you taking us? 😂 Try somewhere else.";
}

function clearFeedback() {
  field.removeAttribute("aria-invalid");
  feedback.textContent = "";
}

field.oninput = clearFeedback;
document.getElementById("close-route").onclick = () => dialog.close();
dialog.onclick = event => {
  if (event.target === dialog) dialog.close();
};

export function prepareCabin(frame, image, config, onUnlock) {
  const painting = document.createElement("div");
  painting.className = "painting";
  painting.append(image, document.getElementById("cabin-objects").content.cloneNode(true));
  frame.append(painting);
  const laptop = painting.querySelector(".laptop");
  const course = painting.querySelector(".course");

  function revealRoute() {
    laptop.hidden = true;
    course.removeAttribute("hidden");
  }

  if (getProgress().routeId === config.id) {
    revealRoute();
    return;
  }

  function showHint(count) {
    clue.textContent = config.hints[count - 1] ?? "";
    hint.hidden = count >= config.hints.length;
    hint.textContent = count ? "Another hint?" : "Need a hint?";
  }

  form.reset();
  clearFeedback();
  document.getElementById("open-maps").href = config.mapsUrl;
  showHint(Math.min(getProgress().routeHints, config.hints.length));
  hint.onclick = () => {
    const count = Math.min(getProgress().routeHints + 1, config.hints.length);
    saveProgress({ routeHints: count });
    showHint(count);
    clue.scrollIntoView({ block: "nearest" });
  };

  laptop.onclick = () => {
    if (frame.parentElement?.getAttribute("aria-busy") !== "false") return;
    document.getElementById("finish").click();
    dialog.showModal();
    if (matchMedia("(pointer: fine)").matches) field.focus();
  };

  form.onsubmit = event => {
    event.preventDefault();
    const point = parsePoint(field.value);
    const distance = point && distanceMeters(point, config.destination);
    if (!point || distance > config.toleranceMeters) {
      feedback.textContent = point ? distanceHint(distance, config.toleranceMeters)
        : "Try pasting both coordinates again, latitude first.";
      field.setAttribute("aria-invalid", "true");
      field.focus();
      field.select();
      return;
    }

    saveProgress({ routeId: config.id });
    form.reset();
    dialog.close();
    revealRoute();
    onUnlock();
  };
  return laptop;
}
