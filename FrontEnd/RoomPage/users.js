import { findUser, icons, mediaByUser, state, users, you } from "./data.js";
import { leaveIncoming, watchBroadcast, watchCamera } from "./video.js";

const infoPanel = document.getElementById("info-panel");
const userList = document.getElementById("user-list");
const userMenu = document.getElementById("user-menu");
const userMenuAction = document.getElementById("user-menu-action");
const userMenuBroadcast = document.getElementById("user-menu-broadcast");
const userMenuCamera = document.getElementById("user-menu-camera");
const menuAnchor = document.getElementById("menu-anchor");
const broadcastToggle = document.getElementById("broadcast-toggle");
const tabUsers = document.getElementById("tab-users");
const tabDashboard = document.getElementById("tab-dashboard");
const usersPanel = document.getElementById("users-panel");
const dashboardPanel = document.getElementById("dashboard-panel");
const tablist = document.querySelector(".tabs");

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

export function renderUsers() {
  userList.replaceChildren();
  document.getElementById("user-count").textContent = users.length + " users in the room";
  for (const user of users) {
    const item = document.createElement("li");
    const row = document.createElement(user.you ? "div" : "button");
    if (!user.you) row.type = "button";
    row.className = "user-row" + (user.you ? " is-you" : user.id === state.selectedUserId ? " is-selected" : "");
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
  const user = findUser(state.selectedUserId) || users[1];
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

function selectUser(user) {
  if (user.you) return;
  state.selectedUserId = user.id;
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
  state.menuUserId = user.id;
  const unmute = user.mutedByYou;
  userMenuAction.textContent = unmute ? "Unmute" : "Mute";
  userMenuAction.classList.toggle("is-unmute", unmute);
  userMenuAction.classList.toggle("is-mute", !unmute);
  const watchingBroadcast = state.watchingKind === "broadcast" && state.watchingUserId === user.id;
  const watchingCamera = state.watchingKind === "camera" && state.watchingUserId === user.id;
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

export function closeUserMenu() {
  if (typeof userMenu.hidePopover === "function") {
    try {
      if (userMenu.matches(":popover-open")) userMenu.hidePopover();
    } catch {
      userMenu.hidePopover();
    }
  }
  userMenu.classList.remove("is-open");
  state.menuUserId = null;
}

export function setInfoTab(tab) {
  const usersTab = tab === "users";
  tabUsers.setAttribute("aria-selected", usersTab ? "true" : "false");
  tabDashboard.setAttribute("aria-selected", usersTab ? "false" : "true");
  tabUsers.toggleAttribute("focusgroupstart", usersTab);
  tabDashboard.toggleAttribute("focusgroupstart", !usersTab);
  usersPanel.hidden = usersTab ? false : "until-found";
  dashboardPanel.hidden = usersTab ? "until-found" : false;
  infoPanel.classList.toggle("show-dashboard", !usersTab);
}

export function bindUsers() {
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

  tabUsers.addEventListener("click", () => setInfoTab("users"));
  tabDashboard.addEventListener("click", () => setInfoTab("dashboard"));
  usersPanel.addEventListener("beforematch", () => setInfoTab("users"));
  dashboardPanel.addEventListener("beforematch", () => setInfoTab("dashboard"));

  userMenuAction.addEventListener("click", () => {
    const user = findUser(state.menuUserId);
    if (user && !user.you) {
      user.mutedByYou = !user.mutedByYou;
      renderUsers();
    }
    closeUserMenu();
  });

  userMenuBroadcast.addEventListener("click", () => {
    const user = findUser(state.menuUserId);
    if (user && user.broadcasting) {
      if (state.watchingKind === "broadcast" && state.watchingUserId === user.id) leaveIncoming();
      else watchBroadcast(user);
    }
    closeUserMenu();
  });

  userMenuCamera.addEventListener("click", () => {
    const user = findUser(state.menuUserId);
    if (user && user.camera) {
      if (state.watchingKind === "camera" && state.watchingUserId === user.id) leaveIncoming();
      else watchCamera(user);
    }
    closeUserMenu();
  });

  document.addEventListener("click", (event) => {
    if (!userMenu.contains(event.target) && userMenu.classList.contains("is-open")) closeUserMenu();
  });
}
