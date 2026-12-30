import { icons } from "./data.js";
import { announceLayout } from "./layout.js";

const fileInput = document.getElementById("file-input");
const backgroundInput = document.getElementById("background-input");
const chatMessages = document.getElementById("chat-messages");

const allowedBackgroundTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);
const allowedBackgroundExt = /\.(jpe?g|png|webp|gif|avif)$/i;
const backgroundDbName = "talktome";
const backgroundStoreName = "backgrounds";
const backgroundKey = "chat";

let chatBackgroundUrl = "";

function openBackgroundDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(backgroundDbName, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(backgroundStoreName);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readStoredBackground() {
  const db = await openBackgroundDb();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(backgroundStoreName, "readonly").objectStore(backgroundStoreName).get(backgroundKey);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

async function writeStoredBackground(blob) {
  const db = await openBackgroundDb();
  try {
    await new Promise((resolve, reject) => {
      const request = db.transaction(backgroundStoreName, "readwrite").objectStore(backgroundStoreName).put(blob, backgroundKey);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

async function requestPersistentStorage() {
  if (!navigator.storage || !navigator.storage.persist) return;
  await navigator.storage.persist();
}

function applyChatBackground(blob) {
  if (chatBackgroundUrl) URL.revokeObjectURL(chatBackgroundUrl);
  chatBackgroundUrl = URL.createObjectURL(blob);
  chatMessages.style.backgroundImage = "url(\"" + chatBackgroundUrl + "\")";
}

function detectImageType(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) return "image/png";
  if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38 && (bytes[4] === 0x37 || bytes[4] === 0x39) && bytes[5] === 0x61) return "image/gif";
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return "image/webp";
  if (bytes.length >= 12 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (brand === "avif" || brand === "avis" || brand === "mif1") return "image/avif";
  }
  return "";
}

async function validateBackgroundFile(file) {
  if (!file) return "Choose an image file.";
  if (file.type && !allowedBackgroundTypes.has(file.type)) return "Use a JPEG, PNG, WebP, GIF, or AVIF image.";
  if (file.name && !allowedBackgroundExt.test(file.name)) return "Use a JPEG, PNG, WebP, GIF, or AVIF image.";
  const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const detected = detectImageType(header);
  if (!detected || !allowedBackgroundTypes.has(detected)) return "Use a JPEG, PNG, WebP, GIF, or AVIF image.";
  try {
    const bitmap = await createImageBitmap(file);
    bitmap.close();
  } catch {
    return "That file is not a readable image.";
  }
  return "";
}

export function changeBackground() {
  backgroundInput.value = "";
  backgroundInput.click();
}

async function saveChatBackground(file) {
  const error = await validateBackgroundFile(file);
  if (error) {
    announceLayout(error);
    return;
  }
  try {
    await writeStoredBackground(file);
    await requestPersistentStorage();
    applyChatBackground(file);
    announceLayout("Chat background updated");
  } catch {
    announceLayout("Could not save the chat background.");
  }
}

export async function restoreChatBackground() {
  try {
    const stored = await readStoredBackground();
    if (!(stored instanceof Blob)) return;
    const error = await validateBackgroundFile(stored);
    if (error) return;
    applyChatBackground(stored);
  } catch {
    announceLayout("Could not load the saved chat background.");
  }
}

export function bindChat() {
  document.getElementById("attach-file").innerHTML = icons.attach;

  document.getElementById("attach-file").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", () => {
    const name = fileInput.files[0] ? fileInput.files[0].name : "";
    const input = document.getElementById("chat-text");
    if (name && input.value.trim() === "") input.value = name;
  });

  backgroundInput.addEventListener("change", () => {
    const file = backgroundInput.files[0];
    if (file) saveChatBackground(file);
  });

  document.getElementById("chat-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.getElementById("chat-text");
    const text = input.value.trim();
    if (!text) return;
    const now = new Date();
    const time = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    const message = document.createElement("article");
    message.className = "message is-own is-pending";
    const meta = document.createElement("div");
    meta.className = "message-meta";
    const name = document.createElement("span");
    name.textContent = "Kovalchuk";
    const stamp = document.createElement("time");
    stamp.textContent = time + " · not sent";
    meta.append(name, stamp);
    const body = document.createElement("p");
    body.className = "message-text";
    body.textContent = text;
    message.append(meta, body);
    document.getElementById("chat-messages").append(message);
    input.value = "";
    fileInput.value = "";
    document.getElementById("chat-messages").scrollTop = document.getElementById("chat-messages").scrollHeight;
    setTimeout(() => {
      message.classList.remove("is-pending");
      stamp.textContent = time + " · sent";
    }, 450);
  });
}
