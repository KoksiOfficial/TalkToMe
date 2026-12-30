import { backgrounds, settingsOptions, state, you } from "./data.js";
import { renderUsers } from "./users.js";
import { refreshVideo } from "./video.js";

const cameraDialog = document.getElementById("camera-dialog");
const broadcastDialog = document.getElementById("broadcast-dialog");
export const settingsDialog = document.getElementById("settings-dialog");
const leaveDialog = document.getElementById("leave-dialog");
const settingsInput = document.getElementById("settings-input");
const settingsList = document.getElementById("settings-list");
const broadcastToggle = document.getElementById("broadcast-toggle");

function bindDialogActionArrows(dialog) {
  const actions = dialog.querySelector(".dialog-actions");
  actions.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    const buttons = [...actions.querySelectorAll("button")];
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    buttons[(index + delta + buttons.length) % buttons.length].focus();
  });
}

export function visibleSettings() {
  const query = settingsInput.value.trim().toLowerCase();
  return settingsOptions.filter((option) => option.toLowerCase().includes(query));
}

export function renderSettings() {
  const options = visibleSettings();
  if (state.settingsIndex >= options.length) state.settingsIndex = Math.max(0, options.length - 1);
  settingsList.replaceChildren();
  options.forEach((option, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option;
    if (index === state.settingsIndex) button.classList.add("is-active");
    button.addEventListener("click", () => runSetting(option));
    item.append(button);
    settingsList.append(item);
  });
}

export function openSettings() {
  settingsInput.value = "";
  state.settingsIndex = 0;
  renderSettings();
  settingsDialog.showModal();
  settingsInput.focus();
}

export function closeSettings() {
  if (settingsDialog.open) settingsDialog.close();
}

function toggleSelfMute() {
  const self = you();
  self.selfMuted = !self.selfMuted;
  if (self.selfMuted) self.mic = false;
  renderUsers();
}

function toggleMic() {
  const self = you();
  self.mic = !self.mic;
  if (self.mic) self.selfMuted = false;
  renderUsers();
}

function requestCamera() {
  const self = you();
  if (self.camera) {
    self.camera = false;
    document.getElementById("feed-out-camera").hidden = true;
    refreshVideo();
    renderUsers();
  } else {
    cameraDialog.showModal();
  }
}

function stopBroadcast() {
  const self = you();
  self.broadcasting = false;
  self.share = false;
  document.getElementById("feed-out-broadcast").hidden = true;
  refreshVideo();
  renderUsers();
}

function requestBroadcast() {
  if (you().broadcasting) stopBroadcast();
  else broadcastDialog.showModal();
}

function changeBackground() {
  state.backgroundIndex = (state.backgroundIndex + 1) % backgrounds.length;
  document.body.style.background = backgrounds[state.backgroundIndex];
}

export function leaveRoom() {
  leaveDialog.showModal();
}

function confirmLeaveRoom() {
  window.location.href = "../entry.html";
}

export function runSetting(option) {
  closeSettings();
  if (option === "Mute / Unmute") toggleSelfMute();
  else if (option === "Toggle microphone") toggleMic();
  else if (option === "Toggle camera") requestCamera();
  else if (option === "Toggle Broadcast") requestBroadcast();
  else if (option === "Change background") changeBackground();
  else if (option === "Leave the room") leaveRoom();
}

function bindClosedByFallback(dialog) {
  if ("closedBy" in HTMLDialogElement.prototype) return;
  const outside = (event) => {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener("pointerdown", (event) => {
    pressedOutside = outside(event);
  });
  dialog.addEventListener("pointerup", (event) => {
    if (pressedOutside && outside(event)) dialog.close();
  });
}

export function bindDialogs() {
  bindDialogActionArrows(cameraDialog);
  bindDialogActionArrows(broadcastDialog);
  bindDialogActionArrows(leaveDialog);

  document.getElementById("exit-room").addEventListener("click", leaveRoom);
  document.getElementById("self-mute").addEventListener("click", toggleSelfMute);
  document.getElementById("self-mic").addEventListener("click", toggleMic);
  document.getElementById("self-camera").addEventListener("click", requestCamera);
  broadcastToggle.addEventListener("click", requestBroadcast);
  document.getElementById("open-settings").addEventListener("click", openSettings);

  cameraDialog.addEventListener("close", () => {
    if (cameraDialog.returnValue === "confirm") {
      you().camera = true;
      document.getElementById("feed-out-camera").hidden = false;
      refreshVideo();
      renderUsers();
    }
    cameraDialog.returnValue = "";
  });

  broadcastDialog.addEventListener("close", () => {
    if (broadcastDialog.returnValue === "confirm") {
      const self = you();
      self.broadcasting = true;
      self.share = true;
      document.getElementById("feed-out-broadcast").hidden = false;
      refreshVideo();
      renderUsers();
    }
    broadcastDialog.returnValue = "";
  });

  document.getElementById("camera-bitrate").addEventListener("input", (event) => {
    const value = event.target.value + " kbps";
    document.getElementById("camera-bitrate-value").textContent = value;
    event.target.setAttribute("aria-valuetext", value);
  });
  document.getElementById("broadcast-bitrate").addEventListener("input", (event) => {
    const value = event.target.value + " kbps";
    document.getElementById("broadcast-bitrate-value").textContent = value;
    event.target.setAttribute("aria-valuetext", value);
  });

  settingsInput.addEventListener("input", () => {
    state.settingsIndex = 0;
    renderSettings();
  });

  leaveDialog.addEventListener("close", () => {
    if (leaveDialog.returnValue === "confirm") confirmLeaveRoom();
    leaveDialog.returnValue = "";
  });

  bindClosedByFallback(cameraDialog);
  bindClosedByFallback(broadcastDialog);
  bindClosedByFallback(settingsDialog);
  bindClosedByFallback(leaveDialog);
}
