import puppeteer from 'puppeteer-core';
import fs from 'fs';

const chromePath = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'C:\\Users\\pooja\\.gemini\\antigravity\\brain\\2bac03b3-7d8c-4a0c-9a7c-d099da88b0da\\screenshots';

async function captureFull() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 960 });
  await page.goto('http://localhost:3000/i/mayas-first-birthday', { waitUntil: 'networkidle0' });

  // Full page invitation
  await page.screenshot({ path: `${outDir}/14-invitation-public-fullpage.png`, fullPage: true });
  console.log('✓ 14-invitation-public-fullpage.png');

  await browser.close();
}

captureFull().catch(console.error);
