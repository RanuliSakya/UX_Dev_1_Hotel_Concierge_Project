/* =========================================================
   Help page: "Send staff to my room" alert (simulated)
   ========================================================= */
function initHelp() {
  const dialog = $("#alert-dialog");
  const form = $("#alert-form");
  form.room.value = store.get("room", "");

  $("#alert-btn").addEventListener("click", () => {
    dialog.showModal();
    form.room.focus();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm(form)) return;
    store.set("room", form.room.value);
    const reason = form.reason.value ? " (" + form.reason.value.toLowerCase() + ")" : "";
    $("#alert-body").innerHTML = `
      <div class="success-panel" role="alert" tabindex="-1">
        <h3>Help is on the way</h3>
        <p>The duty manager has been alerted${reason} and staff are heading to room ${form.room.value} now.</p>
        <p>Stay where you are if it is safe. If someone is seriously hurt, also call <a href="tel:1990">1990</a> for an ambulance.</p>
      </div>
      <p><button class="btn btn-primary btn-block" type="button" data-close-dialog>Close</button></p>`;
    $("#alert-body .success-panel").focus();
    $("#alert-body [data-close-dialog]").addEventListener("click", () => dialog.close());
  });
}

document.addEventListener("DOMContentLoaded", initHelp);
