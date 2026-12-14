/**
 * Prepare rich showcase data for Celebration Invitations & Shared Memories review
 */
import { DatabaseSync } from 'node:sqlite';
import crypto from 'crypto';

const db = new DatabaseSync('data/giftwish.sqlite');
console.log('🌸 Preparing Showcase Data in Database...');

const now = new Date().toISOString();

// 1. Find Elena user
let elena = db.prepare('SELECT * FROM users WHERE email = ?').get('elena.review@giftwish.app');
if (!elena) {
  const userId = 'usr_elena_showcase';
  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, is_verified, created_at, updated_at)
    VALUES (?, ?, ?, 'dev_bypass_hash', 1, ?, ?)
  `).run(userId, 'Elena Rostova', 'elena.review@giftwish.app', now, now);
  elena = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
}
const userId = elena.id;

// 2. Find or create Maya's 1st Birthday event
let event = db.prepare('SELECT * FROM events WHERE user_id = ? AND title LIKE ?').get(userId, "%Maya's 1st Birthday%");
if (!event) {
  const eventId = 'evt_maya_first_bday';
  const slug = 'mayas-first-birthday';
  db.prepare(`
    INSERT INTO events (id, user_id, title, slug, event_type, event_date, location, description, cover_image, currency, is_public, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'Birthday', '2026-12-15', 'The Glasshouse Conservatory, San Francisco', 'Celebrating one joyful year of little giggles, first steps, and endless wonder.', 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80', 'USD', 1, ?, ?)
  `).run(eventId, userId, "Maya's 1st Birthday Celebration", slug, now, now);
  event = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId);
  console.log("Created Maya's 1st Birthday event");
}

// 3. Ensure Invitation is initialized
let inv = db.prepare('SELECT * FROM invitation_pages WHERE event_id = ?').get(event.id);
const invId = inv ? inv.id : 'inv_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);

const schedule = JSON.stringify([
  { time: '3:30 PM', title: 'Garden Gathering & Lemonade', description: 'Welcome drinks and mingling among the blooming cherry blossoms.' },
  { time: '4:30 PM', title: 'First Year Memory Slideshow', description: 'Touching story presentation celebrating Maya’s growth and milestones.' },
  { time: '5:15 PM', title: 'Berry Cake Smash & Sweets', description: 'Cake cutting, sweet treats, and joyful singing with family.' },
  { time: '6:30 PM', title: 'Sunset Sparklers & Toasts', description: 'Evening garden celebration under fairy lights with celebratory toasts.' }
]);

if (!inv) {
  db.prepare(`
    INSERT INTO invitation_pages (
      id, event_id, template_id, celebrated_name, headline, invitation_message,
      cover_photo, theme_palette, font_style,
      show_story, show_gallery, show_video, show_details, show_rsvp, show_wishlist, show_memories,
      venue_name, venue_address, dress_code, schedule_json, parking_info, special_instructions, contact_info,
      rsvp_deadline, is_published, created_at, updated_at
    ) VALUES (
      ?, ?, 'baby_first_birthday', 'Baby Maya', 'One year of little smiles, big love and countless precious moments!',
      'From her first sleepy smiles to wobbly little steps, Maya has filled our lives with boundless wonder. Join us among the blooming garden blossoms to celebrate her very first trip around the sun!',
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
      'warm_peach', 'serif_editorial',
      1, 1, 0, 1, 1, 1, 1,
      'The Glasshouse Conservatory & Garden', '124 Blossom Lane, Presidio Gardens, San Francisco, CA',
      'Festive Pastels & Garden Casual ♡', ?, 'Valet parking available at the East Garden Gate.',
      'Stroller parking inside the pavilion. Baby change station available.', 'RSVP or queries via WhatsApp: (415) 555-0199',
      '2026-12-10', 1, ?, ?
    )
  `).run(invId, event.id, schedule, now, now);
} else {
  db.prepare(`
    UPDATE invitation_pages SET
      template_id = 'baby_first_birthday',
      theme_palette = 'warm_peach',
      font_style = 'serif_editorial',
      celebrated_name = 'Baby Maya',
      headline = 'One year of little smiles, big love and countless precious moments!',
      invitation_message = 'From her first sleepy smiles to wobbly little steps, Maya has filled our lives with boundless wonder. Join us among the blooming garden blossoms to celebrate her very first trip around the sun!',
      cover_photo = 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
      venue_name = 'The Glasshouse Conservatory & Garden',
      venue_address = '124 Blossom Lane, Presidio Gardens, San Francisco, CA',
      dress_code = 'Festive Pastels & Garden Casual ♡',
      schedule_json = ?,
      parking_info = 'Valet parking available at the East Garden Gate.',
      special_instructions = 'Stroller parking inside the pavilion. Baby change station available.',
      contact_info = 'RSVP or queries via WhatsApp: (415) 555-0199',
      show_story = 1,
      show_gallery = 1,
      show_details = 1,
      show_rsvp = 1,
      show_wishlist = 1,
      show_memories = 1,
      updated_at = ?
    WHERE id = ?
  `).run(schedule, now, invId);
}

// Add/refresh Story Milestones
db.prepare('DELETE FROM invitation_stories WHERE invitation_id = ?').run(invId);
const insertStory = db.prepare(`
  INSERT INTO invitation_stories (id, invitation_id, event_id, year_or_date, title, description, photo_url, sort_order, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
insertStory.run('story_1', invId, event.id, 'Day One', 'Welcomed into the World', 'A quiet snowy morning when our hearts expanded beyond what we ever dreamed possible.', 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80', 1, now);
insertStory.run('story_2', invId, event.id, 'Month 4', 'First Giggles & High-Chairs', 'Discovered her toes, fell in love with strawberries, and laughed at puppy videos!', 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80', 2, now);
insertStory.run('story_3', invId, event.id, 'Month 8', 'Crawling Everywhere', 'No corner is unexplored now—speed crawling to the kitchen whenever music plays.', 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=800&q=80', 3, now);
insertStory.run('story_4', invId, event.id, 'Month 11', 'First Wobbly Steps!', 'Letting go of our hands and taking three wobbly steps with the biggest victorious grin ♡', 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80', 4, now);

// Add/refresh Photos
db.prepare('DELETE FROM invitation_photos WHERE invitation_id = ?').run(invId);
const insertPhoto = db.prepare(`
  INSERT INTO invitation_photos (id, invitation_id, event_id, photo_url, caption, sort_order, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);
insertPhoto.run('inv_p1', invId, event.id, 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80', 'Joyful family portrait in the botanical gardens ♡', 1, now);
insertPhoto.run('inv_p2', invId, event.id, 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80', 'First taste of handmade berry blossom sweets 🎂', 2, now);
insertPhoto.run('inv_p3', invId, event.id, 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80', 'Unfiltered laughter and cuddles with mom & dad ✨', 3, now);
insertPhoto.run('inv_p4', invId, event.id, 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80', 'Warm garden memories under soft golden light 🌸', 4, now);

// Add RSVPs
db.prepare('DELETE FROM event_rsvps WHERE event_id = ?').run(event.id);
const insertRsvp = db.prepare(`
  INSERT INTO event_rsvps (id, event_id, guest_name, guest_email, status, guest_count, dietary_notes, message, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
insertRsvp.run('rsvp_1', event.id, 'Grandma Sophia & Grandpa Leo', 'sophia@example.com', 'attending', 2, 'Vegetarian for Sophia', "We can't wait to cuddle our sweet little Maya! ♡", now);
insertRsvp.run('rsvp_2', event.id, 'Aunt Priya & Uncle Rajiv', 'priya@example.com', 'attending', 2, 'No nuts', "Bringing lots of hugs and the sweetest storybooks!", now);
insertRsvp.run('rsvp_3', event.id, 'Uncle David Miller', 'david@example.com', 'declined', 1, null, 'Sending all our love from London! We will celebrate over video call.', now);
insertRsvp.run('rsvp_4', event.id, 'The Martinez Family', 'carlos@example.com', 'attending', 3, null, 'Lucas is excited to play with his baby cousin Maya!', now);
console.log('Seeded RSVPs');

// 4. Memory Album
let album = db.prepare('SELECT * FROM memory_albums WHERE event_id = ?').get(event.id);
if (!album) {
  const albumId = 'alb_maya_first_bday';
  const shareToken = 'mem_maya_bday_token_2026';
  db.prepare(`
    INSERT INTO memory_albums (id, user_id, event_id, title, description, cover_image, album_type, album_date, privacy, share_token, allow_guest_uploads, allow_downloads, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 'celebration', '2026-12-15', 'link_only', ?, 1, 1, ?, ?)
  `).run(
    albumId,
    userId,
    event.id,
    "Maya's 1st Birthday Memories",
    'A collaborative collection of joyful smiles, cake smashes, and sweet moments from Maya’s celebration.',
    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
    shareToken,
    now,
    now
  );

  db.prepare(`
    INSERT INTO album_contributors (id, album_id, user_id, email, name, role, invite_token, status, created_at, updated_at)
    VALUES (?, ?, ?, 'elena.review@giftwish.app', 'Elena Rostova', 'owner', 'tok_owner_elena', 'active', ?, ?)
  `).run('ac_owner_elena', albumId, userId, now, now);

  album = db.prepare('SELECT * FROM memory_albums WHERE id = ?').get(albumId);
}

// Add rich sample memories for this album
db.prepare('DELETE FROM memories WHERE album_id = ?').run(album.id);
const insertMemory = db.prepare(`
  INSERT INTO memories (id, album_id, user_id, contributor_name, file_url, file_type, mime_type, file_size, caption, taken_at, time_of_day, is_favorite, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, 1024000, ?, ?, ?, ?, ?, ?)
`);

insertMemory.run('mem_1', album.id, userId, 'Elena Rostova', 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80', 'photo', 'image/jpeg', 'The entire family gathering around the table for the first celebratory toast! ♡', new Date(Date.now() - 3600 * 1000 * 5).toISOString(), 'afternoon', 1, now, now);
insertMemory.run('mem_2', album.id, null, 'Aunt Priya', 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=80', 'photo', 'image/jpeg', 'Cutting the delicious berry blossom cake together! Such a sweet memory.', new Date(Date.now() - 3600 * 1000 * 4).toISOString(), 'afternoon', 1, now, now);
insertMemory.run('mem_3', album.id, null, 'Uncle David', 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80', 'photo', 'image/jpeg', 'Grandma sharing stories from fifty years ago — everyone was laughing in tears!', new Date(Date.now() - 3600 * 1000 * 3).toISOString(), 'evening', 0, now, now);
insertMemory.run('mem_4', album.id, null, 'Sophia Martinez', 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80', 'photo', 'image/jpeg', 'Little cousins lighting the evening sparklers in the garden.', new Date(Date.now() - 3600 * 1000 * 2).toISOString(), 'evening', 1, now, now);
insertMemory.run('mem_5', album.id, userId, 'Elena Rostova', 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80', 'photo', 'image/jpeg', 'Morning flower arrangement prep with fresh peonies and eucalyptus.', new Date(Date.now() - 3600 * 1000 * 8).toISOString(), 'morning', 0, now, now);

console.log('\n🌸 Showcase Setup Complete:');
console.log(`- Event ID: ${event.id}`);
console.log(`- Event Slug: ${event.slug}`);
console.log(`- Invitation Public URL: http://localhost:3000/i/${event.slug}`);
console.log(`- Invitation Builder: http://localhost:3000/dashboard/events/${event.id}/invitation`);
console.log(`- Host RSVPs: http://localhost:3000/dashboard/events/${event.id}/rsvps`);
console.log(`- Memories Hub: http://localhost:3000/dashboard/memories`);
console.log(`- Album Detail: http://localhost:3000/dashboard/memories/${album.id}`);
console.log(`- Public Album Share: http://localhost:3000/memories/share/${album.share_token}`);
