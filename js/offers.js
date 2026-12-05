/* =========================================================
   Offers: category filter and booking dialog
   ========================================================= */
function applyFilter(type) {
  const cards = $$(".offer-card");
  let shown = 0;
  cards.forEach((card) => {
    const match = type === "all" || card.dataset.type === type;
    card.hidden = !match;
    if (match) shown++;
  });
  $$("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === type)));
  $("#offer-count").textContent = shown + (shown === 1 ? " offer shown" : " offers shown");
}

function initOffers() {
  $$("[data-filter]").forEach((btn) => btn.addEventListener("click", () => applyFilter(btn.dataset.filter)));

  // Links like offers.html?filter=spa open with that filter applied
  const fromUrl = new URLSearchParams(location.search).get("filter");
  if (["spa", "dining", "events"].includes(fromUrl)) applyFilter(fromUrl);

  const dialog = $("#offer-dialog");
  const body = $("#offer-dialog-body");
  const formHTML = body.innerHTML; // kept so the form can be reset after a booking

  function wireForm() {
    const form = $("#offer-form");
    setMinDate($("#of-date"));
    form.room.value = store.get("room", "");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validateForm(form)) return;
      const ref = makeReference("OF");
      store.set("room", form.room.value);
      const date = new Date(form.date.value).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
      body.innerHTML = `
        <div class="success-panel" role="status" tabindex="-1">
          <h3>Booking requested</h3>
          <p><strong>${form.offer.value}</strong> for ${form.guests.value} ${form.guests.value === "1" ? "guest" : "guests"} on ${date}, ${form.time.value.toLowerCase()}.</p>
          <p>Reference ${ref}. Reception will confirm the exact time by chat within 15 minutes.</p>
        </div>
        <p><button class="btn btn-primary btn-block" type="button" data-close-dialog>Done</button></p>`;
      $(".success-panel", body).focus();
      $("[data-close-dialog]", body).addEventListener("click", () => dialog.close());
    });
  }

  $$("[data-book-offer]").forEach((btn) =>
    btn.addEventListener("click", () => {
      body.innerHTML = formHTML;
      wireForm();
      $("#offer-name").value = btn.dataset.bookOffer;
      $("#offer-chosen").textContent = "You're booking: " + btn.dataset.bookOffer;
      dialog.showModal();
    })
  );
}

document.addEventListener("DOMContentLoaded", initOffers);
