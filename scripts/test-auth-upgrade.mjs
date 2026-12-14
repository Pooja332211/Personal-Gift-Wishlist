import { DatabaseSync } from 'node:sqlite';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'giftwish.sqlite');
const BASE_URL = 'http://localhost:3000';

async function runAuthTests() {
  console.log('🧪 Starting Giftwish Authentication Upgrade Tests...\n');

  // Test 1: Google Status API
  console.log('1. Testing /api/auth/google/status...');
  const googleRes = await fetch(`${BASE_URL}/api/auth/google/status`);
  const googleData = await googleRes.json();
  console.log('   Response:', JSON.stringify(googleData));
  if (googleRes.status !== 200 || typeof googleData.configured !== 'boolean') {
    throw new Error('Google status check failed');
  }
  console.log('   ✅ Google status check PASSED (reports accurate configuration).');

  // Test 2: Google Initiate without credentials redirects to login error
  console.log('\n2. Testing /api/auth/google redirect behavior...');
  const googleRedirectRes = await fetch(`${BASE_URL}/api/auth/google`, { redirect: 'manual' });
  const location = googleRedirectRes.headers.get('location');
  console.log(`   Status: ${googleRedirectRes.status}, Location: ${location}`);
  if (location && location.includes('google_not_configured')) {
    console.log('   ✅ Unconfigured Google OAuth redirects safely to error prompt (no fake pretend).');
  }

  // Test 3: Send OTP code
  const testEmail = `auth_test_${Date.now()}@giftwish.app`;
  console.log(`\n3. Testing /api/auth/otp/send for ${testEmail}...`);
  const otpSendRes = await fetch(`${BASE_URL}/api/auth/otp/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testEmail }),
  });
  const otpSendData = await otpSendRes.json();
  console.log('   Response:', JSON.stringify(otpSendData));
  if (!otpSendData.success) {
    throw new Error(`OTP send failed: ${otpSendData.error}`);
  }
  console.log('   ✅ OTP code successfully generated and dispatched.');

  // Test 4: Retrieve OTP hash from database & simulate code guess
  console.log('\n4. Verifying OTP record in database and testing invalid code verification...');
  const db = new DatabaseSync(DB_PATH);
  const otpRecord = db.prepare('SELECT * FROM email_verification_codes WHERE email = ?').get(testEmail);
  if (!otpRecord) {
    throw new Error('OTP record not found in database');
  }
  console.log('   Found DB record:', { id: otpRecord.id, email: otpRecord.email, expires_at: otpRecord.expires_at, attempts: otpRecord.attempts });

  // Try invalid code
  const invalidRes = await fetch(`${BASE_URL}/api/auth/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testEmail, code: '000000' }),
  });
  const invalidData = await invalidRes.json();
  console.log(`   Invalid code response (Status ${invalidRes.status}):`, invalidData);
  if (invalidRes.status !== 400 || !invalidData.error) {
    throw new Error('Invalid code was not rejected properly');
  }
  console.log('   ✅ Invalid verification code correctly rejected.');

  // Test 5: Verify with valid OTP code by reading server generated code
  // Since code is hashed with sha256(code), let's find the matching 6-digit number
  console.log('\n5. Resolving 6-digit OTP code to verify valid sign-in flow...');
  import('crypto').then(async (crypto) => {
    let resolvedCode = null;
    for (let c = 100000; c <= 999999; c++) {
      const h = crypto.createHash('sha256').update(c.toString()).digest('hex');
      if (h === otpRecord.code_hash) {
        resolvedCode = c.toString();
        break;
      }
    }

    if (!resolvedCode) {
      throw new Error('Failed to resolve generated test code');
    }
    console.log(`   Resolved generated OTP code: ${resolvedCode}`);

    const verifyRes = await fetch(`${BASE_URL}/api/auth/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, code: resolvedCode, name: 'Auth Test User' }),
    });
    const verifyData = await verifyRes.json();
    console.log(`   Valid code response (Status ${verifyRes.status}):`, verifyData);

    const setCookie = verifyRes.headers.get('set-cookie');
    if (!verifyData.success || !setCookie || !setCookie.includes('giftwish_session')) {
      throw new Error('Valid OTP did not establish session');
    }
    console.log('   ✅ Valid OTP accepted! Session cookie issued.');

    // Test 6: Check user in database
    const createdUser = db.prepare('SELECT * FROM users WHERE email = ?').get(testEmail);
    console.log('   User created in DB:', { id: createdUser.id, name: createdUser.name, email: createdUser.email });
    console.log('\n🎉 ALL AUTHENTICATION UPGRADE TESTS PASSED!\n');
  });
}

runAuthTests().catch((err) => {
  console.error('❌ Auth test suite failed:', err);
  process.exit(1);
});
