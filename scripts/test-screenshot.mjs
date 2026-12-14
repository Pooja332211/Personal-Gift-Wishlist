import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'C:\\Users\\pooja\\.gemini\\antigravity\\brain\\2bac03b3-7d8c-4a0c-9a7c-d099da88b0da\\screenshots';

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function run() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    console.log('Navigating to http://localhost:3000...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle0', timeout: 30000 });
    const targetFile = path.join(outDir, 'test-landing.png');
    await page.screenshot({ path: targetFile, fullPage: false });
    console.log('Screenshot saved to:', targetFile);
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
