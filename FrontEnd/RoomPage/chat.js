import { icons } from "./data.js";

const fileInput = document.getElementById("file-input");

export function bindChat() {
  document.getElementById("attach-file").innerHTML = icons.attach;

  document.getElementById("attach-file").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", () => {
    const name = fileInput.files[0] ? fileInput.files[0].name : "";
    const input = document.getElementById("chat-text");
    if (name && input.value.trim() === "") input.value = name;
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
