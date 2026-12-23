function openTx() {
  activeType = "income";
  $$("#typeSwitch button").forEach((b) => b.classList.toggle("active", b.dataset.type === activeType));
  $("#txForm").reset();
  $("#txDate").value = $("#txDate").max = today();
  fillCategories();
  $("#txModal").classList.add("open");
}
let editGoalId = null;
function openGoal(id) {
  const g = state.goals.find((x) => x.id === id);
  editGoalId = g ? g.id : null;
  $("#goalForm").reset();
  $("#goalName").value = g ? g.name : "";
  $("#goalTarget").value = g ? g.target : "";
  $("#goalDate").value = g ? g.targetDate : dateOffset(-30);
  $("#goalModalTitle").textContent = g ? "Edit savings goal" : "Create a savings goal";
  $("#goalForm [type=submit]").textContent = g ? "Save changes" : "Create goal";
  $("#goalDate").min = today();
  $("#goalModal").classList.add("open");
}
function openContribution(id) {
  let g = state.goals.find((x) => x.id === id);
  if (!g) return;
  $("#contributeGoalId").value = id;
  $("#contributeAmount").value = "";
  $("#contributeDate").value = $("#contributeDate").max = today();
  $("#contributeModal").classList.add("open");
}
function closeModal(id) {
  const a = document.activeElement;
  if (a && a !== document.body && a.blur && $("#" + id).contains(a)) a.blur();
  $("#" + id).classList.remove("open");
}
/* 10 Dec 2026 fix: save ke baad render() (chart/donut/list sab dobara banta hai) close-animation ke pehle frame me chalta tha = sheet atak ke band hoti thi. Ab slide-down khatam hone ke baad. */
function renderSoon(extra) {
  setTimeout(() => {
    if (extra) extra();
    render();
  }, 380);
}
$$("[data-close]").forEach((b) => b.addEventListener("click", () => closeModal(b.dataset.close)));
$$(".modal-backdrop").forEach((b) =>
  b.addEventListener("click", (e) => {
    if (e.target === b) closeModal(b.id);
  }),
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $$(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
});
$("#addMain").addEventListener("click", openTx);
$("#addTxPage").addEventListener("click", openTx);
$("#addGoalBtn").addEventListener("click", openGoal);
$("#chartRange").addEventListener("change", renderTrend);
$("#catRange").addEventListener("change", () => renderDonut());
$("#txMonth").addEventListener("change", () => renderTransactions());
["txSearch", "txFilter", "txCategory"].forEach((id) =>
  $("#" + id).addEventListener(id === "txSearch" ? "input" : "change", renderTransactions),
);
$$("[data-amt]").forEach((b) =>
  b.addEventListener("click", () => {
    $("#txAmount").value = b.dataset.amt;
  }),
);
$$("#typeSwitch button").forEach((b) =>
  b.addEventListener("click", () => {
    activeType = b.dataset.type;
    $$("#typeSwitch button").forEach((x) => x.classList.toggle("active", x === b));
    fillCategories();
  }),
);
$("#txForm").addEventListener("submit", (e) => {
  e.preventDefault();
  let amount = Number($("#txAmount").value),
    title = $("#txTitle").value.trim() || $("#txCat").value, // the note is optional
    type = activeType;
  if (!Number.isFinite(amount) || amount <= 0) {
    notify("Enter a valid amount.");
    return;
  }
  if (type === "saving" && !state.goals.length) {
    notify("Create a savings goal first.");
    return;
  }
  let goalId = type === "saving" ? $("#txGoal").value : null;
  if (type === "saving") {
    let g = state.goals.find((x) => x.id === goalId);
    if (!g) {
      notify("Choose a savings goal.");
      return;
    }
    let bal = sums().balance;
    if (amount > bal) {
      notify(`Available balance is ${fmt(bal)}.`);
      return;
    }
    if (amount > g.target - g.saved) {
      notify(`This goal only needs ${fmt(Math.max(0, g.target - g.saved))} more.`);
      return;
    }
    g.saved += amount;
  }
  state.transactions.push({
    id: uid(),
    title,
    amount,
    type,
    category: $("#txCat").value,
    date: $("#txDate").value,
    goalId,
  });
  save();
  closeModal("txModal");
  renderSoon();
  notify("Transaction saved.");
});
$("#goalForm").addEventListener("submit", (e) => {
  e.preventDefault();
  let name = $("#goalName").value.trim(),
    target = Number($("#goalTarget").value),
    date = $("#goalDate").value;
  if (!name || target <= 0 || !date) {
    notify("Complete all goal details.");
    return;
  }
  const g = state.goals.find((x) => x.id === editGoalId);
  if (g) {
    if (target < g.saved) {
      notify(`You have already saved ${fmt(g.saved)}.`);
      return;
    }
    Object.assign(g, { name, target, targetDate: date });
  } else state.goals.push({ id: uid(), name, target, saved: 0, targetDate: date });
  save();
  closeModal("goalModal");
  renderSoon();
  notify(g ? "Goal updated." : "Savings goal created.");
});
$("#contributeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  let amount = Number($("#contributeAmount").value),
    date = $("#contributeDate").value,
    id = $("#contributeGoalId").value,
    g = state.goals.find((x) => x.id === id);
  if (!g || amount <= 0 || !date) {
    notify("Enter a valid contribution.");
    return;
  }
  let bal = sums().balance;
  if (amount > bal) {
    notify(`Available balance is ${fmt(bal)}.`);
    return;
  }
  if (amount > g.target - g.saved) {
    notify(`This goal only needs ${fmt(Math.max(0, g.target - g.saved))} more.`);
    return;
  }
  g.saved += amount;
  state.transactions.push({
    id: uid(),
    title: "Savings contribution · " + g.name,
    amount,
    type: "saving",
    category: "Savings",
    date,
    goalId: id,
  });
  save();
  closeModal("contributeModal");
  renderSoon();
  notify("Savings contribution added.");
});
function deleteTx(id) {
  let t = state.transactions.find((x) => x.id === id);
  if (!t) return;
  if (!askYesNo("Delete this transaction?")) return;
  if (t.type === "saving") {
    let g = state.goals.find((x) => x.id === t.goalId);
    if (g) g.saved = Math.max(0, g.saved - t.amount);
  }
  state.transactions = state.transactions.filter((x) => x.id !== id);
  save();
  render();
  notify("Transaction deleted.");
}
function deleteGoal(id) {
  let g = state.goals.find((x) => x.id === id);
  if (!g) return;
  if (
    !askYesNo(
      g.bought
        ? `Delete “${g.name}”? The purchase stays in your expenses.`
        : `Delete “${g.name}”? ${fmt(g.saved)} will return to your available balance.`,
    )
  )
    return;
  state.goals = state.goals.filter((x) => x.id !== id);
  state.transactions = state.transactions.filter((t) => t.goalId !== id || t.type !== "saving");
  save();
  render();
  notify("Savings goal deleted.");
}
$("#themeSwitch").addEventListener("change", (ev) => {
  document.body.classList.toggle("dark", ev.target.checked);
  try {
    localStorage.setItem("moneywise-theme", ev.target.checked ? "dark" : "light");
  } catch (x) {}
});
try {
  if (localStorage.getItem("moneywise-theme") === "dark") document.body.classList.add("dark");
} catch (e) {}

function fillTxCategoryFilter() {
  let all = [...new Set(state.transactions.map((t) => t.category))];
  let cur = $("#txCategory").value;
  $("#txCategory").innerHTML =
    '<option value="all">All categories</option>' +
    all.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
  $("#txCategory").value = all.includes(cur) ? cur : "all";
  let ms = [...new Set(state.transactions.map((t) => t.date.slice(0, 7)))].sort().reverse(),
    m = $("#txMonth").value;
  $("#txMonth").innerHTML =
    '<option value="all">All months</option>' +
    ms
      .map(
        (x) =>
          `<option value="${x}">${new Date(x + "-01T00:00:00").toLocaleDateString(locale(), { month: "short", year: "numeric" })}</option>`,
      )
      .join("");
  $("#txMonth").value = ms.includes(m) ? m : "all";
}
const oldRenderTransactions = renderTransactions;
renderTransactions = function () {
  fillTxCategoryFilter();
  oldRenderTransactions();
};
const CI = {
  "Food & snacks": "food",
  Transport: "transport",
  Education: "education",
  Entertainment: "entertainment",
  Shopping: "shopping",
};
let editingId = null;
function checkAfford() {
  const price = +$("#affordPrice").value,
    out = $("#affordResult"),
    bal = sums().balance;
  if (!(price > 0)) {
    out.textContent = `Your available balance is ${fmt(bal)}.`;
    return;
  }
  if (price > bal) {
    out.textContent = `Not yet. You need ${fmt(price - bal)} more.`;
    return;
  }
  const left = bal - price,
    g = state.goals.find((g) => g.saved < g.target);
  out.textContent =
    `Yes. You will have ${fmt(left)} left.` +
    (g && left < g.target - g.saved
      ? ` “${g.name}” still needs ${fmt(g.target - g.saved)}, so think about saving first.`
      : "");
}
function renderPlan() {
  const month = today().slice(0, 7),
    b = state.budgets || (state.budgets = {});
  $("#budgetList").innerHTML = cats.expense
    .map((c) => {
      const spent = state.transactions
          .filter((t) => t.type === "expense" && t.category === c && t.date.startsWith(month))
          .reduce((a, t) => a + +t.amount, 0),
        lim = +b[c] || 0,
        p = lim ? (spent / lim) * 100 : 0;
      const note = !lim
        ? `${fmt(spent)} spent`
        : spent > lim
          ? `Over by ${fmt(spent - lim)}`
          : `${fmt(lim - spent)} left`;
      return `<div class="bud"><div><b class="bn">${icon(CI[c])}${c}</b><span class="${p > 100 ? "negative" : ""}">${note}</span></div><input type="number" min="0" inputmode="numeric" data-budget="${c}" value="${lim || ""}" placeholder="Limit ₹" aria-label="Monthly limit for ${c}"><i><em style="width:${Math.min(100, p)}%;background:${p > 100 ? "var(--red)" : p > 80 ? "var(--amber)" : "var(--green)"}"></em></i></div>`;
    })
    .join("");
  const now = new Date(),
    days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1,
    bal = sums().balance;
  $("#view-dashboard .hello p").textContent = safeText();
  checkAfford();
}
const baseRender = render;
render = function () {
  baseRender();
  renderPlan();
};
$("#affordPrice").addEventListener("input", checkAfford);
$("#budgetList").addEventListener("change", (e) => {
  state.budgets[e.target.dataset.budget] = Math.max(0, +e.target.value || 0);
  save();
  render();
  notify("Limit saved.");
});

function resetEdit() {
  editingId = null;
  $("#typeSwitch").style.display = "";
  $("#txModalTitle").textContent = "Transaction";
  $("#txModal").classList.remove("editing");
}
["#addMain", "#addTxPage"].forEach((s) => $(s).addEventListener("click", resetEdit));
$("#txTable").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-edit]");
  if (!btn) return;
  const t = state.transactions.find((x) => x.id === btn.dataset.edit);
  if (!t) return;
  if (t.type === "saving" && state.goals.find((g) => g.id === t.goalId)?.bought)
    return notify("Delete the purchase entry first.");
  openTx();
  editingId = t.id;
  activeType = t.type;
  fillCategories();
  $("#goalSelectWrap").style.display = "none";
  $("#typeSwitch").style.display = "none";
  $("#txModalTitle").textContent = "Edit transaction";
  $("#txModal").classList.add("editing");
  $("#txTitle").value = t.title === t.category ? "" : t.title;
  $("#txAmount").value = t.amount;
  $("#txDate").value = t.date;
  $("#txCat").value = t.category;
});
document.addEventListener(
  "submit",
  (e) => {
    if (e.target.id !== "txForm" || !editingId) return;
    e.preventDefault();
    e.stopPropagation();
    const t = state.transactions.find((x) => x.id === editingId),
      amount = +$("#txAmount").value,
      title = $("#txTitle").value.trim() || $("#txCat").value;
    if (!t || !(amount > 0)) return notify("Enter a valid amount.");
    if (t.type === "saving") {
      const diff = amount - t.amount;
      if (diff > 0 && diff > sums().balance) return notify(`Available balance is ${fmt(sums().balance)}.`);
      const g = state.goals.find((x) => x.id === t.goalId);
      if (g && diff > 0 && diff > g.target - g.saved)
        return notify(`This goal only needs ${fmt(Math.max(0, g.target - g.saved))} more.`);
      if (g) g.saved = Math.max(0, g.saved + diff);
    }
    Object.assign(t, { title, amount, date: $("#txDate").value, category: $("#txCat").value });
    save();
    closeModal("txModal");
    renderSoon(resetEdit);
    notify("Changes saved.");
  },
  true,
);
