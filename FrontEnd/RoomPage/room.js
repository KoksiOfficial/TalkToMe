import { state } from "./data.js";
import { bindUsers, closeUserMenu, renderUsers, setInfoTab } from "./users.js";
import { bindVideo, refreshVideo, restoreFeed, syncExtendButtons } from "./video.js";
import {
  bindDialogs,
  closeSettings,
  openSettings,
  renderSettings,
  runSetting,
  settingsDialog,
  visibleSettings
} from "./dialogs.js";
import { bindChat, restoreChatBackground } from "./chat.js";
import { bindLayout } from "./layout.js";

bindUsers();
bindVideo();
bindDialogs();
bindChat();
bindLayout();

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
    state.settingsIndex = Math.min(options.length - 1, state.settingsIndex + 1);
    renderSettings();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    state.settingsIndex = Math.max(0, state.settingsIndex - 1);
    renderSettings();
  } else if (event.key === "Enter") {
    if (event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (options[state.settingsIndex]) runSetting(options[state.settingsIndex]);
  }
});

renderUsers();
renderSettings();
refreshVideo();
setInfoTab("users");
syncExtendButtons();
restoreChatBackground();
