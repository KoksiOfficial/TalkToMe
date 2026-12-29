const icons = {
  mute: '<svg viewBox="0 0 24 24"><path d="M4 10v4h3l4 3V7L7 10H4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>',
  unmute: '<svg viewBox="0 0 24 24"><path d="M4 10v4h3l4 3V7L7 10H4z"/><path d="M16 9.5a4 4 0 0 1 0 5"/><path d="M18.5 7.5a7 7 0 0 1 0 9"/></svg>',
  cameraOn: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="12" height="10"/><path d="M15 10l6-3v10l-6-3z"/></svg>',
  cameraOff: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="12" height="10"/><path d="M15 10l6-3v10l-6-3z"/><path d="M4 4l16 16"/></svg>',
  micOn: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="10"/><path d="M6 11a6 6 0 0 0 12 0"/><path d="M12 17v4M9 21h6"/></svg>',
  micOff: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="10"/><path d="M6 11a6 6 0 0 0 12 0"/><path d="M12 17v4M9 21h6"/><path d="M4 4l16 16"/></svg>',
  shareOn: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="12"/><path d="M8 21h8M12 17v4"/><path d="M12 8v5M9.5 10.5L12 8l2.5 2.5"/></svg>',
  shareOff: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="12"/><path d="M8 21h8M12 17v4"/><path d="M4 4l16 16"/></svg>',
  attach: '<svg viewBox="0 0 24 24"><path d="M8 12.5l6.5-6.5a3 3 0 0 1 4.2 4.2L10 19a4.5 4.5 0 0 1-6.4-6.4L13 3.3"/></svg>'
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

const backgrounds = ["#05070b", "#0b1220", "#101418"];

const main = document.getElementById("main");
const infoPanel = document.getElementById("info-panel");
const userList = document.getElementById("user-list");
const userMenu = document.getElementById("user-menu");
const userMenuAction = document.getElementById("user-menu-action");
const cameraDialog = document.getElementById("camera-dialog");
const broadcastDialog = document.getElementById("broadcast-dialog");
const settingsWrap = document.getElementById("settings-wrap");
const settingsInput = document.getElementById("settings-input");
const settingsList = document.getElementById("settings-list");
const broadcastToggle = document.getElementById("broadcast-toggle");
const fileInput = document.getElementById("file-input");

let selectedUserId = "mira";
let menuUserId = null;
let settingsIndex = 0;
let backgroundIndex = 0;
let outgoingMuted = true;

document.getElementById("attach-file").innerHTML = icons.attach;

function you() {
  return users.find((user) => user.you);
}

function findUser(id) {
  return users.find((user) => user.id === id);
}

function slot(html, className, title) {
  return `<span class="icon-slot${className}" title="${title}">${html}</span>`;
}

function slotMarkup(user) {
  const muteClass = user.selfMuted ? " is-self-muted" : "";
  const muteTitle = user.selfMuted ? "Muted" : "Unmuted";
  const youMuteClass = user.mutedByYou ? " is-muted-by-you" : "";
  const parts = [
    slot(user.selfMuted ? icons.mute : icons.unmute, muteClass, muteTitle),
    slot(user.camera ? icons.cameraOn : icons.cameraOff, user.camera ? "" : " is-off", user.camera ? "Camera on" : "Camera off"),
    slot(user.mic ? icons.micOn : icons.micOff, user.mic ? "" : " is-off", user.mic ? "Microphone on" : "Microphone off"),
    slot(user.share ? icons.shareOn : icons.shareOff, user.share ? "" : " is-off", user.share ? "Screen sharing on" : "Screen sharing off")
  ];
  if (!user.you) {
    parts.push(slot(user.mutedByYou ? icons.mute : icons.unmute, youMuteClass, user.mutedByYou ? "Muted by you" : "Not muted by you"));
  }
  return parts.join("");
}

function renderUsers() {
  userList.innerHTML = "";
  document.getElementById("user-count").textContent = users.length + " users in the room";
  for (const user of users) {
    const item = document.createElement("li");
    const row = document.createElement("button");
    row.type = "button";
    row.className = "user-row" + (user.id === selectedUserId ? " is-selected" : "");
    row.dataset.userId = user.id;
    row.innerHTML = `<span class="user-name">${user.name}${user.you ? " (you)" : ""}</span><span class="icon-row">${slotMarkup(user)}</span>`;
    row.addEventListener("click", () => selectUser(user));
    row.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      if (user.you) return;
      openUserMenu(event, user);
    });
    item.append(row);
    userList.append(item);
  }
  renderSelfControls();
  renderDashboard();
}

function setIconButton(button, html, className, title) {
  button.innerHTML = html;
  button.className = "icon-btn" + className;
  button.title = title;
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
  outCamera.classList.toggle("is-pip-raised", outCamera.classList.contains("is-pip") && outBroadcast.classList.contains("is-pip"));
}

function selectUser(user) {
  selectedUserId = user.id;
  renderUsers();
  if (user.you) return;
  if (user.broadcasting) {
    hideIncoming();
    document.getElementById("feed-in-broadcast").hidden = false;
    document.getElementById("in-broadcast-label").textContent = user.name + " · broadcast";
    refreshVideo();
  } else if (user.camera) {
    hideIncoming();
    document.getElementById("feed-in-camera").hidden = false;
    document.getElementById("in-camera-label").textContent = user.name + " · camera";
    refreshVideo();
  }
}

function openUserMenu(event, user) {
  menuUserId = user.id;
  userMenuAction.textContent = user.mutedByYou ? "Unmute" : "Mute";
  userMenu.style.left = event.clientX + "px";
  userMenu.style.top = event.clientY + "px";
  userMenu.classList.add("is-open");
}

function closeUserMenu() {
  userMenu.classList.remove("is-open");
  menuUserId = null;
}

function setInfoTab(tab) {
  const usersTab = tab === "users";
  document.getElementById("tab-users").classList.toggle("is-active", usersTab);
  document.getElementById("tab-dashboard").classList.toggle("is-active", !usersTab);
  infoPanel.classList.toggle("show-dashboard", !usersTab);
}

function visibleSettings() {
  const query = settingsInput.value.trim().toLowerCase();
  return settingsOptions.filter((option) => option.toLowerCase().includes(query));
}

function renderSettings() {
  const options = visibleSettings();
  if (settingsIndex >= options.length) settingsIndex = Math.max(0, options.length - 1);
  settingsList.innerHTML = "";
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
  settingsWrap.classList.add("is-open");
  settingsInput.value = "";
  settingsIndex = 0;
  renderSettings();
  settingsInput.focus();
}

function closeSettings() {
  settingsWrap.classList.remove("is-open");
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

document.getElementById("tab-users").addEventListener("click", () => setInfoTab("users"));
document.getElementById("tab-dashboard").addEventListener("click", () => setInfoTab("dashboard"));
document.getElementById("exit-room").addEventListener("click", leaveRoom);
document.getElementById("self-mute").addEventListener("click", toggleSelfMute);
document.getElementById("self-mic").addEventListener("click", toggleMic);
document.getElementById("self-camera").addEventListener("click", requestCamera);
broadcastToggle.addEventListener("click", requestBroadcast);

document.getElementById("leave-in-broadcast").addEventListener("click", () => {
  hideIncoming();
  refreshVideo();
});
document.getElementById("leave-in-camera").addEventListener("click", () => {
  hideIncoming();
  refreshVideo();
});
document.getElementById("leave-out-broadcast").addEventListener("click", stopBroadcast);
document.getElementById("out-broadcast-volume").addEventListener("click", (event) => {
  outgoingMuted = !outgoingMuted;
  event.currentTarget.textContent = outgoingMuted ? "Unmute" : "Mute";
});

document.getElementById("video-stage").addEventListener("click", (event) => {
  const button = event.target.closest("[data-extend]");
  if (!button) return;
  const feed = document.getElementById(button.dataset.extend);
  if (feed.requestFullscreen) feed.requestFullscreen();
});

document.getElementById("camera-form").addEventListener("submit", () => {
  you().camera = true;
  document.getElementById("feed-out-camera").hidden = false;
  refreshVideo();
  renderUsers();
});

document.getElementById("broadcast-form").addEventListener("submit", () => {
  const self = you();
  self.broadcasting = true;
  self.share = true;
  document.getElementById("feed-out-broadcast").hidden = false;
  refreshVideo();
  renderUsers();
});

document.getElementById("camera-bitrate").addEventListener("input", (event) => {
  document.getElementById("camera-bitrate-value").textContent = event.target.value + " kbps";
});
document.getElementById("broadcast-bitrate").addEventListener("input", (event) => {
  document.getElementById("broadcast-bitrate-value").textContent = event.target.value + " kbps";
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

document.addEventListener("click", (event) => {
  if (!userMenu.contains(event.target)) closeUserMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "p") {
    event.preventDefault();
    if (settingsWrap.classList.contains("is-open")) closeSettings();
    else openSettings();
    return;
  }
  if (!settingsWrap.classList.contains("is-open")) {
    if (event.key === "Escape") closeUserMenu();
    return;
  }
  const options = visibleSettings();
  if (event.key === "Escape") {
    event.preventDefault();
    closeSettings();
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    settingsIndex = Math.min(options.length - 1, settingsIndex + 1);
    renderSettings();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    settingsIndex = Math.max(0, settingsIndex - 1);
    renderSettings();
  } else if (event.key === "Enter") {
    event.preventDefault();
    if (options[settingsIndex]) runSetting(options[settingsIndex]);
  }
});

settingsInput.addEventListener("input", () => {
  settingsIndex = 0;
  renderSettings();
});
settingsWrap.addEventListener("click", (event) => {
  if (event.target === settingsWrap) closeSettings();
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
  message.innerHTML = `<div class="message-meta"><span>Kovalchuk</span><span>${time} · not sent</span></div><p class="message-text"></p>`;
  message.querySelector(".message-text").textContent = text;
  document.getElementById("chat-messages").append(message);
  input.value = "";
  fileInput.value = "";
  document.getElementById("chat-messages").scrollTop = document.getElementById("chat-messages").scrollHeight;
  setTimeout(() => {
    message.classList.remove("is-pending");
    message.querySelector(".message-meta span:last-child").textContent = time + " · sent";
  }, 450);
});

cameraDialog.addEventListener("click", (event) => {
  if (event.target === cameraDialog) cameraDialog.close();
});
broadcastDialog.addEventListener("click", (event) => {
  if (event.target === broadcastDialog) broadcastDialog.close();
});

renderUsers();
renderSettings();
refreshVideo();
