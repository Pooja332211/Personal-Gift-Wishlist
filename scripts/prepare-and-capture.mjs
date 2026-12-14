import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';

const chromePath = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'C:\\Users\\pooja\\.gemini\\antigravity\\brain\\2bac03b3-7d8c-4a0c-9a7c-d099da88b0da\\screenshots';

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// 1. Setup rich review user & data in SQLite
const db = new DatabaseSync('data/giftwish.sqlite');
const userId = 'usr_visual_review_elena';
const userEmail = 'elena.review@giftwish.app';
const userPass = 'password123';
const userHash = bcrypt.hashSync(userPass, 10);
const now = new Date().toISOString();

// Upsert user
db.prepare(`
  INSERT INTO users (id, email, password_hash, name, bio, currency, location, avatar_url, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    name=excluded.name,
    email=excluded.email,
    password_hash=excluded.password_hash,
    currency=excluded.currency,
    location=excluded.location,
    updated_at=excluded.updated_at
`).run(
  userId,
  userEmail,
  userHash,
  'Elena Rostova',
  'Curator of thoughtful objects, cozy ceramics, and unforgettable weekend travels ♡',
  'USD',
  'New York, NY',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  now,
  now
);

// Event 1: Birthday
const event1Id = 'evt_elena_birthday';
const event1Slug = 'elenas-28th-birthday';
db.prepare(`
  INSERT INTO events (id, user_id, title, slug, event_type, event_date, location, description, cover_image, welcome_message, currency, is_public, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    title=excluded.title,
    slug=excluded.slug,
    event_type=excluded.event_type,
    event_date=excluded.event_date,
    cover_image=excluded.cover_image,
    welcome_message=excluded.welcome_message,
    currency=excluded.currency
`).run(
  event1Id,
  userId,
  "Elena's 28th Celebration ♡",
  event1Slug,
  'Birthday',
  '2026-12-15',
  'Greenwich Village, NY',
  'A warm winter gathering with tea, jazz, and close friends.',
  'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80',
  "Thank you for being part of my life! If you are thinking of getting me a gift, I've curated a few ideas I would genuinely love. Please choose whatever feels comfortable within your budget — your presence is the greatest gift! ♡",
  'USD',
  now,
  now
);

// Event 2: Housewarming
const event2Id = 'evt_elena_housewarming';
const event2Slug = 'loft-housewarming';
db.prepare(`
  INSERT INTO events (id, user_id, title, slug, event_type, event_date, location, description, cover_image, welcome_message, currency, is_public, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    title=excluded.title,
    slug=excluded.slug,
    event_type=excluded.event_type,
    event_date=excluded.event_date,
    cover_image=excluded.cover_image,
    welcome_message=excluded.welcome_message
`).run(
  event2Id,
  userId,
  'Sunlit Loft Housewarming',
  event2Slug,
  'Housewarming',
  '2026-11-30',
  'SoHo Loft, New York',
  'Celebrating our new creative nest with plants and wine.',
  'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
  'Come celebrate our new space with us! No gifts required, but here are some pieces we adore.',
  'USD',
  now,
  now
);

// Seed 7 rich aesthetic gifts for Event 1
const gifts = [
  {
    id: 'gift_e1_1',
    title: 'Artisanal Stoneware Teapot & Cups',
    brand: 'Ceramic Studio',
    category: 'Home & Decor',
    price: 85,
    imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    productUrl: 'https://example.com/teapot',
    colorPreference: 'Oatmeal / Speckled Glaze',
    sizePreference: '650 ml',
    personalNotes: 'Would love this for quiet Sunday morning tea rituals.',
    priority: 'Must have',
    quantityDesired: 1,
    quantityReserved: 0,
    sortOrder: 1,
  },
  {
    id: 'gift_e1_2',
    title: '14k Solid Gold Petite Everyday Huggies',
    brand: 'Fine Jewellery',
    category: 'Jewellery',
    price: 175,
    imageUrl: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80',
    productUrl: 'https://example.com/gold-huggies',
    colorPreference: '14k Yellow Gold',
    sizePreference: '16mm diameter',
    personalNotes: 'Classic, hypoallergenic everyday staples.',
    priority: 'Would love',
    quantityDesired: 1,
    quantityReserved: 1, // Reserved to demonstrate reserved state!
    sortOrder: 2,
  },
  {
    id: 'gift_e1_3',
    title: 'Botanical Amber & Vanilla Soy Candle',
    brand: 'Apothecary Home',
    category: 'Beauty & Perfume',
    price: 48,
    imageUrl: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80',
    productUrl: 'https://example.com/candle',
    colorPreference: 'Amber Glass Jar',
    scentOrFlavor: 'Madagascar Vanilla & Amber',
    personalNotes: 'Warm, cozy evening scent for reading hours.',
    priority: 'Would love',
    quantityDesired: 1,
    quantityReserved: 0,
    sortOrder: 3,
  },
  {
    id: 'gift_e1_4',
    title: 'Belgian Washed Waffle Linen Throw',
    brand: 'Textile Atelier',
    category: 'Home & Decor',
    price: 130,
    imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
    productUrl: 'https://example.com/linen-throw',
    colorPreference: 'Natural Flax',
    sizePreference: '130 x 180 cm',
    personalNotes: 'So soft and breathable for the sofa.',
    priority: 'Just an idea',
    quantityDesired: 1,
    quantityReserved: 0,
    sortOrder: 4,
  },
  {
    id: 'gift_e1_5',
    title: 'Weekend Culinary & Wine Tasting Escape',
    brand: 'Sanctuary Experiences',
    category: 'Experiences',
    price: 195,
    imageUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80',
    productUrl: 'https://example.com/cooking-escape',
    personalNotes: 'Shared memories and adventures mean the absolute world to me!',
    priority: 'Must have',
    quantityDesired: 1,
    quantityReserved: 0,
    sortOrder: 5,
  },
  {
    id: 'gift_e1_6',
    title: 'Architectural Sanctuaries Coffee Table Book',
    brand: 'Chronicle Editions',
    category: 'Books',
    price: 45,
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    productUrl: 'https://example.com/book',
    sizePreference: 'Hardcover Collector Edition',
    personalNotes: 'Endless design and travel inspiration.',
    priority: 'Just an idea',
    quantityDesired: 1,
    quantityReserved: 0,
    sortOrder: 6,
  },
  {
    id: 'gift_e1_7',
    title: 'Handblown Amber Glass Carafe & Tumbler Set',
    brand: 'Nordic Glassworks',
    category: 'Home & Decor',
    price: 68,
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    productUrl: 'https://example.com/carafe',
    colorPreference: 'Smoky Amber',
    personalNotes: 'For the bedside table or work desk.',
    priority: 'Would love',
    quantityDesired: 1,
    quantityReserved: 0,
    sortOrder: 7,
  },
];

const insertGift = db.prepare(`
  INSERT INTO wishlist_items (
    id, event_id, user_id, title, image_url, product_url, brand, description,
    price, currency, category, color_preference, size_preference, model_spec,
    scent_or_flavor, personal_notes, priority, quantity_desired, quantity_reserved,
    sort_order, is_demo, created_at, updated_at
  ) VALUES (
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?
  )
  ON CONFLICT(id) DO UPDATE SET
    title=excluded.title,
    image_url=excluded.image_url,
    brand=excluded.brand,
    price=excluded.price,
    quantity_reserved=excluded.quantity_reserved,
    priority=excluded.priority
`);

for (const g of gifts) {
  insertGift.run(
    g.id,
    event1Id,
    userId,
    g.title,
    g.imageUrl,
    g.productUrl,
    g.brand,
    g.personalNotes,
    g.price,
    'USD',
    g.category,
    g.colorPreference || null,
    g.sizePreference || null,
    null,
    g.scentOrFlavor || null,
    g.personalNotes,
    g.priority,
    g.quantityDesired,
    g.quantityReserved,
    g.sortOrder,
    now,
    now
  );
}

// Seed bucket list items
const bucketItems = [
  {
    id: 'bkt_elena_1',
    title: 'Hike the Italian Dolomites at Golden Autumn',
    category: 'Travel & Trips',
    image_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
    description: 'Alpine peaks, mountain rifugios, and larch forests turning golden.',
    status: 'In progress',
    estimated_cost: 1500,
  },
  {
    id: 'bkt_elena_2',
    title: 'Master Ceramic Wheel Throwing & Wood Firing',
    category: 'Skills & Learning',
    image_url: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
    description: 'A 6-week intensive studio residency.',
    status: 'Dreaming about it',
    estimated_cost: 650,
  },
  {
    id: 'bkt_elena_3',
    title: 'Build a Cozy Off-Grid A-Frame Library Cabin',
    category: 'Life Goals',
    image_url: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80',
    description: 'Floor-to-ceiling bookshelves and a wood-burning stove.',
    status: 'Dreaming about it',
    estimated_cost: 25000,
  },
  {
    id: 'bkt_elena_4',
    title: 'Collect a Vintage 1974 Leica M4 Film Rangefinder',
    category: 'Things to Own',
    image_url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
    description: 'Pure mechanical precision for street & travel documentation.',
    status: 'Achieved ♡',
    estimated_cost: 1800,
  },
];

const insertBucket = db.prepare(`
  INSERT INTO bucket_list_items (id, user_id, title, category, image_url, description, status, estimated_cost, currency, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'USD', ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    title=excluded.title,
    category=excluded.category,
    image_url=excluded.image_url,
    description=excluded.description,
    status=excluded.status,
    estimated_cost=excluded.estimated_cost
`);

for (const b of bucketItems) {
  insertBucket.run(
    b.id,
    userId,
    b.title,
    b.category,
    b.image_url,
    b.description,
    b.status,
    b.estimated_cost,
    now,
    now
  );
}

console.log('Database seeded with rich visual data for Elena Rostova.');

// 2. Launch Puppeteer and take screenshots
async function captureAll() {
  console.log('Launching headless browser with Chrome...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
  });

  try {
    const page = await browser.newPage();

    // Helper to capture a view at 3 viewports or specific viewport
    async function capturePage(name, url, viewports = [{ width: 1440, height: 900, tag: 'desktop' }]) {
      for (const vp of viewports) {
        await page.setViewport({ width: vp.width, height: vp.height });
        console.log(`Navigating to ${url} [${vp.tag} ${vp.width}x${vp.height}]...`);
        await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
        await new Promise((r) => setTimeout(r, 600)); // allow smooth transitions/fonts to settle
        const outPath = path.join(outDir, `${name}-${vp.tag}.png`);
        await page.screenshot({ path: outPath, fullPage: true });
        console.log(`Saved: ${name}-${vp.tag}.png`);
      }
    }

    const allThree = [
      { width: 1440, height: 900, tag: 'desktop' },
      { width: 768, height: 1024, tag: 'tablet' },
      { width: 390, height: 844, tag: 'mobile' },
    ];

    const desktopAndMobile = [
      { width: 1440, height: 900, tag: 'desktop' },
      { width: 390, height: 844, tag: 'mobile' },
    ];

    // 1. Landing Page
    await capturePage('01-landing', 'http://localhost:3000', allThree);

    // 2. Login Page
    await capturePage('10-login', 'http://localhost:3000/login', desktopAndMobile);

    // Capture OTP Code Input Step
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
    await page.type('input[type="email"]', userEmail);
    await page.click('button[type="submit"]');
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(outDir, '10-login-otp-step-desktop.png') });
    console.log('Saved: 10-login-otp-step-desktop.png');

    await page.setViewport({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(outDir, '10-login-otp-step-mobile.png') });
    console.log('Saved: 10-login-otp-step-mobile.png');

    // 3. Signup Page
    await capturePage('10-signup', 'http://localhost:3000/signup', desktopAndMobile);

    // Now log in via the login form using password fallback
    console.log('Logging in as Elena Rostova via password mode...');
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle0' });
    
    // Switch to password mode
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find((b) => b.textContent && b.textContent.includes('password instead'));
      if (btn) btn.click();
    });
    await new Promise((r) => setTimeout(r, 400));

    await page.type('input[type="email"]', userEmail);
    await page.type('input[type="password"]', userPass);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle0' }),
      page.click('button[type="submit"]'),
    ]);
    console.log('Logged in successfully!');

    // 4. Dashboard
    await capturePage('02-dashboard', 'http://localhost:3000/dashboard', allThree);

    // 5. My Events
    await capturePage('03-my-events', 'http://localhost:3000/dashboard/events', desktopAndMobile);

    // 6. Create Event
    await capturePage('04-create-event', 'http://localhost:3000/dashboard/events/new', desktopAndMobile);

    // 7. Event Wishlist Builder
    await capturePage('05-wishlist-builder', `http://localhost:3000/dashboard/events/${event1Id}/wishlist`, allThree);

    // 8. Add a Wish experience (open modal)
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`http://localhost:3000/dashboard/events/${event1Id}/wishlist`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 500));
    // Click the dashed "Pin a New Wish" card
    const pinBtn = await page.$('button[title="Pin a new gift idea"]');
    if (pinBtn) {
      await pinBtn.click();
      await new Promise((r) => setTimeout(r, 600)); // wait for modal animation
      await page.screenshot({ path: path.join(outDir, '06-add-wish-modal-desktop.png') });
      console.log('Saved: 06-add-wish-modal-desktop.png');
    }

    // Modal on mobile
    await page.setViewport({ width: 390, height: 844 });
    await page.goto(`http://localhost:3000/dashboard/events/${event1Id}/wishlist`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 500));
    const pinBtnMob = await page.$('button[title="Pin a new gift idea"]');
    if (pinBtnMob) {
      await pinBtnMob.click();
      await new Promise((r) => setTimeout(r, 600));
      await page.screenshot({ path: path.join(outDir, '06-add-wish-modal-mobile.png') });
      console.log('Saved: 06-add-wish-modal-mobile.png');
    }

    // 9. Public Guest Wishlist
    await capturePage('07-public-guest-wishlist', `http://localhost:3000/w/${event1Slug}`, allThree);

    // 10. Bucket List
    await capturePage('08-bucket-list', 'http://localhost:3000/dashboard/bucket-list', desktopAndMobile);

    // 11. Profile & Settings
    await capturePage('09-profile-settings', 'http://localhost:3000/dashboard/profile', desktopAndMobile);

    console.log('All screenshots captured successfully!');
  } finally {
    await browser.close();
  }
}

captureAll().catch((err) => {
  console.error('Fatal capture error:', err);
  process.exit(1);
});
