import { chromium } from "playwright-core";

const base = "http://127.0.0.1:3100";
const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

const log = (...a) => console.log(...a);
await page.goto(base, { waitUntil: "networkidle" });

const countCards = async () => page.locator(".card").count();
log("initial cards:", await countCards());

// 1. create
await page.getByRole("button", { name: /New application/ }).click();
await page.locator("#company").fill("Testworks Labs");
await page.locator("#role").fill("QA Engineering Intern");
await page.locator("#location").fill("Pune");
await page.locator("#next_action").fill("Recruiter screen");
const tomorrow = new Date(Date.now() + 86400000);
const iso = `${tomorrow.getFullYear()}-${`${tomorrow.getMonth()+1}`.padStart(2,"0")}-${`${tomorrow.getDate()}`.padStart(2,"0")}`;
await page.locator("#next_action_on").fill(iso);
await page.locator(".modal button[type=submit]").click();
await page.waitForTimeout(1200);
log("after create cards:", await countCards());
log("drawer open for new app:", await page.locator(".drawer__title").textContent());

// 2. move stage
await page.locator(".stepper button", { hasText: "Shortlisted" }).click();
await page.waitForTimeout(900);
log("toast:", await page.locator(".toast").textContent().catch(() => "none"));
await page.screenshot({ path: "/downloads/shots/07-after-move.png" });

// 3. add round
await page.getByRole("button", { name: /Add round/ }).click();
await page.locator(".round-form input.input").first().fill("Round 1 · Screening");
await page.getByRole("button", { name: "Add", exact: true }).click();
await page.waitForTimeout(900);
log("rounds listed:", await page.locator(".round").count());
await page.screenshot({ path: "/downloads/shots/08-drawer-rounds.png" });

// 4. close drawer, search filter
await page.locator(".drawer .icon-btn").first().click();
await page.waitForTimeout(400);
await page.locator(".search input").fill("Testworks");
await page.waitForTimeout(500);
log("filtered cards:", await countCards());
await page.screenshot({ path: "/downloads/shots/09-filtered.png" });
await page.locator(".search input").fill("");

// 5. reload persistence
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(800);
const shortlisted = await page.locator(".column").nth(1).locator(".card").count();
log("after reload shortlisted column:", shortlisted, "total:", await countCards());

// 6. views
await page.getByRole("button", { name: /Deadlines/ }).first().click();
await page.waitForTimeout(500);
await page.screenshot({ path: "/downloads/shots/03-deadlines.png" });
await page.getByRole("button", { name: /Insights/ }).first().click();
await page.waitForTimeout(600);
await page.screenshot({ path: "/downloads/shots/04-insights.png" });
await page.getByRole("button", { name: /Pipeline/ }).first().click();
await page.waitForTimeout(500);
await page.screenshot({ path: "/downloads/shots/01-pipeline-desktop.png" });

// 7. mobile
const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const mp = await m.newPage();
await mp.goto(base, { waitUntil: "networkidle" });
await mp.waitForTimeout(800);
await mp.screenshot({ path: "/downloads/shots/05-mobile.png" });
await mp.locator(".card").first().click();
await mp.waitForTimeout(600);
await mp.screenshot({ path: "/downloads/shots/10-mobile-drawer.png" });

log("errors:", errors.length ? errors.slice(0, 6) : "none");
await browser.close();
