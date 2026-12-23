function nextDate(date, r) {
  const d = new Date(date + "T00:00:00");
  if (r.freq === "weekly") {
    d.setDate(d.getDate() + 7);
    return iso(d);
  }
  const n = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  n.setDate(Math.min(r.day, new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate()));
  return iso(n);
}
function runRepeats() {
  let added = 0;
  (state.repeats || (state.repeats = [])).forEach((r) => {
    for (let i = 0; i < 120 && r.next <= today(); i++) {
      state.transactions.push({
        id: uid(),
        title: r.title,
        amount: r.amount,
        type: r.type,
        category: r.category,
        date: r.next,
        goalId: null,
      });
      r.next = nextDate(r.next, r);
      added++;
    }
  });
  if (added) {
    save();
    notify(`${added} automatic ${added > 1 ? "entries" : "entry"} added.`);
  }
}
$("#txForm").addEventListener("submit", () => {
  const freq = $("#txRepeat").value;
  if (!freq || activeType === "saving" || $("#txModal").classList.contains("open")) return;
  const t = [...state.transactions].reverse().find((t) => t.type === activeType),
    r = {
      id: uid(),
      title: t.title,
      amount: t.amount,
      type: t.type,
      category: t.category,
      freq,
      day: +t.date.slice(8),
    };
  r.next = nextDate(t.date, r);
  (state.repeats || (state.repeats = [])).push(r);
  save();
  runRepeats();
  render();
});
["#addMain", "#addTxPage"].forEach((s) =>
  $(s).addEventListener("click", () => ($("#repeatWrap").style.display = "")),
);
$("#txTable").addEventListener("click", (e) => {
  if (e.target.closest("[data-edit]")) $("#repeatWrap").style.display = "none";
});
$$("#typeSwitch button").forEach((b) =>
  b.addEventListener(
    "click",
    () => ($("#repeatWrap").style.display = b.dataset.type === "saving" ? "none" : ""),
  ),
);
const MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
// Hindi words for quick add ("बस 20 कल"), including text from Hindi voice input.
const hindi = (words) => new RegExp(`(?<![\\u0900-\\u097F])(${words})(?![\\u0900-\\u097F])`.normalize(), "g");
const has = (words) => ({ test: (s) => hindi(words).test(s) });
const readHindi = (text) =>
  text
    .normalize()
    .replace(/[०-९]/g, (d) => d.charCodeAt(0) - 0x0966)
    .replace(hindi("कल"), " kal ")
    .replace(hindi("परसों|परसो"), " parso ")
    .replace(hindi("आज|रुपये|रुपए|रुपया|रु"), " ");
const HINDI_EXPENSE = [
  ["Food & snacks", has("चाय|समोसा|समोसे|खाना|नाश्ता|लंच|पिज़्ज़ा|पिज्जा|बर्गर|मैगी|कैंटीन|जूस|मोमो|मोमोज")],
  ["Transport", has("बस|ऑटो|मेट्रो|रिक्शा|कैब|ट्रेन|पेट्रोल|किराया")],
  ["Entertainment", has("मूवी|फ़िल्म|फिल्म|सिनेमा|गेम|पार्टी")],
  ["Education", has("किताब|किताबें|पेन|कलम|कॉपी|नोटबुक|फ़ीस|फीस|कोर्स")],
  ["Shopping", has("शर्ट|जूते|कपड़े|गिफ्ट|शॉपिंग")],
];
const HINDI_INCOME = [
  ["Pocket money", has("पॉकेट मनी|पॉकेटमनी|जेबखर्च|जेब खर्च")],
  ["Gift", has("गिफ्ट|तोहफ़ा|तोहफा|उपहार")],
];
function parseQuick(text) {
  let s = readHindi(text).replace(/(\d),(?=\d{2,3}\b)/g, "$1"),
    date = today();
  const dm = s.match(
    /\b(\d{1,2})\s*(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i,
  );
  if (dm) {
    const y = new Date().getFullYear(),
      m = MON.indexOf(dm[2].slice(0, 3).toLowerCase());
    let d = new Date(y, m, +dm[1]);
    if (d.getMonth() !== m) return null; // 31 Feb does not exist
    if (iso(d) > today()) d.setFullYear(y - 1);
    date = iso(d);
    s = s.replace(dm[0], " ");
  } else if (/\bparso\b/i.test(s)) date = dateOffset(2);
  else if (/\b(yesterday|kal)\b/i.test(s)) date = dateOffset(1);
  const nums = s.match(/\d+(\.\d{1,2})?/g);
  if (!nums) return null;
  const raw = nums[nums.length - 1],
    amount = +raw;
  if (!(amount > 0 && amount <= 1000000)) return null;
  const at = s.lastIndexOf(raw),
    title = (s.slice(0, at) + s.slice(at + raw.length))
      .replace(/\b(yesterday|today|parso|kal|aaj|rs\.?)(?!\w)|[₹+]/gi, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 55);
  const saving = /^\s*(save|saved|bachat|bachaye)\b/i.test(s) || /^\s*(बचत|बचाए|बचाये)/.test(s);
  const income =
    !saving &&
    (s.trim().startsWith("+") ||
      hindi("मिला|मिले|मिली").test(s) ||
      HINDI_INCOME[0][1].test(s) ||
      /\b(received|mila|mile|mili|got|stipend|gift from)\b/i.test(s) ||
      /\b(mummy|mom|maa|papa|dad|dadi|dada|nani|nana|uncle|aunty|bhaiya|didi)\b.*\b(ne|se|gave|sent)\b/i.test(
        s,
      ) ||
      (/\bpocket money\b/i.test(s) && !/\b(se|from my|for|bought)\b/i.test(s)));
  const rules = income
    ? [["Pocket money", /\bpocket/i], ["Gift", /\bgift/i], ...HINDI_INCOME]
    : [
        ["Food & snacks", /\b(chai|samosa|food|lunch|snack|pizza|burger|maggi|canteen|juice|momo|khana)/i],
        ["Transport", /\b(bus|auto|metro|rickshaw|cab|uber|ola\b|train|petrol|fare)/i],
        ["Entertainment", /\b(movie|game|netflix|spotify|party)/i],
        ["Education", /\b(book|pen|notebook|fee|course|stationery|xerox|print)/i],
        ["Shopping", /\b(gift|shirt|shoes|clothes|shopping|amazon|flipkart)/i],
        ...HINDI_EXPENSE,
      ];
  const category = saving
    ? "Savings"
    : (rules.find((r) => r[1].test(s)) || [income ? "Other income" : "Other"])[0];
  return {
    id: uid(),
    title: title || category,
    amount,
    type: saving ? "saving" : income ? "income" : "expense",
    category,
    date,
    goalId: null,
  };
}
function parseSMS(x) {
  if (
    !/\b(debited|credited|spent|paid|sent|received|withdrawn)\b/i.test(x) ||
    /\b(otp|failed|declined|request(ed)?|will be)\b/i.test(x)
  )
    return null;
  const am =
      x.match(/(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i) ||
      x.match(/(?:debited|credited)\s+(?:by|with|for)\s+([\d,]+(?:\.\d{1,2})?)/i),
    amount = am ? +am[1].replace(/,/g, "") : 0;
  if (!(amount > 0 && amount <= 1000000)) return null;
  const out = /\b(debited|spent|paid|sent|withdrawn)\b/i.test(x),
    who = x.match(
      out
        ? /\b(?:to|at)\s+(?:vpa\s+)?([a-z][\w.@& -]{1,30}?)(?=\s+(?:on|ref(?:no)?|upi|via|avl)\b|\.(?:\s|$)|[,(;]|$)/i
        : /\bfrom\s+(?:vpa\s+)?([a-z][\w.@& -]{1,30}?)(?=\s+(?:on|ref(?:no)?|upi|via|avl)\b|\.(?:\s|$)|[,(;]|$)/i,
    ),
    name = who ? who[1].trim() : "";
  let date = today();
  const d = x.match(
    /\b(\d{1,2})[-\/ ]?(\d{1,2}|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[-\/ ]?(\d{4}|\d{2})\b/i,
  );
  if (d) {
    const m = isNaN(d[2]) ? MON.indexOf(d[2].toLowerCase()) : d[2] - 1,
      v = new Date(d[3].length === 2 ? 2000 + +d[3] : +d[3], m, +d[1]);
    if (m >= 0 && m < 12 && iso(v) <= date) date = iso(v);
  }
  const rules = [
    ["Food & snacks", /zomato|swiggy|canteen|cafe|food|domino/i],
    ["Transport", /uber|\bola\b|rapido|irctc|metro|petrol/i],
    ["Entertainment", /bookmyshow|netflix|spotify|pvr|inox/i],
    ["Education", /book|stationery|school|college|course/i],
    ["Shopping", /amazon|flipkart|myntra|meesho/i],
  ];
  const category = out ? (rules.find((r) => r[1].test(name)) || ["Other"])[0] : "Other income",
    ref = (x.match(/(?:ref(?:\s*no)?|utr|rrn)[\s.:#-]*(\d{6,})/i) || [])[1] || "";
  return {
    id: uid(),
    title: (name || "Bank SMS").slice(0, 55),
    amount,
    type: out ? "expense" : "income",
    category,
    date,
    goalId: null,
    ref,
  };
}
function nextGoal() {
  return state.goals
    .filter((g) => g.saved < g.target)
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate))[0];
}
function autoSave() {
  if (!(state.autoPct > 0)) return;
  state.transactions
    .filter((t) => t.type === "income" && !t.auto && !t.id.startsWith("demo-"))
    .forEach((t) => {
      t.auto = 1;
      const g = nextGoal();
      if (!g) return;
      const a = Math.floor(Math.min((t.amount * state.autoPct) / 100, g.target - g.saved, sums().balance));
      if (a > 0) {
        g.saved += a;
        state.transactions.push({
          id: uid(),
          title: "Auto-save · " + g.name,
          amount: a,
          type: "saving",
          category: "Savings",
          date: t.date,
          goalId: g.id,
        });
      }
    });
}
function parseMany(text) {
  if (/\b(a\/c|acct|upi|otp|debited|credited)\b/i.test(text)) {
    const m = parseSMS(text);
    return m ? [m] : [];
  }
  const p = text.split(/\s*(?:;|,\s+|\s+(?:aur|और)\s+)\s*/i).filter(Boolean);
  return (p.length > 1 && p.every((x) => /\d/.test(x)) ? p : [text]).map(parseQuick).filter(Boolean);
}
const kind = { income: "Received", expense: "Expense", saving: "Save to goal" };
$("#quickInput").addEventListener("input", (e) => {
  const l = parseMany(e.target.value);
  $("#quickHint").textContent = l.length
    ? l.map((t) => `${kind[t.type]}: ${fmt(t.amount)}, ${t.category}, ${dateLabel(t.date)}`).join(" | ")
    : "Type what it was and the amount";
});
$("#quickForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const l = parseMany($("#quickInput").value);
  if (!l.length) return notify("Add an amount, like “chai 20”.");
  let n = 0,
    why = "";
  l.forEach((t) => {
    if (t.ref && state.transactions.some((x) => x.ref === t.ref)) return (why = "This SMS is already added.");
    if (t.type === "saving") {
      const g = state.goals
        .filter((g) => g.saved < g.target)
        .sort((a, b) => a.targetDate.localeCompare(b.targetDate))[0];
      if (!g) return (why = "Create a savings goal first.");
      if (t.amount > sums().balance) return (why = `Available balance is ${fmt(sums().balance)}.`);
      if (t.amount > g.target - g.saved) return (why = `This goal only needs ${fmt(g.target - g.saved)}.`);
      g.saved += t.amount;
      t.goalId = g.id;
      t.title = "Savings contribution · " + g.name;
    }
    state.transactions.push(t);
    n++;
  });
  if (!n) return notify(why);
  save();
  e.target.reset();
  $("#quickHint").textContent = `${n} added.${why ? " Skipped: " + why : ""}`;
  render();
});
$("#goalGrid").addEventListener("click", (e) => {
  const id = e.target.dataset.buy,
    g = state.goals.find((x) => x.id === id);
  if (!g || !askYesNo(`Record “${g.name}” as bought for ${fmt(g.saved)}?`)) return;
  g.bought = true;
  state.transactions.push({
    id: uid(),
    title: "Bought: " + g.name,
    amount: g.saved,
    type: "expense",
    category: "Shopping",
    date: today(),
    goalId: g.id,
  });
  save();
  render();
  notify("Purchase recorded.");
});
