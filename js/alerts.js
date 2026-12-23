function txWarnCheck() {
  const w = $("#txWarn");
  let amt = +$("#txAmount").value,
    bal = sums().balance;
  if (editingId) {
    const t = state.transactions.find((x) => x.id === editingId);
    if (t && t.type === "expense") bal += +t.amount;
  }
  const over = activeType === "expense" && amt > 0 && amt > bal;
  if (over)
    $("#txWarnText").textContent =
      `This is ${fmt(Math.round((amt - bal) * 100) / 100)} more than your available balance (${fmt(Math.max(0, bal))}). Did you forget to add money you received?`;
  w.classList.toggle("show", over);
}
$("#txAmount").addEventListener("input", txWarnCheck);
$$("[data-amt]").forEach((b) => b.addEventListener("click", txWarnCheck));
$$("#typeSwitch button").forEach((b) => b.addEventListener("click", txWarnCheck));
new MutationObserver(txWarnCheck).observe($("#txModal"), { attributes: true, attributeFilter: ["class"] });
$("#txForm").addEventListener("submit", () => {
  if (activeType !== "expense" || $("#txModal").classList.contains("open")) return;
  const bal = sums().balance;
  if (bal < 0) notify(`Saved. You have spent ${fmt(Math.round(-bal * 100) / 100)} more than you received.`);
});
let quickN = 0;
$("#quickForm").addEventListener(
  "submit",
  () => {
    quickN = state.transactions.length;
  },
  true,
);
$("#quickForm").addEventListener("submit", () => {
  const t = state.transactions[state.transactions.length - 1];
  if (state.transactions.length > quickN && t && t.type === "expense" && sums().balance < 0)
    notify(`Added. You have spent ${fmt(Math.round(-sums().balance * 100) / 100)} more than you received.`);
});
/* in-app notifications: sab user ke apne data se */
function notices() {
  const out = [],
    now = today(),
    m = now.slice(0, 7),
    money = (n) => fmt(Math.round(n * 100) / 100),
    days = (d) => Math.round((new Date(d + "T00:00:00") - new Date(now + "T00:00:00")) / 864e5),
    add = (key, title, text) => out.push({ key, title, text });
  const bal = sums().balance;
  if (!state.transactions.length) add("start", "Get started", "Add your pocket money to see your balance.");
  if (bal < 0)
    add("neg:" + m, "Balance is below zero", `You have spent ${money(-bal)} more than you received.`);
  Object.entries(state.budgets || {}).forEach(([cat, limit]) => {
    if (!(limit > 0)) return;
    const spent = state.transactions
      .filter((t) => t.type === "expense" && t.category === cat && t.date.startsWith(m))
      .reduce((a, t) => a + +t.amount, 0);
    if (spent > limit)
      add(`over:${cat}:${m}`, `${cat} limit crossed`, `${money(spent)} spent, limit is ${money(limit)}.`);
    else if (spent >= limit * 0.8)
      add(`near:${cat}:${m}`, `${cat} limit almost used`, `${money(limit - spent)} left this month.`);
  });
  (state.repeats || []).forEach((r) => {
    const d = days(r.next);
    if (d > 0 && d <= 3)
      add(
        `rep:${r.id}:${r.next}`,
        `${r.title} is coming up`,
        `${money(r.amount)} will be added on ${dateLabel(r.next)}.`,
      );
  });
  state.goals.forEach((g) => {
    const left = g.target - g.saved;
    if (left <= 0) return add("done:" + g.id, `${g.name}: goal reached`, `You saved ${money(g.saved)}.`);
    const d = days(g.targetDate);
    if (d < 0) add("late:" + g.id, `${g.name}: target date passed`, `${money(left)} still needed.`);
    else if (d <= 7)
      add(
        "soon:" + g.id,
        `${g.name}: due ${d ? `in ${d} day${d > 1 ? "s" : ""}` : "today"}`,
        `${money(left)} still needed.`,
      );
  });
  if (state.transactions.length && !state.transactions.some((t) => t.date === now))
    add("day:" + now, "Nothing logged today", "Add today’s spending so your balance stays correct.");
  return out;
}
const seenNotices = () => {
  try {
    return JSON.parse(localStorage.getItem("moneywise-notif-seen")) || [];
  } catch (e) {
    return [];
  }
};
function notifDot() {
  const seen = seenNotices();
  $("#notifDot").hidden = !notices().some((n) => !seen.includes(n.key));
}
$("#notifBtn").addEventListener("click", () => {
  const list = notices(),
    bell = $("#notifBtn svg").outerHTML;
  $("#notifList").innerHTML = list.length
    ? `<div class="set-group">${list.map((n) => `<div class="set-row"><span class="set-ic">${bell}</span><span class="set-tx"><b>${esc(n.title)}</b><small>${esc(n.text)}</small></span></div>`).join("")}</div>`
    : "<p>No new notifications.</p>";
  try {
    localStorage.setItem("moneywise-notif-seen", JSON.stringify(list.map((n) => n.key)));
  } catch (e) {}
  $("#notifDot").hidden = true;
  $("#notifModal").classList.add("open");
});
const notifPrevRender = render;
render = function () {
  notifPrevRender();
  notifDot();
};
$("#autoPct").onchange = (e) => {
  state.transactions.forEach((t) => (t.auto = 1));
  state.autoPct = +e.target.value;
  save();
  render();
  notify(
    state.autoPct ? (nextGoal() ? "Auto-save is on." : "On. Create a goal to start.") : "Auto-save is off.",
  );
};
$("#icsBtn").onclick = () => {
  const g = nextGoal(),
    days = g
      ? Math.round((new Date(g.targetDate + "T00:00:00") - new Date(today() + "T00:00:00")) / 864e5)
      : 0;
  if (days < 1) return notify("Create a goal with a future date first.");
  const n = Math.floor((days - 1) / 7) + 1,
    d = (x) => x.replace(/-/g, ""),
    name = g.name.replace(/[\\;,\r\n]/g, " ");
  download(
    "pockino-reminder.ics",
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Pockino//EN",
      "BEGIN:VEVENT",
      `UID:${g.id}@pockino`,
      `DTSTAMP:${d(today())}T000000Z`,
      `DTSTART;VALUE=DATE:${d(dateOffset(-1))}`,
      `RRULE:FREQ=WEEKLY;UNTIL=${d(g.targetDate)}`,
      `SUMMARY:Save ₹${Math.ceil((g.target - g.saved) / n)} for ${name}`,
      "BEGIN:VALARM",
      "TRIGGER:PT9H",
      "ACTION:DISPLAY",
      "DESCRIPTION:Savings reminder",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n"),
    "text/calendar",
  );
  notify("Open the file to add the reminder.");
};
const autoRender = render;
render = function () {
  autoRender();
  $("#autoPct").value = state.autoPct || 0;
};
function learned(title) {
  const words = (x) =>
      (
        String(x)
          .toLowerCase()
          .match(/[a-z]{3,}/g) || []
      ).filter((w) => !["with", "for", "the", "from", "and"].includes(w)),
    w = words(title),
    score = {};
  state.transactions.forEach((t, i) => {
    if (t.type !== "expense" || t.category === "Other" || t.goalId) return;
    const n = words(t.title).filter((x) => w.includes(x)).length;
    if (n) score[t.category] = (score[t.category] || 0) + n * (1 + i / state.transactions.length);
  });
  return Object.keys(score).sort((a, b) => score[b] - score[a])[0];
}
const smart = (fn) => (x) => {
  const t = fn(x);
  if (t && t.type === "expense") t.category = learned(t.title) || t.category;
  return t;
};
parseQuick = smart(parseQuick);
parseSMS = smart(parseSMS);
$("#txTitle").addEventListener("input", (e) => {
  const c = !editingId && activeType === "expense" && learned(e.target.value);
  if (c) $("#txCat").value = c;
});
function extraInsights() {
  const ex = state.transactions.filter((t) => t.type === "expense" && !t.goalId),
    out = [];
  if (!ex.length) return;
  const first = ex.reduce((m, t) => (t.date < m ? t.date : m), today()),
    by = Array(7).fill(0),
    cnt = Array(7).fill(0),
    dow = (d) => new Date(d + "T00:00:00").getDay();
  for (let i = 1; i <= 56 && dateOffset(i) >= first; i++) {
    const d = dateOffset(i);
    cnt[dow(d)]++;
    by[dow(d)] += ex.filter((t) => t.date === d).reduce((a, t) => a + t.amount, 0);
  }
  if (first <= dateOffset(14)) {
    const n = new Date(),
      last = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate();
    let sum = ex.filter((t) => t.date.startsWith(today().slice(0, 7))).reduce((a, t) => a + t.amount, 0);
    for (let i = 1; i <= last - n.getDate(); i++) {
      const k = dow(dateOffset(-i));
      sum += cnt[k] ? by[k] / cnt[k] : 0;
    }
    out.push([
      "Month-end forecast",
      `About ${fmt(Math.round(sum))} spent by month end, based on your weekday pattern.`,
    ]);
  }
  const odd = ex
    .filter((t) => t.date >= dateOffset(13))
    .find((t) => {
      const a = ex
        .filter((x) => x.category === t.category && x.id !== t.id)
        .map((x) => x.amount)
        .sort((p, q) => p - q);
      return a.length >= 4 && t.amount > 2.5 * a[a.length >> 1];
    });
  if (odd)
    out.push([
      "Unusual expense",
      `${odd.title}: ${fmt(odd.amount)} is far above your usual ${odd.category} spend.`,
    ]);
  $("#insightCards").insertAdjacentHTML(
    "beforeend",
    out.map(([k, v]) => `<article class="insight"><h3>${esc(k)}</h3><p>${esc(v)}</p></article>`).join(""),
  );
}
const aiRender = render;
render = function () {
  aiRender();
  extraInsights();
};

/*
  Smart alerts on the home screen. They are worked out again on every render,
  so adding, editing or deleting an entry changes them straight away.
*/
const daysUntil = (date) =>
  Math.round((new Date(date + "T00:00:00") - new Date(today() + "T00:00:00")) / 864e5);
function smartAlerts() {
  const list = [],
    add = (tone, text, title) => list.push({ tone, text, title }),
    total = (entries) => entries.reduce((a, t) => a + +t.amount, 0),
    expenses = state.transactions.filter((t) => t.type === "expense");

  // 1. Uses dates: amount still needed divided by days left, rounded up to a full rupee.
  const open = state.goals.filter((g) => g.saved < g.target);
  const next = open
    .filter((g) => daysUntil(g.targetDate) > 0)
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate))[0];
  if (next) {
    const days = daysUntil(next.targetDate),
      perDay = Math.ceil((next.target - next.saved) / days);
    add(
      "info",
      `Save ${fmt(perDay)} a day to reach ${open.length > 1 ? `“${next.name}”` : "your goal"} in ${days} ${days === 1 ? "day" : "days"}.`,
    );
  } else if (!state.goals.length) add("info", "Set a savings goal to see how much to save each day.");
  else if (!open.length) add("good", "You have saved enough for every goal. Well done!");
  open
    .filter((g) => daysUntil(g.targetDate) <= 0)
    .forEach((g) => {
      const need = fmt(g.target - g.saved);
      if (daysUntil(g.targetDate) === 0) add("warn", `“${g.name}” is due today. You still need ${need}.`);
      else add("warn", `The date for “${g.name}” has passed. You still need ${need}.`);
    });

  // 2. Biggest category as a share of all recorded spending.
  const byCategory = {};
  expenses.forEach((t) => (byCategory[t.category] = (byCategory[t.category] || 0) + +t.amount));
  const top = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];
  if (top) {
    const share = Math.round((top[1] / total(expenses)) * 100);
    add(share >= 40 ? "warn" : "info", `${top[0]} is ${share}% of your spending.`);
  } else add("info", "Add what you spend to see where your money goes.");

  // 3. Balance and monthly limits use the same rules as the bell.
  notices()
    .filter((n) => /^(neg|over|near):/.test(n.key))
    .forEach((n) => add("warn", n.text, n.title));

  // 4. This week (today and the 6 days before it) against the week before.
  const spentBetween = (from, to) =>
    total(expenses.filter((t) => t.date >= dateOffset(from) && t.date <= dateOffset(to)));
  const week = spentBetween(6, 0),
    before = spentBetween(13, 7),
    change = Math.round((week - before) * 100) / 100;
  if (week && before && change)
    add(
      change > 0 ? "warn" : "good",
      `You spent ${fmt(week)} this week, ${fmt(Math.abs(change))} ${change > 0 ? "more" : "less"} than the 7 days before.`,
    );

  // 5. Uses dates: a gap in recording.
  if (state.transactions.length) {
    const gap = -daysUntil(newestFirst(state.transactions)[0].date);
    if (gap >= 3) add("warn", `No entries for ${gap} days. Add anything you missed.`);
  }
  return list;
}
const ALERT_ICONS = {
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  warn: '<path d="M12 4 2.8 20h18.4z"/><path d="M12 10v4M12 17h.01"/>',
  good: '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7L16 9.5"/>',
};
const alertsPrevRender = render;
render = function () {
  alertsPrevRender();
  $("#smartAlerts").innerHTML = smartAlerts()
    .map(
      (a) =>
        `<li class="${a.tone}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ALERT_ICONS[a.tone]}</svg><div>${a.title ? `<b>${esc(a.title)}</b>` : ""}<span>${esc(a.text)}</span></div></li>`,
    )
    .join("");
};
