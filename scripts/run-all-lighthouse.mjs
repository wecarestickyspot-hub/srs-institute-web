import { execSync } from "child_process";
import fs from "fs";
import path from "path";

const LH_DIR = path.resolve("lighthouse-audit-reports");
if (!fs.existsSync(LH_DIR)) {
  fs.mkdirSync(LH_DIR, { recursive: true });
}

const PAGES = [
  { name: "homepage", url: "http://localhost:3008/" },
  { name: "courses-catalog", url: "http://localhost:3008/courses" },
  { name: "course-data-analytics", url: "http://localhost:3008/courses/data-analytics" },
  { name: "admission", url: "http://localhost:3008/admission" },
  { name: "contact", url: "http://localhost:3008/contact" },
];

const results = [];

console.log("⚡ Starting Comprehensive 10-Run Lighthouse Audit (Mobile & Desktop Separately)...");

for (const p of PAGES) {
  // 1. Mobile Run
  console.log(`\n📱 Running Mobile Lighthouse for: ${p.name} (${p.url})...`);
  const mobileJsonPath = path.join(LH_DIR, `${p.name}-mobile.json`);
  try {
    execSync(
      `npx lighthouse ${p.url} --chrome-flags="--headless" --output=json --output-path="${mobileJsonPath}" --only-categories=performance,accessibility,best-practices,seo --form-factor=mobile --throttling-method=simulate`,
      { stdio: "ignore" }
    );
    const mData = JSON.parse(fs.readFileSync(mobileJsonPath, "utf8"));
    const mScores = {
      page: p.name,
      mode: "Mobile",
      performance: Math.round(mData.categories.performance.score * 100),
      accessibility: Math.round(mData.categories.accessibility.score * 100),
      bestPractices: Math.round(mData.categories["best-practices"].score * 100),
      seo: Math.round(mData.categories.seo.score * 100),
      fcp: mData.audits["first-contentful-paint"]?.displayValue,
      lcp: mData.audits["largest-contentful-paint"]?.displayValue,
      cls: mData.audits["cumulative-layout-shift"]?.displayValue,
    };
    results.push(mScores);
    console.log(`✅ Mobile ${p.name}: Perf=${mScores.performance}, A11y=${mScores.accessibility}, BP=${mScores.bestPractices}, SEO=${mScores.seo} (FCP=${mScores.fcp}, LCP=${mScores.lcp})`);
  } catch (err) {
    console.error(`❌ Mobile audit failed for ${p.name}:`, err.message);
  }

  // 2. Desktop Run
  console.log(`\n💻 Running Desktop Lighthouse for: ${p.name} (${p.url})...`);
  const desktopJsonPath = path.join(LH_DIR, `${p.name}-desktop.json`);
  try {
    execSync(
      `npx lighthouse ${p.url} --chrome-flags="--headless" --output=json --output-path="${desktopJsonPath}" --only-categories=performance,accessibility,best-practices,seo --preset=desktop --throttling-method=simulate`,
      { stdio: "ignore" }
    );
    const dData = JSON.parse(fs.readFileSync(desktopJsonPath, "utf8"));
    const dScores = {
      page: p.name,
      mode: "Desktop",
      performance: Math.round(dData.categories.performance.score * 100),
      accessibility: Math.round(dData.categories.accessibility.score * 100),
      bestPractices: Math.round(dData.categories["best-practices"].score * 100),
      seo: Math.round(dData.categories.seo.score * 100),
      fcp: dData.audits["first-contentful-paint"]?.displayValue,
      lcp: dData.audits["largest-contentful-paint"]?.displayValue,
      cls: dData.audits["cumulative-layout-shift"]?.displayValue,
    };
    results.push(dScores);
    console.log(`✅ Desktop ${p.name}: Perf=${dScores.performance}, A11y=${dScores.accessibility}, BP=${dScores.bestPractices}, SEO=${dScores.seo} (FCP=${dScores.fcp}, LCP=${dScores.lcp})`);
  } catch (err) {
    console.error(`❌ Desktop audit failed for ${p.name}:`, err.message);
  }
}

fs.writeFileSync(path.join(LH_DIR, "lighthouse-summary.json"), JSON.stringify(results, null, 2));
console.log("\n=======================================================");
console.log("FINAL LIGHTHOUSE SUMMARY TABLE (ALL 5 PAGES x 2 MODES):");
console.log("=======================================================");
console.table(results);
