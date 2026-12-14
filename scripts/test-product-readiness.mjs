/**
 * Comprehensive Product Readiness, Security, and Quality Audit Suite
 */

const BASE_URL = 'http://localhost:3000';

async function runAudit() {
  console.log('🌸 ========================================================');
  console.log('🌸 GIFTWISH — PRODUCT READINESS & SECURITY AUDIT SUITE');
  console.log('🌸 ========================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`  ✓ ${testName}`);
      passed++;
    } else {
      console.error(`  ✗ FAILED: ${testName} ${details ? '(' + details + ')' : ''}`);
      failed++;
    }
  }

  // -------------------------------------------------------------
  // SUITE 1: AUTHENTICATION & MULTI-TENANT ISOLATION
  // -------------------------------------------------------------
  console.log('--- SUITE 1: Authentication & Multi-Tenant Data Isolation ---');
  
  // User A registration
  const userAEmail = `audit_user_a_${Date.now()}@giftwish.app`;
  const resUserA = await fetch(`${BASE_URL}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Auditor Alice', email: userAEmail, password: 'Password123!' }),
  });
  const dataUserA = await resUserA.json();
  assert(resUserA.ok && dataUserA.user, 'User A registered successfully');
  const cookieA = resUserA.headers.get('set-cookie');

  // User B registration
  const userBEmail = `audit_user_b_${Date.now()}@giftwish.app`;
  const resUserB = await fetch(`${BASE_URL}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Auditor Bob', email: userBEmail, password: 'Password123!' }),
  });
  const dataUserB = await resUserB.json();
  assert(resUserB.ok && dataUserB.user, 'User B registered successfully');
  const cookieB = resUserB.headers.get('set-cookie');

  // User A creates private celebration event
  const resEventA = await fetch(`${BASE_URL}/api/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie: cookieA },
    body: JSON.stringify({
      title: "Alice's Secret Anniversary",
      event_type: 'Anniversary',
      event_date: '2026-11-30',
      location: 'Private Sanctuary Villa',
      description: 'Exclusive celebration for close friends and family.',
      currency: 'USD',
      is_public: 0,
    }),
  });
  const dataEventA = await resEventA.json();
  assert(resEventA.ok && dataEventA.event, "User A created private event");
  const eventAId = dataEventA.event.id;
  const eventASlug = dataEventA.event.slug;

  // Security Test: User B tries to GET User A's private event
  const resTamperGet = await fetch(`${BASE_URL}/api/events/${eventAId}`, {
    headers: { cookie: cookieB },
  });
  assert(resTamperGet.status === 404, 'User B cannot GET User A private event (404 Not Found)');

  // Security Test: User B tries to PUT (modify) User A's event
  const resTamperPut = await fetch(`${BASE_URL}/api/events/${eventAId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', cookie: cookieB },
    body: JSON.stringify({ title: 'Hacked Title' }),
  });
  assert(resTamperPut.status === 404, 'User B cannot modify User A event (404 Unauthorized)');

  // Security Test: User B tries to DELETE User A's event
  const resTamperDelete = await fetch(`${BASE_URL}/api/events/${eventAId}`, {
    method: 'DELETE',
    headers: { cookie: cookieB },
  });
  assert(resTamperDelete.status === 404, 'User B cannot delete User A event (404 Unauthorized)');

  // Security Test: User B tries to view User A's invitation settings
  const resTamperInv = await fetch(`${BASE_URL}/api/events/${eventAId}/invitation`, {
    headers: { cookie: cookieB },
  });
  assert(resTamperInv.status === 404, 'User B cannot access User A invitation settings (404)');

  // Security Test: User B tries to view User A's RSVP dashboard
  const resTamperRsvp = await fetch(`${BASE_URL}/api/events/${eventAId}/rsvps`, {
    headers: { cookie: cookieB },
  });
  assert(resTamperRsvp.status === 404, 'User B cannot access User A guest RSVPs (404)');

  // -------------------------------------------------------------
  // SUITE 2: WISHLIST CREATION & SECRET SURPRISE PRIVACY
  // -------------------------------------------------------------
  console.log('\n--- SUITE 2: Wishlist Creation & Secret Surprise Privacy ---');

  // User A adds a gift item (quantity: 1)
  const resGift1 = await fetch(`${BASE_URL}/api/events/${eventAId}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie: cookieA },
    body: JSON.stringify({
      title: 'Artisan Ceramic Vase',
      price: 85,
      currency: 'USD',
      category: 'Home & Living',
      priority: 'high',
      quantity_desired: 1,
      personal_notes: 'Prefer earthy sage or terracotta tones.',
    }),
  });
  const dataGift1 = await resGift1.json();
  assert(resGift1.ok && dataGift1.item, 'User A added gift item to event');
  const gift1Id = dataGift1.item.id;

  // User B tries to modify User A's gift item
  const resTamperItem = await fetch(`${BASE_URL}/api/items/${gift1Id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', cookie: cookieB },
    body: JSON.stringify({ title: 'Tampered Gift' }),
  });
  assert(resTamperItem.status === 404, 'User B cannot modify User A gift item (404)');

  // User B tries to delete User A's gift item
  const resTamperDeleteItem = await fetch(`${BASE_URL}/api/items/${gift1Id}`, {
    method: 'DELETE',
    headers: { cookie: cookieB },
  });
  assert(resTamperDeleteItem.status === 404, 'User B cannot delete User A gift item (404)');

  // -------------------------------------------------------------
  // SUITE 3: GUEST RESERVATION CONCURRENCY & CANCELLATION
  // -------------------------------------------------------------
  console.log('\n--- SUITE 3: Atomic Reservations, Concurrency & Cancellation ---');

  // Guest 1 reserves Gift 1
  const resReserve1 = await fetch(`${BASE_URL}/api/public/reserve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      item_id: gift1Id,
      guest_name: 'Kind Aunt Clara',
      guest_email: 'clara@example.com',
      personal_message: 'Surprise! Hope you love this for your home ♡',
    }),
  });
  const dataReserve1 = await resReserve1.json();
  assert(resReserve1.ok && dataReserve1.cancellation_token, 'Guest 1 successfully reserved gift');
  const cancelToken1 = dataReserve1.cancellation_token;

  // Guest 2 attempts to reserve the same gift (desired=1, reserved=1) -> Expect HTTP 409 Conflict
  const resReserveConflict = await fetch(`${BASE_URL}/api/public/reserve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      item_id: gift1Id,
      guest_name: 'Uncle George',
      guest_email: 'george@example.com',
    }),
  });
  assert(resReserveConflict.status === 409, 'Duplicate reservation blocked with HTTP 409 Conflict');

  // Surprise Privacy Test: Host queries their wishlist items
  const resHostItems = await fetch(`${BASE_URL}/api/events/${eventAId}/items`, {
    headers: { cookie: cookieA },
  });
  const dataHostItems = await resHostItems.json();
  const hostItem = dataHostItems.items.find((i) => i.id === gift1Id);
  assert(hostItem.quantity_reserved === 1, 'Host sees gift is reserved');
  assert(!hostItem.guest_name && !hostItem.guest_email && !hostItem.personal_message, 'Host CANNOT see buyer identity or personal surprise message');

  // Cancellation Token Test: Guest 1 cancels reservation
  const resCancel = await fetch(`${BASE_URL}/api/public/reservation/${cancelToken1}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'cancel' }),
  });
  const dataCancel = await resCancel.json();
  assert(resCancel.ok && dataCancel.success, 'Guest successfully cancelled reservation using secret token');

  // Verify item is now available again
  const resReserveRetry = await fetch(`${BASE_URL}/api/public/reserve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      item_id: gift1Id,
      guest_name: 'Uncle George',
      guest_email: 'george@example.com',
    }),
  });
  assert(resReserveRetry.ok, 'Previously reserved gift is now available and reserved by Guest 2');

  // -------------------------------------------------------------
  // SUITE 4: CELEBRATION INVITATION & RSVP VERIFICATION
  // -------------------------------------------------------------
  console.log('\n--- SUITE 4: Celebration Invitation & RSVP Management ---');

  // Host updates invitation
  const resUpdateInv = await fetch(`${BASE_URL}/api/events/${eventAId}/invitation`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', cookie: cookieA },
    body: JSON.stringify({
      template_id: 'milestone_birthday',
      celebrated_name: 'Alice',
      headline: 'Celebrating thirty years of memories and laughter!',
      invitation_message: 'Please join us for dinner and drinks under the stars.',
      venue_name: 'The Botanical Conservatory',
      venue_address: '100 Rose Walk, Carmel, CA',
      dress_code: 'Festive Floral & Semi-formal ♡',
      show_story: 1,
      show_gallery: 1,
      show_rsvp: 1,
      stories: [
        { year_or_date: 'Chapter 1', title: 'The Early Days', description: 'Sunlit memories by the sea.' },
      ],
      photos: [
        { photo_url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622', caption: 'Celebration dinner' },
      ],
    }),
  });
  assert(resUpdateInv.ok, 'Host successfully updated celebration invitation');

  // Unauthenticated guest submits RSVP (attending, 3 headcount)
  const resRsvp1 = await fetch(`${BASE_URL}/api/public/invitation/${eventASlug}/rsvp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      guest_name: 'Cousin Sarah & Family',
      guest_email: 'sarah@example.com',
      status: 'attending',
      guest_count: 3,
      dietary_notes: '1 Gluten-free',
      message: 'So thrilled to celebrate with you Alice!',
    }),
  });
  const dataRsvp1 = await resRsvp1.json();
  assert(resRsvp1.ok && dataRsvp1.success, 'Public guest RSVP submitted');

  // Host checks RSVP Headcount
  const resHostRsvps = await fetch(`${BASE_URL}/api/events/${eventAId}/rsvps`, {
    headers: { cookie: cookieA },
  });
  const dataHostRsvps = await resHostRsvps.json();
  assert(dataHostRsvps.stats.totalAttending === 3, 'Host RSVP attending headcount accurately computed (3 guests)');
  assert(dataHostRsvps.rsvps.some((r) => r.guest_name.includes('Cousin Sarah')), 'Host RSVP list contains Sarah');

  // -------------------------------------------------------------
  // SUITE 5: SHARED MEMORIES SYSTEM & PERMISSIONS
  // -------------------------------------------------------------
  console.log('\n--- SUITE 5: Shared Memories System & Access Control ---');

  // User A creates a memory album
  const resAlbum = await fetch(`${BASE_URL}/api/memories/albums`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie: cookieA },
    body: JSON.stringify({
      title: "Alice's Celebration Album",
      description: 'Photos and clips from our special night.',
      album_type: 'celebration',
      event_id: eventAId,
      privacy: 'shared_link',
      allow_guest_uploads: 1,
    }),
  });
  const dataAlbum = await resAlbum.json();
  assert(resAlbum.ok && dataAlbum.album, 'User A created shared memory album');
  const albumId = dataAlbum.album.id;
  const shareToken = dataAlbum.album.share_token;

  // User B tries to delete User A's album -> 403 Forbidden
  const resTamperAlbumDelete = await fetch(`${BASE_URL}/api/memories/albums/${albumId}`, {
    method: 'DELETE',
    headers: { cookie: cookieB },
  });
  assert(resTamperAlbumDelete.status === 403, 'User B cannot delete User A memory album (403 Forbidden)');

  // Unauthenticated guest opens public album via share_token
  const resGuestAlbum = await fetch(`${BASE_URL}/api/public/memories/${shareToken}`);
  const dataGuestAlbum = await resGuestAlbum.json();
  assert(resGuestAlbum.ok && dataGuestAlbum.canUpload === true, 'Guest can view shared album and is granted upload permission');

  // Guest uploads a photo via multipart formData
  const testImageBuffer = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );
  const blob = new Blob([testImageBuffer], { type: 'image/png' });
  const formData = new FormData();
  formData.append('files', blob, 'guest_toast.png');
  formData.append('contributor_name', 'Cousin Sarah');
  formData.append('caption', 'A lovely toast under the stars! 🥂');

  const resUpload = await fetch(`${BASE_URL}/api/memories/albums/${albumId}/upload?share_token=${shareToken}`, {
    method: 'POST',
    body: formData,
  });
  const dataUpload = await resUpload.json();
  assert(resUpload.ok && dataUpload.memories?.length > 0, 'Guest uploaded photo to shared album');
  const uploadedMemoryId = dataUpload.memories[0].id;

  // User B tries to delete the uploaded memory -> 403 Forbidden
  const resTamperMemDelete = await fetch(`${BASE_URL}/api/memories/${uploadedMemoryId}`, {
    method: 'DELETE',
    headers: { cookie: cookieB },
  });
  assert(resTamperMemDelete.status === 403, 'User B cannot delete memory in User A album (403)');

  // Album Owner (User A) deletes the memory -> 200 OK
  const resOwnerMemDelete = await fetch(`${BASE_URL}/api/memories/${uploadedMemoryId}`, {
    method: 'DELETE',
    headers: { cookie: cookieA },
  });
  assert(resOwnerMemDelete.ok, 'Album owner (User A) successfully deleted memory');

  // Private Album Protection: User A creates private album
  const resPrivAlbum = await fetch(`${BASE_URL}/api/memories/albums`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie: cookieA },
    body: JSON.stringify({
      title: "Alice's Secret Journal",
      privacy: 'private',
    }),
  });
  const dataPrivAlbum = await resPrivAlbum.json();
  const privAlbumId = dataPrivAlbum.album.id;

  // User B tries to GET private album -> 403 / 404
  const resTamperPrivGet = await fetch(`${BASE_URL}/api/memories/albums/${privAlbumId}`, {
    headers: { cookie: cookieB },
  });
  assert(resTamperPrivGet.status === 403 || resTamperPrivGet.status === 404, 'User B denied access to User A private album');

  // -------------------------------------------------------------
  // SUITE 6: FILE UPLOAD SECURITY (STANDALONE UPLOAD API)
  // -------------------------------------------------------------
  console.log('\n--- SUITE 6: File Upload Security & Validation ---');

  const uploadForm = new FormData();
  uploadForm.append('file', blob, 'avatar.png');

  // Unauthenticated upload to /api/upload -> 401 Unauthorized
  const resUnauthUpload = await fetch(`${BASE_URL}/api/upload`, {
    method: 'POST',
    body: uploadForm,
  });
  assert(resUnauthUpload.status === 401, 'Unauthenticated upload rejected (401 Unauthorized)');

  // User A uploads safe image -> 200 OK
  const authUploadForm = new FormData();
  authUploadForm.append('file', blob, 'avatar.png');
  const resAuthUpload = await fetch(`${BASE_URL}/api/upload`, {
    method: 'POST',
    headers: { cookie: cookieA },
    body: authUploadForm,
  });
  const dataAuthUpload = await resAuthUpload.json();
  assert(resAuthUpload.ok && dataAuthUpload.url, 'Authenticated user uploaded valid image');

  // -------------------------------------------------------------
  // SUITE 7: BUCKET LIST DATA ISOLATION
  // -------------------------------------------------------------
  console.log('\n--- SUITE 7: Bucket List Data Isolation ---');

  // User A creates bucket item
  const resBucket = await fetch(`${BASE_URL}/api/bucket-list`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie: cookieA },
    body: JSON.stringify({
      title: 'Visit Kyoto Botanical Gardens',
      category: 'Travel',
      estimated_cost: 3500,
    }),
  });
  const dataBucket = await resBucket.json();
  assert(resBucket.ok && dataBucket.item, 'User A created bucket list item');
  const bucketItemId = dataBucket.item.id;

  // User B tries to delete User A's bucket item -> 404
  const resTamperBucketDelete = await fetch(`${BASE_URL}/api/bucket-list/${bucketItemId}`, {
    method: 'DELETE',
    headers: { cookie: cookieB },
  });
  assert(resTamperBucketDelete.status === 404, 'User B cannot delete User A bucket list item (404)');

  // User A deletes own bucket item -> 200 OK
  const resOwnerBucketDelete = await fetch(`${BASE_URL}/api/bucket-list/${bucketItemId}`, {
    method: 'DELETE',
    headers: { cookie: cookieA },
  });
  assert(resOwnerBucketDelete.ok, 'User A deleted own bucket list item');

  // -------------------------------------------------------------
  // AUDIT SUMMARY
  // -------------------------------------------------------------
  console.log('\n========================================================');
  console.log(`🌸 PRODUCT READINESS AUDIT RESULTS:`);
  console.log(`   Total Tests:  ${passed + failed}`);
  console.log(`   Passed:        ${passed}`);
  console.log(`   Failed:        ${failed}`);
  console.log('========================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runAudit().catch((err) => {
  console.error('Audit suite encountered error:', err);
  process.exit(1);
});
