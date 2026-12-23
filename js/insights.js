function safeText() {
  if (!state.transactions.length) return "Add your pocket money to get started.";
  const n = new Date(),
    end = iso(new Date(n.getFullYear(), n.getMonth() + 1, 0)),
    days = +end.slice(8) - n.getDate() + 1;
  let due = 0;
  (state.repeats || []).forEach((r) => {
    for (let d = r.next; d <= end; d = nextDate(d, r)) due += r.type === "income" ? r.amount : -r.amount;
  });
  const need = state.goals
    .filter((g) => g.saved < g.target)
    .reduce((a, g) => {
      const left = g.target - g.saved,
        t = Math.round((new Date(g.targetDate + "T00:00:00") - new Date(today() + "T00:00:00")) / 864e5) + 1;
      return a + left * Math.min(1, days / Math.max(1, t));
    }, 0);
  const free = Math.floor(sums().balance + due - need),
    extra = due ? ` Includes ${fmt(due)} of scheduled entries.` : "";
  return free > 0
    ? `Safe to spend: ${fmt(Math.floor(free / days))} a day this month${need ? `, after keeping ${fmt(Math.ceil(need))} for goals` : ""}.${extra}`
    : `You are ${fmt(-free)} short for this month${need ? "’s goal pace" : ""}.${extra}`;
}
function lasts(bal) {
  const first = state.transactions.reduce((m, t) => (t.date < m ? t.date : m), today());
  if (first > dateOffset(6)) return "Needs 7 days of entries for a fair estimate.";
  let n = 1;
  while (n < 30 && first <= dateOffset(n)) n++;
  const rate =
    state.transactions
      .filter((t) => t.type === "expense" && !t.goalId && t.date >= dateOffset(29))
      .reduce((a, t) => a + +t.amount, 0) / n;
  return bal <= 0
    ? "No available balance left."
    : rate
      ? `About ${Math.floor(bal / rate)} days, based on your last ${n} days.`
      : "No recent spending.";
}
function week() {
  const sum = (c, a, b) =>
    state.transactions
      .filter(
        (t) => t.type === "expense" && t.category === c && t.date >= dateOffset(a) && t.date <= dateOffset(b),
      )
      .reduce((n, t) => n + +t.amount, 0);
  const [c, d] = cats.expense.map((c) => [c, sum(c, 6, 0) - sum(c, 13, 7)]).sort((a, b) => b[1] - a[1])[0];
  return d > 0
    ? `${c} is up ${fmt(d)} compared with the 7 days before.`
    : "No category went up. Nice control.";
}
function renderExtra() {
  const h = new Date().getHours();
  $("#view-dashboard .hello h1").textContent =
    `Good ${h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"}${state.name ? ", " + state.name : ""}`;
  $("#userName").value = state.name || "";
  const days = new Set(state.transactions.map((t) => t.date));
  let streak = 0,
    i = days.has(today()) ? 0 : 1;
  while (days.has(dateOffset(i++))) streak++;
  const income = sumOf("income"),
    month = today().slice(0, 7),
    limits = Object.entries(state.budgets || {}).filter((x) => x[1] > 0),
    clamp = (v) => Math.max(0, Math.min(1, v || 0));
  const inside = limits.filter(
    ([c, l]) =>
      state.transactions
        .filter((t) => t.type === "expense" && t.category === c && t.date.startsWith(month))
        .reduce((a, t) => a + +t.amount, 0) <= l,
  ).length;
  const parts = [
    [40, clamp(sumOf("saving") / income / 0.2), "Try to save 20% of the money you receive."],
    [
      30,
      income ? clamp((income - sumOf("expense")) / income / 0.3) : 0,
      "Keep at least 30% of your money unspent.",
    ],
    [
      15,
      limits.length ? inside / limits.length : 0,
      limits.length ? "Bring spending back within your monthly limits." : "Set a monthly limit in Budget.",
    ],
    [15, clamp(streak / 7), "Record your money daily to build a 7 day streak."],
  ];
  const score = state.transactions.length ? Math.round(parts.reduce((a, p) => a + p[0] * p[1], 0)) : 0,
    weak = [...parts].sort((a, b) => b[0] * (1 - b[1]) - a[0] * (1 - a[1]))[0];
  $("#ring").style.setProperty("--p", score);
  $("#scoreNum").textContent = score;
  $("#scoreTitle").textContent =
    "Money score: " + (score >= 75 ? "strong" : score >= 45 ? "getting there" : "just starting");
  $("#scoreTip").textContent = !state.transactions.length
    ? "Add an entry to get your score."
    : (score >= 95 ? "Excellent. Keep this up." : weak[2]) +
      " Points: " +
      parts
        .map(
          (p, i) =>
            ["savings", "unspent", "budget", "streak"][i] + " " + Math.round(p[0] * p[1]) + "/" + p[0],
        )
        .join(", ") +
      ".";
  $("#streak").textContent = `Logging streak: ${streak} day${streak === 1 ? "" : "s"}`;
  $("#repeatList").innerHTML = (state.repeats || [])
    .map(
      (r) =>
        `<div class="auto"><span>${esc(r.title)}: ${fmt(r.amount)} ${r.freq}, next ${dateLabel(r.next)}</span><button class="secondary" data-stop="${r.id}">Stop</button></div>`,
    )
    .join("");
}
const prevRender = render;
render = function () {
  prevRender();
  renderExtra();
};
$("#repeatList").addEventListener("click", (e) => {
  const id = e.target.dataset.stop;
  if (!id) return;
  state.repeats = state.repeats.filter((r) => r.id !== id);
  save();
  render();
  notify("Automatic entry stopped.");
});
$("#userName").addEventListener("change", (e) => {
  state.name = e.target.value.trim();
  save();
  render();
});
$("#shareBtn").onclick = async () => {
  const m = today().slice(0, 7),
    text = `Pockino report (${m})\nReceived: ${fmt(sumOf("income", m))}\nSpent: ${fmt(sumOf("expense", m))}\nSaved: ${fmt(sumOf("saving", m))}`;
  try {
    if (navigator.share) await navigator.share({ text });
    else {
      await navigator.clipboard.writeText(text);
      notify("Report copied.");
    }
  } catch (e) {
    if (e.name !== "AbortError") notify("Could not share the report.");
  }
};
$("#simCat").innerHTML = cats.expense.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
const last30 = (f) =>
  state.transactions
    .filter((t) => f(t) && t.date >= dateOffset(29) && t.date <= today())
    .reduce((a, t) => a + +t.amount, 0);
function simulate() {
  const pct = +$("#simCut").value,
    cat = $("#simCat").value,
    g = state.goals.find((x) => x.id === $("#simGoal").value),
    out = $("#simOut");
  $("#simPct").textContent = pct + "%";
  const extra = (last30((t) => t.type === "expense" && t.category === cat) * pct) / 100,
    base = last30((t) => t.type === "saving"),
    left = g ? g.target - g.saved : 0;
  if (!g) {
    out.textContent = "Create a savings goal to try this.";
    return;
  }
  const days = (rate) => (rate > 0 ? Math.ceil((left / rate) * 30) : null),
    now = days(base),
    next = days(base + extra);
  if (!next || next > 3650) {
    out.textContent = "Not enough saving yet to forecast. Add savings or pick a category you spend on.";
    return;
  }
  const date = dateOffset(-next);
  out.textContent = `You free up ${fmt(Math.round(extra))} a month. If you save it, “${g.name}” is done around ${dateLabel(date)}${now && now > next ? `, ${now - next} days sooner` : ""}. ${date <= g.targetDate ? "That meets your target date." : "That is after your target date."} Based on the last 30 days.`;
}
function renderCalendar() {
  const n = new Date(),
    y = n.getFullYear(),
    m = n.getMonth(),
    count = new Date(y, m + 1, 0).getDate(),
    dates = Array.from({ length: count }, (_, i) => iso(new Date(y, m, i + 1)));
  const totals = dates.map((d) =>
      state.transactions
        .filter((t) => t.type === "expense" && t.date === d)
        .reduce((a, t) => a + +t.amount, 0),
    ),
    max = Math.max(1, ...totals);
  $("#cal").innerHTML =
    (locale() === "hi-IN" ? ["र", "सो", "मं", "बु", "गु", "शु", "श"] : ["S", "M", "T", "W", "T", "F", "S"])
      .map((d) => `<small>${d}</small>`)
      .join("") +
    "<span></span>".repeat(new Date(y, m, 1).getDay()) +
    dates
      .map(
        (d, i) =>
          `<button data-day="${d}" data-total="${totals[i]}" aria-label="${dateLabel(d)}, spent ${fmt(totals[i])}" style="background:${totals[i] ? `color-mix(in srgb,var(--red) ${Math.round(20 + (totals[i] / max) * 55)}%,var(--surface-2))` : "var(--surface-2)"}">${i + 1}</button>`,
      )
      .join("");
  const free = dates.filter((d, i) => d <= today() && !totals[i]).length;
  $("#calInfo").textContent =
    `Darker means more spending. Days with no recorded spending: ${free}. Tap a day.`;
}
$("#cal").addEventListener("click", (e) => {
  const d = e.target.dataset;
  if (d.day) $("#calInfo").textContent = `${dateLabel(d.day)}: ${fmt(d.total)} spent`;
});
["simGoal", "simCat", "simCut"].forEach((id) => $("#" + id).addEventListener("input", simulate));
const extraRender = render;
render = function () {
  extraRender();
  const keep = $("#simGoal").value,
    open = state.goals.filter((g) => g.saved < g.target);
  $("#simGoal").innerHTML =
    open.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join("") ||
    '<option value="">No open goal</option>';
  if (open.some((g) => g.id === keep)) $("#simGoal").value = keep;
  renderCalendar();
  simulate();
};
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
