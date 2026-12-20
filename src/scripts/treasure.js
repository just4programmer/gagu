import { resetId, saveProgress } from "./progress.js";

const site = new URL("../", import.meta.url);
const parcelArt = new URL("assets/gifts/parcel.webp", site);
const anchors = [
  [20, 46.4], [87, 43.4], [20, 33.7], [87, 32.1],
  [20, 58.2], [87, 53.9], [29.5, 64.5], [77.5, 66.1]
];

const collection = document.querySelector(".collection");
const toggle = document.getElementById("collection-toggle");
const count = document.getElementById("collection-count");
const collected = document.getElementById("collected");
const status = document.getElementById("treasure-status");
const note = document.getElementById("gift-note");
const shelf = document.getElementById("gift-shelf");
const wideCollection = matchMedia("(min-width: 64rem)");
let catalogRequest;
let found = new Set();

function syncCollection(gifts, discoveredId) {
  const saved = saveProgress(current => ({
    gifts: gifts.filter(gift => gift.id === discoveredId || current.gifts.includes(gift.id)).map(gift => gift.id)
  }));
  found = new Set(saved.gifts);
}

function resetCollectionFocus() {
  toggle.setAttribute("aria-expanded", "false");
  collected.hidden = true;
}

toggle.onclick = () => {
  if (toggle.getAttribute("aria-disabled") === "true") return;
  collected.hidden = !collected.hidden;
  toggle.setAttribute("aria-expanded", String(!collected.hidden));
  if (!collected.hidden) collected.querySelector("button")?.focus();
};
wideCollection.addEventListener("change", () => {
  if (!wideCollection.matches && !collected.hidden) {
    if (collected.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    resetCollectionFocus();
  }
});
document.querySelector(".collection").addEventListener("keydown", event => {
  if (event.key === "Escape" && !collected.hidden) {
    resetCollectionFocus();
    toggle.focus();
  }
});

function hasText(text) {
  return typeof text === "string" && Boolean(text.trim());
}

function validImage(image) {
  if (image === undefined) return true;
  if (!hasText(image?.src) || !hasText(image.alt)) return false;
  const url = new URL(image.src, site);
  return url.origin === site.origin && url.pathname.startsWith(site.pathname);
}

function validLink(link) {
  return hasText(link?.label) && hasText(link.url) && new URL(link.url).protocol === "https:"
    && validImage(link.image);
}

async function fetchCatalog() {
  const response = await fetch(new URL("content/gifts.json", site));
  if (!response.ok) throw new Error("Gift catalog request failed");
  const catalog = await response.json();
  if (!Array.isArray(catalog.gifts) || !catalog.gifts.length || !validLink(catalog.finalGift)) {
    throw new Error("Missing gifts or final link");
  }
  const ids = new Set();
  for (const gift of catalog.gifts) {
    if (!gift || typeof gift.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gift.id) || ids.has(gift.id)
      || !hasText(gift.title) || !hasText(gift.message) || !validImage(gift.image)
      || !Array.isArray(gift.options) || !gift.options.every(validLink)) {
      throw new Error("Invalid gift catalog entry");
    }
    ids.add(gift.id);
  }
  return catalog;
}

function loadCatalog() {
  catalogRequest ??= fetchCatalog().catch(error => {
    catalogRequest = undefined;
    throw error;
  });
  return catalogRequest;
}

function parcelImage() {
  const image = new Image();
  image.alt = "";
  image.src = parcelArt.href;
  return image;
}

function giftImage({ src, alt }) {
  const image = new Image();
  image.alt = alt;
  image.src = new URL(src, site).href;
  return image;
}

function parcelButton(gift, onSelect, showTitle = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-haspopup", "dialog");
  button.append(parcelImage());
  if (showTitle) button.append(gift.title);
  else button.setAttribute("aria-label", "Read the note on a wrapped parcel");
  button.onclick = () => onSelect(button);
  return button;
}

function showNote(gift, onClose) {
  const heading = document.getElementById("gift-title");
  const picture = document.getElementById("gift-image");
  const options = document.getElementById("gift-options");
  heading.textContent = gift.title;
  document.getElementById("gift-message").textContent = gift.message;
  picture.hidden = !gift.image;
  if (gift.image) {
    picture.src = new URL(gift.image.src, site).href;
    picture.alt = gift.image.alt;
  } else {
    picture.removeAttribute("src");
  }
  options.replaceChildren(...gift.options.map(option => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = option.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", option.label + " (opens in a new tab)");
    if (option.image) link.append(giftImage(option.image));
    link.append(option.label);
    item.append(link);
    return item;
  }));
  options.hidden = gift.options.length === 0;
  note.onclose = onClose ?? null;
  note.showModal();
  note.scrollTop = 0;
}

function closeOnBackdrop(dialog) {
  let start;
  dialog.onpointerdown = event => {
    start = event.target === dialog && event.button === 0 ? event : null;
  };
  dialog.onpointerup = event => {
    if (start?.pointerId === event.pointerId && event.target === dialog
      && Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) < 8) {
      dialog.close();
    }
    start = null;
  };
  dialog.onpointercancel = () => { start = null; };
}

closeOnBackdrop(note);
closeOnBackdrop(shelf);
document.getElementById("fold-gift").onclick = () => note.close();
document.getElementById("leave-shelf").onclick = () => shelf.close();

function renderCollection(gifts) {
  const matched = gifts.filter(gift => found.has(gift.id));
  count.textContent = matched.length + " / " + gifts.length;
  toggle.setAttribute("aria-disabled", String(!matched.length));
  collected.replaceChildren(...matched.map(gift => {
    const item = document.createElement("li");
    const button = parcelButton(gift, () => showNote(gift), true);
    button.dataset.gift = gift.id;
    item.append(button);
    return item;
  }));
  if (!matched.length) resetCollectionFocus();
  return matched.length;
}

function flyToCollection(source, target, sprite) {
  const to = target.getBoundingClientRect();
  Object.assign(sprite.style, {
    left: source.left + "px", top: source.top + "px",
    width: source.width + "px", height: source.height + "px"
  });
  document.body.append(sprite);
  const x = to.x + (to.width - source.width) / 2 - source.left;
  const y = to.y + (to.height - source.height) / 2 - source.top;
  sprite.animate([
    { transform: "translate(0, 0) scale(1)" },
    { transform: "translate(" + x + "px, " + y + "px) scale(.27)", opacity: 0.2 }
  ], { duration: 560, easing: "cubic-bezier(.35,.02,.2,1)" }).finished.then(() => sprite.remove());
}

function putOnShelf(button, x, y) {
  button.classList.add("parcel");
  button.style.left = x + "%";
  button.style.top = y + "%";
}

function centerOn(view, object, smooth = false) {
  const bounds = view.getBoundingClientRect();
  const target = object.getBoundingClientRect();
  view.scrollBy({
    left: target.left + target.width / 2 - bounds.left - bounds.width / 2,
    behavior: smooth ? "smooth" : "instant"
  });
}

export async function prepareTreasure(frame, image, reducedMotion, onReveal) {
  const { gifts, finalGift } = await loadCatalog();
  syncCollection(gifts);
  const view = document.createElement("div");
  view.className = "cave-view";
  view.setAttribute("role", "group");
  view.setAttribute("aria-label", "Treasure room shelves");
  const painting = document.createElement("div");
  painting.className = "cave-painting";
  painting.append(image);
  view.append(painting);
  frame.append(view);

  const panButtons = [-1, 1].map(direction => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pan-cave";
    button.dataset.direction = direction < 0 ? "left" : "right";
    button.setAttribute("aria-label", direction < 0 ? "Pan to the left shelves" : "Pan to the right shelves");
    button.textContent = direction < 0 ? "‹" : "›";
    button.onclick = () => view.scrollBy({
      left: direction * view.clientWidth * 0.76,
      behavior: reducedMotion.matches ? "instant" : "smooth"
    });
    frame.append(button);
    return button;
  });
  frame.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (view.scrollWidth <= view.clientWidth + 2) return;
    event.stopPropagation();
    event.preventDefault();
    panButtons[event.key === "ArrowLeft" ? 0 : 1].click();
  });

  const parcels = new Map();
  const overflow = [[], []];
  const shelfButtons = [];
  let final;

  function showFinal(animate) {
    const link = document.createElement("a");
    link.className = "last-parcel";
    link.href = finalGift.url;
    link.setAttribute("aria-label", finalGift.label);
    const label = document.createElement("span");
    label.textContent = finalGift.label;
    link.append(parcelImage(), label);
    putOnShelf(link, 55.7, 49.3);
    link.onclick = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      saveProgress({ sceneId: "cave" });
      try {
        history.replaceState({ ...history.state, returnToTreasure: true, treasureResetId: resetId }, "");
      } catch {
        // Continue to the gift if browser history is unavailable.
      }
    };
    painting.append(link);
    final = link;
    frame.classList.add("all-found");
    if (animate) frame.classList.add("reveal-gift");
    return link;
  }

  function collect(gift, source) {
    if (found.has(gift.id)) return;
    const origin = source.getBoundingClientRect();
    syncCollection(gifts, gift.id);
    for (const [id, button] of parcels) button.hidden = found.has(id);
    shelfButtons.forEach((button, side) => {
      button.hidden = overflow[side].every(entry => found.has(entry.id));
    });

    const total = renderCollection(gifts);
    collection.hidden = false;
    if (wideCollection.matches && total === 1 && gifts.length > 1) {
      collected.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
    }
    const destination = collected.hidden ? toggle : collected.querySelector('[data-gift="' + gift.id + '"]');
    if (!reducedMotion.matches && origin.width && destination) {
      const sprite = parcelImage();
      sprite.className = "flying-parcel";
      sprite.setAttribute("aria-hidden", "true");
      flyToCollection(origin, destination, sprite);
    }

    if (total === gifts.length) {
      const link = showFinal(!reducedMotion.matches);
      centerOn(view, link, !reducedMotion.matches);
      link.focus({ preventScroll: true });
      status.textContent = gift.title + " collected. The last gift is on the pedestal.";
      onReveal();
    } else {
      destination?.focus({ preventScroll: true });
      status.textContent = gift.title + " collected. " + total + " of " + gifts.length + " parcels found.";
    }
  }

  gifts.forEach((gift, index) => {
    if (index >= anchors.length) {
      overflow[index % 2].push(gift);
      return;
    }
    const button = parcelButton(gift, source => showNote(gift, () => collect(gift, source)));
    button.hidden = found.has(gift.id);
    putOnShelf(button, ...anchors[index]);
    painting.append(button);
    parcels.set(gift.id, button);
  });

  overflow.forEach((entries, side) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "extra-shelf";
    button.textContent = "More parcels";
    button.setAttribute("aria-label", "Look closer at the " + (side ? "right" : "left") + " shelves");
    button.setAttribute("aria-haspopup", "dialog");
    button.hidden = entries.every(gift => found.has(gift.id));
    putOnShelf(button, side ? 94.3 : 10, side ? 70 : 77);
    button.onclick = () => {
      document.getElementById("shelf-title").textContent = side ? "The right shelves" : "The left shelves";
      document.getElementById("shelf-parcels").replaceChildren(
        ...entries.filter(gift => !found.has(gift.id)).map(gift => {
          const item = document.createElement("li");
          const parcel = parcelButton(gift, () => {
            shelf.close();
            showNote(gift, () => collect(gift, button));
          });
          item.append(parcel);
          return item;
        })
      );
      shelf.showModal();
    };
    painting.append(button);
    shelfButtons.push(button);
  });

  const complete = gifts.every(gift => found.has(gift.id));
  if (complete) showFinal(false);

  function updatePan() {
    const remaining = view.scrollWidth - view.clientWidth;
    view.tabIndex = remaining > 2 ? 0 : -1;
    for (const button of panButtons) button.hidden = remaining <= 2;
    panButtons[0].setAttribute("aria-disabled", String(view.scrollLeft <= 2));
    panButtons[1].setAttribute("aria-disabled", String(view.scrollLeft >= remaining - 2));
  }
  view.addEventListener("scroll", updatePan, { passive: true });

  return {
    complete,
    enter() {
      renderCollection(gifts);
      collection.hidden = false;
      updatePan();
      const first = painting.querySelector(".parcel:not([hidden])");
      if (first) centerOn(view, first);
      const observer = new ResizeObserver(() => {
        updatePan();
        if (final) centerOn(view, final);
      });
      observer.observe(view);
      return () => {
        observer.disconnect();
        collection.hidden = true;
      };
    }
  };
}
