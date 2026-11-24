import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
  args: ["--no-sandbox"],
});

const page = await browser.newPage();
await page.goto("http://localhost:3008/verify", { waitUntil: "networkidle2" });

const input = await page.$("#certificateIdInput");
const submitBtn = await page.$("button[type='submit']");

// Test valid ID: SRS2026001
await input.type("SRS2026001");
const [res1] = await Promise.all([
  page.waitForResponse((res) => res.url().includes("/api/verify")),
  submitBtn.click(),
]);
await new Promise((r) => setTimeout(r, 800));

const res1Json = await res1.json();
console.log("API Response for SRS2026001:", res1Json);

const bodyText = await page.evaluate(() => document.body.innerText);
console.log("Has 'naveen kumawat':", bodyText.toLowerCase().includes("naveen kumawat"));
console.log("Has 'data science':", bodyText.toLowerCase().includes("data science"));
console.log("Has 'A+':", bodyText.includes("A+"));

await page.screenshot({ path: "audit-screenshots/verify-test-srs2026001.png" });

// Test invalid ID: SRS9999999
await input.click({ clickCount: 3 });
await page.keyboard.press("Backspace");
await input.type("SRS9999999");
const [res2] = await Promise.all([
  page.waitForResponse((res) => res.url().includes("/api/verify")),
  submitBtn.click(),
]);
await new Promise((r) => setTimeout(r, 800));

const res2Json = await res2.json();
console.log("API Response for SRS9999999:", res2Json);

const notFoundText = await page.evaluate(() => document.body.innerText);
console.log("\nHas 'not found':", notFoundText.toLowerCase().includes("not found"));
console.log("Not found snippet:\n", notFoundText.substring(notFoundText.indexOf("SRS9999999") - 50, notFoundText.indexOf("SRS9999999") + 150));

await page.screenshot({ path: "audit-screenshots/verify-test-notfound.png" });

await browser.close();
