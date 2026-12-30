const main = document.getElementById("main");
const layoutStatus = document.getElementById("layout-status");
const splitInfo = document.getElementById("split-info");
const splitChat = document.getElementById("split-chat");

export function announceLayout(text) {
  layoutStatus.textContent = text;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function currentInfoWidth() {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--info")) || 392;
}

function currentChatWidth() {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--chat")) || 400;
}

function maxInfoWidth() {
  const available = main.clientWidth - 20 - 8 - (main.classList.contains("has-video") ? currentChatWidth() + 8 : 0) - 240;
  return Math.max(280, Math.min(640, available));
}

function maxChatWidth() {
  const available = main.clientWidth - 20 - 8 - currentInfoWidth() - (main.classList.contains("has-video") ? 8 + 240 : 0);
  return Math.max(280, Math.min(720, available));
}

function setInfoWidth(width) {
  const next = clamp(width, 280, maxInfoWidth());
  document.documentElement.style.setProperty("--info", next + "px");
  splitInfo.setAttribute("aria-valuenow", String(Math.round(next)));
}

function setChatWidth(width) {
  const next = clamp(width, 280, maxChatWidth());
  document.documentElement.style.setProperty("--chat", next + "px");
  splitChat.setAttribute("aria-valuenow", String(Math.round(next)));
}

function bindSplitter(handle, resizeFromPointer, announceText) {
  handle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    handle.setPointerCapture(event.pointerId);
    handle.classList.add("is-dragging");
  });
  handle.addEventListener("pointermove", (event) => {
    if (!handle.hasPointerCapture(event.pointerId)) return;
    resizeFromPointer(event.clientX);
  });
  handle.addEventListener("lostpointercapture", () => {
    handle.classList.remove("is-dragging");
    announceLayout(announceText);
  });
  handle.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 16 : -16;
    resizeFromPointer(handle.getBoundingClientRect().left + 4 + delta);
    announceLayout(announceText);
  });
}

export function bindLayout() {
  bindSplitter(splitInfo, (clientX) => {
    const mainBox = main.getBoundingClientRect();
    setInfoWidth(clientX - mainBox.left - 10);
  }, "Info section resized");

  bindSplitter(splitChat, (clientX) => {
    const mainBox = main.getBoundingClientRect();
    setChatWidth(mainBox.right - 10 - clientX);
  }, "Chat section resized");
}
