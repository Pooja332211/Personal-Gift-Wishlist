'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Heart,
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ArrowLeft,
  RefreshCw,
  Eye,
  EyeOff,
} from 'lucide-react';
import OtpInput from '@/components/OtpInput';
import { FlowerIcon } from '@/components/FloralDecorations';

export default function LoginPage() {
  const router = useRouter();

  // Auth Modes: 'otp-email' | 'otp-code' | 'password'
  const [authMode, setAuthMode] = useState<'otp-email' | 'otp-code' | 'password'>('otp-email');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [googleConfigStatus, setGoogleConfigStatus] = useState<{ configured: boolean } | null>(null);
  const [isDevMode, setIsDevMode] = useState(false);

  // Check Google OAuth configuration status and OTP status on mount
  useEffect(() => {
    fetch('/api/auth/google/status')
      .then((res) => res.json())
      .then((data) => setGoogleConfigStatus(data))
      .catch(() => setGoogleConfigStatus({ configured: false }));

    fetch('/api/auth/otp/status')
      .then((res) => res.json())
      .then((data) => {
        if (data.devMode) setIsDevMode(true);
      })
      .catch(() => {});

    // Check for URL query errors
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err === 'google_not_configured') {
      setError('Google Sign-In is temporarily unavailable. Please continue using your email address or password.');
    } else if (err) {
      setError('Sign-in could not be completed. Please try with your email.');
    }
  }, []);

  // Resend countdown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Handle Google Sign-in click
  const handleGoogleClick = () => {
    if (googleConfigStatus && !googleConfigStatus.configured) {
      setError('Google Sign-In is temporarily unavailable on this deployment. Please sign in using your email or password below.');
      return;
    }
    window.location.href = '/api/auth/google';
  };

  // Handle Send OTP
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to send verification code.');
      } else {
        setAuthMode('otp-code');
        setResendCooldown(60);
        if (data.devMode) {
          setIsDevMode(true);
        }
        setSuccessMsg(`We've sent a 6-digit verification code to ${email.trim()}`);
      }
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Verify OTP
  const handleVerifyOtp = async (codeToVerify?: string) => {
    const code = codeToVerify || otpCode;
    if (code.length !== 6) {
      setError('Please enter all 6 digits of your verification code.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), code }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid or expired verification code.');
      } else {
        window.location.href = '/dashboard';
      }
    } catch {
      setError('Failed to verify code. Please check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Password Login (fallback)
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Email and password are required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid email or password.');
      } else {
        window.location.href = '/dashboard';
      }
    } catch {
      setError('An unexpected error occurred during login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col lg:grid lg:grid-cols-12 text-ink-900 selection:bg-berry-200">
      {/* ── LEFT EDITORIAL BRAND PANEL (Desktop >= 1024px) ── */}
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 bg-gradient-to-br from-[#270E20] via-[#461737] to-[#1A0716] text-white relative flex-col justify-between p-8 xl:p-12 min-h-screen border-r border-plum-900/40">
        {/* Subtle background ambient glowing orbs */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-berry-500/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-plum-500/20 rounded-full blur-3xl pointer-events-none animate-pulse" />

        {/* Top Header Logo */}
        <div className="relative z-10">
          <a href="/" className="inline-flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-rose-200 group-hover:scale-105 transition-transform shadow-delicate">
              <FlowerIcon className="w-5 h-5 text-rose-200" />
            </div>
            <div>
              <span className="font-serif text-2xl font-bold tracking-tight text-white block leading-none">
                Giftwish
              </span>
              <span className="text-[10px] tracking-widest uppercase text-berry-200 font-medium">
                Botanical Registries ✿
              </span>
            </div>
          </a>
        </div>

        {/* Middle Visual Editorial Collage */}
        <div className="relative z-10 my-auto py-6 space-y-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/10 backdrop-blur-md text-berry-100 border border-white/10 shadow-delicate">
              <Sparkles className="w-3.5 h-3.5 text-rose-300" />
              Celebrate with Meaning
            </span>
            <h2 className="font-serif text-3xl xl:text-4xl font-bold text-white leading-tight">
              Make every wish feel special. No guessing. No duplicates.
            </h2>
            <p className="text-berry-100/90 text-sm leading-relaxed max-w-lg">
              A private, beautifully curated sanctuary where celebrants pin what they truly adore and guests reserve with joyful confidence.
            </p>
          </div>

          {/* Pinterest-style visual collage */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="rounded-2xl overflow-hidden aspect-[4/5] border border-white/15 shadow-soft hover:shadow-soft-lg transition-shadow">
              <img
                src="https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=400&q=80"
                alt="Celebration dinner"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="rounded-2xl overflow-hidden aspect-[4/5] border border-white/15 shadow-soft translate-y-3 hover:shadow-soft-lg transition-shadow">
              <img
                src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=400&q=80"
                alt="Wrapped gift with gold ribbon"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="rounded-2xl overflow-hidden aspect-[4/5] border border-white/15 shadow-soft hover:shadow-soft-lg transition-shadow">
              <img
                src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=400&q=80"
                alt="Cozy lifestyle ceramics"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>

          {/* Testimonial Quote */}
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-xs text-berry-50 leading-relaxed italic shadow-delicate">
            &ldquo;Giftwish completely transformed our wedding and housewarming. Our loved ones felt relieved knowing exactly what we loved, and every gift remained a genuine surprise.&rdquo;
            <span className="block not-italic font-semibold text-white mt-1.5">— Elena &amp; Marcus, London</span>
          </div>
        </div>

        {/* Bottom Trust Badges */}
        <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-berry-200">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-rose-300" />
            <span>Surprise-preserving privacy</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-mint-300" />
            <span>Duplicate protection lock</span>
          </div>
        </div>
      </div>

      {/* ── RIGHT AUTHENTICATION PANEL ── */}
      <div className="flex-1 lg:col-span-7 xl:col-span-6 flex flex-col justify-center items-center px-4 sm:px-8 py-8 lg:py-12 min-h-screen">
        {/* Mobile top logo */}
        <div className="lg:hidden mb-6 text-center">
          <a href="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-peach-100 border border-peach-200 flex items-center justify-center text-berry-700 shadow-delicate">
              <Heart className="w-5 h-5 fill-berry-700/20 text-berry-700" />
            </div>
            <span className="font-serif text-2xl font-bold text-ink-950">Giftwish</span>
          </a>
        </div>

        {/* Auth Card Container */}
        <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-soft-xl border border-cream-200/90 relative space-y-5 my-auto">
          {/* Header Title */}
          <div className="text-center space-y-1.5">
            <div className="w-11 h-11 rounded-full bg-floral-petal border border-floral-rose/40 text-floral-berry mx-auto flex items-center justify-center mb-1 shadow-delicate">
              <FlowerIcon className="w-5 h-5 text-floral-berry" />
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950 tracking-tight">
              {authMode === 'otp-code' ? 'Enter verification code' : 'Welcome back ♡'}
            </h1>
            <p className="text-xs sm:text-sm text-taupe-600 leading-relaxed">
              {authMode === 'otp-code'
                ? `Enter the 6-digit code sent to ${email}`
                : 'Sign in to access your registry and dream wishlists.'}
            </p>
          </div>

          {/* User Feedback & Alerts */}
          {error && (
            <div className="p-3.5 text-xs bg-coral-50 border border-coral-200 text-coral-800 rounded-2xl flex items-start gap-2.5 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-coral-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 text-xs bg-mint-50 border border-mint-200 text-mint-800 rounded-2xl flex items-start gap-2.5 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-mint-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{successMsg}</span>
            </div>
          )}

          {/* ── OPTION A: CONTINUE WITH GOOGLE ── */}
          {authMode !== 'otp-code' && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={handleGoogleClick}
                className="w-full min-h-[48px] py-3 px-4 rounded-full border border-cream-300 bg-white hover:bg-cream-50 text-ink-900 text-sm font-medium transition-all shadow-delicate hover:shadow-soft flex items-center justify-center gap-3 group active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-berry-500/20"
              >
                {/* Official Google 'G' Logo SVG */}
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.27 21.43 7.35 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.98 0 12s.45 3.83 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.27 2.57 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-cream-300 w-full" />
                <span className="bg-white px-3 text-[11px] uppercase tracking-wider text-taupe-500 font-medium absolute">
                  or continue with email
                </span>
              </div>
            </div>
          )}

          {/* ── OPTION B: EMAIL OTP (STEP 1 - REQUEST CODE) ── */}
          {authMode === 'otp-email' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900 block" htmlFor="login-email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-taupe-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-berry-600 focus:bg-white focus:ring-4 focus:ring-berry-500/15 outline-none transition-all placeholder:text-taupe-400"
                  />
                </div>
              </div>

              {/* Bold, vibrant, 100% visible primary CTA */}
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] py-3.5 px-6 rounded-full bg-gradient-to-r from-[#B03362] via-[#C2425A] to-[#8E224B] hover:from-[#8E224B] hover:to-[#B03362] text-white font-semibold text-sm shadow-soft hover:shadow-soft-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] focus:outline-none focus:ring-4 focus:ring-berry-500/25"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending code...</span>
                  </>
                ) : (
                  <>
                    <span>Send verification code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('password');
                    setError('');
                  }}
                  className="text-xs text-taupe-600 hover:text-berry-700 font-medium transition-colors underline-offset-4 hover:underline"
                >
                  Sign in with password instead →
                </button>
              </div>
            </form>
          )}

          {/* ── OPTION B: EMAIL OTP (STEP 2 - ENTER 6-DIGIT CODE) ── */}
          {authMode === 'otp-code' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="text-center py-1">
                <OtpInput
                  value={otpCode}
                  onChange={(val) => {
                    setOtpCode(val);
                    setError('');
                  }}
                  onComplete={(val) => handleVerifyOtp(val)}
                  hasError={Boolean(error)}
                  disabled={loading}
                />
              </div>

              {/* Bold, vibrant primary CTA */}
              <button
                type="button"
                onClick={() => handleVerifyOtp()}
                disabled={loading}
                className="w-full min-h-[48px] py-3.5 px-6 rounded-full bg-gradient-to-r from-[#B03362] via-[#C2425A] to-[#8E224B] hover:from-[#8E224B] hover:to-[#B03362] text-white font-semibold text-sm shadow-soft hover:shadow-soft-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] focus:outline-none focus:ring-4 focus:ring-berry-500/25"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying code...</span>
                  </>
                ) : (
                  <>
                    <span>Verify &amp; Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs text-taupe-600 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('otp-email');
                    setOtpCode('');
                    setError('');
                    setSuccessMsg('');
                  }}
                  className="flex items-center gap-1.5 text-taupe-600 hover:text-ink-950 font-medium transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change email</span>
                </button>

                {resendCooldown > 0 ? (
                  <span className="text-taupe-500 font-mono">Resend code in {resendCooldown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    disabled={loading}
                    className="flex items-center gap-1.5 text-berry-700 font-semibold hover:underline"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Resend code</span>
                  </button>
                )}
              </div>

              {isDevMode && (
                <div className="pt-2 text-center border-t border-cream-200/80 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpCode('123456');
                      handleVerifyOtp('123456');
                    }}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 text-xs text-taupe-500 hover:text-berry-700 bg-cream-100/70 hover:bg-cream-200/80 px-3.5 py-1.5 rounded-full transition-all font-medium border border-cream-200 disabled:opacity-50"
                  >
                    <span>⚡ Auto-fill testing code & continue</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── FALLBACK: PASSWORD LOGIN ── */}
          {authMode === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-4 animate-fadeIn">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900 block" htmlFor="pwd-email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-taupe-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    id="pwd-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-berry-600 focus:bg-white focus:ring-4 focus:ring-berry-500/15 outline-none transition-all placeholder:text-taupe-400"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-ink-900" htmlFor="pwd-input">
                    Password
                  </label>
                  <a href="/forgot-password" className="text-xs text-berry-700 hover:underline">
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-taupe-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    id="pwd-input"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-berry-600 focus:bg-white focus:ring-4 focus:ring-berry-500/15 outline-none transition-all placeholder:text-taupe-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-3.5 text-taupe-400 hover:text-ink-900 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] py-3.5 px-6 rounded-full bg-gradient-to-r from-[#B03362] via-[#C2425A] to-[#8E224B] hover:from-[#8E224B] hover:to-[#B03362] text-white font-semibold text-sm shadow-soft hover:shadow-soft-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] focus:outline-none focus:ring-4 focus:ring-berry-500/25"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('otp-email');
                    setError('');
                  }}
                  className="text-xs text-taupe-600 hover:text-berry-700 font-medium transition-colors underline-offset-4 hover:underline"
                >
                  ← Sign in with email verification code
                </button>
              </div>
            </form>
          )}

          {/* Bottom link to Register */}
          <div className="pt-3 border-t border-cream-200 text-center text-xs text-taupe-600">
            Don&apos;t have a Giftwish registry yet?{' '}
            <a
              href="/signup"
              className="font-semibold text-berry-700 hover:text-berry-900 underline underline-offset-2"
            >
              Create your registry
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
