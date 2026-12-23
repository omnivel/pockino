try {
  $("#aiKey").value = sessionStorage.getItem("pk-ai") || "";
} catch (e) {}
async function gemini(parts) {
  const key = $("#aiKey").value.trim();
  if (!key) throw Error("Paste your Gemini API key first.");
  try {
    sessionStorage.setItem("pk-ai", key);
  } catch (e) {}
  const base = "https://generativelanguage.googleapis.com/v1beta/",
    headers = { "x-goog-api-key": key, "Content-Type": "application/json" },
    l = await fetch(base + "models?pageSize=200", { headers });
  if (!l.ok) throw Error(`Google rejected the request (${l.status}). Check the key.`);
  const models = (await l.json()).models
    .map((m) => m.name)
    .filter((n) => /^models\/gemini-[\d.]+-flash$/.test(n))
    .sort((a, b) => parseFloat(b.slice(14)) - parseFloat(a.slice(14)));
  let code = "no model";
  for (const m of models.slice(0, 4)) {
    const r = await fetch(base + m + ":generateContent", {
      method: "POST",
      headers,
      body: JSON.stringify({ contents: [{ parts }] }),
    });
    if (r.ok) {
      const j = await r.json(),
        text = (j.candidates?.[0]?.content?.parts || [])
          .map((p) => p.text || "")
          .join("")
          .trim();
      if (text) return text;
      code = "empty answer";
    } else code = r.status;
  }
  throw Error(`AI did not answer (${code}). Try again later.`);
}
async function aiRun(job) {
  const out = $("#aiOut");
  out.textContent = "Thinking…";
  $("#aiAsk").disabled = true;
  try {
    await job(out);
  } catch (e) {
    out.textContent = e instanceof TypeError ? "Could not reach Google. Check your internet." : e.message;
  }
  $("#aiAsk").disabled = false;
}
$("#aiAsk").onclick = () =>
  aiRun(async (out) => {
    const q = $("#aiQ").value.trim();
    if (!q) throw Error("Type a question first.");
    const data = {
      today: today(),
      balance: sums().balance,
      goals: state.goals,
      monthlyLimits: state.budgets,
      entries: state.transactions.slice(-100).map((t) => [t.date, t.type, t.amount, t.category, t.title]),
    };
    out.textContent = await gemini([
      {
        text: `You are a careful money coach for a student. Answer in the language of the question, under 100 words, using only this data. Data: ${JSON.stringify(data)}\nQuestion: ${q}`,
      },
    ]);
  });
$("#aiBill").onchange = (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  aiRun(async (out) => {
    const data = await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result.split(",")[1]);
      r.onerror = rej;
      r.readAsDataURL(file);
    });
    const text = await gemini([
      { inline_data: { mime_type: file.type, data } },
      {
        text: `Read this bill. Reply only with JSON {"title":string,"amount":number,"date":"YYYY-MM-DD","category":one of ${JSON.stringify(cats.expense)}}`,
      },
    ]);
    let b;
    try {
      b = JSON.parse(text.match(/\{[\s\S]*\}/)[0]);
    } catch (x) {}
    if (!(b && b.amount > 0)) throw Error("Could not read a total on that image.");
    resetEdit();
    openTx();
    $("#typeSwitch [data-type=expense]").click();
    $("#txTitle").value = String(b.title || "Bill").slice(0, 55);
    $("#txAmount").value = b.amount;
    $("#txDate").value = /^\d{4}-\d\d-\d\d$/.test(b.date) && b.date <= today() ? b.date : today();
    if (cats.expense.includes(b.category)) $("#txCat").value = b.category;
    out.textContent = "Check the details, then save.";
  });
};
