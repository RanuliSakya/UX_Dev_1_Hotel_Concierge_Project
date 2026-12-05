/* =========================================================
   Accessible tabs (WAI-ARIA tabs pattern)
   - Click or Enter/Space selects a tab
   - Left/Right arrows move between tabs, Home/End jump to ends
   Works for every [role="tablist"] on the page.
   ========================================================= */
function selectTab(tab, setFocus = true) {
  const list = tab.closest('[role="tablist"]');
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));

  tabs.forEach((t) => {
    const selected = t === tab;
    t.setAttribute("aria-selected", String(selected));
    t.tabIndex = selected ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !selected;
  });

  if (setFocus) tab.focus();
}

function initTabs() {
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = Array.from(list.querySelectorAll('[role="tab"]'));

    tabs.forEach((tab, i) => {
      tab.type = "button";
      tab.addEventListener("click", () => selectTab(tab));
      tab.addEventListener("keydown", (e) => {
        let next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") next = tabs[0];
        if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          selectTab(next);
        }
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", initTabs);
