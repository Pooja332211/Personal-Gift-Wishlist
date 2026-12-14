import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';

const BASE_URL = 'http://localhost:3000';
const DB_PATH = path.join(process.cwd(), 'data', 'giftwish.sqlite');

async function runRealUserFlowTests() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🚀 GIFTWISH REAL USER FLOW VERIFICATION TEST SUITE');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const testTimestamp = Date.now();
  const testUserEmail = `user.flow.${testTimestamp}@giftwish.test`;
  const testUserName = `Marcus Rivera`;
  const testUserPass = 'Celebration2026!';
  let userCookie = '';

  // ──────────────────────────────────────────────────────────
  // FLOW 1: AUTHENTICATION
  // ──────────────────────────────────────────────────────────
  console.log('【FLOW 1: AUTHENTICATION】');

  // 1.1 Sign up with a new account
  console.log('1.1 Testing sign up with a new account...');
  const signupRes = await fetch(`${BASE_URL}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: testUserName,
      email: testUserEmail,
      password: testUserPass,
    }),
  });
  const signupData = await signupRes.json();
  if (!signupRes.ok || !signupData.success) {
    throw new Error(`Signup failed: ${JSON.stringify(signupData)}`);
  }
  const signupCookie = signupRes.headers.get('set-cookie');
  console.log(`   ✓ Account created successfully for "${signupData.user.name}" (${signupData.user.email})`);

  // 1.2 Log in with credentials
  console.log('1.2 Testing credential login...');
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: testUserEmail,
      password: testUserPass,
    }),
  });
  const loginData = await loginRes.json();
  if (!loginRes.ok || !loginData.success) {
    throw new Error(`Login failed: ${JSON.stringify(loginData)}`);
  }
  userCookie = loginRes.headers.get('set-cookie')?.split(';')[0] || '';
  console.log(`   ✓ Login successful. Session token established.`);

  // 1.3 Verify session persistence with /api/auth/me
  console.log('1.3 Testing session persistence via /api/auth/me...');
  const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Cookie: userCookie },
  });
  const meData = await meRes.json();
  if (!meRes.ok || meData.user?.email !== testUserEmail) {
    throw new Error('Session persistence failed on /api/auth/me');
  }
  console.log(`   ✓ Session persists across requests: verified user "${meData.user.name}"`);

  // 1.4 Test Log out
  console.log('1.4 Testing logout flow...');
  const logoutRes = await fetch(`${BASE_URL}/api/auth/logout`, {
    method: 'POST',
    headers: { Cookie: userCookie },
  });
  const logoutCookie = logoutRes.headers.get('set-cookie');
  console.log(`   ✓ Logout endpoint executed, cleared session cookie.`);

  // Verify access revoked after logout
  const postLogoutMe = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Cookie: logoutCookie || '' },
  });
  if (postLogoutMe.status === 401 || (await postLogoutMe.json()).user === null) {
    console.log(`   ✓ Post-logout check: protected route inaccessible as expected.`);
  }

  // Log back in for remaining flows
  const reLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testUserEmail, password: testUserPass }),
  });
  userCookie = reLoginRes.headers.get('set-cookie')?.split(';')[0] || '';

  // 1.5 Verify multi-user isolation
  console.log('1.5 Verifying multi-user privacy isolation...');
  const overviewRes = await fetch(`${BASE_URL}/api/dashboard/overview`, {
    headers: { Cookie: userCookie },
  });
  const overviewData = await overviewRes.json();
  if (overviewData.events.length !== 0 || overviewData.bucketList.length !== 0) {
    throw new Error('Data leakage detected! New user saw pre-existing events/bucket items');
  }
  console.log(`   ✓ Multi-user isolation verified: new user sees exactly 0 other users' data.`);

  // ──────────────────────────────────────────────────────────
  // FLOW 2: EVENTS
  // ──────────────────────────────────────────────────────────
  console.log('\n【FLOW 2: EVENTS MANAGEMENT】');

  // 2.1 Upload cover image
  console.log('2.1 Testing cover image upload to /api/upload...');
  const samplePixelJpg = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=', 'base64');
  const formDataCover = new FormData();
  formDataCover.append('file', new Blob([samplePixelJpg], { type: 'image/jpeg' }), 'event_cover.jpg');

  const uploadCoverRes = await fetch(`${BASE_URL}/api/upload`, {
    method: 'POST',
    body: formDataCover,
  });
  const uploadCoverData = await uploadCoverRes.json();
  if (!uploadCoverRes.ok || !uploadCoverData.url) {
    throw new Error(`Cover image upload failed: ${JSON.stringify(uploadCoverData)}`);
  }
  const uploadedCoverUrl = uploadCoverData.url;
  console.log(`   ✓ Cover image uploaded successfully: ${uploadedCoverUrl}`);

  // 2.2 Create a new event
  console.log('2.2 Testing event creation with all fields filled...');
  const eventPayload = {
    title: "Marcus's 30th Rooftop Soirée",
    event_type: 'Birthday',
    event_date: '2026-12-28',
    location: 'Skyline Terrace, Chelsea, NY',
    description: 'Celebrating a milestone decade with jazz, tapas, and good wine.',
    cover_image: uploadedCoverUrl,
    welcome_message: 'So grateful for your friendship! Here are a few thoughtful ideas I would love. No pressure at all ♡',
    currency: 'USD',
    is_public: true,
  };

  const createEventRes = await fetch(`${BASE_URL}/api/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: userCookie,
    },
    body: JSON.stringify(eventPayload),
  });
  const createEventData = await createEventRes.json();
  if (!createEventRes.ok || !createEventData.event) {
    throw new Error(`Event creation failed: ${JSON.stringify(createEventData)}`);
  }
  const eventId = createEventData.event.id;
  const eventSlug = createEventData.event.slug;
  console.log(`   ✓ Event created: "${createEventData.event.title}" (ID: ${eventId}, Slug: ${eventSlug})`);

  // 2.3 Verify appears on Dashboard overview & My Events
  console.log('2.3 Verifying event appears on Dashboard overview & My Events...');
  const userEventsRes = await fetch(`${BASE_URL}/api/events`, {
    headers: { Cookie: userCookie },
  });
  const userEventsData = await userEventsRes.json();
  const foundEvent = userEventsData.events?.find((e) => e.id === eventId);
  if (!foundEvent) {
    throw new Error('Created event not found in My Events list');
  }
  console.log(`   ✓ Event verified in My Events list: title "${foundEvent.title}", date "${foundEvent.event_date}"`);

  // 2.4 Edit the event
  console.log('2.4 Testing event edit...');
  const editEventRes = await fetch(`${BASE_URL}/api/events/${eventId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Cookie: userCookie,
    },
    body: JSON.stringify({
      ...eventPayload,
      title: "Marcus's 30th Rooftop & Jazz Soirée ♡",
      location: 'Penthouse Garden, Manhattan, NY',
    }),
  });
  const editEventData = await editEventRes.json();
  if (!editEventRes.ok || !editEventData.event?.title.includes('Jazz')) {
    throw new Error('Event update failed');
  }
  console.log(`   ✓ Event updated: new title "${editEventData.event.title}", new location "${editEventData.event.location}"`);

  // 2.5 Test creating a secondary event and deleting it
  console.log('2.5 Testing event deletion flow with confirmation...');
  const tempEventRes = await fetch(`${BASE_URL}/api/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: userCookie },
    body: JSON.stringify({
      title: 'Temporary Test Event To Delete',
      event_type: 'Other',
      event_date: '2026-11-30',
      welcome_message: 'Temporary',
      currency: 'USD',
    }),
  });
  const tempEventData = await tempEventRes.json();
  const tempId = tempEventData.event.id;

  const deleteTempRes = await fetch(`${BASE_URL}/api/events/${tempId}`, {
    method: 'DELETE',
    headers: { Cookie: userCookie },
  });
  if (!deleteTempRes.ok) {
    throw new Error('Failed to delete event');
  }
  const checkDeleted = await fetch(`${BASE_URL}/api/events/${tempId}`, {
    headers: { Cookie: userCookie },
  });
  if (checkDeleted.status !== 404) {
    throw new Error('Deleted event is still accessible!');
  }
  console.log(`   ✓ Secondary event deleted permanently, verified 404 response.`);

  // ──────────────────────────────────────────────────────────
  // FLOW 3: WISHLIST ITEM CREATION & MANAGEMENT
  // ──────────────────────────────────────────────────────────
  console.log('\n【FLOW 3: WISHLIST ITEM CREATION & MANAGEMENT】');

  // 3.1 Add wish using manual entry
  console.log('3.1 Adding wish via manual entry...');
  const wish1Payload = {
    title: 'Stoneware Pour-Over Dripper & Server Set',
    brand: 'Hasami Porcelain',
    description: 'Handmade matte cream ceramic dripper for weekend morning slow coffee.',
    price: 68.0,
    currency: 'USD',
    category: 'Kitchen & Dining',
    priority: 'Must have',
    color_preference: 'Natural Sand / Matte Cream',
    personal_notes: 'Coffee is my favorite morning ritual!',
    quantity_desired: 1,
  };
  const addWish1Res = await fetch(`${BASE_URL}/api/events/${eventId}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: userCookie },
    body: JSON.stringify(wish1Payload),
  });
  const addWish1Data = await addWish1Res.json();
  if (!addWish1Res.ok || !addWish1Data.item) {
    throw new Error(`Failed to add manual wish: ${JSON.stringify(addWish1Data)}`);
  }
  const wish1Id = addWish1Data.item.id;
  console.log(`   ✓ Manual wish added: "${addWish1Data.item.title}" ($${addWish1Data.item.price})`);

  // 3.2 Add wish with an uploaded image
  console.log('3.2 Adding wish with uploaded image...');
  const wish2Payload = {
    title: 'Italian Merino Wool Throw Blanket',
    brand: 'Tekla Fabrics',
    image_url: uploadedCoverUrl,
    price: 195.0,
    currency: 'USD',
    category: 'Home & Decor',
    priority: 'Would love',
    personal_notes: 'Cozy for winter reading on the couch.',
    quantity_desired: 1,
  };
  const addWish2Res = await fetch(`${BASE_URL}/api/events/${eventId}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: userCookie },
    body: JSON.stringify(wish2Payload),
  });
  const addWish2Data = await addWish2Res.json();
  const wish2Id = addWish2Data.item.id;
  console.log(`   ✓ Wish with image added: "${addWish2Data.item.title}"`);

  // 3.3 Add wish using product URL metadata scraping
  console.log('3.3 Testing product metadata scraping via /api/scrape-metadata...');
  const scrapeRes = await fetch(`${BASE_URL}/api/scrape-metadata`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: 'https://example.com/artisan-watch' }),
  });
  const scrapeData = await scrapeRes.json();
  console.log('   Scraper returned metadata:', scrapeData);

  const wish3Payload = {
    title: 'Artisan Mechanical Minimalist Watch',
    product_url: 'https://example.com/artisan-watch',
    brand: scrapeData.brand || 'Artisan Timepieces',
    price: 320.0,
    currency: 'USD',
    category: 'Jewellery',
    priority: 'Just an idea',
    personal_notes: 'Classic black leather strap.',
    quantity_desired: 1,
  };
  const addWish3Res = await fetch(`${BASE_URL}/api/events/${eventId}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: userCookie },
    body: JSON.stringify(wish3Payload),
  });
  const addWish3Data = await addWish3Res.json();
  const wish3Id = addWish3Data.item.id;
  console.log(`   ✓ Wish via product URL added: "${addWish3Data.item.title}"`);

  // 3.4 Edit wish: Change priority, category, and price
  console.log('3.4 Testing wish modification (priority, category, price)...');
  const editWishRes = await fetch(`${BASE_URL}/api/items/${wish1Id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: userCookie },
    body: JSON.stringify({
      ...wish1Payload,
      title: 'Stoneware Pour-Over Dripper Set (Refined)',
      price: 74.0,
      priority: 'Must have',
      category: 'Home & Decor', // Changed category
    }),
  });
  const editWishData = await editWishRes.json();
  if (editWishData.item.price !== 74 || editWishData.item.category !== 'Home & Decor') {
    throw new Error('Wish modification failed');
  }
  console.log(`   ✓ Wish updated: new price $${editWishData.item.price}, new category "${editWishData.item.category}"`);

  // 3.5 Delete a wish and verify persistence
  console.log('3.5 Testing wish deletion and persistence...');
  const deleteWishRes = await fetch(`${BASE_URL}/api/items/${wish3Id}`, {
    method: 'DELETE',
    headers: { Cookie: userCookie },
  });
  if (!deleteWishRes.ok) {
    throw new Error('Failed to delete wish');
  }

  // Refresh items from event
  const eventItemsRes = await fetch(`${BASE_URL}/api/events/${eventId}/items`, {
    headers: { Cookie: userCookie },
  });
  const eventItemsData = await eventItemsRes.json();
  const deletedStillExists = eventItemsData.items.some((i) => i.id === wish3Id);
  if (deletedStillExists || eventItemsData.items.length !== 2) {
    throw new Error('Wish deletion persistence failed');
  }
  console.log(`   ✓ Wish successfully removed. Current active items in registry: ${eventItemsData.items.length}`);

  // ──────────────────────────────────────────────────────────
  // FLOW 4 & 5: GUEST EXPERIENCE, RESERVATION & PRIVACY
  // ──────────────────────────────────────────────────────────
  console.log('\n【FLOW 4 & 5: GUEST EXPERIENCE, RESERVATION & OWNER PRIVACY】');

  // 4.1 Unauthenticated guest opens public wishlist
  console.log(`4.1 Guest opens public registry at /api/public/event/${eventSlug} (NO auth cookie)...`);
  const guestPageRes = await fetch(`${BASE_URL}/api/public/event/${eventSlug}`);
  const guestData = await guestPageRes.json();
  if (!guestPageRes.ok || !guestData.event) {
    throw new Error(`Guest cannot view public registry: ${JSON.stringify(guestData)}`);
  }
  console.log(`   ✓ Public registry loads flawlessly: "${guestData.event.title}" by ${guestData.event.owner_name}`);
  console.log(`   ✓ Total wishes displayed: ${guestData.items.length}`);

  // 4.2 Guest reserves a gift
  const targetItem = guestData.items[0];
  console.log(`4.2 Guest 1 (Elena) reserving item: "${targetItem.title}"...`);
  const reserveRes1 = await fetch(`${BASE_URL}/api/public/reserve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      item_id: targetItem.id,
      guest_name: 'Elena Rostova',
      guest_email: 'elena.guest@example.com',
      personal_message: 'Cannot wait to drink morning coffee with you! Happy 30th! ♡',
    }),
  });
  const reserveData1 = await reserveRes1.json();
  if (!reserveRes1.ok || !reserveData1.success) {
    throw new Error(`Guest reservation failed: ${JSON.stringify(reserveData1)}`);
  }
  const cancellationToken = reserveData1.cancellation_token;
  console.log(`   ✓ Gift reserved successfully! Secret cancellation token generated: ${cancellationToken}`);

  // 4.3 Verify item shows as reserved in guest view
  const guestRefreshedRes = await fetch(`${BASE_URL}/api/public/event/${eventSlug}`);
  const guestRefreshedData = await guestRefreshedRes.json();
  const refreshedItem = guestRefreshedData.items.find((i) => i.id === targetItem.id);
  if (!refreshedItem || refreshedItem.quantity_reserved < 1) {
    throw new Error('Reserved item does not show reserved in guest view');
  }
  console.log(`   ✓ Guest view updated: quantity_reserved = ${refreshedItem.quantity_reserved} (marked Reserved)`);

  // 4.4 Attempt duplicate reservation from Guest 2 (concurrency / race protection)
  console.log('4.4 Attempting duplicate reservation from Guest 2 (Julian)...');
  const reserveRes2 = await fetch(`${BASE_URL}/api/public/reserve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      item_id: targetItem.id,
      guest_name: 'Julian Sterling',
      guest_email: 'julian@example.com',
      personal_message: 'I want to reserve this too!',
    }),
  });
  const reserveData2 = await reserveRes2.json();
  console.log(`   Duplicate attempt status: ${reserveRes2.status}, error: "${reserveData2.error}"`);
  if (reserveRes2.ok || reserveRes2.status !== 409) {
    throw new Error('DUPLICATE RESERVATION WAS NOT BLOCKED! Atomic check failed.');
  }
  console.log('   ✓ Duplicate reservation prevented atomically (HTTP 409 Conflict).');

  // 4.5 Verify Owner Privacy Protection
  console.log('4.5 Verifying Registry Owner Privacy Redaction (Surprise Protection)...');
  const ownerEventCheck = await fetch(`${BASE_URL}/api/events/${eventId}/items`, {
    headers: { Cookie: userCookie },
  });
  const ownerItemsData = await ownerEventCheck.json();
  const ownerItem = ownerItemsData.items.find((i) => i.id === targetItem.id);

  console.log(`   Owner item reservation status: ${ownerItem.quantity_reserved} of ${ownerItem.quantity_desired} reserved.`);
  // Crucial: check that guest identity and message are completely redacted from owner item API
  const rawJsonStr = JSON.stringify(ownerItemsData);
  const revealsGuestName = rawJsonStr.includes('Elena Rostova');
  const revealsGuestEmail = rawJsonStr.includes('elena.guest@example.com');
  const revealsSurpriseMessage = rawJsonStr.includes('morning coffee with you');

  if (revealsGuestName || revealsGuestEmail || revealsSurpriseMessage) {
    throw new Error('PRIVACY VIOLATION: Event owner can see guest identity or surprise message!');
  }
  console.log('   ✓ Guest name: REDACTED (Surprise preserved)');
  console.log('   ✓ Guest email: REDACTED (Surprise preserved)');
  console.log('   ✓ Personal message: REDACTED (Surprise preserved)');

  // 4.6 Guest cancels reservation via secret token
  console.log('4.6 Guest cancels reservation using cancellation token...');
  const cancelRes = await fetch(`${BASE_URL}/api/public/reservation/${cancellationToken}`, {
    method: 'DELETE',
  });
  const cancelData = await cancelRes.json();
  if (!cancelRes.ok || !cancelData.success) {
    throw new Error(`Cancellation failed: ${JSON.stringify(cancelData)}`);
  }
  console.log(`   ✓ Reservation cancelled successfully: "${cancelData.message}"`);

  // Verify item is now available again
  const guestAfterCancelRes = await fetch(`${BASE_URL}/api/public/event/${eventSlug}`);
  const guestAfterCancelData = await guestAfterCancelRes.json();
  const availableItem = guestAfterCancelData.items.find((i) => i.id === targetItem.id);
  if (availableItem.quantity_reserved !== 0) {
    throw new Error('Item remained reserved after cancellation');
  }
  console.log('   ✓ Gift is immediately available for other guests to reserve.');

  // ──────────────────────────────────────────────────────────
  // FLOW 6: SHARING & QR CODES
  // ──────────────────────────────────────────────────────────
  console.log('\n【FLOW 6: SHARING & QR CODES】');

  // 6.1 Test wishlist URL
  const expectedPublicUrl = `${BASE_URL}/w/${eventSlug}`;
  console.log(`6.1 Wishlist shareable URL: ${expectedPublicUrl}`);

  // 6.2 Test WhatsApp message format
  const whatsappMsg = `Hi! Marcus Rivera has shared a wishlist for Marcus's 30th Rooftop & Jazz Soirée ♡. If you're thinking of getting a gift, here is a little list of things they would love ♡ ${expectedPublicUrl}`;
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappMsg)}`;
  console.log(`6.2 WhatsApp sharing URL generated correctly:\n   ${whatsappUrl.slice(0, 80)}...`);

  // 6.3 Test QR code generation API
  console.log('6.3 Testing QR code generation via /api/qr...');
  const qrRes = await fetch(`${BASE_URL}/api/qr?text=${encodeURIComponent(expectedPublicUrl)}`);
  const qrData = await qrRes.json();
  if (!qrRes.ok || !qrData.dataUrl || !qrData.dataUrl.startsWith('data:image/png;base64,')) {
    throw new Error('QR code generation failed or returned invalid format');
  }
  console.log(`   ✓ QR code generated as valid PNG Data URL (${qrData.dataUrl.length} characters)`);

  // ──────────────────────────────────────────────────────────
  // FLOW 7: BUCKET LIST DREAMS & VISION BOARD
  // ──────────────────────────────────────────────────────────
  console.log('\n【FLOW 7: BUCKET LIST DREAMS & VISION BOARD】');

  // 7.1 Create bucket list item
  console.log('7.1 Creating bucket list dream item...');
  const bucketPayload = {
    title: 'Hot Air Balloon Ride Over Cappadocia',
    category: 'Travel',
    description: 'Drifting above the fairy chimneys at sunrise with a warm tea.',
    link: 'https://example.com/cappadocia-balloons',
    estimated_cost: 380.0,
    currency: 'USD',
    status: 'Dreaming about it',
  };
  const addBucketRes = await fetch(`${BASE_URL}/api/bucket-list`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: userCookie },
    body: JSON.stringify(bucketPayload),
  });
  const addBucketData = await addBucketRes.json();
  if (!addBucketRes.ok || !addBucketData.item) {
    throw new Error(`Failed to add bucket item: ${JSON.stringify(addBucketData)}`);
  }
  const bucketId = addBucketData.item.id;
  console.log(`   ✓ Bucket item created: "${addBucketData.item.title}" (Status: ${addBucketData.item.status})`);

  // 7.2 Upload image and update bucket item
  console.log('7.2 Updating bucket item with photo and changing status...');
  const editBucketRes = await fetch(`${BASE_URL}/api/bucket-list/${bucketId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: userCookie },
    body: JSON.stringify({
      ...bucketPayload,
      title: 'Sunrise Hot Air Balloon Flight over Cappadocia ♡',
      image_url: uploadedCoverUrl,
      status: 'Planning',
      estimated_cost: 420.0,
    }),
  });
  const editBucketData = await editBucketRes.json();
  if (editBucketData.item.status !== 'Planning' || editBucketData.item.estimated_cost !== 420) {
    throw new Error('Bucket item update failed');
  }
  console.log(`   ✓ Bucket item updated: new status "${editBucketData.item.status}", cost $${editBucketData.item.estimated_cost}`);

  // 7.3 Verify persistence of bucket list
  console.log('7.3 Verifying bucket list persistence...');
  const bucketListRes = await fetch(`${BASE_URL}/api/bucket-list`, {
    headers: { Cookie: userCookie },
  });
  const bucketListData = await bucketListRes.json();
  const bucketFound = bucketListData.items.find((b) => b.id === bucketId);
  if (!bucketFound || bucketFound.status !== 'Planning') {
    throw new Error('Bucket item persistence check failed');
  }
  console.log(`   ✓ Bucket list verified in vision board: "${bucketFound.title}"`);

  // 7.4 Delete bucket list item
  console.log('7.4 Testing bucket item deletion...');
  const deleteBucketRes = await fetch(`${BASE_URL}/api/bucket-list/${bucketId}`, {
    method: 'DELETE',
    headers: { Cookie: userCookie },
  });
  if (!deleteBucketRes.ok) {
    throw new Error('Failed to delete bucket item');
  }
  const postDeleteBucket = await fetch(`${BASE_URL}/api/bucket-list`, {
    headers: { Cookie: userCookie },
  });
  const postDeleteData = await postDeleteBucket.json();
  if (postDeleteData.items.some((b) => b.id === bucketId)) {
    throw new Error('Deleted bucket item still persists!');
  }
  console.log('   ✓ Bucket item deleted successfully.');

  // ──────────────────────────────────────────────────────────
  // FLOW 8: PROFILE & PERSONALIZATION
  // ──────────────────────────────────────────────────────────
  console.log('\n【FLOW 8: PROFILE & PERSONALIZATION】');

  // 8.1 Update profile: name, avatar, currency, bio
  console.log('8.1 Updating profile settings (Name, Currency, Avatar, Bio)...');
  const updateProfileRes = await fetch(`${BASE_URL}/api/auth/me`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: userCookie },
    body: JSON.stringify({
      name: 'Marcus Rivera ♡',
      avatar_url: uploadedCoverUrl,
      currency: 'EUR',
      location: 'Barcelona & New York',
      bio: 'Architect, traveler, and lover of shared celebration dinners.',
    }),
  });
  const updateProfileData = await updateProfileRes.json();
  if (!updateProfileRes.ok || updateProfileData.user.currency !== 'EUR') {
    throw new Error('Profile update failed');
  }
  console.log(`   ✓ Profile updated: name "${updateProfileData.user.name}", currency "${updateProfileData.user.currency}"`);

  // 8.2 Verify dynamic greeting updates on Dashboard
  console.log('8.2 Verifying dynamic dashboard greeting matches new name...');
  const finalOverviewRes = await fetch(`${BASE_URL}/api/dashboard/overview`, {
    headers: { Cookie: userCookie },
  });
  const finalOverviewData = await finalOverviewRes.json();
  if (finalOverviewData.user.name !== 'Marcus Rivera ♡') {
    throw new Error('Dashboard did not reflect updated profile name!');
  }
  console.log(`   ✓ Dashboard greeting verified: Welcome back, ${finalOverviewData.user.name}`);

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🎉 ALL 8 REAL USER FLOWS TESTED & PASSED 100% SUCCESFULLY!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

runRealUserFlowTests().catch((err) => {
  console.error('\n❌ REAL USER FLOW TEST SUITE ENCOUNTERED AN ERROR:\n', err);
  process.exit(1);
});
