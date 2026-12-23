function render() {
  let s = sums();
  $("#totalIncome").textContent = fmt(s.income);
  $("#totalExpense").textContent = fmt(s.expense);
  $("#balance").textContent = fmt(s.balance);
  $("#totalSaved").textContent = fmt(s.saved);
  renderRecent();
  renderDonut();
  renderTrend();
  renderFeaturedGoal();
  renderTransactions();
  renderGoals();
  renderInsights();
  fillCategories();
}
function renderRecent() {
  let el = $("#recentList"),
    list = newestFirst(state.transactions).slice(0, 5);
  if (!list.length) {
    el.innerHTML =
      '<div class="empty">No activity yet. Add your first transaction.<br><br><button class="secondary" data-sample type="button">Try with sample data</button></div>';
    return;
  }
  el.innerHTML = list
    .map(
      (t) =>
        `<div class="transaction"><div class="tx-icon">${icon(t.type === "income" ? "income" : t.type === "saving" ? "saving" : { "Food & snacks": "food", Transport: "transport", Education: "education", Entertainment: "entertainment", Shopping: "shopping" }[t.category] || "other")}</div><div class="tx-main"><strong>${esc(t.title)}</strong><span>${esc(t.category)} · ${dateLabel(t.date)}</span></div><div class="tx-amount ${t.type === "income" ? "positive" : t.type === "saving" ? "" : "negative"}">${t.type === "income" ? "+" : t.type === "saving" ? "−" : "−"}${fmt(t.amount)}</div></div>`,
    )
    .join("");
}
function renderDonut() {
  let totals = {};
  state.transactions
    .filter(
      (t) =>
        t.type === "expense" && ($("#catRange").value === "all" || t.date.startsWith(today().slice(0, 7))),
    )
    .forEach((t) => (totals[t.category] = (totals[t.category] || 0) + +t.amount));
  let entries = Object.entries(totals).sort((a, b) => b[1] - a[1]),
    total = entries.reduce((n, x) => n + x[1], 0);
  $("#donutTotal").textContent = fmt(total);
  let circle = 2 * Math.PI * 61,
    offset = 0,
    svg = '<circle cx="80" cy="80" r="61" fill="none" stroke="var(--line)" stroke-width="17"/>';
  entries.forEach(([name, val]) => {
    let len = total ? (circle * val) / total : 0;
    svg += `<circle cx="80" cy="80" r="61" fill="none" stroke="${colors[name] || colors.Other}" stroke-width="17" stroke-dasharray="${len} ${circle - len}" stroke-dashoffset="${-offset}"/>`;
    offset += len;
  });
  $("#donutChart").innerHTML = svg;
  $("#categoryLegend").innerHTML = entries.length
    ? entries
        .map(
          ([name, val]) =>
            `<div class="cat-row"><span class="cat-name"><i class="cat-dot" style="background:${colors[name] || colors.Other}"></i>${esc(name)}</span><span class="cat-value">${fmt(val)} · ${Math.round((val / total) * 100)}%</span></div>`,
        )
        .join("")
    : '<div class="empty">Your spending breakdown will appear here.</div>';
}
function renderTrend() {
  let days = $("#chartRange").value,
    tx = [...state.transactions];
  let dates = [];
  if (days === "all") {
    let min = tx.length ? tx.reduce((m, t) => (t.date < m ? t.date : m), today()) : dateOffset(6);
    let start = new Date(min + "T00:00:00");
    let diff = Math.min(366, Math.max(6, Math.ceil((new Date() - start) / 86400000) + 1));
    for (let i = diff - 1; i >= 0; i--) dates.push(dateOffset(i));
  } else {
    for (let i = +days - 1; i >= 0; i--) dates.push(dateOffset(i));
  }
  let inc = dates.map((d) =>
      tx.filter((t) => t.date === d && t.type === "income").reduce((a, t) => a + +t.amount, 0),
    ),
    out = dates.map((d) =>
      tx.filter((t) => t.date === d && t.type === "expense").reduce((a, t) => a + +t.amount, 0),
    );
  let max = Math.max(100, ...inc, ...out),
    w = $("#trendChart").clientWidth || 650,
    h = $("#trendChart").clientHeight || 220,
    left = 34,
    right = 12,
    top = 12,
    bottom = 27,
    innerW = w - left - right,
    innerH = h - top - bottom;
  let x = (i) => left + (dates.length === 1 ? innerW / 2 : (i * innerW) / (dates.length - 1)),
    y = (v) => top + innerH - (v / max) * innerH;
  let svg =
    '<defs><linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#26865f" stop-opacity=".2"/><stop offset="1" stop-color="#26865f" stop-opacity="0"/></linearGradient></defs>';
  for (let k = 0; k < 4; k++) {
    let yy = top + (k * innerH) / 3;
    svg += `<line class="gridline" x1="${left}" y1="${yy}" x2="${w - right}" y2="${yy}"/><text class="axis-text" x="${left - 7}" y="${yy + 3}" text-anchor="end">${Math.round(max * (1 - k / 3))}</text>`;
  }
  let path = (arr) => arr.map((v, i) => (i ? "L" : "M") + x(i) + " " + y(v)).join(" ");
  let area = path(inc) + ` L ${x(inc.length - 1)} ${top + innerH} L ${x(0)} ${top + innerH} Z`;
  svg += `<path d="${area}" class="chart-area"/><path d="${path(inc)}" class="chart-line"/>`;
  let outPath = path(out);
  svg += `<path d="${outPath}" fill="none" stroke="var(--red)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  let step = Math.max(1, Math.ceil(dates.length / 4));
  dates.forEach((d, i) => {
    if (i % step === 0 || i === dates.length - 1)
      svg += `<text class="axis-text" x="${x(i)}" y="${h - 5}" text-anchor="middle">${new Date(d + "T00:00:00").toLocaleDateString(locale(), { day: "numeric", month: "short" })}</text>`;
  });
  $("#trendChart").setAttribute("viewBox", `0 0 ${w} ${h}`);
  $("#trendChart").innerHTML = svg;
}
function renderFeaturedGoal() {
  let g = state.goals
      .filter((g) => !g.bought)
      .sort(
        (a, b) => (a.saved >= a.target) - (b.saved >= b.target) || b.saved / b.target - a.saved / a.target,
      )[0],
    el = $("#featuredGoal");
  if (!g) {
    el.innerHTML =
      '<div class="empty">Create a savings goal to see your progress here.<br><br><button class="secondary" id="createGoalFromCard">Create a goal</button></div>';
    $("#createGoalFromCard")?.addEventListener("click", openGoal);
    return;
  }
  let pct = goalPercent(g),
    remaining = Math.max(0, g.target - g.saved);
  el.innerHTML = `<div class="goal-card"><div class="goal-top"><span class="goal-tag">Your current focus</span><span class="goal-icon">${icon("saving")}</span></div><h3>${esc(g.name)}</h3><div class="goal-amount"><b>${fmt(g.saved)}</b> of ${fmt(g.target)}</div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><div class="goal-meta"><span>${pct}% completed</span><span>${fmt(remaining)} to go</span></div><div style="margin-top:10px;font-size:12px;font-weight:650">${plan(g)}</div><div class="goal-actions"><button data-contribute="${g.id}">+ Add savings</button><span>Target · ${dateLabel(g.targetDate)}</span></div></div>`;
  el.querySelector("[data-contribute]")?.addEventListener("click", () => openContribution(g.id));
}
function fillCategories() {
  let type = activeType,
    opts = cats[type] || cats.expense;
  $("#txCat").innerHTML = opts.map((x) => `<option value="${esc(x)}">${esc(x)}</option>`).join("");
  $("#goalSelectWrap").style.display = type === "saving" ? "grid" : "none";
  $("#txGoal").innerHTML =
    state.goals.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join("") ||
    '<option value="">Create a goal first</option>';
  if (type === "saving" && !state.goals.length) $("#txGoal").disabled = true;
  else $("#txGoal").disabled = false;
}
function renderTransactions() {
  let search = ($("#txSearch")?.value || "").toLowerCase(),
    filter = $("#txFilter")?.value || "all",
    cat = $("#txCategory")?.value || "all";
  let list = newestFirst(state.transactions).filter(
    (t) =>
      (filter === "all" || t.type === filter) &&
      (cat === "all" || t.category === cat) &&
      ["all", t.date.slice(0, 7)].includes($("#txMonth").value) &&
      `${t.title} ${t.category}`.toLowerCase().includes(search),
  );
  $("#txTable").innerHTML = list.length
    ? list
        .map(
          (t) =>
            `<tr><td><span class="ci">${icon(CI[t.category] || t.type)}</span><strong>${esc(t.title)}</strong></td><td>${esc(t.category)}</td><td>${dateLabel(t.date)}</td><td><span class="type-pill ${t.type}">${t.type === "income" ? "Received" : t.type === "saving" ? "Saved" : "Expense"}</span></td><td><strong class="${t.type === "income" ? "positive" : t.type === "expense" ? "negative" : ""}">${t.type === "income" ? "+" : "−"}${fmt(t.amount)}</strong></td><td style="white-space:nowrap"><button class="delete-btn" data-edit="${t.id}" aria-label="Edit transaction">${icon("edit")}</button><button class="delete-btn" data-delete="${t.id}" title="Delete transaction">${icon("trash")}</button></td></tr>`,
        )
        .join("")
    : '<tr><td colspan="6"><div class="empty">No matching transactions found.</div></td></tr>';
  $("#txTable")
    .querySelectorAll("[data-delete]")
    .forEach((b) => b.addEventListener("click", () => deleteTx(b.dataset.delete)));
}
function renderGoals() {
  let grid = $("#goalGrid");
  if (!state.goals.length) {
    grid.innerHTML =
      '<div class="panel empty" style="grid-column:1/-1">No savings goals yet. Create your first goal and start tracking progress.</div>';
    return;
  }
  grid.innerHTML = state.goals
    .map((g) => {
      let pct = goalPercent(g),
        left = Math.max(0, g.target - g.saved);
      return `<article class="goal-item"><div class="goal-item-head"><div><h3>${esc(g.name)}</h3><p>Target date · ${dateLabel(g.targetDate)}</p></div><span class="goal-icon" style="background:var(--green-2);color:var(--green)">${icon("saving")}</span></div><div class="big-progress">${fmt(g.saved)} <span style="font-size:11px;color:var(--muted);font-weight:500">/ ${fmt(g.target)}</span></div><div class="track"><span style="width:${pct}%"></span></div><div class="goal-item-foot"><span>${pct}% complete</span><span>${fmt(left)} remaining</span></div><div style="margin:10px 0;font-size:12px;font-weight:650">${plan(g)}</div><div class="goal-item-actions">${g.bought ? "<b>Bought ✓</b>" : `${g.saved >= g.target ? `<button class="primary" data-buy="${g.id}">I bought it</button>` : `<button class="primary" data-addsave="${g.id}">Add savings</button>`}<button class="secondary" data-editgoal="${g.id}">Edit</button>`}<button class="secondary" data-deletegoal="${g.id}">Delete</button></div></article>`;
    })
    .join("");
  grid
    .querySelectorAll("[data-editgoal]")
    .forEach((b) => b.addEventListener("click", () => openGoal(b.dataset.editgoal)));
  grid
    .querySelectorAll("[data-addsave]")
    .forEach((b) => b.addEventListener("click", () => openContribution(b.dataset.addsave)));
  grid
    .querySelectorAll("[data-deletegoal]")
    .forEach((b) => b.addEventListener("click", () => deleteGoal(b.dataset.deletegoal)));
}
function renderInsights() {
  let s = sums(),
    expenses = state.transactions.filter((t) => t.type === "expense"),
    catsTotal = {};
  expenses.forEach((t) => (catsTotal[t.category] = (catsTotal[t.category] || 0) + +t.amount));
  let top = Object.entries(catsTotal).sort((a, b) => b[1] - a[1])[0];
  $("#avgExpense").textContent = fmt(expenses.length ? s.expense / expenses.length : 0);
  $("#topCategory").textContent = top ? top[0] : "—";
  $("#savingRate").textContent = (s.income ? Math.round((s.saved / s.income) * 100) : 0) + "%";
  $("#txCount").textContent = state.transactions.length;
  let tips = [];
  const now = new Date(),
    sum = (a) => a.reduce((n, t) => n + +t.amount, 0),
    cur = expenses.filter((t) => t.date.startsWith(today().slice(0, 7))),
    prev = sum(
      expenses.filter((t) =>
        t.date.startsWith(iso(new Date(now.getFullYear(), now.getMonth() - 1, 1)).slice(0, 7)),
      ),
    ),
    spent = sum(cur);
  if (!expenses.length) tips.push(["No spending yet", "Add your first expense to see your patterns here."]);
  else {
    tips.push([
      "This month vs last month",
      prev
        ? `${fmt(spent)} so far this month, ${fmt(prev)} in all of last month.`
        : `${fmt(spent)} spent this month. Nothing recorded last month to compare.`,
    ]);
    if (spent) {
      const daily = spent / now.getDate(),
        big = cur.reduce((a, t) => (+t.amount > +a.amount ? t : a));
      tips.push(
        ["Daily average", `${fmt(Math.round(daily))} a day this month.`],
        ["How long your money lasts", lasts(s.balance)],
        ["Biggest expense this month", `${big.title}: ${fmt(big.amount)}`],
      );
    }
    tips.push(["Top category", `${top[0]}: ${fmt(top[1])} in total.`], ["This week vs last week", week()]);
  }
  $("#insightCards").innerHTML = tips
    .map(([k, v]) => `<article class="insight"><h3>${esc(k)}</h3><p>${esc(v)}</p></article>`)
    .join("");
}
