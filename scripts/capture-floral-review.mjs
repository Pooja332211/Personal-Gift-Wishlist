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
  await page.screenshot({ path: `${outDir}/13-floral-landing-desktop.png`, fullPage: false });
  console.log('✓ Captured 13-floral-landing-desktop.png');

  // 2. Landing Page Mobile (390x844)
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/13-floral-landing-mobile.png`, fullPage: false });
  console.log('✓ Captured 13-floral-landing-mobile.png');

  // 3. Login Page with Botanical Branding (Desktop)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/13-floral-login-desktop.png`, fullPage: false });
  console.log('✓ Captured 13-floral-login-desktop.png');

  // 4. Log in via dev OTP flow
  await page.type('#login-email', 'elena.review@giftwish.app');
  await page.click('button[type="submit"]');
  await page.waitForSelector('input[inputmode="numeric"]', { timeout: 8000 });
  const inputs = await page.$$('input[inputmode="numeric"]');
  for (let i = 0; i < 6; i++) {
    await inputs[i].type('123456'[i]);
  }
  await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 1000));

  // 5. Dashboard (Desktop 1440x900)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/dashboard', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/13-floral-dashboard-desktop.png`, fullPage: false });
  console.log('✓ Captured 13-floral-dashboard-desktop.png');

  // 6. Dashboard (Mobile 390x844)
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.goto('http://localhost:3000/dashboard', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/13-floral-dashboard-mobile.png`, fullPage: false });
  console.log('✓ Captured 13-floral-dashboard-mobile.png');

  // 7. My Events List (Desktop)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/dashboard/events', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: `${outDir}/13-floral-events-desktop.png`, fullPage: false });
  console.log('✓ Captured 13-floral-events-desktop.png');

  // 8. Wishlist Builder (Desktop & Mobile)
  const wishlistLink = await page.$('a[href*="/wishlist"]');
  if (wishlistLink) {
    await wishlistLink.click();
    await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 8000 }).catch(() => {});
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: `${outDir}/13-floral-wishlist-builder-desktop.png`, fullPage: false });
    console.log('✓ Captured 13-floral-wishlist-builder-desktop.png');

    await page.setViewport({ width: 390, height: 844, isMobile: true });
    await page.screenshot({ path: `${outDir}/13-floral-wishlist-builder-mobile.png`, fullPage: false });
    console.log('✓ Captured 13-floral-wishlist-builder-mobile.png');
  }

  // 9. Bucket List Vision Board (Desktop & Mobile)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/dashboard/bucket-list', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: `${outDir}/13-floral-bucket-list-desktop.png`, fullPage: false });
  console.log('✓ Captured 13-floral-bucket-list-desktop.png');

  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.screenshot({ path: `${outDir}/13-floral-bucket-list-mobile.png`, fullPage: false });
  console.log('✓ Captured 13-floral-bucket-list-mobile.png');

  // 10. Public Guest Registry (Desktop, Tablet, Mobile)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/w/1st-birthday', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: `${outDir}/13-floral-public-guest-desktop.png`, fullPage: false });
  console.log('✓ Captured 13-floral-public-guest-desktop.png');

  await page.setViewport({ width: 768, height: 1024 });
  await page.screenshot({ path: `${outDir}/13-floral-public-guest-tablet.png`, fullPage: false });
  console.log('✓ Captured 13-floral-public-guest-tablet.png');

  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.screenshot({ path: `${outDir}/13-floral-public-guest-mobile.png`, fullPage: false });
  console.log('✓ Captured 13-floral-public-guest-mobile.png');

  await browser.close();
  console.log('All Floral Bloom review screenshots captured!');
}

capture().catch(err => {
  console.error('Error during capture:', err);
  process.exit(1);
});
