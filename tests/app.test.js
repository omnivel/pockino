/*
  Opens the app in a real browser and checks the six required features.
  Run: npm install playwright && npx playwright install chromium && node tests/app.test.js
*/
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");

const APP = "file://" + path.join(__dirname, "..", "index.html");
const phone = { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true };

(async () => {
  const browser = await chromium.launch();
  const page = await (await browser.newContext(phone)).newPage();
  page.setDefaultTimeout(5000);
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto(APP, { waitUntil: "domcontentloaded" });

  const text = (selector) => page.evaluate((s) => document.querySelector(s).textContent, selector);
  const openView = (view) => page.evaluate((v) => switchView(v), view);
  const settle = () => page.waitForTimeout(700); // the sheet slides away before the page redraws
  async function addEntry(type, amount, category, note = "") {
    await page.evaluate(() => document.querySelector("#addMain").click());
    await page.click(`#typeSwitch [data-type=${type}]`);
    await page.fill("#txTitle", note);
    await page.fill("#txAmount", amount);
    await page.selectOption("#txCat", category);
    await page.click("#txForm [type=submit]");
    await settle();
  }

  // F1: a negative amount is refused, a good entry is saved, and the note can be empty
  await addEntry("income", "-5", "Pocket money");
  assert.equal(await text("#balance"), "₹0");
  await page.click("#txModal [data-close]");
  await settle();
  await addEntry("income", "1000", "Pocket money", "PM");
  await addEntry("expense", "45", "Food & snacks", "Samosa");
  await addEntry("expense", "55", "Transport");
  assert.equal(await text("#balance"), "₹900");

  // F2: still there after a refresh, newest first
  await page.reload({ waitUntil: "domcontentloaded" });
  await openView("transactions");
  const titles = () => page.locator("#txTable td:first-child strong").allTextContents();
  assert.deepEqual(await titles(), ["Transport", "Samosa", "PM"]);

  // F3: edit, delete and undo update the balance
  await page.locator("[data-edit]").nth(1).click();
  await page.fill("#txAmount", "145");
  await page.click("#txForm [type=submit]");
  await settle();
  assert.equal(await text("#balance"), "₹800");
  await page.locator("[data-delete]").first().click();
  assert.equal(await text("#balance"), "₹855");
  await page.click("#undo");
  assert.equal(await text("#balance"), "₹800");

  // F4: search and category filter
  await page.fill("#txSearch", "samosa");
  assert.deepEqual(await titles(), ["Samosa"]);
  await page.fill("#txSearch", "");
  await page.selectOption("#txCategory", "Transport");
  assert.deepEqual(await titles(), ["Transport"]);

  // F5 and F6: goal progress and alerts
  await page.evaluate(() => {
    state.goals.push({ id: "g", name: "Bag", target: 1100, saved: 0, targetDate: dateOffset(-20) });
    save();
    render();
  });
  assert.match(await text("#smartAlerts"), /Save ₹55 a day to reach your goal in 20 days\./);
  assert.match(await text("#smartAlerts"), /Food & snacks is 73% of your spending\./);
  await openView("goals");
  await page.click("[data-addsave=g]");
  await page.fill("#contributeAmount", "550");
  await page.click("#contributeForm [type=submit]");
  await settle();
  assert.match(await text("#goalGrid"), /50% complete/);

  await browser.close();
  console.log("All checks passed.");
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
