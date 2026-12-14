import puppeteer from 'puppeteer-core';
const chromePath = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'C:\\Users\\pooja\\.gemini\\antigravity\\brain\\2bac03b3-7d8c-4a0c-9a7c-d099da88b0da\\screenshots';

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
  await page.type('#login-email', 'sattigeripooja3@gmail.com');
  await page.click('button[type="submit"]');
  await page.waitForSelector('input[inputmode="numeric"]', { timeout: 10000 });
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({ path: `${outDir}/11-otp-dev-helper-desktop.png` });
  console.log('Captured 11-otp-dev-helper-desktop.png');
  await browser.close();
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});
