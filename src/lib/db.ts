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

    CREATE TABLE IF NOT EXISTS email_verification_codes (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      attempts INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_events_slug ON events(slug);
    CREATE INDEX IF NOT EXISTS idx_events_user ON events(user_id);
    CREATE INDEX IF NOT EXISTS idx_items_event ON wishlist_items(event_id);
    CREATE INDEX IF NOT EXISTS idx_reservations_item ON gift_reservations(item_id);
    CREATE INDEX IF NOT EXISTS idx_reservations_token ON gift_reservations(cancellation_token);
    CREATE INDEX IF NOT EXISTS idx_bucket_user ON bucket_list_items(user_id);
    CREATE INDEX IF NOT EXISTS idx_otp_email ON email_verification_codes(email);

    CREATE TABLE IF NOT EXISTS memory_albums (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      event_id TEXT,
      title TEXT NOT NULL,
      description TEXT,
      cover_image TEXT,
      album_type TEXT DEFAULT 'everyday',
      album_date TEXT,
      privacy TEXT DEFAULT 'private',
      share_token TEXT UNIQUE NOT NULL,
      allow_guest_uploads INTEGER DEFAULT 1,
      allow_downloads INTEGER DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS album_contributors (
      id TEXT PRIMARY KEY,
      album_id TEXT NOT NULL,
      user_id TEXT,
      email TEXT,
      name TEXT,
      role TEXT DEFAULT 'contributor',
      invite_token TEXT UNIQUE NOT NULL,
      status TEXT DEFAULT 'active',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (album_id) REFERENCES memory_albums(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS memories (
      id TEXT PRIMARY KEY,
      album_id TEXT NOT NULL,
      user_id TEXT,
      contributor_name TEXT NOT NULL DEFAULT 'Family Member',
      contributor_email TEXT,
      file_url TEXT NOT NULL,
      file_type TEXT NOT NULL DEFAULT 'photo',
      mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
      file_size INTEGER NOT NULL DEFAULT 0,
      width INTEGER,
      height INTEGER,
      duration REAL,
      caption TEXT,
      taken_at TEXT NOT NULL,
      time_of_day TEXT DEFAULT 'afternoon',
      is_favorite INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (album_id) REFERENCES memory_albums(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_memory_albums_user ON memory_albums(user_id);
    CREATE INDEX IF NOT EXISTS idx_memory_albums_event ON memory_albums(event_id);
    CREATE INDEX IF NOT EXISTS idx_memory_albums_token ON memory_albums(share_token);
    CREATE INDEX IF NOT EXISTS idx_memories_album ON memories(album_id);
    CREATE INDEX IF NOT EXISTS idx_memories_taken ON memories(taken_at);
    CREATE INDEX IF NOT EXISTS idx_album_contrib_album ON album_contributors(album_id);
    CREATE INDEX IF NOT EXISTS idx_album_contrib_user ON album_contributors(user_id);
    CREATE INDEX IF NOT EXISTS idx_album_contrib_token ON album_contributors(invite_token);

    CREATE TABLE IF NOT EXISTS invitation_pages (
      id TEXT PRIMARY KEY,
      event_id TEXT UNIQUE NOT NULL,
      template_id TEXT DEFAULT 'floral_romantic',
      celebrated_name TEXT,
      headline TEXT,
      invitation_message TEXT,
      cover_photo TEXT,
      cover_video_url TEXT,
      theme_palette TEXT DEFAULT 'floral_blush',
      font_style TEXT DEFAULT 'serif_editorial',
      show_story INTEGER DEFAULT 1,
      show_gallery INTEGER DEFAULT 1,
      show_video INTEGER DEFAULT 0,
      show_details INTEGER DEFAULT 1,
      show_rsvp INTEGER DEFAULT 1,
      show_wishlist INTEGER DEFAULT 1,
      show_memories INTEGER DEFAULT 1,
      video_title TEXT,
      video_url TEXT,
      venue_name TEXT,
      venue_address TEXT,
      venue_map_url TEXT,
      dress_code TEXT,
      schedule_json TEXT,
      parking_info TEXT,
      special_instructions TEXT,
      contact_info TEXT,
      rsvp_deadline TEXT,
      is_published INTEGER DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS invitation_stories (
      id TEXT PRIMARY KEY,
      invitation_id TEXT NOT NULL,
      event_id TEXT NOT NULL,
      year_or_date TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      photo_url TEXT,
      video_url TEXT,
      sort_order INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (invitation_id) REFERENCES invitation_pages(id) ON DELETE CASCADE,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS invitation_photos (
      id TEXT PRIMARY KEY,
      invitation_id TEXT NOT NULL,
      event_id TEXT NOT NULL,
      photo_url TEXT NOT NULL,
      caption TEXT,
      sort_order INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (invitation_id) REFERENCES invitation_pages(id) ON DELETE CASCADE,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS event_rsvps (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL,
      guest_name TEXT NOT NULL,
      guest_email TEXT,
      status TEXT NOT NULL DEFAULT 'attending',
      guest_count INTEGER DEFAULT 1,
      dietary_notes TEXT,
      message TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_invitation_event ON invitation_pages(event_id);
    CREATE INDEX IF NOT EXISTS idx_inv_story_inv ON invitation_stories(invitation_id);
    CREATE INDEX IF NOT EXISTS idx_inv_story_event ON invitation_stories(event_id);
    CREATE INDEX IF NOT EXISTS idx_inv_photo_inv ON invitation_photos(invitation_id);
    CREATE INDEX IF NOT EXISTS idx_inv_photo_event ON invitation_photos(event_id);
    CREATE INDEX IF NOT EXISTS idx_event_rsvps_event ON event_rsvps(event_id);
  `);

  try {
    const userColumns = db.prepare('PRAGMA table_info(users)').all() as any[];
    const hasGoogleId = userColumns.some((col: any) => col.name === 'google_id');
    if (!hasGoogleId) {
      db.exec('ALTER TABLE users ADD COLUMN google_id TEXT;');
    }
  } catch (e) {
    console.error('Error checking/adding google_id column:', e);
  }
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

export function getTimeOfDay(dateStr?: string): 'morning' | 'afternoon' | 'evening' | 'night' {
  try {
    const d = dateStr ? new Date(dateStr) : new Date();
    const hours = d.getHours();
    if (hours >= 5 && hours < 12) return 'morning';
    if (hours >= 12 && hours < 17) return 'afternoon';
    if (hours >= 17 && hours < 21) return 'evening';
    return 'night';
  } catch {
    return 'afternoon';
  }
}

export function generateSecureToken(prefix: string = 'mem'): string {
  return `${prefix}_${crypto.randomBytes(16).toString('hex')}`;
}

export function seedCelebrationMemories(db: DatabaseSync, albumId: string, userId: string, albumTitle: string = 'Celebration Memories') {
  const sampleMemories = [
    {
      caption: 'The entire family gathering around the table for the first celebratory toast! ♡',
      fileUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
      fileType: 'photo',
      mimeType: 'image/jpeg',
      contributorName: 'Elena Rostova',
      takenAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
      timeOfDay: 'afternoon',
      isFavorite: 1,
    },
    {
      caption: 'Cutting the delicious berry blossom cake together! Such a sweet memory.',
      fileUrl: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=80',
      fileType: 'photo',
      mimeType: 'image/jpeg',
      contributorName: 'Aunt Priya',
      takenAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
      timeOfDay: 'afternoon',
      isFavorite: 1,
    },
    {
      caption: 'Grandma sharing stories from fifty years ago — everyone was laughing in tears!',
      fileUrl: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80',
      fileType: 'photo',
      mimeType: 'image/jpeg',
      contributorName: 'Uncle David',
      takenAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
      timeOfDay: 'evening',
      isFavorite: 0,
    },
    {
      caption: 'Little cousins lighting the evening sparklers in the garden.',
      fileUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
      fileType: 'photo',
      mimeType: 'image/jpeg',
      contributorName: 'Sister Maya',
      takenAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      timeOfDay: 'evening',
      isFavorite: 1,
    },
    {
      caption: 'Unwrapping the handwritten cards and sentimental family gifts.',
      fileUrl: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=1200&q=80',
      fileType: 'photo',
      mimeType: 'image/jpeg',
      contributorName: 'Elena Rostova',
      takenAt: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
      timeOfDay: 'evening',
      isFavorite: 0,
    },
  ];

  const now = new Date().toISOString();
  const insertStmt = db.prepare(`
    INSERT INTO memories (
      id, album_id, user_id, contributor_name, file_url, file_type,
      mime_type, file_size, caption, taken_at, time_of_day, is_favorite,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 1024000, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN IMMEDIATE');
  try {
    for (const mem of sampleMemories) {
      const memId = 'mem_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      insertStmt.run(
        memId,
        albumId,
        userId,
        mem.contributorName,
        mem.fileUrl,
        mem.fileType,
        mem.mimeType,
        mem.caption,
        mem.takenAt,
        mem.timeOfDay,
        mem.isFavorite,
        now,
        now
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function getOrCreateInvitation(db: DatabaseSync, eventId: string) {
  let inv = db.prepare('SELECT * FROM invitation_pages WHERE event_id = ?').get(eventId) as any;
  if (inv) {
    const stories = db.prepare('SELECT * FROM invitation_stories WHERE invitation_id = ? ORDER BY sort_order ASC, created_at ASC').all(inv.id);
    const photos = db.prepare('SELECT * FROM invitation_photos WHERE invitation_id = ? ORDER BY sort_order ASC, created_at ASC').all(inv.id);
    const rsvpStats = db.prepare(`
      SELECT 
        COUNT(*) as total_responses,
        SUM(CASE WHEN status = 'attending' THEN guest_count ELSE 0 END) as total_attending,
        SUM(CASE WHEN status = 'declined' THEN 1 ELSE 0 END) as total_declined
      FROM event_rsvps WHERE event_id = ?
    `).get(eventId) as any;

    return {
      invitation: inv,
      stories,
      photos,
      rsvpStats: {
        totalResponses: rsvpStats?.total_responses || 0,
        totalAttending: rsvpStats?.total_attending || 0,
        totalDeclined: rsvpStats?.total_declined || 0,
      },
    };
  }

  // Not found: create with tasteful defaults matching event type
  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId) as any;
  if (!event) return null;

  const invId = 'inv_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  const now = new Date().toISOString();

  let templateId = 'floral_romantic';
  let themePalette = 'floral_blush';
  let celebratedName = event.title.replace(/celebration|registry|wishlist|party/gi, '').trim() || 'Our Loved One';
  let headline = `You're cordially invited to celebrate ${event.title}!`;
  let invitationMessage = event.description || 'Join us for an unforgettable gathering surrounded by laughter, love, and wonderful memories.';

  if (event.event_type === 'Birthday' || event.title.toLowerCase().includes('birthday')) {
    templateId = 'birthday';
    themePalette = 'warm_peach';
    if (event.title.toLowerCase().includes('1st') || event.title.toLowerCase().includes('baby')) {
      templateId = 'baby_first_birthday';
      headline = 'One year of little smiles, big love and countless memories. Join us for our baby’s first birthday!';
      invitationMessage = 'From the first gentle yawn to wobbly first steps, this year has been our greatest joy. We cannot wait to celebrate this precious milestone with the family and friends who mean the world to us.';
    } else {
      headline = `Join us as we celebrate ${event.title} in style!`;
    }
  } else if (event.event_type === 'Wedding' || event.event_type === 'Anniversary') {
    templateId = 'wedding';
    themePalette = 'floral_romantic';
    headline = 'Two lives, one journey, infinite love. Celebrate our love story with us.';
    invitationMessage = 'Together with our families, we joyfully invite you to share in our celebration of love, commitment, and new beginnings.';
  } else if (event.event_type === 'Housewarming') {
    templateId = 'family_celebration';
    themePalette = 'botanical_sage';
    headline = 'New home, warm memories, and cherished friends. Welcome to our sanctuary!';
  }

  const defaultSchedule = JSON.stringify([
    { time: '4:00 PM', title: 'Welcome & Refreshments', description: 'Gathering in the garden with welcome drinks and music.' },
    { time: '5:30 PM', title: 'Celebration Moment & Toast', description: 'Words from the family, heartfelt toasts, and memories.' },
    { time: '7:00 PM', title: 'Feast & Sweet Celebrations', description: 'Dinner served followed by cake cutting and dancing under fairy lights.' },
  ]);

  db.prepare(`
    INSERT INTO invitation_pages (
      id, event_id, template_id, celebrated_name, headline, invitation_message,
      cover_photo, cover_video_url, theme_palette, font_style,
      show_story, show_gallery, show_video, show_details, show_rsvp, show_wishlist, show_memories,
      video_title, video_url, venue_name, venue_address, venue_map_url,
      dress_code, schedule_json, parking_info, special_instructions, contact_info,
      rsvp_deadline, is_published, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, NULL, ?, 'serif_editorial',
      1, 1, 0, 1, 1, 1, 1,
      'Celebration Montage Video', NULL, ?, ?, NULL,
      'Festive Floral / Smart Casual ♡', ?, 'Complimentary on-site guest parking available.',
      'Kindly let us know of any dietary allergies in your RSVP.', 'For any questions, reach out via WhatsApp.',
      ?, 1, ?, ?
    )
  `).run(
    invId,
    eventId,
    templateId,
    celebratedName,
    headline,
    invitationMessage,
    event.cover_image || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
    themePalette,
    event.location || 'The Garden Conservatory & Loft',
    event.location ? `${event.location}, New York` : '124 Blossom Lane, Sanctuary Park',
    defaultSchedule,
    event.event_date || now.split('T')[0],
    now,
    now
  );

  // Seed 4 sample story milestones
  const sampleStories = [
    {
      yearOrDate: 'Chapter One',
      title: 'Where Our Story Began',
      description: 'The first chapter filled with hope, early laughter, and the gentle beginnings of something extraordinary.',
      photoUrl: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80',
      sortOrder: 1,
    },
    {
      yearOrDate: 'Adventures',
      title: 'Memorable Journeys & Firsts',
      description: 'Exploring new paths, traveling with loved ones, and discovering joy in the quiet everyday moments.',
      photoUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80',
      sortOrder: 2,
    },
    {
      yearOrDate: 'Milestone',
      title: 'A Year of Gratitude & Love',
      description: 'Surrounded by the warmth of family, dear friendships, and moments that made us smile until our cheeks hurt.',
      photoUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80',
      sortOrder: 3,
    },
    {
      yearOrDate: 'Today',
      title: 'Celebrating Together',
      description: 'Looking forward to writing the next chapter with all of you by our side. Thank you for being our village.',
      photoUrl: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=800&q=80',
      sortOrder: 4,
    },
  ];

  const insertStory = db.prepare(`
    INSERT INTO invitation_stories (id, invitation_id, event_id, year_or_date, title, description, photo_url, sort_order, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const s of sampleStories) {
    insertStory.run(
      'story_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12),
      invId,
      eventId,
      s.yearOrDate,
      s.title,
      s.description,
      s.photoUrl,
      s.sortOrder,
      now
    );
  }

  // Seed 4 gallery photos
  const samplePhotos = [
    {
      photoUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80',
      caption: 'Gathering around the table for family celebrations ♡',
      sortOrder: 1,
    },
    {
      photoUrl: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80',
      caption: 'Sweet celebratory moments and botanical treats 🎂',
      sortOrder: 2,
    },
    {
      photoUrl: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80',
      caption: 'Unfiltered laughter and shared memories ✨',
      sortOrder: 3,
    },
    {
      photoUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80',
      caption: 'Evening celebrations with fairy lights and joy 🌸',
      sortOrder: 4,
    },
  ];

  const insertPhoto = db.prepare(`
    INSERT INTO invitation_photos (id, invitation_id, event_id, photo_url, caption, sort_order, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of samplePhotos) {
    insertPhoto.run(
      'inv_photo_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12),
      invId,
      eventId,
      p.photoUrl,
      p.caption,
      p.sortOrder,
      now
    );
  }

  const createdInv = db.prepare('SELECT * FROM invitation_pages WHERE id = ?').get(invId) as any;
  const stories = db.prepare('SELECT * FROM invitation_stories WHERE invitation_id = ? ORDER BY sort_order ASC').all(invId);
  const photos = db.prepare('SELECT * FROM invitation_photos WHERE invitation_id = ? ORDER BY sort_order ASC').all(invId);

  return {
    invitation: createdInv,
    stories,
    photos,
    rsvpStats: { totalResponses: 0, totalAttending: 0, totalDeclined: 0 },
  };
}
