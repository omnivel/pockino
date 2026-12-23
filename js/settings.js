function paintAvatar() {
  const n = (state.name || "").trim();
  ["#settingsBtn", "#profileAvatar"].forEach((q) => {
    const el = $(q);
    el.classList.toggle("has-name", !!n);
    if (n) el.textContent = Array.from(n)[0].toUpperCase();
    else
      el.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>';
  });
  $("#profileName").textContent = n || "Add your name below";
}
function syncSettings() {
  paintAvatar();
  $("#themeSwitch").checked = document.body.classList.contains("dark");
  $("#hideSwitch").checked = document.body.classList.contains("private");
  pinLabel();
  const n = state.transactions.length,
    g = state.goals.length;
  $("#setSummary").textContent =
    `${n} transaction${n === 1 ? "" : "s"} · ${g} goal${g === 1 ? "" : "s"} · saved only on this device`;
  const hs = hasSample();
  $("#sampleTitle").textContent = hs ? "Remove sample data" : "Load sample data";
  $("#sampleSub").textContent = hs
    ? "Delete the example entries, keep your own"
    : "Fill the app with example entries to explore";
}
$("#settingsBtn").addEventListener("click", () => {
  syncSettings();
  $("#settingsModal").classList.add("open");
});
$("#limitsBtn").addEventListener("click", () => {
  closeModal("settingsModal");
  setTimeout(() => switchView("plan"), 360);
});
const settingsPrevRender = render;
render = function () {
  settingsPrevRender();
  syncSettings();
};
/* 11 Dec 2026: sample data (ids 'demo-...' so they can be removed again) */
const isDemo = (id) => String(id || "").startsWith("demo-");
function hasSample() {
  return state.transactions.some((t) => isDemo(t.id)) || state.goals.some((g) => isDemo(g.id));
}
function sampleEntries() {
  const T = (n, title, category, type, amount, ago, goalId = null) => ({
    id: "demo-t" + n,
    title,
    category,
    type,
    amount,
    date: dateOffset(ago),
    goalId,
  });
  return [
    T(1, "Weekly pocket money", "Pocket money", "income", 500, 27),
    T(2, "Weekly pocket money", "Pocket money", "income", 500, 20),
    T(3, "Gift from uncle", "Gift", "income", 500, 15),
    T(4, "Weekly pocket money", "Pocket money", "income", 500, 13),
    T(5, "Weekly pocket money", "Pocket money", "income", 500, 6),
    T(6, "Samosa", "Food & snacks", "expense", 30, 1),
    T(7, "Canteen lunch", "Food & snacks", "expense", 80, 3),
    T(8, "Chai", "Food & snacks", "expense", 20, 5),
    T(9, "Maggi", "Food & snacks", "expense", 40, 8),
    T(10, "Pizza with friends", "Food & snacks", "expense", 220, 12),
    T(11, "Juice", "Food & snacks", "expense", 50, 17),
    T(12, "Evening snacks", "Food & snacks", "expense", 60, 22),
    T(13, "Bus fare", "Transport", "expense", 20, 2),
    T(14, "Bus fare", "Transport", "expense", 20, 4),
    T(15, "Auto to tuition", "Transport", "expense", 60, 9),
    T(16, "Metro card recharge", "Transport", "expense", 200, 18),
    T(17, "Notebooks & pens", "Education", "expense", 150, 10),
    T(18, "Xerox", "Education", "expense", 30, 14),
    T(19, "Movie night", "Entertainment", "expense", 250, 7),
    T(20, "Mobile game pack", "Entertainment", "expense", 99, 21),
    T(21, "T-shirt", "Shopping", "expense", 399, 16),
    T(22, "Savings contribution · New headphones", "Savings", "saving", 300, 11, "demo-g1"),
    T(23, "Savings contribution · New headphones", "Savings", "saving", 200, 4, "demo-g1"),
  ];
}
$("#sampleBtn").addEventListener("click", () => {
  const inSheet = $("#settingsModal").classList.contains("open");
  if (hasSample()) {
    if (!askYesNo("Remove the sample entries? Your own entries stay.")) return;
    state.transactions = state.transactions.filter((t) => !isDemo(t.id) && !isDemo(t.goalId));
    state.goals = state.goals.filter((g) => !isDemo(g.id));
    save();
    if (inSheet) {
      closeModal("settingsModal");
      renderSoon();
    } else render();
    notify("Sample data removed.");
    return;
  }
  if (
    state.transactions.length &&
    !askYesNo("Add sample entries along with your own? You can remove them anytime from your profile.")
  )
    return;
  state.transactions.push(...sampleEntries());
  state.goals.push({
    id: "demo-g1",
    name: "New headphones",
    target: 2000,
    saved: 500,
    targetDate: dateOffset(-45),
  });
  save();
  if (inSheet) {
    closeModal("settingsModal");
    renderSoon();
  } else render();
  notify("Sample data added.");
});
$("#recentList").addEventListener("click", (e) => {
  if (e.target.closest("[data-sample]")) $("#sampleBtn").click();
});

/* 11 Dec 2026: balance se zyada kharch par warning (block nahi karta, bas batata hai) */
