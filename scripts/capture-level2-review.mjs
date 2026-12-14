import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'C:\\Users\\pooja\\.gemini\\antigravity\\brain\\2bac03b3-7d8c-4a0c-9a7c-d099da88b0da\\screenshots';

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // 1. Landing Page (Desktop 1440x900)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/12-landing-desktop.png`, fullPage: false });
  console.log('✓ Captured 12-landing-desktop.png');

  // 2. Landing Page Storytelling Section (Desktop)
  await page.evaluate(() => {
    const el = document.getElementById('how-it-works');
    if (el) el.scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: `${outDir}/12-landing-storytelling-desktop.png`, fullPage: false });
  console.log('✓ Captured 12-landing-storytelling-desktop.png');

  // 3. Landing Page (Mobile 390x844)
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/12-landing-mobile.png`, fullPage: false });
  console.log('✓ Captured 12-landing-mobile.png');

  // 4. Log in as Elena to review Dashboard & Wishlist Builder
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
  await page.type('#login-email', 'elena.review@giftwish.app');
  await page.click('button[type="submit"]');
  await page.waitForSelector('input[inputmode="numeric"]', { timeout: 8000 });
  // Enter universal dev code 123456
  const inputs = await page.$$('input[inputmode="numeric"]');
  for (let i = 0; i < 6; i++) {
    await inputs[i].type('123456'[i]);
  }
  await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 800));

  // 5. Dashboard (Desktop)
  await page.screenshot({ path: `${outDir}/12-dashboard-desktop.png`, fullPage: false });
  console.log('✓ Captured 12-dashboard-desktop.png');

  // 6. Dashboard (Mobile)
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.screenshot({ path: `${outDir}/12-dashboard-mobile.png`, fullPage: false });
  console.log('✓ Captured 12-dashboard-mobile.png');

  // 7. Wishlist Builder (Desktop 1440x900)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/dashboard/events', { waitUntil: 'networkidle0' });
  const openMoodboardBtn = await page.$('a[href*="/wishlist"]');
  if (openMoodboardBtn) {
    await openMoodboardBtn.click();
    await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 8000 }).catch(() => {});
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: `${outDir}/12-wishlist-builder-desktop.png`, fullPage: false });
    console.log('✓ Captured 12-wishlist-builder-desktop.png');

    // Wishlist Builder (Mobile 390x844)
    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.screenshot({ path: `${outDir}/12-wishlist-builder-mobile.png`, fullPage: false });
    console.log('✓ Captured 12-wishlist-builder-mobile.png');
  }

  // 8. Bucket List Vision Board (Desktop 1440x900)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/dashboard/bucket-list', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: `${outDir}/12-bucket-list-desktop.png`, fullPage: false });
  console.log('✓ Captured 12-bucket-list-desktop.png');

  // 9. Public Guest Wishlist Page (Desktop)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/w/1st-birthday', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: `${outDir}/12-public-guest-desktop.png`, fullPage: false });
  console.log('✓ Captured 12-public-guest-desktop.png');

  // 10. Public Guest Wishlist Page (Tablet 768x1024)
  await page.setViewport({ width: 768, height: 1024 });
  await page.screenshot({ path: `${outDir}/12-public-guest-tablet.png`, fullPage: false });
  console.log('✓ Captured 12-public-guest-tablet.png');

  // 11. Public Guest Wishlist Page (Mobile)
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.screenshot({ path: `${outDir}/12-public-guest-mobile.png`, fullPage: false });
  console.log('✓ Captured 12-public-guest-mobile.png');

  await browser.close();
  console.log('All screenshots captured successfully!');
}

capture().catch(err => {
  console.error('Error during capture:', err);
  process.exit(1);
});
