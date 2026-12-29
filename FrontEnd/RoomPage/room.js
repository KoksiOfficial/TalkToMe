const icons = {
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l4 3V7L7 10H4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>',
  unmute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l4 3V7L7 10H4z"/><path d="M16 9.5a4 4 0 0 1 0 5"/><path d="M18.5 7.5a7 7 0 0 1 0 9"/></svg>',
  cameraOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="12" height="10"/><path d="M15 10l6-3v10l-6-3z"/></svg>',
  cameraOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="12" height="10"/><path d="M15 10l6-3v10l-6-3z"/><path d="M4 4l16 16"/></svg>',
  micOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="10"/><path d="M6 11a6 6 0 0 0 12 0"/><path d="M12 17v4M9 21h6"/></svg>',
  micOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="10"/><path d="M6 11a6 6 0 0 0 12 0"/><path d="M12 17v4M9 21h6"/><path d="M4 4l16 16"/></svg>',
  shareOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="12"/><path d="M8 21h8M12 17v4"/><path d="M12 8v5M9.5 10.5L12 8l2.5 2.5"/></svg>',
  shareOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="12"/><path d="M8 21h8M12 17v4"/><path d="M4 4l16 16"/></svg>',
  attach: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12.5l6.5-6.5a3 3 0 0 1 4.2 4.2L10 19a4.5 4.5 0 0 1-6.4-6.4L13 3.3"/></svg>'
};

const users = [
  { id: "you", name: "Kovalchuk", selfMuted: false, camera: false, mic: true, share: false, mutedByYou: false, broadcasting: false, you: true },
  { id: "mira", name: "Mira", selfMuted: false, camera: true, mic: true, share: true, mutedByYou: false, broadcasting: true },
  { id: "ren", name: "Ren", selfMuted: true, camera: false, mic: false, share: false, mutedByYou: false, broadcasting: false },
  { id: "ash", name: "Ash", selfMuted: false, camera: true, mic: true, share: false, mutedByYou: true, broadcasting: false }
];

const mediaByUser = {
  you: { state: "new", ice: "new", path: "direct", out: "0.0 MB", inn: "0.0 MB", ping: "—", jitter: "—", loss: "—", brOut: "—", brIn: "—", fpsOut: "—", fpsIn: "—", resOut: "—", resIn: "—", freezeCount: "0", freezeMs: "0 ms", conceal: "0" },
  mira: { state: "connected", ice: "completed", path: "direct", out: "18.6 MB", inn: "42.1 MB", ping: "62 ms", jitter: "11 ms", loss: "0.8%", brOut: "420 kbps", brIn: "980 kbps", fpsOut: "24 fps", fpsIn: "28 fps", resOut: "640×360", resIn: "1280×720", freezeCount: "2", freezeMs: "740 ms", conceal: "5" },
  ren: { state: "disconnected", ice: "disconnected", path: "relay", out: "2.1 MB", inn: "1.4 MB", ping: "148 ms", jitter: "31 ms", loss: "4.8%", brOut: "48 kbps", brIn: "32 kbps", fpsOut: "0 fps", fpsIn: "0 fps", resOut: "—", resIn: "—", freezeCount: "6", freezeMs: "1820 ms", conceal: "14" },
  ash: { state: "connected", ice: "connected", path: "direct", out: "9.0 MB", inn: "11.7 MB", ping: "61 ms", jitter: "11 ms", loss: "1.1%", brOut: "380 kbps", brIn: "510 kbps", fpsOut: "24 fps", fpsIn: "24 fps", resOut: "854×480", resIn: "854×480", freezeCount: "0", freezeMs: "0 ms", conceal: "1" }
};

const settingsOptions = [
  "Mute / Unmute",
  "Toggle microphone",
  "Toggle camera",
  "Toggle Broadcast",
  "Change background",
  "Leave the room"
];

const backgrounds = ["#000000", "#05070b", "#071018"];

const main = document.getElementById("main");
const infoPanel = document.getElementById("info-panel");
const userList = document.getElementById("user-list");
const userMenu = document.getElementById("user-menu");
const userMenuAction = document.getElementById("user-menu-action");
const userMenuBroadcast = document.getElementById("user-menu-broadcast");
const userMenuCamera = document.getElementById("user-menu-camera");
const menuAnchor = document.getElementById("menu-anchor");
const cameraDialog = document.getElementById("camera-dialog");
const broadcastDialog = document.getElementById("broadcast-dialog");
const settingsDialog = document.getElementById("settings-dialog");
const leaveDialog = document.getElementById("leave-dialog");
const settingsInput = document.getElementById("settings-input");
const settingsList = document.getElementById("settings-list");
const broadcastToggle = document.getElementById("broadcast-toggle");
const fileInput = document.getElementById("file-input");
const tabUsers = document.getElementById("tab-users");
const tabDashboard = document.getElementById("tab-dashboard");
const usersPanel = document.getElementById("users-panel");
const dashboardPanel = document.getElementById("dashboard-panel");
const tablist = document.querySelector(".tabs");

let selectedUserId = "mira";
let menuUserId = null;
let watchingUserId = null;
let watchingKind = null;
let settingsIndex = 0;
let backgroundIndex = 0;
let outgoingMuted = true;

document.getElementById("attach-file").innerHTML = icons.attach;

if (!("focusGroup" in HTMLElement.prototype)) {
  tablist.setAttribute("role", "tablist");
  tabUsers.setAttribute("role", "tab");
  tabDashboard.setAttribute("role", "tab");
  tablist.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = event.key === "ArrowRight" ? tabDashboard : tabUsers;
    next.focus();
    setInfoTab(next === tabUsers ? "users" : "dashboard");
  });
}

if (!("focusGroup" in HTMLElement.prototype)) {
  const group = userMenu.querySelector("[focusgroup]");
  group.setAttribute("role", "menu");
  userMenuAction.setAttribute("role", "menuitem");
}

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

bindDialogActionArrows(cameraDialog);
bindDialogActionArrows(broadcastDialog);
bindDialogActionArrows(leaveDialog);

function you() {
  return users.find((user) => user.you);
}

function findUser(id) {
  return users.find((user) => user.id === id);
}

function slot(html, className, title) {
  return `<span class="icon-slot${className}" title="${title}">${html}</span>`;
}

function mutePresentation(user) {
  if (user.mutedByYou) {
    return { icon: icons.mute, className: " is-muted-by-you", title: "Muted by you" };
  }
  if (user.selfMuted) {
    return { icon: icons.mute, className: " is-self-muted", title: "Muted" };
  }
  return { icon: icons.unmute, className: "", title: "Unmuted" };
}

function slotMarkup(user) {
  const mute = mutePresentation(user);
  return [
    slot(mute.icon, mute.className, mute.title),
    slot(user.camera ? icons.cameraOn : icons.cameraOff, user.camera ? "" : " is-off", user.camera ? "Camera on" : "Camera off"),
    slot(user.mic ? icons.micOn : icons.micOff, user.mic ? "" : " is-off", user.mic ? "Microphone on" : "Microphone off"),
    slot(user.share ? icons.shareOn : icons.shareOff, user.share ? "" : " is-off", user.share ? "Screen sharing on" : "Screen sharing off")
  ].join("");
}

function renderUsers() {
  userList.replaceChildren();
  document.getElementById("user-count").textContent = users.length + " users in the room";
  for (const user of users) {
    const item = document.createElement("li");
    const row = document.createElement(user.you ? "div" : "button");
    if (!user.you) row.type = "button";
    row.className = "user-row" + (user.you ? " is-you" : user.id === selectedUserId ? " is-selected" : "");
    row.dataset.userId = user.id;
    row.innerHTML = `<span class="user-name">${user.name}${user.you ? " (you)" : ""}</span>${user.you ? "" : `<span class="icon-row">${slotMarkup(user)}</span>`}`;
    if (!user.you) {
      row.addEventListener("click", () => selectUser(user));
      row.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        openUserMenu(event, user, row);
      });
    }
    item.append(row);
    userList.append(item);
  }
  renderSelfControls();
  renderDashboard();
}

function setIconButton(button, html, className, title) {
  button.innerHTML = html;
  button.className = "icon-btn" + className;
  button.setAttribute("aria-label", title);
}

function renderSelfControls() {
  const self = you();
  setIconButton(
    document.getElementById("self-mute"),
    self.selfMuted ? icons.mute : icons.unmute,
    self.selfMuted ? " is-self-muted" : "",
    self.selfMuted ? "Unmute" : "Mute"
  );
  setIconButton(
    document.getElementById("self-camera"),
    self.camera ? icons.cameraOn : icons.cameraOff,
    self.camera ? "" : " is-off",
    self.camera ? "Turn camera off" : "Turn camera on"
  );
  setIconButton(
    document.getElementById("self-mic"),
    self.mic ? icons.micOn : icons.micOff,
    self.mic ? "" : " is-off",
    self.mic ? "Turn microphone off" : "Turn microphone on"
  );
  broadcastToggle.textContent = self.broadcasting ? "Stop broadcast" : "Start broadcast";
  broadcastToggle.classList.toggle("is-live", self.broadcasting);
}

function renderDashboard() {
  const user = findUser(selectedUserId) || users[1];
  const media = mediaByUser[user.id];
  document.getElementById("media-title").textContent = "Media (WebRTC, to " + user.name + ")";
  document.getElementById("media-state").textContent = media.state;
  document.getElementById("media-ice").textContent = media.ice;
  document.getElementById("media-path").textContent = media.path;
  document.getElementById("media-out").textContent = media.out;
  document.getElementById("media-in").textContent = media.inn;
  document.getElementById("media-ping").textContent = media.ping;
  document.getElementById("media-jitter").textContent = media.jitter;
  document.getElementById("media-loss").textContent = media.loss;
  document.getElementById("media-br-out").textContent = media.brOut;
  document.getElementById("media-br-in").textContent = media.brIn;
  document.getElementById("media-fps-out").textContent = media.fpsOut;
  document.getElementById("media-fps-in").textContent = media.fpsIn;
  document.getElementById("media-res-out").textContent = media.resOut;
  document.getElementById("media-res-in").textContent = media.resIn;
  document.getElementById("media-freeze-count").textContent = media.freezeCount;
  document.getElementById("media-freeze-ms").textContent = media.freezeMs;
  document.getElementById("media-conceal").textContent = media.conceal;
}

function hideIncoming() {
  document.getElementById("feed-in-broadcast").hidden = true;
  document.getElementById("feed-in-camera").hidden = true;
  watchingUserId = null;
  watchingKind = null;
}

function watchBroadcast(user) {
  hideIncoming();
  watchingUserId = user.id;
  watchingKind = "broadcast";
  document.getElementById("feed-in-broadcast").hidden = false;
  document.getElementById("in-broadcast-label").textContent = user.name + " · broadcast";
  refreshVideo();
}

function watchCamera(user) {
  hideIncoming();
  watchingUserId = user.id;
  watchingKind = "camera";
  document.getElementById("feed-in-camera").hidden = false;
  document.getElementById("in-camera-label").textContent = user.name + " · camera";
  refreshVideo();
}

function leaveIncoming() {
  hideIncoming();
  refreshVideo();
}

const pipPositions = {
  "feed-out-broadcast": null,
  "feed-out-camera": null
};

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
  const saved = pipPositions[feed.id];
  if (!saved) {
    feed.classList.remove("is-moved");
    feed.style.left = "";
    feed.style.top = "";
    feed.style.right = "";
    feed.style.bottom = "";
    return;
  }
  const next = clampPip(feed, saved.left, saved.top);
  pipPositions[feed.id] = next;
  feed.classList.add("is-moved");
  feed.style.left = next.left + "px";
  feed.style.top = next.top + "px";
  feed.style.right = "auto";
  feed.style.bottom = "auto";
}

function movePip(feed, left, top) {
  const next = clampPip(feed, left, top);
  pipPositions[feed.id] = next;
  feed.classList.add("is-moved");
  feed.style.left = next.left + "px";
  feed.style.top = next.top + "px";
  feed.style.right = "auto";
  feed.style.bottom = "auto";
}

function refreshVideo() {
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
  outCamera.classList.toggle("is-pip-raised", outCamera.classList.contains("is-pip") && outBroadcast.classList.contains("is-pip") && !pipPositions["feed-out-camera"]);
  applyPipPosition(outBroadcast);
  applyPipPosition(outCamera);
}

function selectUser(user) {
  if (user.you) return;
  selectedUserId = user.id;
  renderUsers();
}

function placeUserMenu(row, clickY) {
  const gap = 8;
  const rowBox = row.getBoundingClientRect();
  userMenu.classList.add("is-placed");
  userMenu.style.position = "fixed";
  userMenu.style.margin = "0";
  userMenu.style.inset = "auto";
  const width = userMenu.offsetWidth || 132;
  const height = userMenu.offsetHeight || 40;
  let left = rowBox.right + gap;
  let top = clickY;
  if (left + width > window.innerWidth - gap) left = Math.max(gap, rowBox.left - width - gap);
  if (top + height > window.innerHeight - gap) top = Math.max(gap, window.innerHeight - height - gap);
  userMenu.style.left = left + "px";
  userMenu.style.top = top + "px";
}

function openUserMenu(event, user, row) {
  menuUserId = user.id;
  const unmute = user.mutedByYou;
  userMenuAction.textContent = unmute ? "Unmute" : "Mute";
  userMenuAction.classList.toggle("is-unmute", unmute);
  userMenuAction.classList.toggle("is-mute", !unmute);
  const watchingBroadcast = watchingKind === "broadcast" && watchingUserId === user.id;
  const watchingCamera = watchingKind === "camera" && watchingUserId === user.id;
  userMenuBroadcast.hidden = !user.broadcasting;
  userMenuBroadcast.textContent = watchingBroadcast ? "Leave Broadcast" : "Watch Broadcast";
  userMenuCamera.hidden = !user.camera;
  userMenuCamera.textContent = watchingCamera ? "Leave Camera" : "Watch Camera";
  menuAnchor.style.left = event.clientX + "px";
  menuAnchor.style.top = event.clientY + "px";
  if (typeof userMenu.showPopover === "function") {
    userMenu.showPopover({ source: menuAnchor });
  } else {
    userMenu.classList.add("is-open");
  }
  placeUserMenu(row, event.clientY);
  userMenuAction.focus();
}

function closeUserMenu() {
  if (typeof userMenu.hidePopover === "function") {
    try {
      if (userMenu.matches(":popover-open")) userMenu.hidePopover();
    } catch {
      userMenu.hidePopover();
    }
  }
  userMenu.classList.remove("is-open");
  menuUserId = null;
}

function setInfoTab(tab) {
  const usersTab = tab === "users";
  tabUsers.setAttribute("aria-selected", usersTab ? "true" : "false");
  tabDashboard.setAttribute("aria-selected", usersTab ? "false" : "true");
  tabUsers.toggleAttribute("focusgroupstart", usersTab);
  tabDashboard.toggleAttribute("focusgroupstart", !usersTab);
  usersPanel.hidden = usersTab ? false : "until-found";
  dashboardPanel.hidden = usersTab ? "until-found" : false;
  infoPanel.classList.toggle("show-dashboard", !usersTab);
}

function visibleSettings() {
  const query = settingsInput.value.trim().toLowerCase();
  return settingsOptions.filter((option) => option.toLowerCase().includes(query));
}

function renderSettings() {
  const options = visibleSettings();
  if (settingsIndex >= options.length) settingsIndex = Math.max(0, options.length - 1);
  settingsList.replaceChildren();
  options.forEach((option, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option;
    if (index === settingsIndex) button.classList.add("is-active");
    button.addEventListener("click", () => runSetting(option));
    item.append(button);
    settingsList.append(item);
  });
}

function openSettings() {
  settingsInput.value = "";
  settingsIndex = 0;
  renderSettings();
  settingsDialog.showModal();
  settingsInput.focus();
}

function closeSettings() {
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
  backgroundIndex = (backgroundIndex + 1) % backgrounds.length;
  document.body.style.background = backgrounds[backgroundIndex];
}

function leaveRoom() {
  leaveDialog.showModal();
}

function confirmLeaveRoom() {
  window.location.href = "../entry.html";
}

function runSetting(option) {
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

tabUsers.addEventListener("click", () => setInfoTab("users"));
tabDashboard.addEventListener("click", () => setInfoTab("dashboard"));
usersPanel.addEventListener("beforematch", () => setInfoTab("users"));
dashboardPanel.addEventListener("beforematch", () => setInfoTab("dashboard"));
document.getElementById("exit-room").addEventListener("click", leaveRoom);
document.getElementById("self-mute").addEventListener("click", toggleSelfMute);
document.getElementById("self-mic").addEventListener("click", toggleMic);
document.getElementById("self-camera").addEventListener("click", requestCamera);
broadcastToggle.addEventListener("click", requestBroadcast);
document.getElementById("open-settings").addEventListener("click", openSettings);

document.getElementById("leave-in-broadcast").addEventListener("click", leaveIncoming);
document.getElementById("leave-in-camera").addEventListener("click", leaveIncoming);
document.getElementById("out-broadcast-volume").addEventListener("click", (event) => {
  outgoingMuted = !outgoingMuted;
  event.currentTarget.textContent = outgoingMuted ? "Unmute" : "Mute";
});

function isFeedExtended(feed) {
  return document.fullscreenElement === feed || feed.classList.contains("is-extended");
}

function syncExtendButtons() {
  for (const button of document.querySelectorAll("[data-extend]")) {
    const feed = document.getElementById(button.dataset.extend);
    button.textContent = isFeedExtended(feed) ? "Restore" : "Extend";
  }
}

async function restoreFeed(feed) {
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

document.getElementById("video-stage").addEventListener("click", (event) => {
  const button = event.target.closest("[data-extend]");
  if (!button) return;
  toggleExtend(document.getElementById(button.dataset.extend));
});

document.addEventListener("fullscreenchange", syncExtendButtons);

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
document.getElementById("in-broadcast-volume").addEventListener("input", (event) => {
  event.target.setAttribute("aria-valuetext", event.target.value + "%");
});

document.getElementById("attach-file").addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  const name = fileInput.files[0] ? fileInput.files[0].name : "";
  const input = document.getElementById("chat-text");
  if (name && input.value.trim() === "") input.value = name;
});

userMenuAction.addEventListener("click", () => {
  const user = findUser(menuUserId);
  if (user && !user.you) {
    user.mutedByYou = !user.mutedByYou;
    renderUsers();
  }
  closeUserMenu();
});

userMenuBroadcast.addEventListener("click", () => {
  const user = findUser(menuUserId);
  if (user && user.broadcasting) {
    if (watchingKind === "broadcast" && watchingUserId === user.id) leaveIncoming();
    else watchBroadcast(user);
  }
  closeUserMenu();
});

userMenuCamera.addEventListener("click", () => {
  const user = findUser(menuUserId);
  if (user && user.camera) {
    if (watchingKind === "camera" && watchingUserId === user.id) leaveIncoming();
    else watchCamera(user);
  }
  closeUserMenu();
});

document.addEventListener("click", (event) => {
  if (!userMenu.contains(event.target) && userMenu.classList.contains("is-open")) closeUserMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "p") {
    event.preventDefault();
    if (settingsDialog.open) closeSettings();
    else openSettings();
    return;
  }
  if (!settingsDialog.open) {
    if (event.key === "Escape") {
      closeUserMenu();
      const extended = document.querySelector(".feed.is-extended");
      if (extended) restoreFeed(extended);
    }
    return;
  }
  const options = visibleSettings();
  if (event.key === "ArrowDown") {
    event.preventDefault();
    settingsIndex = Math.min(options.length - 1, settingsIndex + 1);
    renderSettings();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    settingsIndex = Math.max(0, settingsIndex - 1);
    renderSettings();
  } else if (event.key === "Enter") {
    if (event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (options[settingsIndex]) runSetting(options[settingsIndex]);
  }
});

settingsInput.addEventListener("input", () => {
  settingsIndex = 0;
  renderSettings();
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

leaveDialog.addEventListener("close", () => {
  if (leaveDialog.returnValue === "confirm") confirmLeaveRoom();
  leaveDialog.returnValue = "";
});

bindClosedByFallback(cameraDialog);
bindClosedByFallback(broadcastDialog);
bindClosedByFallback(settingsDialog);
bindClosedByFallback(leaveDialog);

const layoutStatus = document.getElementById("layout-status");
const splitInfo = document.getElementById("split-info");
const splitChat = document.getElementById("split-chat");

function announceLayout(text) {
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

bindSplitter(splitInfo, (clientX) => {
  const mainBox = main.getBoundingClientRect();
  setInfoWidth(clientX - mainBox.left - 10);
}, "Info section resized");

bindSplitter(splitChat, (clientX) => {
  const mainBox = main.getBoundingClientRect();
  setChatWidth(mainBox.right - 10 - clientX);
}, "Chat section resized");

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

bindPipDrag(document.getElementById("feed-out-broadcast"));
bindPipDrag(document.getElementById("feed-out-camera"));

new ResizeObserver(() => {
  applyPipPosition(document.getElementById("feed-out-broadcast"));
  applyPipPosition(document.getElementById("feed-out-camera"));
}).observe(document.getElementById("video-stage"));

renderUsers();
renderSettings();
refreshVideo();
setInfoTab("users");
syncExtendButtons();
