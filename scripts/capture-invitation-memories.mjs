import puppeteer from 'puppeteer-core';
import fs from 'fs';

const chromePath = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'C:\\Users\\pooja\\.gemini\\antigravity\\brain\\2bac03b3-7d8c-4a0c-9a7c-d099da88b0da\\screenshots';

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function capture() {
  console.log('🌸 Launching Chrome for Invitation & Memories visual capture...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // 1. Public Invitation Page (Desktop 1440x960)
  console.log('Capturing Public Invitation (Desktop)...');
  await page.setViewport({ width: 1440, height: 960 });
  await page.goto('http://localhost:3000/i/mayas-first-birthday', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/14-invitation-public-desktop.png`, fullPage: false });
  console.log('✓ 14-invitation-public-desktop.png');

  // 2. Public Invitation Page (Mobile 390x844)
  console.log('Capturing Public Invitation (Mobile)...');
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.goto('http://localhost:3000/i/mayas-first-birthday', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/14-invitation-public-mobile.png`, fullPage: false });
  console.log('✓ 14-invitation-public-mobile.png');

  // 3. Public Guest Album Upload & View (Desktop 1440x960)
  console.log('Capturing Public Memory Share (Desktop)...');
  await page.setViewport({ width: 1440, height: 960, isMobile: false });
  await page.goto('http://localhost:3000/memories/share/mem_maya_bday_token_2026', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/14-memory-share-guest-desktop.png`, fullPage: false });
  console.log('✓ 14-memory-share-guest-desktop.png');

  // 4. Authenticate Elena for Host pages
  console.log('Logging in Elena for Host Pages...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
  await page.type('#login-email', 'elena.review@giftwish.app');
  await page.click('button[type="submit"]');
  await page.waitForSelector('input[inputmode="numeric"]', { timeout: 8000 });
  const inputs = await page.$$('input[inputmode="numeric"]');
  for (let i = 0; i < 6; i++) {
    await inputs[i].type('123456'[i]);
  }
  await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 1200));

  // 5. Host Invitation Studio Builder (Desktop 1440x960)
  console.log('Capturing Invitation Studio Builder (Desktop)...');
  await page.goto('http://localhost:3000/dashboard/events/evt_maya_first_bday/invitation', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/14-invitation-builder-desktop.png`, fullPage: false });
  console.log('✓ 14-invitation-builder-desktop.png');

  // 6. Host RSVPs Management Page (Desktop 1440x960)
  console.log('Capturing Host RSVPs Dashboard (Desktop)...');
  await page.goto('http://localhost:3000/dashboard/events/evt_maya_first_bday/rsvps', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/14-invitation-rsvps-desktop.png`, fullPage: false });
  console.log('✓ 14-invitation-rsvps-desktop.png');

  // 7. Shared Memories Hub (Desktop 1440x960)
  console.log('Capturing Shared Memories Hub (Desktop)...');
  await page.goto('http://localhost:3000/dashboard/memories', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/14-memories-hub-desktop.png`, fullPage: false });
  console.log('✓ 14-memories-hub-desktop.png');

  // 8. Shared Memories Hub (Mobile 390x844)
  console.log('Capturing Shared Memories Hub (Mobile)...');
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.goto('http://localhost:3000/dashboard/memories', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/14-memories-hub-mobile.png`, fullPage: false });
  console.log('✓ 14-memories-hub-mobile.png');

  // 9. Memory Album Detail (Desktop 1440x960)
  console.log('Capturing Memory Album Detail (Desktop)...');
  await page.setViewport({ width: 1440, height: 960, isMobile: false });
  await page.goto('http://localhost:3000/dashboard/memories/alb_maya_first_bday', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/14-memory-album-detail-desktop.png`, fullPage: false });
  console.log('✓ 14-memory-album-detail-desktop.png');

  // 10. Memory Album Detail (Mobile 390x844)
  console.log('Capturing Memory Album Detail (Mobile)...');
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.goto('http://localhost:3000/dashboard/memories/alb_maya_first_bday', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/14-memory-album-detail-mobile.png`, fullPage: false });
  console.log('✓ 14-memory-album-detail-mobile.png');

  // 11. Public Wishlist with Invitation Link (Desktop 1440x960)
  console.log('Capturing Public Wishlist with Invitation Link (Desktop)...');
  await page.setViewport({ width: 1440, height: 960, isMobile: false });
  await page.goto('http://localhost:3000/w/mayas-first-birthday', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `${outDir}/14-public-wishlist-banner-desktop.png`, fullPage: false });
  console.log('✓ 14-public-wishlist-banner-desktop.png');

  await browser.close();
  console.log('🌸 All Invitation & Memories screenshots captured successfully!');
}

capture().catch((err) => {
  console.error('Capture failed:', err);
  process.exit(1);
});
