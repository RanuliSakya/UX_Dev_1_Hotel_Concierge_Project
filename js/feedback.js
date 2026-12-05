/* =========================================================
   Feedback form: character counter, validation, confirmation
   ========================================================= */
function initFeedback() {
  const form = $("#feedback-form");
  const message = $("#f-message");
  const count = $("#f-count");
  form.room.value = store.get("room", "");

  message.addEventListener("input", () => (count.textContent = message.value.length));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm(form)) return;
    store.set("room", form.room.value);

    const type = form.type.value;
    const ref = makeReference("FB");
    const replies = {
      "Feedback": "Thank you for taking the time to tell us. We share every comment with the team.",
      "Special request": "We've passed your request to the right team and will confirm it shortly.",
      "Complaint": "We're sorry your stay has fallen short. The duty manager has been notified and will contact you within 30 minutes."
    };

    const panel = document.createElement("div");
    panel.className = "success-panel";
    panel.setAttribute("role", "status");
    panel.tabIndex = -1;
    panel.innerHTML = `
      <h2>${type} received</h2>
      <p>${replies[type]}</p>
      <p class="muted">Reference ${ref}. Reply by: ${form.contact.value.toLowerCase()}.</p>
      <a class="btn btn-primary btn-sm" href="index.html">Back to home</a>`;
    form.replaceWith(panel);
    panel.focus();
  });
}

document.addEventListener("DOMContentLoaded", initFeedback);
