import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';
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
      currency TEXT DEFAULT 'USD',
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
}

/**
 * Universal inspiration starter gifts.
 * Can be loaded by ANY authenticated user for their event.
 * Inherits the user's preferred currency without any hardcoded names.
 */
export function seedInspirationGifts(db: DatabaseSync, eventId: string, userId: string, currency: string = 'USD') {
  const inspirationTemplates = [
    {
      title: 'Artisanal Ceramic Teapot & Matching Cups',
      imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://example.com/teapot-set',
      brand: 'Ceramic Studio',
      description: 'Handcrafted stoneware teapot with natural wood handle and two matching tea cups.',
      price: 85,
      category: 'Home & Decor',
      colorPreference: 'Oatmeal or Speckled Cream',
      sizePreference: '650 ml',
      personalNotes: 'Would love this for quiet morning tea rituals and gatherings with friends.',
      priority: 'Must have',
    },
    {
      title: 'Botanical Amber & Vanilla Scented Candle',
      imageUrl: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://example.com/botanical-candle',
      brand: 'Apothecary Home',
      description: '100% natural soy wax candle infused with essential oils of warm amber and Madagascar vanilla.',
      price: 48,
      category: 'Home & Decor',
      colorPreference: 'Amber glass jar',
      scentOrFlavor: 'Warm Amber & Vanilla',
      personalNotes: 'A cozy evening staple that fills the room with calm.',
      priority: 'Would love',
    },
    {
      title: 'Classic Laminated Leather Crossbody Bag',
      imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://example.com/crossbody-bag',
      brand: 'Atelier Goods',
      description: 'Durable structured crossbody bag crafted with grain calfskin leather and brass hardware.',
      price: 240,
      category: 'Bags & Accessories',
      colorPreference: 'Taupe or Warm Camel',
      sizePreference: 'Medium',
      personalNotes: 'A timeless everyday essential that matches everything.',
      priority: 'Must have',
    },
    {
      title: 'Solid 14k Gold Everyday Huggie Hoops',
      imageUrl: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://example.com/gold-hoops',
      brand: 'Fine Jewellery',
      description: 'Solid 14k yellow gold lightweight hoops suitable for daily wear. Hypoallergenic.',
      price: 175,
      category: 'Jewellery',
      colorPreference: '14k Yellow Gold',
      sizePreference: '16mm',
      personalNotes: 'Minimalist and comfortable enough to wear every day.',
      priority: 'Would love',
    },
    {
      title: 'Hardcover Architectural & Travel Photography Book',
      imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://example.com/travel-book',
      brand: 'Chronicle Books',
      description: 'Inspiring visual collection of coastal retreats and architectural sanctuaries across the world.',
      price: 42,
      category: 'Books',
      sizePreference: 'Hardcover Coffee Table Edition',
      personalNotes: 'For peaceful reading afternoons and travel inspiration.',
      priority: 'Just an idea',
    },
    {
      title: 'Weekend Cooking Class & Wine Pairing Voucher',
      imageUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80',
      productUrl: 'https://example.com/cooking-class',
      brand: 'Culinary Experience',
      description: 'A shared hands-on cooking experience exploring fresh Mediterranean cuisine and wine pairings.',
      price: 120,
      category: 'Experiences',
      personalNotes: 'Experiences and memories are the gifts I cherish most!',
      priority: 'Would love',
    },
  ];

  const now = new Date().toISOString();
  const insertGift = db.prepare(`
    INSERT INTO wishlist_items (
      id, event_id, user_id, title, image_url, product_url, brand, description,
      price, currency, category, color_preference, size_preference, model_spec,
      scent_or_flavor, personal_notes, priority, quantity_desired, quantity_reserved,
      sort_order, is_demo, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, 1, ?, ?
    )
  `);

  db.exec('BEGIN IMMEDIATE');
  try {
    inspirationTemplates.forEach((gift, index) => {
      const id = 'gift_insp_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      insertGift.run(
        id,
        eventId,
        userId,
        gift.title,
        gift.imageUrl,
        gift.productUrl,
        gift.brand,
        gift.description,
        gift.price,
        currency,
        gift.category,
        gift.colorPreference || null,
        gift.sizePreference || null,
        null,
        gift.scentOrFlavor || null,
        gift.personalNotes,
        gift.priority,
        index + 1,
        now,
        now
      );
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
