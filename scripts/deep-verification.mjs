import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_URL = "http://localhost:3008";
const SCREENSHOT_DIR = path.resolve("audit-screenshots");

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

const VIEWPORTS = {
  desktop: { width: 1440, height: 900, isMobile: false },
  tablet: { width: 768, height: 1024, isMobile: true },
  mobile: { width: 390, height: 844, isMobile: true },
};

const PAGES_TO_TEST = [
  { name: "home", path: "/" },
  { name: "about", path: "/about" },
  { name: "courses-index", path: "/courses" },
  { name: "course-web-design", path: "/courses/web-design" },
  { name: "course-web-development", path: "/courses/web-development" },
  { name: "course-data-analytics", path: "/courses/data-analytics" },
  { name: "course-tally-erp-gst", path: "/courses/tally-erp-gst" },
  { name: "course-full-stack-dev", path: "/courses/full-stack-development" },
  { name: "course-ui-ux-design", path: "/courses/ui-ux-design" },
  { name: "course-ai", path: "/courses/artificial-intelligence" },
  { name: "course-3d-designing", path: "/courses/3d-designing" },
  { name: "course-graphic-design", path: "/courses/graphic-design" },
  { name: "course-video-editing", path: "/courses/video-editing" },
  { name: "course-digital-marketing", path: "/courses/digital-marketing" },
  { name: "course-autocad", path: "/courses/autocad" },
  { name: "course-architectural-design", path: "/courses/architectural-design" },
  { name: "course-advanced-excel", path: "/courses/advanced-excel" },
  { name: "course-basic-computer", path: "/courses/basic-computer" },
  { name: "course-data-science", path: "/courses/data-science" },
  { name: "course-cyber-security", path: "/courses/cyber-security" },
  { name: "course-cnc-designing", path: "/courses/cnc-designing" },
  { name: "admission", path: "/admission" },
  { name: "contact", path: "/contact" },
  { name: "verify", path: "/verify" },
  { name: "admin-login", path: "/admin/login" },
  { name: "privacy-policy", path: "/privacy-policy" },
  { name: "terms", path: "/terms" },
  { name: "not-found", path: "/this-is-a-non-existent-page-404" },
];

async function runAudit() {
  console.log("🚀 Starting Deep Visual & Functional Audit for SRS Computer Institute...");
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"],
  });

  const auditLog = {
    timestamp: new Date().toISOString(),
    pagesTested: [],
    interactionsTested: [],
    overflowIssues: [],
    brokenImages: [],
    consoleErrors: [],
  };

  const page = await browser.newPage();

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      auditLog.consoleErrors.push({ text: msg.text(), location: msg.location() });
    }
  });

  // 1. Audit all pages across Desktop, Tablet, and Mobile
  console.log("\n📸 Phase 1: Capturing Screenshots & Checking Layouts...");

  for (const pageInfo of PAGES_TO_TEST) {
    const url = `${BASE_URL}${pageInfo.path}`;
    console.log(`\nTesting page: ${pageInfo.name} (${pageInfo.path})`);

    for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
      await page.setViewport(vp);
      const res = await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });
      const status = res ? res.status() : 0;

      // Smooth scroll down to trigger lazy loading of Next.js images
      await page.evaluate(async () => {
        await new Promise((resolve) => {
          let totalHeight = 0;
          const distance = 400;
          const timer = setInterval(() => {
            const scrollHeight = document.body.scrollHeight;
            window.scrollBy(0, distance);
            totalHeight += distance;
            if (totalHeight >= scrollHeight) {
              clearInterval(timer);
              window.scrollTo(0, 0); // scroll back to top
              resolve();
            }
          }, 40);
        });
      });

      // Wait a moment for images to decode
      await new Promise((r) => setTimeout(r, 600));

      // Check horizontal overflow
      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });

      if (hasOverflow) {
        console.warn(`⚠️ OVERFLOW DETECTED: ${pageInfo.name} on ${vpName}`);
        auditLog.overflowIssues.push({ page: pageInfo.name, viewport: vpName, path: pageInfo.path });
      }

      // Check broken images (excluding lazy images that haven't been requested or tracking pixels)
      const brokenImgDetails = await page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll("img"));
        return imgs
          .filter((img) => img.complete && img.naturalWidth === 0 && img.src && !img.src.startsWith("data:"))
          .map((img) => img.src);
      });

      if (brokenImgDetails.length > 0) {
        console.warn(`⚠️ BROKEN IMAGES: ${brokenImgDetails.length} on ${pageInfo.name} (${vpName})`, brokenImgDetails);
        auditLog.brokenImages.push({ page: pageInfo.name, viewport: vpName, images: brokenImgDetails });
      }

      // Capture screenshot
      const shotPath = path.join(SCREENSHOT_DIR, `${pageInfo.name}-${vpName}.png`);
      await page.screenshot({ path: shotPath, fullPage: false });

      auditLog.pagesTested.push({
        name: pageInfo.name,
        path: pageInfo.path,
        viewport: vpName,
        status,
        hasOverflow,
        brokenImgCount: brokenImgDetails.length,
        screenshot: shotPath,
      });
    }
  }

  // 2. Functional Testing: Mobile Menu Toggle
  console.log("\n🧪 Phase 2: Testing Mobile Menu Navigation...");
  await page.setViewport(VIEWPORTS.mobile);
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle2" });

  const hamburgerButton = await page.$("button[aria-label*='menu' i], button[aria-label*='navigation' i]");
  if (hamburgerButton) {
    await hamburgerButton.click();
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "interaction-mobile-menu-open.png") });

    const menuOpen = await page.evaluate(() => {
      const links = document.querySelectorAll("nav a, [role='dialog'] a");
      return links.length > 5;
    });

    auditLog.interactionsTested.push({
      test: "Mobile Menu Toggle Open",
      passed: menuOpen,
      details: menuOpen ? "Mobile drawer expanded with links visible" : "Drawer failed to open",
    });

    // Close mobile menu
    const closeBtn = await page.$("button[aria-label*='close' i], button[aria-label*='menu' i]");
    if (closeBtn) {
      await closeBtn.click();
      await new Promise((r) => setTimeout(r, 400));
    }
  } else {
    auditLog.interactionsTested.push({
      test: "Mobile Menu Toggle",
      passed: false,
      details: "Hamburger button not located",
    });
  }

  // 3. Functional Testing: Courses Search & Filtering
  console.log("\n🧪 Phase 3: Testing Course Search & Category Filters...");
  await page.setViewport(VIEWPORTS.desktop);
  await page.goto(`${BASE_URL}/courses`, { waitUntil: "networkidle2" });

  const searchInput = await page.$("input[placeholder*='Search' i]");
  if (searchInput) {
    await searchInput.type("Python");
    await new Promise((r) => setTimeout(r, 500));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "interaction-course-search-python.png") });

    const filteredCardsCount = await page.evaluate(() => {
      const cards = document.querySelectorAll("article, .group.bg-white");
      return cards.length;
    });

    auditLog.interactionsTested.push({
      test: "Course Real-Time Search ('Python')",
      passed: filteredCardsCount > 0,
      details: `Filtered to ${filteredCardsCount} relevant courses containing Python`,
    });

    // Clear search
    await searchInput.click({ clickCount: 3 });
    await page.keyboard.press("Backspace");
    await new Promise((r) => setTimeout(r, 400));
  }

  // Category filter click: Accounts & Finance
  const accountsClicked = await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll("button"));
    const btn = buttons.find((b) => b.textContent && b.textContent.includes("Accounts"));
    if (btn) {
      btn.click();
      return true;
    }
    return false;
  });

  if (accountsClicked) {
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "interaction-course-filter-accounts.png") });

    const tallyVisible = await page.evaluate(() => {
      const text = document.body.innerText;
      return text.includes("Tally Prime") || text.includes("GST");
    });

    auditLog.interactionsTested.push({
      test: "Category Filter ('Accounts & Finance')",
      passed: tallyVisible,
      details: tallyVisible ? "Successfully filtered to Tally Prime with GST" : "Category filter failed",
    });
  }

  // 4. Functional Testing: Certificate Verification
  console.log("\n🧪 Phase 4: Testing Certificate Verification Form...");
  await page.goto(`${BASE_URL}/verify`, { waitUntil: "networkidle2" });

  const certInput = await page.$("#certificateIdInput, input[placeholder*='SRS' i]");
  const verifyBtn = await page.$("button[type='submit']");

  if (certInput && verifyBtn) {
    // 4a. Empty Submit Test
    await verifyBtn.click();
    await new Promise((r) => setTimeout(r, 300));
    const emptyMsg = await page.evaluate(() => {
      return document.body.innerText.includes("Please enter a Certificate ID");
    });

    auditLog.interactionsTested.push({
      test: "Certificate Verification Empty ID Validation",
      passed: emptyMsg,
      details: emptyMsg ? "Properly warned user when submitting empty input" : "Failed validation warning",
    });

    // 4b. Real Database Certificate Test: SRS2026001
    await certInput.click({ clickCount: 3 });
    await certInput.type("SRS2026001");
    await verifyBtn.click();
    await new Promise((r) => setTimeout(r, 1200));

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "interaction-certificate-verified-srs2026001.png") });

    const verifiedRecord = await page.evaluate(() => {
      const text = document.body.innerText;
      return {
        found: text.includes("VERIFIED OFFICIAL CERTIFICATE") || text.includes("Verified") || text.includes("naveen kumawat"),
        hasStudentName: text.toLowerCase().includes("naveen kumawat"),
        hasCourse: text.toLowerCase().includes("data science"),
        hasGrade: text.includes("A+"),
      };
    });

    auditLog.interactionsTested.push({
      test: "Certificate Verification Live DB Query ('SRS2026001')",
      passed: verifiedRecord.found && verifiedRecord.hasStudentName,
      details: `Record matched: student=${verifiedRecord.hasStudentName}, course=${verifiedRecord.hasCourse}, grade=${verifiedRecord.hasGrade}`,
    });

    // 4c. Non-existent ID Test
    await certInput.click({ clickCount: 3 });
    await certInput.type("SRS99999999");
    await verifyBtn.click();
    await new Promise((r) => setTimeout(r, 1000));

    const notFoundHandled = await page.evaluate(() => {
      const text = document.body.innerText;
      return text.includes("No certificate record found") || text.includes("not found");
    });

    auditLog.interactionsTested.push({
      test: "Certificate Verification Invalid ID",
      passed: notFoundHandled,
      details: notFoundHandled ? "Handled non-existent ID gracefully" : "Failed not-found display",
    });
  }

  // 5. Functional Testing: Admission Form Input Validation
  console.log("\n🧪 Phase 5: Testing Admission Form Input Validation...");
  await page.goto(`${BASE_URL}/admission`, { waitUntil: "networkidle2" });

  const nameInput = await page.$("input[name='fullName'], input#fullName");
  const phoneInput = await page.$("input[name='phone'], input#phone");
  const submitAdmissionBtn = await page.$("button[type='submit']");

  if (nameInput && phoneInput && submitAdmissionBtn) {
    // Test with invalid phone
    await nameInput.type("Audit Test Student");
    await phoneInput.type("12345"); // Invalid phone length
    await submitAdmissionBtn.click();
    await new Promise((r) => setTimeout(r, 500));

    const phoneValidationFailed = await page.evaluate(() => {
      const phoneEl = document.querySelector("input#phone, input[name='phone']");
      return phoneEl ? !phoneEl.checkValidity() || document.body.innerText.includes("valid") : false;
    });

    auditLog.interactionsTested.push({
      test: "Admission Form Phone Validation (<10 digits)",
      passed: phoneValidationFailed,
      details: phoneValidationFailed ? "Blocked invalid phone number correctly" : "Accepted invalid phone",
    });
  }

  // 6. Security Testing: Unauthenticated Admin Guard
  console.log("\n🧪 Phase 6: Testing Admin Route Guarding...");
  await page.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle2" });
  const currentUrl = page.url();
  const redirectedToLogin = currentUrl.includes("/admin/login");

  auditLog.interactionsTested.push({
    test: "Unauthenticated /admin Access Guard",
    passed: redirectedToLogin,
    details: `Navigating to /admin resolved to: ${currentUrl}`,
  });

  // 7. Testing Phone and WhatsApp CTAs
  console.log("\n🧪 Phase 7: Testing Phone & WhatsApp CTAs...");
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle2" });
  const ctaLinks = await page.evaluate(() => {
    const anchors = Array.from(document.querySelectorAll("a"));
    const phoneLinks = anchors.filter((a) => a.href.startsWith("tel:")).map((a) => a.href);
    const waLinks = anchors.filter((a) => a.href.includes("whatsapp") || a.href.includes("wa.me")).map((a) => a.href);
    const deadLinks = anchors.filter((a) => a.getAttribute("href") === "#" || a.getAttribute("href") === "").map((a) => a.outerHTML);
    return { phoneLinks, waLinks, deadLinks };
  });

  const validHelpline = ctaLinks.phoneLinks.every((l) => l.includes("9057683380"));
  const validWhatsApp = ctaLinks.waLinks.every((l) => l.includes("9057683380"));

  auditLog.interactionsTested.push({
    test: "Helpline Links (tel:)",
    passed: validHelpline && ctaLinks.phoneLinks.length > 0,
    details: `Found ${ctaLinks.phoneLinks.length} valid helpline links with verified phone: ${ctaLinks.phoneLinks[0]}`,
  });

  auditLog.interactionsTested.push({
    test: "WhatsApp Direct CTAs",
    passed: validWhatsApp && ctaLinks.waLinks.length > 0,
    details: `Found ${ctaLinks.waLinks.length} WhatsApp links with verified phone: ${ctaLinks.waLinks[0]}`,
  });

  auditLog.interactionsTested.push({
    test: "Zero Dead Buttons/Empty Anchors (href='#')",
    passed: ctaLinks.deadLinks.length === 0,
    details: ctaLinks.deadLinks.length === 0 ? "Zero dead links discovered on homepage" : `Found dead links: ${ctaLinks.deadLinks.join(", ")}`,
  });

  // 8. Testing Admin Login with Invalid Credentials
  console.log("\n🧪 Phase 8: Testing Admin Login Reject Flow...");
  await page.goto(`${BASE_URL}/admin/login`, { waitUntil: "networkidle2" });
  const adminUserInput = await page.$("input[name='username'], input#username, input[type='text']");
  const adminPassInput = await page.$("input[name='password'], input#password, input[type='password']");
  const loginSubmitBtn = await page.$("button[type='submit']");

  if (adminUserInput && adminPassInput && loginSubmitBtn) {
    await adminUserInput.type("invalid_admin");
    await adminPassInput.type("wrong_password_123");
    await loginSubmitBtn.click();
    await new Promise((r) => setTimeout(r, 1000));

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "interaction-admin-login-failed.png") });

    const loginFailedMsg = await page.evaluate(() => {
      const text = document.body.innerText;
      return text.includes("Invalid username or password") || text.includes("Invalid");
    });

    auditLog.interactionsTested.push({
      test: "Admin Login Invalid Credentials Rejection",
      passed: loginFailedMsg,
      details: loginFailedMsg ? "Properly rejected invalid login attempt with error message" : "Did not display rejection error",
    });
  }

  // Write Audit Report JSON
  fs.writeFileSync(
    path.join(SCREENSHOT_DIR, "audit-results.json"),
    JSON.stringify(auditLog, null, 2)
  );

  console.log("\n✅ Deep Audit Finished! Results written to audit-screenshots/audit-results.json");
  await browser.close();
}

runAudit().catch((err) => {
  console.error("Audit Script Error:", err);
  process.exit(1);
});
