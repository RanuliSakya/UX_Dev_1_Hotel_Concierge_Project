/* =========================================================
   Tours: pre-select a tour from its card, live price estimate,
   and the booking / enquiry form.
   ========================================================= */
const TOUR_PRICES = {
  "nine-arches": 6500,
  "adams-peak": 5500,
  train: 14000,
  ravana: 7800,
  tea: 9500
};

function initTours() {
  const form = $("#tour-form");
  const estimate = $("#t-estimate");
  const submit = $("#t-submit");
  setMinDate($("#t-date"), 1); // tours need a day's notice
  form.room.value = store.get("room", "");

  function updateForm() {
    const booking = form.kind.value === "book";
    submit.textContent = booking ? "Send booking request" : "Send question";
    // Date and guests only matter for a booking
    $("#t-date").required = booking;
    const price = TOUR_PRICES[form.tour.value];
    const guests = Number(form.guests.value);
    estimate.textContent =
      booking && price && guests > 0 ? "Estimated total: " + formatLKR(price * guests) + " for " + guests + (guests === 1 ? " guest" : " guests") : "";
  }

  form.addEventListener("input", updateForm);
  form.addEventListener("change", updateForm);

  // "Enquire or book" on a card fills in the tour and moves to the form
  $$("[data-tour]").forEach((link) =>
    link.addEventListener("click", (e) => {
      e.preventDefault();
      form.tour.value = link.dataset.tour;
      updateForm();
      form.scrollIntoView({ behavior: "smooth", block: "start" });
      $("#t-date").focus({ preventScroll: true });
    })
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm(form)) return;
    store.set("room", form.room.value);
    const booking = form.kind.value === "book";
    const tourName = form.tour.options[form.tour.selectedIndex].text.replace(/ \(LKR.*\)$/, "");
    const ref = makeReference("TR");

    const panel = document.createElement("div");
    panel.className = "success-panel";
    panel.setAttribute("role", "status");
    panel.tabIndex = -1;
    panel.innerHTML = `
      <h3>${booking ? "Booking request sent" : "Question sent"}</h3>
      <p>${booking ? "We've asked our guide to hold" : "The tour desk will answer your question about"} <strong>${tourName}</strong>${
        booking ? " for " + form.guests.value + (form.guests.value === "1" ? " guest" : " guests") + " on " + new Date(form.date.value).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : ""
      }.</p>
      <p>Reference ${ref}. You'll get a reply in live chat within an hour.</p>
      <button class="btn btn-ghost btn-sm" type="button" id="t-again">Send another request</button>`;
    form.replaceWith(panel);
    panel.focus();
    $("#t-again").addEventListener("click", () => location.reload());
  });

  updateForm();
}

document.addEventListener("DOMContentLoaded", initTours);
