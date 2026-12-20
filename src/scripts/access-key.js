const encoder = new TextEncoder();

export function bytes(base64) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(base64);
  const decoded = atob(base64);
  const data = new Uint8Array(decoded.length);
  for (let i = 0; i < decoded.length; i++) data[i] = decoded.charCodeAt(i);
  return data;
}

export async function deriveKey(password, settings) {
  const salt = bytes(settings.salt);
  if (settings.kdf !== "PBKDF2-SHA256" || salt.length !== 16 ||
      !Number.isSafeInteger(settings.iterations) || settings.iterations < 600000) {
    throw new Error("Invalid password settings");
  }
  const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: settings.iterations },
    material, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
  );
}

// The password check authenticates an empty message using the derived key.
export function verifyKey(key, proof) {
  return crypto.subtle.decrypt({
    name: "AES-GCM", iv: proof.subarray(0, 12), additionalData: encoder.encode("access")
  }, key, proof.subarray(12));
}
