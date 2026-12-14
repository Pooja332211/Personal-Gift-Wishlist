import puppeteer from 'puppeteer-core';
import path from 'path';

const chromePath = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'C:\\Users\\pooja\\.gemini\\antigravity\\brain\\2bac03b3-7d8c-4a0c-9a7c-d099da88b0da\\screenshots';

async function run() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
  });

  try {
    const page = await browser.newPage();

    // 1. Log in
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find((b) => b.textContent && b.textContent.includes('password instead'));
      if (btn) btn.click();
    });
    await new Promise((r) => setTimeout(r, 400));
    await page.type('input[type="email"]', 'elena.review@giftwish.app');
    await page.type('input[type="password"]', 'password123');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle0' }),
      page.click('button[type="submit"]'),
    ]);

    // 2. Open Wishlist Builder & Add Wish Modal (Desktop)
    await page.goto('http://localhost:3000/dashboard/events/evt_elena_birthday/wishlist', { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 600));

    // Find and click the button containing "Add a Wish"
    const buttons = await page.$$('button');
    for (const b of buttons) {
      const text = await page.evaluate((el) => el.innerText, b);
      if (text && text.includes('Add a Wish')) {
        await b.click();
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(outDir, '06-add-wish-modal-desktop.png') });
    console.log('Captured 06-add-wish-modal-desktop.png');

    // 3. Share Modal (Desktop)
    await page.reload({ waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 600));
    const shareBtns = await page.$$('button');
    for (const b of shareBtns) {
      const text = await page.evaluate((el) => el.innerText, b);
      if (text && text.includes('Share Moodboard')) {
        await b.click();
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(outDir, '05-share-modal-desktop.png') });
    console.log('Captured 05-share-modal-desktop.png');

    // 4. Add Wish Modal on Mobile (390px)
    await page.setViewport({ width: 390, height: 844 });
    await page.goto('http://localhost:3000/dashboard/events/evt_elena_birthday/wishlist', { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 600));
    const mobileBtns = await page.$$('button');
    for (const b of mobileBtns) {
      const text = await page.evaluate((el) => el.innerText, b);
      if (text && text.includes('Add a Wish')) {
        await b.click();
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(outDir, '06-add-wish-modal-mobile.png') });
    console.log('Captured 06-add-wish-modal-mobile.png');

    // 5. Public Guest Reserve Modal (Desktop & Mobile)
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://localhost:3000/w/elenas-28th-birthday', { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 600));
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const target = btns.find((b) => b.innerText && b.innerText.includes("I'll get this gift"));
      if (target) target.click();
    });
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(outDir, '07-reserve-gift-modal-desktop.png') });
    console.log('Captured 07-reserve-gift-modal-desktop.png');

    // Mobile reserve modal
    await page.setViewport({ width: 390, height: 844 });
    await page.goto('http://localhost:3000/w/elenas-28th-birthday', { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 600));
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const target = btns.find((b) => b.innerText && b.innerText.includes("I'll get this gift"));
      if (target) target.click();
    });
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(outDir, '07-reserve-gift-modal-mobile.png') });
    console.log('Captured 07-reserve-gift-modal-mobile.png');

  } finally {
    await browser.close();
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
