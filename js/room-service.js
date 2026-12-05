/* =========================================================
   Room service: menu, cart, checkout and housekeeping requests.
   The cart and order history are saved in localStorage so a guest
   can leave the page and come back without losing anything.
   ========================================================= */

const MENU = [
  { id: "b1", cat: "breakfast", name: "Sri Lankan breakfast", desc: "String hoppers, dhal curry, pol sambol and a fried egg", price: 2400, diet: "Can be vegan" },
  { id: "b2", cat: "breakfast", name: "Hill country pancakes", desc: "Kithul treacle, banana and buffalo curd", price: 1900, diet: "Vegetarian" },
  { id: "b3", cat: "breakfast", name: "Egg hoppers (3)", desc: "Crisp bowl-shaped hoppers with lunu miris", price: 1600, diet: "" },
  { id: "b4", cat: "breakfast", name: "Fresh fruit plate", desc: "Papaya, pineapple, rambutan and passion fruit", price: 1400, diet: "Vegan" },
  { id: "m1", cat: "mains", name: "Rice and curry", desc: "Five vegetable curries, papadam, chicken or fish", price: 3200, diet: "" },
  { id: "m2", cat: "mains", name: "Chicken kottu roti", desc: "Chopped roti, vegetables, egg and curry gravy", price: 2500, diet: "" },
  { id: "m3", cat: "mains", name: "Jackfruit curry", desc: "Young jackfruit in roasted coconut with red rice", price: 2600, diet: "Vegan" },
  { id: "m4", cat: "mains", name: "Club sandwich", desc: "Grilled chicken, egg, tomato and fries", price: 2300, diet: "" },
  { id: "d1", cat: "drinks", name: "Pot of Uva black tea", desc: "Grown 20 km from the hotel", price: 800, diet: "Vegan" },
  { id: "d2", cat: "drinks", name: "King coconut", desc: "Served chilled in the shell", price: 700, diet: "Vegan" },
  { id: "d3", cat: "drinks", name: "Fresh lime soda", desc: "Sweet, salted or mixed", price: 900, diet: "Vegan" },
  { id: "d4", cat: "drinks", name: "Ceylon arrack sour", desc: "Coconut arrack, lime, egg white", price: 2200, diet: "Contains alcohol" },
  { id: "s1", cat: "desserts", name: "Watalappan", desc: "Jaggery and coconut custard with cashews", price: 1200, diet: "Vegetarian" },
  { id: "s2", cat: "desserts", name: "Curd and treacle", desc: "Buffalo curd with kithul treacle", price: 1000, diet: "Vegetarian" },
  { id: "s3", cat: "desserts", name: "Chocolate biscuit pudding", desc: "A Sri Lankan classic", price: 1100, diet: "Vegetarian" }
];

let cart = store.get("cart", {});

/* ---------- Menu ---------- */
// The menu cards are already in the HTML (generated from MENU at build time),
// so the page doesn't jump when JavaScript loads. Here we only wire the buttons.
function initMenu() {
  $$(".menu-item[data-id]").forEach((card) => {
    const id = card.dataset.id;
    $$("button[data-change]", card).forEach((btn) =>
      btn.addEventListener("click", () => changeQty(id, Number(btn.dataset.change)))
    );
  });
}

function changeQty(id, delta) {
  const next = Math.max(0, (cart[id] || 0) + delta);
  if (next === 0) delete cart[id];
  else cart[id] = next;
  store.set("cart", cart);
  renderCart();
  if (delta > 0 && next === 1) showToast(MENU.find((m) => m.id === id).name + " added to your order");
}

/* ---------- Cart ---------- */
function cartLines() {
  return Object.entries(cart).map(([id, qty]) => {
    const item = MENU.find((m) => m.id === id);
    return { ...item, qty, total: item.price * qty };
  });
}

function renderCart() {
  const lines = cartLines();
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const total = lines.reduce((s, l) => s + l.total, 0);

  MENU.forEach((m) => {
    const out = document.getElementById("qty-" + m.id);
    if (out) out.textContent = cart[m.id] || 0;
  });

  const html = lines.length
    ? `<ul class="cart-lines">${lines
        .map((l) => `<li><span>${l.qty} × ${l.name}</span><span>${formatLKR(l.total)}</span></li>`)
        .join("")}</ul>
       <p class="cart-total"><span>Total</span><span>${formatLKR(total)}</span></p>`
    : '<p class="empty-state">Your order is empty. Use + on any dish to add it.</p>';
  $$("[data-cart-summary]").forEach((el) => (el.innerHTML = html));

  $$("[data-checkout]").forEach((b) => (b.disabled = !count));

  const bar = $("#cart-bar");
  bar.hidden = !count;
  document.body.classList.toggle("has-cart-bar", count > 0);
  $("#cart-bar-count").textContent = count + (count === 1 ? " item" : " items");
  $("#cart-bar-total").textContent = formatLKR(total);

  updateCartCount();
}

/* ---------- Checkout ---------- */
function initCheckout() {
  const dialog = $("#checkout-dialog");
  const form = $("#checkout-form");
  const timeField = $("#co-time-field");
  const timeInput = $("#co-time");

  // Remember the room number between forms
  const savedRoom = store.get("room", "");
  $$('input[name="room"]').forEach((input) => (input.value = savedRoom));

  $$("[data-checkout]").forEach((btn) => btn.addEventListener("click", () => dialog.showModal()));

  $$('input[name="delivery"]', form).forEach((radio) =>
    radio.addEventListener("change", () => {
      const later = form.delivery.value === "later";
      timeField.hidden = !later;
      timeInput.required = later;
    })
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm(form)) return;

    const lines = cartLines();
    const total = lines.reduce((s, l) => s + l.total, 0);
    const ref = makeReference("RS");
    const when = form.delivery.value === "later" ? "at " + timeInput.value : "in about 30 minutes";

    saveOrder({
      ref,
      title: "Room service " + ref,
      summary: lines.map((l) => l.qty + " × " + l.name).join(", ") + " · " + formatLKR(total),
      type: "food"
    });
    store.set("room", form.room.value);

    cart = {};
    store.set("cart", cart);
    renderCart();

    $("#checkout-body").innerHTML = `
      <div class="success-panel" role="status" tabindex="-1">
        <h3>Order placed</h3>
        <p>Thank you. Your order <strong>${ref}</strong> will arrive at room ${form.room.value} ${when}.</p>
        <p class="muted">Charged to your room bill: ${formatLKR(total)}.</p>
      </div>
      <p><button class="btn btn-primary btn-block" type="button" data-done>Done</button></p>`;
    $("#checkout-body .success-panel").focus();
    $("[data-done]").addEventListener("click", () => location.reload());
  });
}

/* ---------- Housekeeping ---------- */
function initHousekeeping() {
  const form = $("#housekeeping-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const items = $$('input[name="hk"]:checked', form).map((i) => i.value);
    $("#hk-error").textContent = items.length ? "" : "Choose at least one item.";
    const valid = validateForm(form);
    if (!items.length) {
      $('input[name="hk"]', form).focus();
      return;
    }
    if (!valid) return;

    const ref = makeReference("HK");
    saveOrder({ ref, title: "Housekeeping " + ref, summary: items.join(", ") + " · " + form.when.value, type: "housekeeping" });
    store.set("room", form.room.value);
    showToast("Housekeeping request sent. Reference " + ref);
    form.reset();
    form.room.value = store.get("room", "");
  });

  // Opening room-service.html#housekeeping goes straight to that tab
  const openFromHash = () => {
    if (location.hash === "#housekeeping") selectTab($("#tab-housekeeping"), false);
  };
  openFromHash();
  window.addEventListener("hashchange", openFromHash);
}

/* ---------- Order history with a simulated status ---------- */
function saveOrder(order) {
  const orders = store.get("orders", []);
  orders.unshift({ ...order, placed: Date.now(), status: "Received" });
  store.set("orders", orders.slice(0, 10));
  renderHistory();
}

function statusFor(order) {
  const mins = (Date.now() - order.placed) / 60000;
  if (order.type === "housekeeping") return mins < 1 ? "Received" : mins < 15 ? "On the way" : "Completed";
  if (mins < 1) return "Received by the kitchen";
  if (mins < 20) return "Being prepared";
  if (mins < 30) return "On its way to your room";
  return "Delivered";
}

function renderHistory() {
  const list = $("#order-history");
  const orders = store.get("orders", []).map((o) => ({ ...o, status: statusFor(o) }));
  store.set("orders", orders);
  if (!orders.length) {
    list.innerHTML = '<li class="empty-state">Nothing yet. Orders and housekeeping requests you send will appear here with their status.</li>';
    return;
  }
  list.innerHTML = "";
  orders.forEach((o) => {
    const li = document.createElement("li");
    li.innerHTML = "<strong></strong> <span class='muted'></span><br /><span></span><br /><span class='order-status'></span>";
    li.children[0].textContent = o.title;
    li.children[1].textContent = new Date(o.placed).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    li.children[3].textContent = o.summary;
    li.children[5].textContent = o.status;
    list.appendChild(li);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMenu();
  renderCart();
  initCheckout();
  initHousekeeping();
  renderHistory();
  setInterval(renderHistory, 30000);
});
