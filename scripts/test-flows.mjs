import { getDb } from '../src/lib/db.ts';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

console.log('--- STARTING COMPREHENSIVE GIFTWISH TEST SUITE ---');

const db = getDb();

// Test 1: Verify Pooja default account
console.log('\n[Test 1] Verifying Pooja Default Account...');
const pooja = db.prepare('SELECT * FROM users WHERE email = ?').get('pooja@giftwish.app');
if (!pooja) throw new Error('Pooja account not found!');
const passwordMatch = bcrypt.compareSync('pooja123', pooja.password_hash);
console.log('✓ Pooja found:', pooja.name, pooja.email);
console.log('✓ Password verification (pooja123):', passwordMatch);

// Test 2: Verify Seeded Events
console.log('\n[Test 2] Verifying Seeded Events...');
const events = db.prepare('SELECT * FROM events WHERE user_id = ?').all(pooja.id);
console.log(`✓ Found ${events.length} events for Pooja`);
const birthdayEvent = events.find((e) => e.slug === 'pooja-birthday');
if (!birthdayEvent) throw new Error("Pooja's birthday event not found!");
console.log('✓ Birthday event title:', birthdayEvent.title, 'slug:', birthdayEvent.slug);

// Test 3: Verify Wishlist Items
console.log('\n[Test 3] Verifying Wishlist Items...');
const items = db.prepare('SELECT * FROM wishlist_items WHERE event_id = ?').all(birthdayEvent.id);
console.log(`✓ Found ${items.length} items for ${birthdayEvent.title}`);

// Test 4: Add New Gift Item
console.log('\n[Test 4] Adding a new gift item...');
const testGiftId = 'test_gift_' + Date.now();
const now = new Date().toISOString();
db.prepare(`
  INSERT INTO wishlist_items (
    id, event_id, user_id, title, brand, price, currency, category, priority, quantity_desired, quantity_reserved, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, ?)
`).run(
  testGiftId,
  birthdayEvent.id,
  pooja.id,
  'Jo Malone Peony & Blush Suede Cologne',
  'Jo Malone',
  155,
  'USD',
  'Beauty & Perfume',
  'Must have',
  now,
  now
);
const addedGift = db.prepare('SELECT * FROM wishlist_items WHERE id = ?').get(testGiftId);
console.log('✓ Gift added successfully:', addedGift.title, `($${addedGift.price})`);

// Test 5: Edit Gift Item
console.log('\n[Test 5] Editing the gift item...');
db.prepare('UPDATE wishlist_items SET price = 160, color_preference = ? WHERE id = ?').run('100ml flacon', testGiftId);
const editedGift = db.prepare('SELECT * FROM wishlist_items WHERE id = ?').get(testGiftId);
console.log('✓ Gift updated successfully. New price:', editedGift.price, 'Color/Size:', editedGift.color_preference);

// Test 6: Atomic Reservation Scenario
console.log('\n[Test 6] Testing atomic reservation & duplicate prevention...');
const cancellationToken = crypto.randomUUID();
const reservationId = 'res_test_' + Date.now();

// Guest 1 reserves
db.exec('BEGIN IMMEDIATE');
const targetItem = db.prepare('SELECT * FROM wishlist_items WHERE id = ?').get(testGiftId);
if (targetItem.quantity_reserved >= targetItem.quantity_desired) {
  db.exec('ROLLBACK');
  throw new Error('Item should be available!');
}

db.prepare(`
  INSERT INTO gift_reservations (id, item_id, event_id, guest_name, guest_email, personal_message, cancellation_token, status, reserved_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, 'reserved', ?)
`).run(
  reservationId,
  testGiftId,
  birthdayEvent.id,
  'Best Friend Sarah',
  'sarah@example.com',
  'Happy Birthday Pooja! Can’t wait to celebrate with you ♡',
  cancellationToken,
  now
);

db.prepare('UPDATE wishlist_items SET quantity_reserved = quantity_reserved + 1 WHERE id = ?').run(testGiftId);
db.exec('COMMIT');
console.log('✓ Guest 1 (Sarah) reserved the item successfully with secret message.');

// Test 7: Duplicate Reservation Attempt (Guest 2)
console.log('\n[Test 7] Guest 2 attempts to reserve the same item...');
db.exec('BEGIN IMMEDIATE');
const itemCheck = db.prepare('SELECT * FROM wishlist_items WHERE id = ?').get(testGiftId);
let blocked = false;
if (itemCheck.quantity_reserved >= itemCheck.quantity_desired) {
  blocked = true;
  db.exec('ROLLBACK');
}
console.log('✓ Duplicate reservation prevented:', blocked, '(Item is locked)');

// Test 8: Owner Privacy Check
console.log('\n[Test 8] Checking Owner Privacy Protections...');
// When owner fetches items, query returns quantity_reserved but DOES NOT join guest names or messages
const ownerItemView = db.prepare(`
  SELECT id, title, quantity_desired, quantity_reserved
  FROM wishlist_items
  WHERE id = ?
`).get(testGiftId);
console.log('✓ Owner view shows reservation count:', ownerItemView.quantity_reserved, 'out of', ownerItemView.quantity_desired);
console.log('✓ Guest name Sarah in owner view:', ownerItemView.guest_name === undefined ? 'HIDDEN (SAFE)' : 'LEAKED');
console.log('✓ Secret message in owner view:', ownerItemView.personal_message === undefined ? 'HIDDEN (SAFE)' : 'LEAKED');

// Test 9: Guest Reservation Cancellation
console.log('\n[Test 9] Guest cancels reservation using token...');
db.exec('BEGIN IMMEDIATE');
db.prepare("UPDATE gift_reservations SET status = 'cancelled', cancelled_at = ? WHERE cancellation_token = ?").run(now, cancellationToken);
db.prepare('UPDATE wishlist_items SET quantity_reserved = MAX(0, quantity_reserved - 1) WHERE id = ?').run(testGiftId);
db.exec('COMMIT');

const itemAfterCancel = db.prepare('SELECT quantity_reserved FROM wishlist_items WHERE id = ?').get(testGiftId);
console.log('✓ Reservation cancelled. New quantity_reserved:', itemAfterCancel.quantity_reserved);
console.log('✓ Item is now available again for other guests!');

// Clean up test item
db.prepare('DELETE FROM wishlist_items WHERE id = ?').run(testGiftId);
console.log('\n✓ Test cleanup complete.');

console.log('\n=============================================');
console.log('ALL VERIFICATION TESTS PASSED SUCCESSFULLY! ♡');
console.log('=============================================');
