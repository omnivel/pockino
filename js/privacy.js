if (Speech) {
  $("#micBtn").hidden = false;
  $(".quick-box").classList.add("has-mic");
  $("#micBtn").onclick = () => {
    const r = new Speech();
    r.lang = window.PK_SR || "en-IN";
    r.onresult = (e) => {
      $("#quickInput").value = e.results[0][0].transcript;
      $("#quickInput").dispatchEvent(new Event("input"));
    };
    r.onerror = () => notify("Voice did not work. Allow the mic, or type instead.");
    try {
      r.start();
      notify("Listening…");
    } catch (e) {
      notify("Voice is not available here.");
    }
  };
}
let undoData, undoIndex, undoTimer;
deleteTx = function (id) {
  const t = state.transactions.find((x) => x.id === id);
  if (!t) return;
  const g = state.goals.find((x) => x.id === t.goalId);
  if (g && g.bought && t.type === "saving") return notify("Delete the purchase entry first.");
  if (g) {
    if (t.type === "saving") g.saved = Math.max(0, g.saved - t.amount);
    else g.bought = false;
  }
  undoData = t;
  undoIndex = state.transactions.indexOf(t);
  state.transactions = state.transactions.filter((x) => x.id !== id);
  save();
  render();
  $("#undo").hidden = false;
  clearTimeout(undoTimer);
  undoTimer = setTimeout(() => ($("#undo").hidden = true), 6000);
};
$("#undo").onclick = () => {
  const t = undoData;
  if (!t) return;
  undoData = null;
  const g = state.goals.find((x) => x.id === t.goalId);
  if (g) {
    if (t.type === "saving") g.saved += t.amount;
    else g.bought = true;
  }
  state.transactions.splice(undoIndex, 0, t); // back to where it was
  save();
  render();
  $("#undo").hidden = true;
};
$("#hideSwitch").addEventListener("change", (ev) => {
  const on = document.body.classList.toggle("private", ev.target.checked);
  try {
    localStorage.setItem("moneywise-private", on ? "1" : "0");
  } catch (x) {}
});
try {
  if (localStorage.getItem("moneywise-private") === "1") document.body.classList.add("private");
} catch (x) {}
const getPin = () => {
  try {
    return JSON.parse(localStorage.getItem("moneywise-pin"));
  } catch (e) {
    return null;
  }
};
async function hashPin(pin, salt) {
  const enc = new TextEncoder(),
    key = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]),
    bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: enc.encode(salt), iterations: 150000, hash: "SHA-256" },
      key,
      256,
    );
  return Array.from(new Uint8Array(bits)).join(".");
}
let tries = 0,
  waitUntil = 0,
  hiddenAt = 0;
function setLock(on) {
  $("#lock").hidden = !on;
  $(".app").inert = on;
  if (on) {
    $$(".modal-backdrop").forEach((m) => m.classList.remove("open"));
    $("#undo").hidden = true;
    $("#lockPin").value = "";
  }
}
function pinLabel() {
  const on = !!getPin();
  $("#pinTitle").textContent = on ? "Remove PIN lock" : "Set PIN lock";
  $("#pinState").textContent = on ? "On" : "Off";
}
$("#pinBtn").onclick = async () => {
  try {
    const old = getPin(),
      pin = askText(old ? "Enter current PIN to remove it" : "Choose a PIN (4 to 6 digits)");
    if (pin === null) return;
    if (old) {
      if ((await hashPin(pin, old.salt)) !== old.hash) return notify("Wrong PIN.");
      localStorage.removeItem("moneywise-pin");
    } else {
      if (!/^\d{4,6}$/.test(pin)) return notify("Use 4 to 6 digits.");
      if (askText("Enter the PIN again") !== pin) return notify("PINs did not match.");
      const salt = uid() + uid();
      localStorage.setItem("moneywise-pin", JSON.stringify({ salt, hash: await hashPin(pin, salt) }));
    }
    pinLabel();
    notify(old ? "PIN removed." : "PIN set.");
  } catch (e) {
    notify("PIN lock is not supported here.");
  }
};
$("#lockForm").onsubmit = async (e) => {
  e.preventDefault();
  const p = getPin(),
    msg = $("#lockMsg");
  if (!p) return setLock(false);
  if (Date.now() < waitUntil) return (msg.textContent = "Too many tries. Wait 30 seconds.");
  try {
    if ((await hashPin($("#lockPin").value, p.salt)) === p.hash) {
      tries = 0;
      msg.textContent = "";
      setLock(false);
      render();
    } else {
      if (++tries >= 5) {
        waitUntil = Date.now() + 30000;
        tries = 0;
      }
      msg.textContent = "Wrong PIN.";
      $("#lockPin").value = "";
    }
  } catch (x) {
    msg.textContent = "Open this page in Chrome to unlock.";
  }
};
$("#forgotBtn").onclick = () => {
  if (!askYesNo("This erases all Pockino data on this browser. Continue?")) return;
  localStorage.removeItem("moneywise-pin");
  state = { transactions: [], goals: [], budgets: {}, clean: 1 };
  save();
  render();
  pinLabel();
  setLock(false);
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) hiddenAt = Date.now();
  else if (getPin() && Date.now() - hiddenAt > 30000) setLock(true);
});
addEventListener("storage", (e) => {
  if (e.key === "moneywise-v1" || e.key === "moneywise-pin") location.reload();
});
addEventListener("error", () => notify("Something went wrong. Reload the page."));
pinLabel();
if (getPin()) setLock(true);
/* 10 Dec 2026 fix: keyboard aane par sirf height badalti hai; chart tabhi redraw jab width badle (rotate/resize) */
let rz,
  rzw = innerWidth;
addEventListener("resize", () => {
  if (innerWidth === rzw) return;
  rzw = innerWidth;
  clearTimeout(rz);
  rz = setTimeout(renderTrend, 150);
});
/* 11 Dec 2026: Settings sheet */
