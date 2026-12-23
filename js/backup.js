function download(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("#csvBtn").onclick = () => {
  const q = (v) =>
    `"${String(v)
      .replace(/^[=+\-@]/, "'$&")
      .replace(/"/g, '""')}"`;
  download(
    "pockino.csv",
    "\ufeff" +
      [
        ["Date", "Title", "Type", "Category", "Amount"],
        ...state.transactions.map((t) => [t.date, t.title, t.type, t.category, t.amount]),
      ]
        .map((r) => r.map(q).join(","))
        .join("\n"),
    "text/csv",
  );
};
$("#backupBtn").onclick = () => download("pockino-backup.json", JSON.stringify(state), "application/json");
$("#restoreFile").onchange = async (e) => {
  try {
    const file = e.target.files[0];
    if (file.size > 2e6) throw 0;
    const d = JSON.parse(await file.text());
    if (!Array.isArray(d.transactions) || !Array.isArray(d.goals)) throw 0;
    if (askYesNo("Replace current data with this backup?")) {
      state = { ...sanitize(d), clean: 1 };
      save();
      render();
      notify("Backup restored.");
    }
  } catch (err) {
    notify("That file is not a Pockino backup.");
  }
  e.target.value = "";
};
$("#clearBtn").onclick = () => {
  if (!askYesNo("Delete all data and start fresh?")) return;
  state = { transactions: [], goals: [], budgets: {}, clean: 1 };
  save();
  render();
  notify("All data cleared.");
};

const sumOf = (type, m) =>
  state.transactions
    .filter((t) => t.type === type && (!m || t.date.startsWith(m)))
    .reduce((a, t) => a + +t.amount, 0);
