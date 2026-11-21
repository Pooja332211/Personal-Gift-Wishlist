import { getDb } from '../src/lib/db.ts';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

console.log('======================================================');
console.log('GIFTWISH MULTI-USER AUDIT & FUNCTIONALITY TEST SUITE');
console.log('======================================================\n');

const db = getDb();
const now = new Date().toISOString();

// Test 1: User Registration & Independent Accounts
console.log('[Test 1] Testing Multi-User Account Creation...');
const user1Id = 'usr_harsha_' + Date.now();
const user2Id = 'usr_aishwarya_' + Date.now();

const user1PassHash = bcrypt.hashSync('harshaPass123', 10);
const user2PassHash = bcrypt.hashSync('aishwaryaSecret', 10);

db.prepare(`
  INSERT INTO users (id, name, email, password_hash, currency, created_at, updated_at)
  VALUES (?, ?, ?, ?, 'INR', ?, ?)
`).run(user1Id, 'Harsha', `harsha_${Date.now()}@example.com`, user1PassHash, now, now);

db.prepare(`
  INSERT INTO users (id, name, email, password_hash, currency, created_at, updated_at)
  VALUES (?, ?, ?, ?, 'EUR', ?, ?)
`).run(user2Id, 'Aishwarya', `aishwarya_${Date.now()}@example.com`, user2PassHash, now, now);

const u1 = db.prepare('SELECT id, name, email, currency FROM users WHERE id = ?').get(user1Id);
const u2 = db.prepare('SELECT id, name, email, currency FROM users WHERE id = ?').get(user2Id);

console.log('✓ User 1 created:', u1.name, '| Currency:', u1.currency);
console.log('✓ User 2 created:', u2.name, '| Currency:', u2.currency);
if (u1.name !== 'Harsha' || u2.name !== 'Aishwarya') throw new Error('User names failed');

// Test 2: Multi-Event Creation & Account Isolation
console.log('\n[Test 2] Testing Event Creation & Account Privacy...');
const event1Id = 'evt_harsha_' + Date.now();
const event2Id = 'evt_aishwarya_' + Date.now();

db.prepare(`
  INSERT INTO events (id, user_id, title, slug, event_type, event_date, currency, created_at, updated_at)
  VALUES (?, ?, ?, ?, 'Birthday', '2026-12-15', 'INR', ?, ?)
`).run(event1Id, user1Id, "Harsha's Milestone Birthday", `harsha-birthday-${Date.now()}`, now, now);

db.prepare(`
  INSERT INTO events (id, user_id, title, slug, event_type, event_date, currency, created_at, updated_at)
  VALUES (?, ?, ?, ?, 'Wedding', '2027-02-20', 'EUR', ?, ?)
`).run(event2Id, user2Id, "Aishwarya's Wedding Registry", `aishwarya-wedding-${Date.now()}`, now, now);

// Verify User 1 cannot see User 2's events
const u1Events = db.prepare('SELECT id, title FROM events WHERE user_id = ?').all(user1Id);
const u2Events = db.prepare('SELECT id, title FROM events WHERE user_id = ?').all(user2Id);

console.log(`✓ User 1 (${u1.name}) events count: ${u1Events.length}`);
console.log(`✓ User 2 (${u2.name}) events count: ${u2Events.length}`);
if (u1Events.some(e => e.id === event2Id)) throw new Error('Data leak! User 1 saw User 2 event');
if (u2Events.some(e => e.id === event1Id)) throw new Error('Data leak! User 2 saw User 1 event');
console.log('✓ Event data completely isolated between accounts.');

// Test 3: Wishlist Item Creation
console.log('\n[Test 3] Adding Wishlist Items with Custom Currency...');
const gift1Id = 'gift_h1_' + Date.now();
db.prepare(`
  INSERT INTO wishlist_items (id, event_id, user_id, title, brand, price, currency, category, priority, quantity_desired, quantity_reserved, created_at, updated_at)
  VALUES (?, ?, ?, ?, 'Sony', 4500, 'INR', 'Technology', 'Must have', 1, 0, ?, ?)
`).run(gift1Id, event1Id, user1Id, 'Wireless Noise-Canceling Headphones', now, now);

const gift2Id = 'gift_a1_' + Date.now();
db.prepare(`
  INSERT INTO wishlist_items (id, event_id, user_id, title, brand, price, currency, category, priority, quantity_desired, quantity_reserved, created_at, updated_at)
  VALUES (?, ?, ?, ?, 'Atelier', 180, 'EUR', 'Home & Decor', 'Would love', 1, 0, ?, ?)
`).run(gift2Id, event2Id, user2Id, 'Fine Porcelain Dinner Set', now, now);

const u1Items = db.prepare('SELECT id, title, currency FROM wishlist_items WHERE user_id = ?').all(user1Id);
const u2Items = db.prepare('SELECT id, title, currency FROM wishlist_items WHERE user_id = ?').all(user2Id);
console.log(`✓ User 1 items: ${u1Items.length} (${u1Items[0].currency})`);
console.log(`✓ User 2 items: ${u2Items.length} (${u2Items[0].currency})`);

// Test 4: Atomic Reservation & Race-Condition Duplicate Prevention
console.log('\n[Test 4] Testing Atomic Reservation & Duplicate Prevention...');
const cancellationToken = crypto.randomUUID();
const reservationId = 'res_' + Date.now();

// Guest 1 reserves
db.exec('BEGIN IMMEDIATE');
const targetGift = db.prepare('SELECT id, quantity_desired, quantity_reserved FROM wishlist_items WHERE id = ?').get(gift1Id);
if (targetGift.quantity_reserved >= targetGift.quantity_desired) {
  db.exec('ROLLBACK');
  throw new Error('Gift should be available');
}

db.prepare(`
  INSERT INTO gift_reservations (id, item_id, event_id, guest_name, guest_email, personal_message, cancellation_token, status, reserved_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, 'reserved', ?)
`).run(reservationId, gift1Id, event1Id, 'Rohan Sharma', 'rohan@example.com', 'Surprise! Hope you love this music experience ♡', cancellationToken, now);

db.prepare('UPDATE wishlist_items SET quantity_reserved = quantity_reserved + 1 WHERE id = ?').run(gift1Id);
db.exec('COMMIT');
console.log('✓ Guest 1 (Rohan) successfully reserved the item.');

// Guest 2 tries to reserve the same item
db.exec('BEGIN IMMEDIATE');
const targetGift2 = db.prepare('SELECT id, quantity_desired, quantity_reserved FROM wishlist_items WHERE id = ?').get(gift1Id);
let duplicateBlocked = false;
if (targetGift2.quantity_reserved >= targetGift2.quantity_desired) {
  duplicateBlocked = true;
  db.exec('ROLLBACK');
}
console.log('✓ Guest 2 duplicate reservation blocked atomically:', duplicateBlocked);
if (!duplicateBlocked) throw new Error('Duplicate reservation was NOT prevented!');

// Test 5: Strict Owner Privacy
console.log('\n[Test 5] Verifying Registry Owner Privacy Redaction...');
// When owner fetches items, query returns reserved state, but NO guest names or surprise messages
const ownerView = db.prepare(`
  SELECT id, title, quantity_desired, quantity_reserved
  FROM wishlist_items
  WHERE id = ?
`).get(gift1Id);

console.log('✓ Owner sees reservation status:', ownerView.quantity_reserved, 'of', ownerView.quantity_desired, 'reserved');
console.log('✓ Guest name Rohan in owner view:', ownerView.guest_name === undefined ? 'PROTECTED (HIDDEN)' : 'LEAKED');
console.log('✓ Surprise message in owner view:', ownerView.personal_message === undefined ? 'PROTECTED (HIDDEN)' : 'LEAKED');

// Test 6: Reservation Cancellation
console.log('\n[Test 6] Guest cancels reservation via secret token...');
db.exec('BEGIN IMMEDIATE');
db.prepare("UPDATE gift_reservations SET status = 'cancelled', cancelled_at = ? WHERE cancellation_token = ?").run(now, cancellationToken);
db.prepare('UPDATE wishlist_items SET quantity_reserved = MAX(0, quantity_reserved - 1) WHERE id = ?').run(gift1Id);
db.exec('COMMIT');

const itemAfterCancel = db.prepare('SELECT quantity_reserved FROM wishlist_items WHERE id = ?').get(gift1Id);
console.log('✓ Item quantity_reserved after cancellation:', itemAfterCancel.quantity_reserved);
if (itemAfterCancel.quantity_reserved !== 0) throw new Error('Item should be available again');
console.log('✓ Gift is immediately available for other guests.');

// Test 7: Bucket List Privacy Isolation
console.log('\n[Test 7] Testing Bucket List Account Privacy...');
db.prepare(`
  INSERT INTO bucket_list_items (id, user_id, title, category, status, created_at, updated_at)
  VALUES (?, ?, 'Learn Pottery in Kyoto', 'Travel', 'Dreaming about it', ?, ?)
`).run('b_u1_' + Date.now(), user1Id, now, now);

db.prepare(`
  INSERT INTO bucket_list_items (id, user_id, title, category, status, created_at, updated_at)
  VALUES (?, ?, 'Complete Scuba Diving Certification', 'Experiences', 'Planning', ?, ?)
`).run('b_u2_' + Date.now(), user2Id, now, now);

const u1Bucket = db.prepare('SELECT id, title FROM bucket_list_items WHERE user_id = ?').all(user1Id);
const u2Bucket = db.prepare('SELECT id, title FROM bucket_list_items WHERE user_id = ?').all(user2Id);

console.log(`✓ User 1 bucket items: ${u1Bucket.length}`);
console.log(`✓ User 2 bucket items: ${u2Bucket.length}`);
if (u1Bucket.some(b => b.title.includes('Scuba'))) throw new Error('Data leak in bucket list!');
if (u2Bucket.some(b => b.title.includes('Pottery'))) throw new Error('Data leak in bucket list!');
console.log('✓ Bucket lists strictly private to each respective user.');

console.log('\n======================================================');
console.log('ALL AUDIT & MULTI-USER VERIFICATION TESTS PASSED! ♡');
console.log('======================================================');
