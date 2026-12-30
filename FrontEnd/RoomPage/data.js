export const icons = {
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

export const users = [
  { id: "you", name: "Kovalchuk", selfMuted: false, camera: false, mic: true, share: false, mutedByYou: false, broadcasting: false, you: true },
  { id: "mira", name: "Mira", selfMuted: false, camera: true, mic: true, share: true, mutedByYou: false, broadcasting: true },
  { id: "ren", name: "Ren", selfMuted: true, camera: false, mic: false, share: false, mutedByYou: false, broadcasting: false },
  { id: "ash", name: "Ash", selfMuted: false, camera: true, mic: true, share: false, mutedByYou: true, broadcasting: false }
];

export const mediaByUser = {
  you: { state: "new", ice: "new", path: "direct", out: "0.0 MB", inn: "0.0 MB", ping: "—", jitter: "—", loss: "—", brOut: "—", brIn: "—", fpsOut: "—", fpsIn: "—", resOut: "—", resIn: "—", freezeCount: "0", freezeMs: "0 ms", conceal: "0" },
  mira: { state: "connected", ice: "completed", path: "direct", out: "18.6 MB", inn: "42.1 MB", ping: "62 ms", jitter: "11 ms", loss: "0.8%", brOut: "420 kbps", brIn: "980 kbps", fpsOut: "24 fps", fpsIn: "28 fps", resOut: "640×360", resIn: "1280×720", freezeCount: "2", freezeMs: "740 ms", conceal: "5" },
  ren: { state: "disconnected", ice: "disconnected", path: "relay", out: "2.1 MB", inn: "1.4 MB", ping: "148 ms", jitter: "31 ms", loss: "4.8%", brOut: "48 kbps", brIn: "32 kbps", fpsOut: "0 fps", fpsIn: "0 fps", resOut: "—", resIn: "—", freezeCount: "6", freezeMs: "1820 ms", conceal: "14" },
  ash: { state: "connected", ice: "connected", path: "direct", out: "9.0 MB", inn: "11.7 MB", ping: "61 ms", jitter: "11 ms", loss: "1.1%", brOut: "380 kbps", brIn: "510 kbps", fpsOut: "24 fps", fpsIn: "24 fps", resOut: "854×480", resIn: "854×480", freezeCount: "0", freezeMs: "0 ms", conceal: "1" }
};

export const settingsOptions = [
  "Mute / Unmute",
  "Toggle microphone",
  "Toggle camera",
  "Toggle Broadcast",
  "Change background",
  "Leave the room"
];

export const backgrounds = ["#000000", "#05070b", "#071018"];

export const state = {
  selectedUserId: "mira",
  menuUserId: null,
  watchingUserId: null,
  watchingKind: null,
  settingsIndex: 0,
  backgroundIndex: 0,
  outgoingMuted: true,
  pipPositions: {
    "feed-out-broadcast": null,
    "feed-out-camera": null
  }
};

export function you() {
  return users.find((user) => user.you);
}

export function findUser(id) {
  return users.find((user) => user.id === id);
}
