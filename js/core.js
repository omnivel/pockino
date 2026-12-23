const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const fmt = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(n) || 0);
const iso = (x) =>
  `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
const today = () => iso(new Date());
const dateOffset = (d) => {
  let x = new Date();
  x.setDate(x.getDate() - d);
  return iso(x);
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const cats = {
  income: ["Pocket money", "Gift", "Other income"],
  expense: ["Food & snacks", "Transport", "Education", "Entertainment", "Shopping", "Other"],
  saving: ["Savings"],
};
const colors = {
  "Food & snacks": "#4d9b78",
  Transport: "#80b8a0",
  Education: "#d4a64f",
  Entertainment: "#8b8fc8",
  Shopping: "#d67c68",
  Other: "#91a098",
};
const iconPaths = {
  income: '<path d="M12 19V6m-5.5 5.5L12 6l5.5 5.5"/>',
  expense: '<path d="M12 5v13m-5.5-5.5L12 18l5.5-5.5"/>',
  saving: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.5v7M8.5 12h7"/>',
  food: '<path d="M6 3v6.5a2.5 2.5 0 0 0 5 0V3M8.5 3v18"/><path d="M17.5 21V3c-2.3 1.3-3.5 3.8-3.5 7 0 2 .8 3 3.5 3"/>',
  transport:
    '<rect x="4" y="3.5" width="16" height="14.5" rx="3"/><path d="M4 11h16M7.5 18v2.5M16.5 18v2.5M8 14.5h.01M16 14.5h.01"/>',
  education:
    '<path d="m2.5 9 9.5-4.5L21.5 9 12 13.5z"/><path d="M6 11.2v4.6c1.6 1.7 3.6 2.7 6 2.7s4.4-1 6-2.7v-4.6M21.5 9v5.5"/>',
  entertainment: '<rect x="3" y="5" width="18" height="14" rx="3.5"/><path d="m10.3 9.6 4.4 2.4-4.4 2.4z"/>',
  shopping:
    '<path d="M5.2 8.5h13.6l-.9 10.8a2 2 0 0 1-2 1.7H8.1a2 2 0 0 1-2-1.7z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
  edit: '<path d="M4 20h4.2L19.4 8.8a2.1 2.1 0 0 0 0-3l-1.2-1.2a2.1 2.1 0 0 0-3 0L4 15.8z"/><path d="m13.5 6.5 4 4"/>',
  trash:
    '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l.9 12.1a2 2 0 0 0 2 1.9h6.2a2 2 0 0 0 2-1.9L18 7"/><path d="M9 7V5.2a1.7 1.7 0 0 1 1.7-1.7h2.6A1.7 1.7 0 0 1 15 5.2V7"/>',
  other: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
};
const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name] || iconPaths.other}</svg>`;
function sanitize(d) {
  const id = (v) => String(v || "").replace(/[^\w-]/g, ""),
    day = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x) && iso(new Date(x + "T00:00:00")) === x, // 31 Feb fails
    pos = (v) => Number.isFinite(+v) && +v > 0,
    txt = (v) => String(v ?? "").slice(0, 80),
    list = (a) => (Array.isArray(a) ? a : []).filter(Boolean);
  return {
    transactions: list(d.transactions)
      .filter((t) => ["income", "expense", "saving"].includes(t.type) && pos(t.amount) && day(t.date))
      .map((t) => ({
        id: id(t.id) || uid(),
        title: txt(t.title),
        category: txt(t.category),
        type: t.type,
        amount: +t.amount,
        date: t.date,
        goalId: id(t.goalId) || null,
        ref: id(t.ref),
        auto: t.auto ? 1 : 0,
      })),
    goals: list(d.goals)
      .filter((g) => pos(g.target) && day(g.targetDate))
      .map((g) => ({
        id: id(g.id) || uid(),
        name: txt(g.name),
        target: +g.target,
        saved: Math.max(0, +g.saved || 0),
        targetDate: g.targetDate,
        bought: !!g.bought,
      })),
    budgets: Object.fromEntries(
      Object.entries(d.budgets || {})
        .filter((x) => pos(x[1]))
        .map(([k, v]) => [txt(k), +v]),
    ),
    repeats: list(d.repeats)
      .filter(
        (r) =>
          ["income", "expense"].includes(r.type) &&
          ["weekly", "monthly"].includes(r.freq) &&
          pos(r.amount) &&
          day(r.next),
      )
      .map((r) => ({
        id: id(r.id) || uid(),
        title: txt(r.title),
        category: txt(r.category),
        type: r.type,
        amount: +r.amount,
        freq: r.freq,
        next: r.next,
        day: +r.day || 1,
      })),
    name: txt(d.name).slice(0, 20),
    loans: list(d.loans)
      .filter((l) => pos(l.amount) && ["gave", "took"].includes(l.dir))
      .map((l) => ({
        id: id(l.id) || uid(),
        who: txt(l.who).slice(0, 30),
        amount: +l.amount,
        dir: l.dir,
        done: l.done ? 1 : 0,
      })),
    autoPct: Math.min(50, +d.autoPct || 0),
    clean: d.clean ? 1 : 0,
  };
}
let state,
  raw = null;
try {
  raw = localStorage.getItem("moneywise-v1");
  state = JSON.parse(raw);
  if (state && Array.isArray(state.transactions) && Array.isArray(state.goals)) state = sanitize(state);
} catch (e) {
  state = null;
  try {
    if (raw) localStorage.setItem("moneywise-corrupt", raw);
  } catch (x) {}
}
if (!state || !Array.isArray(state.transactions) || !Array.isArray(state.goals))
  state = { transactions: [], goals: [], budgets: {}, clean: 1 };
// Dates follow the chosen language.
const locale = () => (document.documentElement.lang === "hi" ? "hi-IN" : "en-IN");
// languages.js provides window.translate. Browser pop-ups need their text translated first.
const say = (text) => (window.translate ? window.translate(text) : text);
const askYesNo = (text) => confirm(say(text));
const askText = (text) => prompt(say(text));
// Newest date first. On the same date, the entry added last comes first.
const newestFirst = (list) =>
  list
    .map((t, i) => [t, i])
    .sort(([a, i], [b, j]) => b.date.localeCompare(a.date) || j - i)
    .map(([t]) => t);
// Rounded down, so 99.6% never shows as 100%.
const goalPercent = (g) => Math.min(100, Math.floor((g.saved / g.target) * 100));
function plan(g) {
  let left = g.target - g.saved;
  if (left <= 0) return "Goal reached";
  let days = Math.round((new Date(g.targetDate + "T00:00:00") - new Date(today() + "T00:00:00")) / 864e5);
  if (days < 0) return `Target date has passed · ${fmt(left)} still needed`;
  if (days === 0) return `Due today · ${fmt(left)} needed`;
  return `${days} day${days > 1 ? "s" : ""} left · save ${fmt(Math.ceil(left / days))} a day`;
}
function save() {
  autoSave();
  try {
    localStorage.setItem("moneywise-v1", JSON.stringify(state));
  } catch (e) {
    setTimeout(() => notify("Could not save. Browser storage is full or blocked."));
  }
}
let activeType = "income",
  toastTimer;
function notify(msg) {
  let t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
}
function sums() {
  let income = 0,
    expense = 0,
    saved = 0;
  state.transactions.forEach((t) => {
    if (t.type === "income") income += +t.amount;
    else if (t.type === "expense") expense += +t.amount;
    else if (!state.goals.find((g) => g.id === t.goalId)?.bought) saved += +t.amount;
  });
  return {
    income,
    expense,
    saved,
    balance:
      Math.round(
        (income -
          expense -
          saved +
          (state.loans || []).reduce(
            (a, l) => a + (l.done ? 0 : l.dir === "gave" ? -l.amount : l.amount),
            0,
          )) *
          100,
      ) / 100,
  };
}
function dateLabel(d) {
  return new Date(d + "T00:00:00").toLocaleDateString(locale(), {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
function esc(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
}
function switchView(v) {
  $$(".section-view").forEach((x) => x.classList.toggle("active", x.id === "view-" + v));
  $$("[data-view]").forEach((x) => x.classList.toggle("active", x.dataset.view === v));
  $("#crumbName").textContent = {
    dashboard: "Overview",
    transactions: "Transactions",
    goals: "Savings goals",
    insights: "Insights",
    plan: "Budget & tools",
  }[v];
  window.scrollTo({ top: 0, behavior: "smooth" });
  render();
}
$$("[data-view]").forEach((b) => b.addEventListener("click", () => switchView(b.dataset.view)));
$$("[data-goto]").forEach((b) => b.addEventListener("click", () => switchView(b.dataset.goto)));
