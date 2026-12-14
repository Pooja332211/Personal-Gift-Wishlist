import puppeteer from 'puppeteer-core';
import fs from 'fs';

const chromePath = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'C:\\Users\\pooja\\.gemini\\antigravity\\brain\\2bac03b3-7d8c-4a0c-9a7c-d099da88b0da\\screenshots';

const VIEWPORTS = [
  { name: '375-mobile-se', width: 375, height: 667, isMobile: true },
  { name: '390-mobile-iphone', width: 390, height: 844, isMobile: true },
  { name: '768-tablet', width: 768, height: 1024, isMobile: false },
  { name: '1024-laptop', width: 1024, height: 768, isMobile: false },
  { name: '1440-desktop', width: 1440, height: 900, isMobile: false },
];

async function runResponsiveAudit() {
  console.log('🌸 Launching Responsive Audit across 5 Viewport Breakpoints...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  const overflowIssues = [];

  const targetRoutes = [
    { label: 'invitation', path: '/i/mayas-first-birthday' },
    { label: 'wishlist', path: '/w/mayas-first-birthday' },
    { label: 'memories-guest', path: '/memories/share/mem_maya_bday_token_2026' },
  ];

  for (const route of targetRoutes) {
    console.log(`\nAuditing route: ${route.path}`);
    for (const vp of VIEWPORTS) {
      await page.setViewport({ width: vp.width, height: vp.height, isMobile: vp.isMobile });
      await page.goto(`http://localhost:3000${route.path}`, { waitUntil: 'networkidle0' });

      // Check horizontal overflow
      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });

      if (hasOverflow) {
        console.warn(`  ⚠️ Overflow detected on ${route.label} at ${vp.name} (${vp.width}px)`);
        overflowIssues.push({ route: route.path, viewport: vp.name, width: vp.width });
      } else {
        console.log(`  ✓ No overflow on ${route.label} at ${vp.name} (${vp.width}px)`);
      }

      // Capture screenshot
      const filename = `responsive-${route.label}-${vp.name}.png`;
      await page.screenshot({ path: `${outDir}/${filename}`, fullPage: false });
    }
  }

  await browser.close();

  console.log('\n========================================================');
  console.log(`🌸 RESPONSIVE AUDIT RESULTS:`);
  console.log(`   Overflow issues detected: ${overflowIssues.length}`);
  console.log('========================================================\n');
}

runResponsiveAudit().catch(console.error);
