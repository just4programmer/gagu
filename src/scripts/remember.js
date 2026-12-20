// Store a non-extractable CryptoKey only when the player chooses to remember this browser.
const site = new URL("../../", import.meta.url).pathname;

export function rememberedKey(action, key) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("lost-treasure:access:" + site, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("access");
    request.onerror = request.onblocked = () => reject(new Error("Browser storage unavailable"));
    request.onsuccess = () => {
      const db = request.result;
      try {
        const tx = db.transaction("access", action === "read" ? "readonly" : "readwrite");
        const store = tx.objectStore("access");
        const result = action === "read" ? store.get("key")
          : action === "save" ? store.put(key, "key") : store.delete("key");
        tx.oncomplete = () => resolve(result.result);
        tx.onabort = () => reject(tx.error);
      } catch (error) {
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}
