/**
 * Email delivery service for Giftwish OTP verification codes.
 * Supports Resend API out of the box when RESEND_API_KEY is configured.
 * In development / local testing environments without an external mail provider,
 * it safely logs the verification code to the server console.
 */
export async function sendOtpEmail({
  email,
  code,
}: {
  email: string;
  code: string;
}): Promise<{ delivered: boolean; devMode: boolean; error?: string }> {
  const resendApiKey = process.env.RESEND_API_KEY;

  if (resendApiKey) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || 'Giftwish <onboarding@resend.dev>',
          to: email,
          subject: `${code} is your Giftwish verification code`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 540px; margin: 0 auto; padding: 32px 24px; background-color: #FAF8F5; border-radius: 24px; color: #1E1B1B;">
              <div style="text-align: center; margin-bottom: 28px;">
                <span style="display: inline-block; width: 44px; height: 44px; line-height: 44px; border-radius: 50%; background-color: #FEE8E1; color: #C2425A; font-size: 22px;">♡</span>
                <h1 style="font-family: Georgia, serif; font-size: 26px; color: #1E1B1B; margin: 12px 0 4px;">Welcome to Giftwish</h1>
                <p style="font-size: 14px; color: #6E6863; margin: 0;">Gifts you'll love. No guessing. No duplicates.</p>
              </div>
              <div style="background-color: #FFFFFF; border-radius: 20px; padding: 32px 24px; text-align: center; border: 1px solid #ECE7E1; box-shadow: 0 4px 16px rgba(0,0,0,0.03);">
                <p style="font-size: 15px; color: #4B4540; margin-bottom: 20px;">Use the verification code below to sign in to your account:</p>
                <div style="letter-spacing: 10px; font-size: 36px; font-weight: bold; color: #5C304A; background-color: #FDF4F6; padding: 18px 24px; border-radius: 16px; border: 1px dashed #E8A5B8; display: inline-block; margin-bottom: 20px;">
                  ${code}
                </div>
                <p style="font-size: 13px; color: #8F8781; margin: 0;">This code is valid for 10 minutes. If you did not request this code, you can safely ignore this email.</p>
              </div>
              <p style="text-align: center; font-size: 12px; color: #A69E97; margin-top: 24px;">© ${new Date().getFullYear()} Giftwish. Thoughtful registries & personal wishlists.</p>
            </div>
          `,
        }),
      });

      if (response.ok) {
        return { delivered: true, devMode: false };
      } else {
        const errorData = await response.text();
        console.error('[Giftwish Auth] Resend delivery error:', errorData);
        // Fall back to dev console log
      }
    } catch (err: any) {
      console.error('[Giftwish Auth] Failed to deliver via Resend:', err.message);
    }
  }

  // Fallback to dev console logging
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`[Giftwish Verification Code] Recipient: ${email}`);
  console.log(`CODE: >>> ${code} <<< (Valid for 10 minutes)`);
  console.log('To send real emails to inboxes, set RESEND_API_KEY in .env.local');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  return { delivered: false, devMode: true };
}
