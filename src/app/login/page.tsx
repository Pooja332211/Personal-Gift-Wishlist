'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Heart, Lock, Mail, ArrowRight, Loader2, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid credentials');
      } else {
        window.location.href = '/dashboard';
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoPooja = () => {
    setEmail('pooja@giftwish.app');
    setPassword('pooja123');
    setError('');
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
            <h1 className="font-serif text-3xl font-bold text-ink-950">Welcome back ♡</h1>
            <p className="text-sm text-taupe-600">
              Log in to manage your wishlists and celebrations.
            </p>
          </div>

          {/* Quick Demo Fill Button */}
          <button
            type="button"
            onClick={fillDemoPooja}
            className="w-full py-2.5 px-4 rounded-2xl bg-blush-50 border border-blush-200 text-rose-600 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-blush-100 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
            <span>Click to fill Pooja&apos;s demo account credentials</span>
          </button>

          {error && (
            <div className="p-3 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Email Address</label>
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
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-ink-900">Password</label>
                <a href="/forgot-password" className="text-xs text-rose-500 hover:underline">
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-taupe-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
                  <span>Log In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 text-center text-xs text-taupe-600 border-t border-cream-200">
            Don&apos;t have an account yet?{' '}
            <a href="/signup" className="text-rose-600 font-semibold hover:underline">
              Sign up free
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
