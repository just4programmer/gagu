import { bytes, verifyKey, deriveKey } from "./access-key.js";
import { rememberedKey } from "./remember.js";

const cover = document.getElementById("cover");
const adventure = document.getElementById("adventure");
const form = document.getElementById("access");
const password = document.getElementById("password");
const remember = document.getElementById("remember");
const submit = form.querySelector("button");
const message = document.getElementById("access-message");
let settings;
let proof;

function busy(text) {
  password.disabled = remember.disabled = submit.disabled = true;
  message.textContent = text;
}

function promptForPassword(text = "") {
  password.disabled = remember.disabled = submit.disabled = false;
  message.textContent = text;
  if (text || matchMedia("(pointer: fine)").matches) password.focus();
}

function unavailable() {
  busy("Couldn’t open the treasure. Check your connection and try again.");
  submit.textContent = "Try again";
  submit.disabled = false;
  form.onsubmit = event => {
    event.preventDefault();
    location.reload();
  };
}

async function unlock(key) {
  try {
    await verifyKey(key, proof);
  } catch {
    return false;
  }
  busy("Opening your treasure…");
  if (remember.checked) await rememberedKey("save", key).catch(() => {});
  document.body.append(adventure.content);
  adventure.remove();
  await import("./game.js");
  cover.remove();
  return true;
}

password.oninput = () => {
  password.removeAttribute("aria-invalid");
  message.textContent = "";
};
form.onsubmit = async event => {
  event.preventDefault();
  if (submit.disabled) return;
  busy("Checking…");
  try {
    const pending = deriveKey(password.value, settings);
    password.value = "";
    if (!await unlock(await pending)) {
      password.setAttribute("aria-invalid", "true");
      promptForPassword("That password didn’t match. Try again.");
    }
  } catch {
    unavailable();
  }
};

async function start() {
  if (!crypto.subtle) {
    busy("Please open this link over HTTPS or on localhost.");
    return;
  }
  const response = await fetch(new URL("../content/access.json", import.meta.url), { cache: "no-store" });
  if (!response.ok) throw new Error("Missing access settings");
  settings = await response.json();
  proof = bytes(settings.proof);
  if (proof.length !== 28) throw new Error("Invalid access settings");
  const key = await rememberedKey("read").catch(() => null);
  if (key && await unlock(key)) return;
  promptForPassword();
}

start().catch(unavailable);
