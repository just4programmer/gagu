const sitePath = new URL("../../", import.meta.url).pathname;
const key = "lost-treasure:progress:v1:" + sitePath;
const legacyGate = "lost-treasure:gate:" + sitePath;
const legacyGifts = "lost-treasure:gifts:v1:" + sitePath;
const resetKey = "lost-treasure:reset:" + sitePath;
let canUseStorage = true;

function read(key) {
  if (!canUseStorage) return null;
  try {
    return localStorage.getItem(key);
  } catch {
    canUseStorage = false;
    return null;
  }
}

function parse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function stringList(values) {
  return Array.isArray(values) ? [...new Set(values.filter(value => typeof value === "string"))] : [];
}

function normalize(value) {
  return {
    sceneId: typeof value.sceneId === "string" ? value.sceneId : null,
    visited: stringList(value.visited),
    routeId: typeof value.routeId === "string" ? value.routeId : null,
    routeHints: Number.isSafeInteger(value.routeHints) && value.routeHints > 0 ? value.routeHints : 0,
    letterOpen: value.letterOpen === true,
    letterRead: value.letterRead === true,
    letterPosition: Number.isFinite(value.letterPosition) ? Math.max(0, value.letterPosition) : 0,
    mountainVisited: value.mountainVisited === true,
    gateHash: typeof value.gateHash === "string" && /^[a-f0-9]{64}$/.test(value.gateHash) ? value.gateHash : null,
    gateOpened: value.gateOpened === true,
    gifts: stringList(value.gifts)
  };
}

function readProgress() {
  const saved = parse(read(key));
  return saved && typeof saved === "object" && !Array.isArray(saved) ? normalize(saved) : null;
}

function importLegacyProgress() {
  const gateHash = read(legacyGate);
  const gifts = stringList(parse(read(legacyGifts)));
  const reachedGate = Boolean(gateHash || gifts.length);
  return normalize({ gateHash, gifts, letterRead: reachedGate, mountainVisited: reachedGate });
}

export const resetId = read(resetKey);
let progress = readProgress() ?? importLegacyProgress();

export function resetProgress() {
  progress = normalize({});
  try {
    for (const savedKey of [key, legacyGate, legacyGifts]) localStorage.removeItem(savedKey);
    // Tabs and history entries from the previous adventure can detect the reset.
    localStorage.setItem(resetKey, Date.now() + "-" + Math.random());
  } catch {
    canUseStorage = false;
  }
}

export function progressWasReset() {
  const currentReset = read(resetKey);
  return canUseStorage && currentReset !== resetId;
}

export function getProgress() {
  return progress;
}

export function saveProgress(update) {
  if (progressWasReset()) return readProgress() ?? normalize({});
  const current = readProgress() ?? progress;
  const changes = typeof update === "function" ? update(current) : update;
  progress = { ...current, ...changes };
  if (canUseStorage) {
    try {
      localStorage.setItem(key, JSON.stringify(progress));
      // Remove migrated records only after the new record is safely written.
      if (localStorage.getItem(legacyGate) !== null) localStorage.removeItem(legacyGate);
      if (localStorage.getItem(legacyGifts) !== null) localStorage.removeItem(legacyGifts);
    } catch {
      canUseStorage = false;
    }
  }
  return progress;
}
