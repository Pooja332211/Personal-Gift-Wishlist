import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'giftwish.sqlite');
let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    dbInstance = new DatabaseSync(DB_PATH);
    dbInstance.exec('PRAGMA journal_mode = WAL;');
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    initSchema(dbInstance);
  }
  return dbInstance;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      avatar_url TEXT,
      birthday TEXT,
      currency TEXT DEFAULT 'USD',
      location TEXT,
      bio TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      event_type TEXT NOT NULL,
      event_date TEXT NOT NULL,
      location TEXT,
      description TEXT,
      cover_image TEXT,
      welcome_message TEXT,
      is_public INTEGER DEFAULT 1,
      is_archived INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS wishlist_items (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      image_url TEXT,
      product_url TEXT,
      brand TEXT,
      description TEXT,
      price REAL,
      currency TEXT DEFAULT 'USD',
      min_budget REAL,
      max_budget REAL,
      category TEXT NOT NULL,
      color_preference TEXT,
      size_preference TEXT,
      model_spec TEXT,
      scent_or_flavor TEXT,
      personal_notes TEXT,
      priority TEXT DEFAULT 'Would love',
      quantity_desired INTEGER DEFAULT 1,
      quantity_reserved INTEGER DEFAULT 0,
      deadline TEXT,
      sort_order INTEGER DEFAULT 0,
      is_demo INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS gift_reservations (
      id TEXT PRIMARY KEY,
      item_id TEXT NOT NULL,
      event_id TEXT NOT NULL,
      guest_name TEXT,
      guest_email TEXT,
      personal_message TEXT,
      cancellation_token TEXT UNIQUE NOT NULL,
      status TEXT DEFAULT 'reserved',
      reserved_at TEXT NOT NULL,
      cancelled_at TEXT,
      FOREIGN KEY (item_id) REFERENCES wishlist_items(id) ON DELETE CASCADE,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bucket_list_items (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      image_url TEXT,
      description TEXT,
      link TEXT,
      category TEXT DEFAULT 'Experiences',
      estimated_cost REAL,
      currency TEXT DEFAULT 'USD',
      status TEXT DEFAULT 'Dreaming about it',
      is_shared INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_events_slug ON events(slug);
    CREATE INDEX IF NOT EXISTS idx_events_user ON events(user_id);
    CREATE INDEX IF NOT EXISTS idx_items_event ON wishlist_items(event_id);
    CREATE INDEX IF NOT EXISTS idx_reservations_item ON gift_reservations(item_id);
    CREATE INDEX IF NOT EXISTS idx_reservations_token ON gift_reservations(cancellation_token);
    CREATE INDEX IF NOT EXISTS idx_bucket_user ON bucket_list_items(user_id);
  `);

  // Seed default Pooja user if not already exists
  seedInitialData(db);
}

function seedInitialData(db: DatabaseSync) {
  const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get('pooja@giftwish.app');
  if (existingUser) return;

  const now = new Date().toISOString();
  const userId = 'usr_pooja_default_01';
  // Password default: 'giftwish2026' or 'pooja123'
  const passwordHash = bcrypt.hashSync('pooja123', 10);

  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, avatar_url, birthday, currency, location, bio, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    'Pooja',
    'pooja@giftwish.app',
    passwordHash,
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    '1998-10-18',
    'USD',
    'San Francisco & Mumbai',
    'Living life with intention and warmth. Lover of warm chai, vintage books, timeless perfumes, and gathering with people I adore.',
    now,
    now
  );

  // Seed demo events
  const birthdayEventId = 'evt_pooja_birthday_01';
  const birthdayDate = new Date();
  birthdayDate.setDate(birthdayDate.getDate() + 45); // 45 days in future

  db.prepare(`
    INSERT INTO events (id, user_id, title, slug, event_type, event_date, location, description, cover_image, welcome_message, is_public, is_archived, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, ?)
  `).run(
    birthdayEventId,
    userId,
    "Pooja's Birthday Celebration",
    'pooja-birthday',
    'Birthday',
    birthdayDate.toISOString().split('T')[0],
    'The Garden Terrace',
    'Celebrating another year around the sun with my favorite people.',
    'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80',
    'Thank you for celebrating with me! If you are thinking of getting me a gift, I have made a little wishlist of things I would genuinely love and cherish. Please choose whatever feels comfortable within your budget ♡',
    now,
    now
  );

  const engagementEventId = 'evt_pooja_engagement_02';
  const engagementDate = new Date();
  engagementDate.setDate(engagementDate.getDate() + 110);

  db.prepare(`
    INSERT INTO events (id, user_id, title, slug, event_type, event_date, location, description, cover_image, welcome_message, is_public, is_archived, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, ?)
  `).run(
    engagementEventId,
    userId,
    "Pooja's Engagement Registry",
    'pooja-engagement',
    'Engagement',
    engagementDate.toISOString().split('T')[0],
    'Rosewood Hall',
    'A special celebration of love, new beginnings, and future adventures together.',
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    'We are so thrilled to share our engagement with you! Having you in our lives is the greatest blessing. If you wish to gift us something for our new chapter, here are a few ideas we love.',
    now,
    now
  );

  // Seed sample gifts for Pooja's Birthday
  const sampleGifts = [
    {
      id: 'gift_perfume_01',
      eventId: birthdayEventId,
      title: 'Maison Margiela REPLICA — Coffee Break Eau de Toilette',
      imageUrl: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://www.maisonmargiela-fragrances.us/en/product/replica-coffee-break',
      brand: 'Maison Margiela',
      description: 'A comforting blend of warm roasted coffee, fresh lavender, and tender milk mousse.',
      price: 165,
      currency: 'USD',
      category: 'Beauty & Perfume',
      colorPreference: 'Clear glass bottle',
      sizePreference: '100 ml',
      scentOrFlavor: 'Coffee & Lavender / Warm Gourmand',
      personalNotes: 'This has been on my wishlist for months! Perfect for cozy evenings.',
      priority: 'Must have',
      quantityDesired: 1,
      sortOrder: 1,
    },
    {
      id: 'gift_bag_02',
      eventId: birthdayEventId,
      title: 'Polène Numéro Un Nano Leather Bag',
      imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://eng.polene-paris.com/products/numero-un-nano-taupe-graine',
      brand: 'Polène Paris',
      description: 'Handcrafted in Spain with certified Italian textured calf leather in a soft neutral taupe.',
      price: 380,
      currency: 'USD',
      category: 'Bags & Accessories',
      colorPreference: 'Taupe or Textured Chalk',
      sizePreference: 'Nano',
      personalNotes: 'Classic, durable, and goes with every outfit!',
      priority: 'Must have',
      quantityDesired: 1,
      sortOrder: 2,
    },
    {
      id: 'gift_jewellery_03',
      eventId: birthdayEventId,
      title: 'Mejuri Croissant Dôme Hoop Earrings in 14k Gold',
      imageUrl: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://mejuri.com/shop/products/croissant-dome-hoops',
      brand: 'Mejuri',
      description: 'Solid 14k yellow gold statement hoops inspired by French pastry texture. Tarnish-free.',
      price: 198,
      currency: 'USD',
      category: 'Jewellery',
      colorPreference: '14k Yellow Gold',
      sizePreference: 'Medium (18mm)',
      personalNotes: 'Everyday staple jewellery that never loses its shine.',
      priority: 'Would love',
      quantityDesired: 1,
      sortOrder: 3,
    },
    {
      id: 'gift_skincare_04',
      eventId: birthdayEventId,
      title: 'Drunk Elephant Protini Polypeptide Peptide Moisturizer',
      imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://www.sephora.com/product/protini-tm-polypeptide-cream-P428660',
      brand: 'Drunk Elephant',
      description: 'Silky water-gel moisturizer packed with signal peptides, amino acids, and pygmy waterlily.',
      price: 68,
      currency: 'USD',
      category: 'Beauty & Perfume',
      colorPreference: 'Classic Teal Jar',
      sizePreference: '50 ml / 1.69 fl oz',
      personalNotes: 'My holy grail winter moisturizer.',
      priority: 'Would love',
      quantityDesired: 1,
      sortOrder: 4,
    },
    {
      id: 'gift_book_05',
      eventId: birthdayEventId,
      title: 'Kinfolk Islands — Hardcover Travel & Lifestyle Book',
      imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://kinfolk.com/shop/kinfolk-islands/',
      brand: 'Artisan Books',
      description: 'An exploration of islands around the world, from quiet Greek shores to rugged Norwegian coasts.',
      price: 45,
      currency: 'USD',
      category: 'Books',
      colorPreference: 'Linen Bound',
      sizePreference: 'Hardcover',
      personalNotes: 'Would look lovely on the coffee table and inspires future adventures.',
      priority: 'Just an idea',
      quantityDesired: 1,
      sortOrder: 5,
    },
    {
      id: 'gift_decor_06',
      eventId: birthdayEventId,
      title: 'Handcrafted Ceramic Stoneware Teapot & Cups Set',
      imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://www.etsy.com',
      brand: 'Artisan Studio',
      description: 'Minimalist matte oatmeal glaze teapot with brass handle and matching cups.',
      price: 92,
      currency: 'USD',
      category: 'Home & Decor',
      colorPreference: 'Speckled Oatmeal / Warm Cream',
      sizePreference: '650 ml teapot',
      personalNotes: 'For quiet morning tea rituals and chai with friends.',
      priority: 'Would love',
      quantityDesired: 1,
      sortOrder: 6,
    },
    {
      id: 'gift_experience_07',
      eventId: birthdayEventId,
      title: 'Afternoon High Tea at The Orangery',
      imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://giftwish.app',
      brand: 'Experience',
      description: 'A relaxing afternoon tea voucher with warm scones, clotted cream, delicate pastries, and rose tea.',
      price: 85,
      currency: 'USD',
      category: 'Experiences',
      personalNotes: 'I would love to go together or with a friend! Memories over things.',
      priority: 'Would love',
      quantityDesired: 1,
      sortOrder: 7,
    },
    {
      id: 'gift_tech_08',
      eventId: birthdayEventId,
      title: 'Fujifilm Instax Mini Evo Hybrid Instant Camera',
      imageUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://www.fujifilm.com',
      brand: 'Fujifilm',
      description: 'Hybrid digital/analog camera with 10 lens effects, 10 film effects, and Bluetooth photo printing.',
      price: 199,
      currency: 'USD',
      category: 'Technology',
      colorPreference: 'Brown / Silver Vintage Edition',
      modelSpec: 'Instax Mini Evo',
      personalNotes: 'To capture candid memories on our trips and family dinners.',
      priority: 'Must have',
      quantityDesired: 1,
      sortOrder: 8,
    }
  ];

  const insertGift = db.prepare(`
    INSERT INTO wishlist_items (
      id, event_id, user_id, title, image_url, product_url, brand, description,
      price, currency, category, color_preference, size_preference, model_spec,
      scent_or_flavor, personal_notes, priority, quantity_desired, quantity_reserved,
      sort_order, is_demo, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 1, ?, ?
    )
  `);

  for (const gift of sampleGifts) {
    insertGift.run(
      gift.id,
      gift.eventId,
      userId,
      gift.title,
      gift.imageUrl,
      gift.productUrl,
      gift.brand,
      gift.description,
      gift.price,
      gift.currency,
      gift.category,
      gift.colorPreference || null,
      gift.sizePreference || null,
      gift.modelSpec || null,
      gift.scentOrFlavor || null,
      gift.personalNotes,
      gift.priority,
      gift.quantityDesired,
      gift.sortOrder,
      now,
      now
    );
  }

  // Pre-reserve one gift as a realistic demo test to verify reservation state
  const testReservationId = 'res_demo_sample_01';
  const testToken = crypto.randomUUID();
  db.prepare(`
    INSERT INTO gift_reservations (id, item_id, event_id, guest_name, guest_email, personal_message, cancellation_token, status, reserved_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'reserved', ?)
  `).run(
    testReservationId,
    'gift_decor_06',
    birthdayEventId,
    'A loving friend',
    'guest@example.com',
    'Cannot wait to celebrate with you, Pooja! Hope you enjoy your morning tea in this ♡',
    testToken,
    now
  );

  db.prepare('UPDATE wishlist_items SET quantity_reserved = 1 WHERE id = ?').run('gift_decor_06');

  // Seed sample personal bucket list items
  const sampleBucketList = [
    {
      id: 'bucket_01',
      title: 'Stay in a traditional Ryokan in Kyoto during cherry blossom season',
      imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
      description: 'Experience an authentic Japanese onsen, kaiseki multi-course dinner, and morning bamboo grove walks.',
      link: 'https://www.japan.travel',
      category: 'Travel',
      estimatedCost: 3500,
      currency: 'USD',
      status: 'Dreaming about it',
    },
    {
      id: 'bucket_02',
      title: 'Take a masterclass in French artisanal pastry baking in Paris',
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
      description: 'Learn the true secrets behind laminated dough, flaky butter croissants, and delicate cannelés.',
      link: 'https://www.cordonbleu.edu/paris',
      category: 'Courses',
      estimatedCost: 800,
      currency: 'USD',
      status: 'Planning',
    },
    {
      id: 'bucket_03',
      title: 'Host an intimate candlelit courtyard dinner party with live acoustic music',
      imageUrl: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80',
      description: 'Long rustic wooden table, linen runners, fairy lights, warm sourdough, and stories under the stars.',
      link: '',
      category: 'Experiences',
      estimatedCost: 650,
      currency: 'USD',
      status: 'In progress',
    },
    {
      id: 'bucket_04',
      title: 'Build a personalized home library nook with floor-to-ceiling wooden bookshelves',
      imageUrl: 'https://images.unsplash.com/photo-1507842229458-7c4a1795c477?auto=format&fit=crop&w=800&q=80',
      description: 'A quiet haven with a velvet armchair, brass reading lamp, and hundreds of curated paperbacks.',
      link: '',
      category: 'Things to Buy',
      estimatedCost: 1800,
      currency: 'USD',
      status: 'Planning',
    }
  ];

  const insertBucket = db.prepare(`
    INSERT INTO bucket_list_items (id, user_id, title, image_url, description, link, category, estimated_cost, currency, status, is_shared, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
  `);

  for (const b of sampleBucketList) {
    insertBucket.run(b.id, userId, b.title, b.imageUrl, b.description, b.link, b.category, b.estimatedCost, b.currency, b.status, now, now);
  }
}
