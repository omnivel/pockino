function health(g) {
  const left = g.target - g.saved,
    days = Math.round((new Date(g.targetDate + "T00:00:00") - new Date(today() + "T00:00:00")) / 864e5);
  if (left <= 0 || days <= 0) return "";
  const first = state.transactions.reduce((m, t) => (t.date < m ? t.date : m), today());
  if (first > dateOffset(6)) return "";
  let span = 7;
  while (span < 28 && first <= dateOffset(span)) span++;
  const recent = state.transactions.filter((t) => t.date >= dateOffset(span - 1)),
    sum = (type) => recent.filter((t) => t.type === type).reduce((a, t) => a + t.amount, 0),
    spare = (sum("income") - sum("expense")) / span,
    need = left / days;
  if (spare >= need) return `<br>✅ On track: you keep about ${fmt(Math.floor(spare))} a day.`;
  const by = {};
  recent
    .filter((t) => t.type === "expense")
    .forEach((t) => (by[t.category] = (by[t.category] || 0) + t.amount));
  const top = Object.keys(by).sort((a, b) => by[b] - by[a])[0];
  return `<br>⚠️ Behind: ${fmt(Math.ceil(need - Math.max(0, spare)))} a day short.${top ? `<br>Try spending less on ${esc(top)}.` : ""}`;
}
const basePlan = plan;
plan = (g) => basePlan(g) + health(g);
function renderLoans() {
  $("#loanList").innerHTML =
    (state.loans || [])
      .filter((l) => !l.done)
      .map(
        (l) =>
          `<div class="auto"><span>${esc(l.who)} ${l.dir === "gave" ? "owes you" : "is owed"} ${fmt(l.amount)}</span><button type="button" class="secondary" data-settle="${l.id}">Settled</button></div>`,
      )
      .join("") || "<p>No open udhaar.</p>";
}
$$("[data-loan]").forEach(
  (b) =>
    (b.onclick = () => {
      const who = $("#loanWho").value.trim(),
        amount = +$("#loanAmt").value,
        dir = b.dataset.loan;
      if (!who || !(amount > 0)) return notify("Enter a name and amount.");
      if (dir === "gave" && amount > sums().balance)
        return notify(`Available balance is ${fmt(sums().balance)}.`);
      (state.loans || (state.loans = [])).push({ id: uid(), who, amount, dir, done: 0 });
      save();
      $("#loanWho").value = $("#loanAmt").value = "";
      render();
    }),
);
$("#loanList").addEventListener("click", (e) => {
  const l = (state.loans || []).find((x) => x.id === e.target.dataset.settle);
  if (!l) return;
  if (l.dir === "took" && l.amount > sums().balance) return notify("Not enough balance to pay this back.");
  l.done = 1;
  save();
  render();
  notify("Udhaar settled.");
});
function renderReport() {
  const sel = $("#repMonth"),
    months = [...new Set([today().slice(0, 7), ...state.transactions.map((t) => t.date.slice(0, 7))])]
      .sort()
      .reverse(),
    keep = sel.value;
  sel.innerHTML = months
    .map(
      (m) =>
        `<option value="${m}">${new Date(m + "-01T00:00:00").toLocaleDateString(locale(), { month: "long", year: "numeric" })}</option>`,
    )
    .join("");
  sel.value = months.includes(keep) ? keep : months[0];
  const m = sel.value,
    [y, n] = m.split("-"),
    prev = iso(new Date(+y, n - 2, 1)).slice(0, 7),
    cat = (c, month) =>
      state.transactions
        .filter((t) => t.type === "expense" && t.category === c && t.date.startsWith(month))
        .reduce((a, t) => a + t.amount, 0);
  const rows = [...new Set(state.transactions.filter((t) => t.type === "expense").map((t) => t.category))]
    .map((c) => [c, cat(c, m), cat(c, prev)])
    .filter((r) => r[1] || r[2])
    .sort((a, b) => b[1] - a[1]);
  $("#repBody").innerHTML =
    `<p><b>Received ${fmt(sumOf("income", m))} · Spent ${fmt(sumOf("expense", m))} · Saved ${fmt(sumOf("saving", m))}</b></p>` +
    rows
      .map(
        ([c, a, b]) =>
          `<div class="auto"><span>${esc(c)}: ${fmt(a)}</span><span>${a === b ? "same" : (a > b ? "▲ " : "▼ ") + fmt(Math.abs(a - b))} vs previous month</span></div>`,
      )
      .join("");
}
$("#repMonth").onchange = renderReport;
const moreRender = render;
render = function () {
  moreRender();
  renderLoans();
  renderReport();
};
