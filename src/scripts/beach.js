export function prepareBeach(painting, scene, hint, onFind) {
  const frame = painting.parentElement;
  const reply = document.createElement("p");
  reply.className = "beach-reply";
  reply.setAttribute("role", "status");
  frame.append(reply);

  let active;
  let step = 0;
  const lastHint = scene.hints.length - 1;

  function dismiss() {
    if (active === hint) {
      hint.textContent = bottle.classList.contains("glint") ? "Show hint" : "Another hint?";
    }
    active?.classList.remove("examined");
    active = null;
    reply.textContent = "";
  }

  function showReply(button, text) {
    if (active === button && reply.textContent === text) return;
    dismiss();
    active = button;
    button.classList.add("examined");
    reply.textContent = text;
    // Position the caption in the visible frame, even when the painting is cropped.
    const bounds = frame.getBoundingClientRect();
    const item = button.getBoundingClientRect();
    const isHint = button === hint;
    reply.style.setProperty("--x", isHint ? "50%" : item.left + item.width / 2 - bounds.left + "px");
    reply.style.top = isHint ? "46%" : (item.top - bounds.top) / bounds.height * 100 + "%";
  }

  for (const [name, text] of Object.entries(scene.finds)) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "beach-find " + name;
    item.setAttribute("aria-label", "Inspect the " + name);
    item.onpointerenter = event => {
      if (event.pointerType !== "touch") showReply(item, text);
    };
    item.onpointerleave = event => {
      if (event.pointerType !== "touch" && active === item) dismiss();
    };
    item.onfocus = () => {
      if (item.matches(":focus-visible")) showReply(item, text);
    };
    item.onblur = () => {
      if (active === item) dismiss();
    };
    item.onclick = () => showReply(item, text);
    painting.append(item);
  }

  const bottle = document.createElement("button");
  bottle.type = "button";
  bottle.className = "bottle";
  bottle.setAttribute("aria-label", "Open the letter in the bottle");
  bottle.setAttribute("aria-haspopup", "dialog");
  const glass = new Image();
  glass.alt = "";
  glass.src = new URL("../assets/scenes/04b-bottle.webp", import.meta.url).href;
  bottle.append(glass);
  painting.append(bottle);

  hint.textContent = "Need a hint?";
  hint.onclick = () => {
    if (active === hint && bottle.classList.contains("glint")) {
      dismiss();
      return;
    }
    showReply(hint, scene.hints[step]);
    if (step === lastHint) {
      bottle.classList.add("glint");
      hint.textContent = "Hide hint";
    } else {
      step++;
      hint.textContent = "Another hint?";
    }
  };
  hint.onblur = () => {
    if (active === hint) dismiss();
  };
  frame.onpointerdown = dismiss;
  frame.onkeydown = hint.onkeydown = event => {
    if (event.key === "Escape") dismiss();
  };
  bottle.onclick = () => {
    dismiss();
    onFind(bottle);
  };

  // Enter the scene without automatically inspecting the first object.
  frame.tabIndex = -1;
  return frame;
}
