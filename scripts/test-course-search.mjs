import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
  args: ["--no-sandbox"],
});

const page = await browser.newPage();
await page.goto("http://localhost:3008/courses", { waitUntil: "networkidle2" });
const input = await page.$("input");
await input.type("Python");
await new Promise((r) => setTimeout(r, 600));

const cards = await page.evaluate(() => {
  return Array.from(document.querySelectorAll(".card-hover-gold h3")).map((h) => h.innerText);
});

console.log("Filtered Python courses count:", cards.length);
console.log("Course titles:", cards);

await browser.close();
