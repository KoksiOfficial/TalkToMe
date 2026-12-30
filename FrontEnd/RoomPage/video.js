import { state } from "./data.js";
import { announceLayout } from "./layout.js";

const main = document.getElementById("main");

function hideIncoming() {
  document.getElementById("feed-in-broadcast").hidden = true;
  document.getElementById("feed-in-camera").hidden = true;
  state.watchingUserId = null;
  state.watchingKind = null;
}

export function watchBroadcast(user) {
  hideIncoming();
  state.watchingUserId = user.id;
  state.watchingKind = "broadcast";
  document.getElementById("feed-in-broadcast").hidden = false;
  document.getElementById("in-broadcast-label").textContent = user.name + " · broadcast";
  refreshVideo();
}

export function watchCamera(user) {
  hideIncoming();
  state.watchingUserId = user.id;
  state.watchingKind = "camera";
  document.getElementById("feed-in-camera").hidden = false;
  document.getElementById("in-camera-label").textContent = user.name + " · camera";
  refreshVideo();
}

export function leaveIncoming() {
  hideIncoming();
  refreshVideo();
}

function videoStageBox() {
  return document.getElementById("video-stage").getBoundingClientRect();
}

function clampPip(feed, left, top) {
  const stage = videoStageBox();
  const maxLeft = Math.max(0, stage.width - feed.offsetWidth);
  const maxTop = Math.max(0, stage.height - feed.offsetHeight);
  return {
    left: Math.max(0, Math.min(left, maxLeft)),
    top: Math.max(0, Math.min(top, maxTop))
  };
}

function applyPipPosition(feed) {
  const screen = feed.querySelector(".feed-screen");
  const pip = feed.classList.contains("is-pip");
  if (screen) {
    screen.disabled = !pip;
    screen.setAttribute("aria-label", pip
      ? "Move " + feed.querySelector(".video-label").textContent + ". Use arrow keys."
      : feed.querySelector(".video-label").textContent);
  }
  if (!pip) {
    feed.classList.remove("is-moved");
    feed.style.left = "";
    feed.style.top = "";
    feed.style.right = "";
    feed.style.bottom = "";
    return;
  }
  const saved = state.pipPositions[feed.id];
  if (!saved) {
    feed.classList.remove("is-moved");
    feed.style.left = "";
    feed.style.top = "";
    feed.style.right = "";
    feed.style.bottom = "";
    return;
  }
  const next = clampPip(feed, saved.left, saved.top);
  state.pipPositions[feed.id] = next;
  feed.classList.add("is-moved");
  feed.style.left = next.left + "px";
  feed.style.top = next.top + "px";
  feed.style.right = "auto";
  feed.style.bottom = "auto";
}

function movePip(feed, left, top) {
  const next = clampPip(feed, left, top);
  state.pipPositions[feed.id] = next;
  feed.classList.add("is-moved");
  feed.style.left = next.left + "px";
  feed.style.top = next.top + "px";
  feed.style.right = "auto";
  feed.style.bottom = "auto";
}

export function refreshVideo() {
  const inBroadcast = document.getElementById("feed-in-broadcast");
  const inCamera = document.getElementById("feed-in-camera");
  const outBroadcast = document.getElementById("feed-out-broadcast");
  const outCamera = document.getElementById("feed-out-camera");
  const hasIncoming = !inBroadcast.hidden || !inCamera.hidden;
  const hasOutgoing = !outBroadcast.hidden || !outCamera.hidden;
  main.classList.toggle("has-video", hasIncoming || hasOutgoing);
  outBroadcast.classList.toggle("is-pip", hasIncoming && !outBroadcast.hidden);
  outCamera.classList.toggle("is-pip", (hasIncoming || !outBroadcast.hidden) && !outCamera.hidden);
  outBroadcast.classList.remove("is-pip-raised");
  outCamera.classList.toggle("is-pip-raised", outCamera.classList.contains("is-pip") && outBroadcast.classList.contains("is-pip") && !state.pipPositions["feed-out-camera"]);
  applyPipPosition(outBroadcast);
  applyPipPosition(outCamera);
}

export function isFeedExtended(feed) {
  return document.fullscreenElement === feed || feed.classList.contains("is-extended");
}

export function syncExtendButtons() {
  for (const button of document.querySelectorAll("[data-extend]")) {
    const feed = document.getElementById(button.dataset.extend);
    button.textContent = isFeedExtended(feed) ? "Restore" : "Extend";
  }
}

export async function restoreFeed(feed) {
  if (document.fullscreenElement === feed && document.exitFullscreen) {
    await document.exitFullscreen();
  }
  feed.classList.remove("is-extended");
  syncExtendButtons();
}

async function toggleExtend(feed) {
  if (isFeedExtended(feed)) {
    await restoreFeed(feed);
    return;
  }
  try {
    if (!feed.requestFullscreen) throw new Error("fullscreen unavailable");
    await feed.requestFullscreen();
  } catch {
    feed.classList.add("is-extended");
  }
  syncExtendButtons();
}

function bindPipDrag(feed) {
  const handle = feed.querySelector(".feed-screen");
  let offsetX = 0;
  let offsetY = 0;

  function currentOffset() {
    const stage = videoStageBox();
    const box = feed.getBoundingClientRect();
    return { left: box.left - stage.left, top: box.top - stage.top };
  }

  handle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !feed.classList.contains("is-pip") || isFeedExtended(feed)) return;
    const box = feed.getBoundingClientRect();
    offsetX = event.clientX - box.left;
    offsetY = event.clientY - box.top;
    handle.setPointerCapture(event.pointerId);
  });

  handle.addEventListener("pointermove", (event) => {
    if (!handle.hasPointerCapture(event.pointerId)) return;
    handle.classList.add("is-dragging");
    const stage = videoStageBox();
    movePip(feed, event.clientX - stage.left - offsetX, event.clientY - stage.top - offsetY);
  });

  handle.addEventListener("lostpointercapture", () => {
    handle.classList.remove("is-dragging");
    if (feed.classList.contains("is-pip")) {
      announceLayout(feed.querySelector(".video-label").textContent + " moved");
    }
  });

  handle.addEventListener("keydown", (event) => {
    if (!feed.classList.contains("is-pip") || isFeedExtended(feed)) return;
    const step = 16;
    const keys = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step]
    };
    const delta = keys[event.key];
    if (!delta) return;
    event.preventDefault();
    const current = currentOffset();
    movePip(feed, current.left + delta[0], current.top + delta[1]);
    announceLayout(feed.querySelector(".video-label").textContent + " moved");
  });
}

export function bindVideo() {
  document.getElementById("leave-in-broadcast").addEventListener("click", leaveIncoming);
  document.getElementById("leave-in-camera").addEventListener("click", leaveIncoming);
  document.getElementById("out-broadcast-volume").addEventListener("click", (event) => {
    state.outgoingMuted = !state.outgoingMuted;
    event.currentTarget.textContent = state.outgoingMuted ? "Unmute" : "Mute";
  });
  document.getElementById("in-broadcast-volume").addEventListener("input", (event) => {
    event.target.setAttribute("aria-valuetext", event.target.value + "%");
  });

  document.getElementById("video-stage").addEventListener("click", (event) => {
    const button = event.target.closest("[data-extend]");
    if (!button) return;
    toggleExtend(document.getElementById(button.dataset.extend));
  });

  document.addEventListener("fullscreenchange", syncExtendButtons);

  bindPipDrag(document.getElementById("feed-out-broadcast"));
  bindPipDrag(document.getElementById("feed-out-camera"));

  new ResizeObserver(() => {
    applyPipPosition(document.getElementById("feed-out-broadcast"));
    applyPipPosition(document.getElementById("feed-out-camera"));
  }).observe(document.getElementById("video-stage"));
}
