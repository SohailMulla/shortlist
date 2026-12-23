import { chromium } from "playwright-core";

const base = process.env.BASE ?? "http://127.0.0.1:3100";
const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
});

async function shoot(name, width, height, steps) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  if (steps) await steps(page);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `/downloads/shots/${name}.png`, fullPage: false });
  console.log(name, "errors:", errors.length ? errors.slice(0, 4) : "none");
  await ctx.close();
}

await shoot("01-pipeline-desktop", 1440, 900);
await shoot("02-drawer", 1440, 900, async (page) => {
  await page.locator(".card").first().click();
  await page.waitForTimeout(400);
});
await shoot("03-deadlines", 1440, 900, async (page) => {
  await page.getByRole("button", { name: /Deadlines/ }).first().click();
  await page.waitForTimeout(400);
});
await shoot("04-insights", 1440, 900, async (page) => {
  await page.getByRole("button", { name: /Insights/ }).first().click();
  await page.waitForTimeout(400);
});
await shoot("05-mobile", 390, 844);
await shoot("06-new", 1440, 900, async (page) => {
  await page.getByRole("button", { name: /New application/ }).click();
  await page.waitForTimeout(400);
});

await browser.close();
