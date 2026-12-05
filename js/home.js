/* =========================================================
   Home page: greeting, Ella clock, live open/closed status,
   recent requests and the one page-load animation.
   ========================================================= */

// Ella is in Sri Lanka (UTC+05:30), whatever time zone the guest's phone is set to
function ellaTime() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).formatToParts(new Date());
  const h = parts.find((p) => p.type === "hour").value;
  const m = parts.find((p) => p.type === "minute").value;
  return { h: Number(h), m: Number(m), label: h + ":" + m };
}

function updateClock() {
  const t = ellaTime();
  $("#ella-time").textContent = t.label;

  const part = t.h < 12 ? "Good morning" : t.h < 17 ? "Good afternoon" : "Good evening";
  $("#greeting").textContent = part + ", and welcome to Ambara";

  // Open / closed status for each facility
  const nowMins = t.h * 60 + t.m;
  const toMins = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
  $$("#today-list li").forEach((li) => {
    const open = nowMins >= toMins(li.dataset.open) && nowMins <= toMins(li.dataset.close);
    const dot = $(".status-dot", li);
    dot.textContent = open ? "Open now" : "Closed";
    dot.classList.toggle("open", open);
  });
}

function showRecentRequests() {
  const orders = store.get("orders", []);
  if (!orders.length) return;
  const box = $("#recent-requests");
  box.innerHTML = '<ul class="order-history"></ul>';
  orders.slice(0, 2).forEach((o) => {
    const li = document.createElement("li");
    li.innerHTML = "<strong></strong><br /><span class='muted'></span><br /><span class='order-status'></span>";
    li.children[0].textContent = o.title;
    li.children[2].textContent = o.summary;
    li.children[4].textContent = o.status;
    $("ul", box).appendChild(li);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateClock();
  setInterval(updateClock, 30000);
  showRecentRequests();
  // Ridgelines rise into place once (reduced-motion users get no movement via CSS)
  setTimeout(() => $(".hero-art").classList.add("rise"), 60);
});
