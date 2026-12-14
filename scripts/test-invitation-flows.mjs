/**
 * Automated Test Suite for Celebration Invitations & Story Pages 💌🌸
 */

const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('🌸 Starting Celebration Invitations & Story Pages Test Suite...');
  let testsPassed = 0;
  let testsFailed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ ${message}`);
      testsPassed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      testsFailed++;
    }
  }

  // 1. Sign up / Log in test user
  console.log('\nStep 1: Authenticating Host Session...');
  const testEmail = `host_inv_${Date.now()}@giftwish.app`;
  const signupRes = await fetch(`${BASE_URL}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Elena Rostova',
      email: testEmail,
      password: 'Password123!',
    }),
  });

  const signupData = await signupRes.json();
  assert(signupRes.ok && signupData.user, 'Host user registered successfully');
  const cookie = signupRes.headers.get('set-cookie');
  assert(cookie, 'Authentication session cookie received');

  // 2. Create a Celebration Event
  console.log('\nStep 2: Creating Celebration Event...');
  const requestedSlug = `mayas-first-birthday-${Date.now()}`;
  const eventRes = await fetch(`${BASE_URL}/api/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      cookie,
    },
    body: JSON.stringify({
      title: "Maya's 1st Birthday Celebration",
      slug: requestedSlug,
      event_type: 'Birthday',
      event_date: '2026-12-15',
      location: 'The Glasshouse Conservatory, San Francisco',
      description: 'Celebrating one joyful year of little giggles and precious milestones.',
      currency: 'USD',
      is_public: 1,
    }),
  });

  const eventData = await eventRes.json();
  assert(eventRes.ok && eventData.event, 'Celebration event created');
  const eventId = eventData.event.id;
  const eventSlug = eventData.event.slug;

  // 3. Fetch Initialized Invitation
  console.log('\nStep 3: Fetching / Initializing Celebration Invitation...');
  const invRes = await fetch(`${BASE_URL}/api/events/${eventId}/invitation`, {
    headers: { cookie },
  });
  const invData = await invRes.json();
  assert(invRes.ok && invData.invitation, 'Invitation fetched / initialized for event');
  assert(invData.stories && invData.stories.length > 0, 'Starter story milestones automatically initialized');
  assert(invData.photos && invData.photos.length > 0, 'Starter photo gallery automatically initialized');

  // 4. Customize Invitation Settings (Template, Milestones, Schedule, Photos)
  console.log('\nStep 4: Customizing Invitation & Story Content...');
  const updateRes = await fetch(`${BASE_URL}/api/events/${eventId}/invitation`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      cookie,
    },
    body: JSON.stringify({
      template_id: 'baby_first_birthday',
      theme_palette: 'warm_peach',
      font_style: 'serif_editorial',
      celebrated_name: 'Baby Maya',
      headline: 'One year of little smiles, big love and countless memories!',
      invitation_message: 'From first smiles to wobbly steps, join us to celebrate our sweetest blessing.',
      venue_name: 'The Glasshouse Conservatory',
      venue_address: '124 Blossom Lane, San Francisco, CA',
      dress_code: 'Pastels & Festive Casual ♡',
      parking_info: 'Complimentary guest parking behind the garden gates.',
      show_story: 1,
      show_gallery: 1,
      show_details: 1,
      show_rsvp: 1,
      show_wishlist: 1,
      show_memories: 1,
      schedule_json: JSON.stringify([
        { time: '3:30 PM', title: 'Garden Gathering & Lemonade', description: 'Meet and greet among the blossoms' },
        { time: '4:30 PM', title: 'First Year Slide Story', description: 'Baby photo presentation & toast' },
        { time: '5:30 PM', title: 'Berry Cake Smash & Sweets', description: 'Cake cutting followed by dinner' },
      ]),
      stories: [
        { year_or_date: 'Day 1', title: 'Welcomed into the World', description: 'Our hearts grew tenfold on this quiet morning.', photo_url: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205' },
        { year_or_date: 'Month 6', title: 'First Giggles & High-Chairs', description: 'Tasting strawberries and laughing at everything.', photo_url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d' },
        { year_or_date: 'Month 11', title: 'First Wobbly Steps!', description: 'Walking into our arms with the biggest grin.', photo_url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622' },
      ],
      photos: [
        { photo_url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622', caption: 'Sweet family moments ♡' },
        { photo_url: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136', caption: 'First berry cupcake tasting 🎂' },
      ],
    }),
  });

  const updatedData = await updateRes.json();
  assert(updateRes.ok, 'Invitation configuration saved successfully');
  assert(updatedData.invitation.template_id === 'baby_first_birthday', 'Template set to baby_first_birthday');
  assert(updatedData.stories.length === 3, '3 custom timeline milestones saved');
  assert(updatedData.photos.length === 2, '2 custom gallery photos saved');

  // 5. Public Guest Experience (Unauthenticated)
  console.log('\nStep 5: Public Guest Viewing of Digital Invitation Website...');
  const publicRes = await fetch(`${BASE_URL}/api/public/invitation/${eventSlug}`);
  const publicData = await publicRes.json();
  assert(publicRes.ok && publicData.invitation, 'Public digital invitation website loaded without auth');
  assert(publicData.invitation.celebrated_name === 'Baby Maya', 'Celebrated name rendered for guests');
  assert(publicData.invitation.headline.includes('One year of little smiles'), 'Custom headline rendered for guests');
  assert(publicData.stories.length === 3, 'Milestones timeline accessible to guests');
  assert(publicData.photos.length === 2, 'Photo gallery accessible to guests');

  // 6. Public Guest RSVP Submissions
  console.log('\nStep 6: Submitting Public Guest RSVPs...');
  // RSVP 1: Attending with headcount 2
  const rsvp1Res = await fetch(`${BASE_URL}/api/public/invitation/${eventSlug}/rsvp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      guest_name: 'Aunt Priya & Uncle Rajiv',
      guest_email: 'priya@example.com',
      status: 'attending',
      guest_count: 2,
      dietary_notes: 'Strictly Vegetarian',
      message: "We wouldn't miss Maya's 1st birthday for the world! ♡",
    }),
  });
  const rsvp1Data = await rsvp1Res.json();
  assert(rsvp1Res.ok && rsvp1Data.success, 'Guest 1 RSVP (attending, 2 headcount) confirmed');

  // RSVP 2: Declined
  const rsvp2Res = await fetch(`${BASE_URL}/api/public/invitation/${eventSlug}/rsvp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      guest_name: 'Uncle David',
      guest_email: 'david@example.com',
      status: 'declined',
      guest_count: 1,
      message: 'So sorry to miss it, sending all my love from London!',
    }),
  });
  const rsvp2Data = await rsvp2Res.json();
  assert(rsvp2Res.ok && rsvp2Data.success, 'Guest 2 RSVP (declined) recorded');

  // 7. Host RSVP Verification & Headcount
  console.log('\nStep 7: Verifying Host RSVP Headcount & Responses...');
  const hostRsvpRes = await fetch(`${BASE_URL}/api/events/${eventId}/rsvps`, {
    headers: { cookie },
  });
  const hostRsvpData = await hostRsvpRes.json();
  assert(hostRsvpRes.ok, 'Host RSVP list retrieved');
  assert(hostRsvpData.stats.totalResponses === 2, 'Total responses count is 2');
  assert(hostRsvpData.stats.totalAttending === 2, 'Attending headcount is 2');
  assert(hostRsvpData.stats.totalDeclined === 1, 'Declined count is 1');
  assert(hostRsvpData.rsvps.some((r) => r.guest_name.includes('Aunt Priya')), 'Aunt Priya appears in RSVP list');
  assert(hostRsvpData.rsvps.some((r) => r.dietary_notes === 'Strictly Vegetarian'), 'Dietary notes preserved');

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log(`🌸 TEST SUMMARY: ${testsPassed} passed, ${testsFailed} failed.`);
  console.log('='.repeat(60));

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test script crashed:', err);
  process.exit(1);
});
