'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Heart, Lock, Mail, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, new_password: newPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to reset password');
      } else {
        setMessage(data.message || 'Password updated successfully!');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-cream-100">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 py-16">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 shadow-soft-xl border border-cream-300 relative space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-blush-100 border border-blush-300 text-rose-500 mx-auto flex items-center justify-center mb-3">
              <Heart className="w-6 h-6 fill-rose-500/20 text-rose-500" />
            </div>
            <h1 className="font-serif text-3xl font-bold text-ink-950">Reset password</h1>
            <p className="text-sm text-taupe-600">
              Enter your account email and choose a new password.
            </p>
          </div>

          {error && (
            <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl">
              {error}
            </div>
          )}

          {message ? (
            <div className="space-y-4 text-center">
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-2.5 text-xs text-left">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{message}</span>
              </div>
              <a
                href="/login"
                className="inline-flex items-center justify-center w-full py-3 rounded-full bg-rose-500 text-white font-medium text-xs shadow-soft hover:bg-rose-600 transition-colors"
              >
                Proceed to Log In
              </a>
            </div>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">Account Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-taupe-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    placeholder="pooja@giftwish.app"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-rose-400 focus:bg-white outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-taupe-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-sm focus:border-rose-400 focus:bg-white outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-medium text-sm shadow-soft hover:shadow-soft-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Update Password</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="pt-4 text-center text-xs text-taupe-600 border-t border-cream-200">
            Remembered your credentials?{' '}
            <a href="/login" className="text-rose-600 font-semibold hover:underline">
              Back to log in
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
