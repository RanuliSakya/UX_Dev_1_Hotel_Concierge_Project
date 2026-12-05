/* =========================================================
   Ambara Retreat — shared JavaScript (loaded on every page)
   - Safe storage helper
   - Settings: dark mode + larger text
   - Toast messages
   - Form validation helper
   - Header cart counter
   - Simulated live chat with reception
   ========================================================= */

/* ---------- Storage (localStorage can be blocked, so wrap it) ---------- */
const store = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem("ambara." + key);
      return value === null ? fallback : JSON.parse(value);
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem("ambara." + key, JSON.stringify(value));
    } catch (e) {
      /* storage unavailable: the feature still works for this visit */
    }
  }
};

/* ---------- Small helpers ---------- */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const formatLKR = (amount) => "LKR " + amount.toLocaleString("en-LK");

function timeNow() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function makeReference(prefix) {
  return prefix + "-" + Math.floor(1000 + Math.random() * 9000);
}

/* ---------- Settings: theme and text size ---------- */
function applySettings() {
  const root = document.documentElement;
  root.dataset.theme = store.get("theme", "light");
  root.dataset.text = store.get("text", "normal");

  $$("[data-setting]").forEach((btn) => {
    const key = btn.dataset.setting;
    const on = key === "theme" ? root.dataset.theme === "dark" : root.dataset.text === "large";
    btn.setAttribute("aria-pressed", String(on));
  });
}

function initSettings() {
  const toggle = $("#settings-toggle");
  const panel = $("#settings-panel");
  if (!toggle || !panel) return;

  const close = () => {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const open = panel.hidden;
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) $("button", panel).focus();
  });

  // Close on Escape or when clicking outside the panel
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      close();
      toggle.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (!panel.hidden && !panel.contains(e.target) && !toggle.contains(e.target)) close();
  });

  $$("[data-setting]", panel).forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.setting;
      if (key === "theme") {
        store.set("theme", document.documentElement.dataset.theme === "dark" ? "light" : "dark");
      } else {
        store.set("text", document.documentElement.dataset.text === "large" ? "normal" : "large");
      }
      applySettings();
    });
  });
}

/* ---------- Toast (announced to screen readers) ---------- */
function showToast(message) {
  let toast = $("#toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 3200);
}

/* ---------- Form validation ----------
   Uses the browser's built-in constraints (required, pattern, min…)
   but shows our own clear messages next to each field. */
function errorFor(field) {
  const v = field.validity;
  const label = field.dataset.label || "This field";
  if (v.valueMissing) return field.type === "radio" ? "Choose an option." : label + " is required.";
  if (v.typeMismatch && field.type === "email") return "Enter an email like name@example.com.";
  if (v.patternMismatch) return field.dataset.patternMessage || "Check the format of " + label.toLowerCase() + ".";
  if (v.rangeUnderflow) return label + " must be at least " + field.min + ".";
  if (v.rangeOverflow) return label + " must be " + field.max + " or less.";
  if (v.tooShort) return label + " needs at least " + field.minLength + " characters.";
  return "";
}

function validateForm(form) {
  let firstInvalid = null;
  const checked = new Set();

  $$("input, select, textarea", form).forEach((field) => {
    if (field.disabled || field.type === "hidden" || field.type === "submit") return;
    // Radio groups are checked once per name
    if (field.type === "radio") {
      if (checked.has(field.name)) return;
      checked.add(field.name);
    }
    const message = field.checkValidity() ? "" : errorFor(field);
    const errorEl = document.getElementById((field.type === "radio" ? field.name : field.id) + "-error");
    if (errorEl) errorEl.textContent = message;
    if (field.type !== "radio") field.setAttribute("aria-invalid", message ? "true" : "false");
    if (message && !firstInvalid) firstInvalid = field;
  });

  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

// Clear an error as soon as the guest fixes the field
document.addEventListener("input", (e) => {
  const field = e.target;
  if (field.getAttribute && field.getAttribute("aria-invalid") === "true" && field.checkValidity()) {
    field.setAttribute("aria-invalid", "false");
    const errorEl = document.getElementById(field.id + "-error");
    if (errorEl) errorEl.textContent = "";
  }
  if (field.type === "radio") {
    const errorEl = document.getElementById(field.name + "-error");
    if (errorEl) errorEl.textContent = "";
  }
});

// Forms use novalidate so our messages replace the browser bubbles
function setMinDate(input, daysAhead = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  input.min = d.toISOString().split("T")[0];
}

/* ---------- Header cart counter ---------- */
function updateCartCount() {
  const cart = store.get("cart", {});
  const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  $$(".cart-count").forEach((el) => {
    el.textContent = count;
    el.dataset.count = count;
  });
  const label = $("#cart-link-label");
  if (label) label.textContent = count ? count + " items in your order" : "Your order is empty";
}

/* ---------- Live chat (simulated) ---------- */
const chatReplies = [
  { match: /towel|pillow|blanket|toiletr/i, reply: "Of course. Housekeeping will bring that to your room within 15 minutes." },
  { match: /check.?out|late/i, reply: "Standard check-out is 11:00. Late check-out until 14:00 is free tomorrow; I've noted your request." },
  { match: /taxi|tuk|car|airport|transfer/i, reply: "I can book a tuk-tuk or car for you. What time would you like to leave, and where to?" },
  { match: /wifi|wi-fi|internet|password/i, reply: "The network is AmbaraGuest. Your password is printed on the card by your bed." },
  { match: /breakfast/i, reply: "Breakfast is served at Mist Terrace from 07:00 to 10:30, or you can order it to your room any time from 06:30." },
  { match: /spa|massage/i, reply: "The spa is open 09:00–21:00. Would you like me to check a time for you? You can also book from the Offers page." },
  { match: /thank/i, reply: "You're very welcome. Enjoy your stay at Ambara." }
];

function initChat() {
  const launcher = document.createElement("button");
  launcher.className = "chat-launcher";
  launcher.type = "button";
  launcher.setAttribute("aria-haspopup", "dialog");
  launcher.setAttribute("aria-label", "Chat with reception");
  launcher.setAttribute("aria-controls", "chat-window");
  launcher.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z"/></svg>' +
    '<span class="launcher-text">Chat with reception</span>';

  const win = document.createElement("section");
  win.className = "chat-window";
  win.id = "chat-window";
  win.hidden = true;
  win.setAttribute("role", "dialog");
  win.setAttribute("aria-modal", "false");
  win.setAttribute("aria-labelledby", "chat-title");
  win.innerHTML = `
    <header class="chat-head">
      <div class="avatar" aria-hidden="true">N</div>
      <div>
        <h2 id="chat-title">Reception</h2>
        <p>Nadeesha is online · usually replies in a minute</p>
      </div>
      <button type="button" class="close-btn" aria-label="Close chat">&times;</button>
    </header>
    <div class="chat-log" id="chat-log" role="log" aria-live="polite" aria-label="Chat messages"></div>
    <div class="quick-replies" aria-label="Suggested messages">
      <button type="button">Extra towels, please</button>
      <button type="button">Can I get a late check-out?</button>
      <button type="button">Book a tuk-tuk</button>
      <button type="button">Wi-Fi password</button>
    </div>
    <form class="chat-form" id="chat-form">
      <label for="chat-input" class="visually-hidden">Type your message</label>
      <input id="chat-input" type="text" autocomplete="off" placeholder="Type a message…" />
      <button type="submit" class="btn btn-primary btn-sm">Send</button>
    </form>`;

  document.body.append(launcher, win);

  const log = $("#chat-log", win);
  const input = $("#chat-input", win);
  const history = store.get("chat", []);

  function addMessage(from, text, save = true) {
    const msg = document.createElement("div");
    msg.className = "msg " + from;
    const t = save ? timeNow() : text.time;
    const body = save ? text : text.text;
    msg.innerHTML = "<span></span><time></time>";
    msg.firstChild.textContent = body;
    msg.lastChild.textContent = (from === "staff" ? "Reception · " : "You · ") + t;
    log.appendChild(msg);
    log.scrollTop = log.scrollHeight;
    if (save) {
      history.push({ from, text: body, time: t });
      store.set("chat", history.slice(-30));
    }
  }

  if (history.length) {
    history.forEach((m) => addMessage(m.from, m, false));
  } else {
    addMessage("staff", "Ayubowan, and welcome to Ambara. How can I help you today?");
  }

  function respond(text) {
    const typing = document.createElement("p");
    typing.className = "typing";
    typing.textContent = "Nadeesha is typing…";
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;
    const found = chatReplies.find((r) => r.match.test(text));
    setTimeout(() => {
      typing.remove();
      addMessage("staff", found ? found.reply : "Thank you, I'm looking into that now and will update you here shortly.");
    }, 1200);
  }

  function send(text) {
    text = text.trim();
    if (!text) return;
    addMessage("guest", text);
    respond(text);
  }

  function open() {
    win.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    input.focus();
  }
  function close() {
    win.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  }

  launcher.addEventListener("click", open);
  $(".close-btn", win).addEventListener("click", close);
  win.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  $("#chat-form", win).addEventListener("submit", (e) => {
    e.preventDefault();
    send(input.value);
    input.value = "";
  });
  $$(".quick-replies button", win).forEach((b) => b.addEventListener("click", () => send(b.textContent)));

  // Any link or button with data-open-chat opens the chat
  $$("[data-open-chat]").forEach((el) =>
    el.addEventListener("click", (e) => {
      e.preventDefault();
      open();
    })
  );
}

/* ---------- Dialog helper (native <dialog>) ---------- */
function initDialogs() {
  $$("dialog").forEach((dialog) => {
    $$("[data-close-dialog]", dialog).forEach((btn) => btn.addEventListener("click", () => dialog.close()));
    // Click on the backdrop closes the dialog
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  });
}

/* ---------- Start ---------- */
applySettings();
document.addEventListener("DOMContentLoaded", () => {
  initSettings();
  updateCartCount();
  initDialogs();
  initChat();
});
