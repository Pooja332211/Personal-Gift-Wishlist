'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/navigation';
import { useRouter, usePathname } from 'next/navigation';
import { Gift, Heart, User, LogOut, Menu, X, Calendar, Sparkles } from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (res.ok) return res.json();
        return null;
      })
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .finally(() => setLoading(false));
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    window.location.href = '/';
  };

  const isDashboard = pathname?.startsWith('/dashboard');

  return (
    <header className="sticky top-0 z-40 bg-cream-100/90 backdrop-blur-md border-b border-cream-300/80 transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <a href={user ? "/dashboard" : "/"} className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-full bg-blush-100 border border-blush-300 flex items-center justify-center text-rose-500 shadow-delicate group-hover:bg-blush-200 transition-colors">
            <Heart className="w-5 h-5 fill-rose-500/20 text-rose-500" />
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-2xl font-bold tracking-tight text-ink-900 leading-none">
              Giftwish
            </span>
            <span className="text-[10px] tracking-wider uppercase text-taupe-500 font-medium mt-0.5">
              Curated Registries
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {!user ? (
            <>
              <a href="#how-it-works" className="text-sm font-medium text-taupe-600 hover:text-ink-900 transition-colors">
                How It Works
              </a>
              <a href="#features" className="text-sm font-medium text-taupe-600 hover:text-ink-900 transition-colors">
                Features
              </a>
              <div className="flex items-center gap-4 pl-4 border-l border-cream-300">
                <a
                  href="/login"
                  className="text-sm font-medium text-ink-900 hover:text-rose-600 transition-colors px-3 py-2"
                >
                  Log in
                </a>
                <a
                  href="/signup"
                  className="text-sm font-medium bg-rose-500 hover:bg-rose-600 text-white px-5 py-2.5 rounded-full shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  Create Wishlist
                </a>
              </div>
            </>
          ) : (
            <>
              <a
                href="/dashboard"
                className={`text-sm font-medium transition-colors ${
                  pathname === '/dashboard' ? 'text-rose-600 font-semibold' : 'text-taupe-600 hover:text-ink-900'
                }`}
              >
                Overview
              </a>
              <a
                href="/dashboard/events"
                className={`text-sm font-medium transition-colors ${
                  pathname?.startsWith('/dashboard/events') ? 'text-rose-600 font-semibold' : 'text-taupe-600 hover:text-ink-900'
                }`}
              >
                My Events
              </a>
              <a
                href="/dashboard/bucket-list"
                className={`text-sm font-medium transition-colors ${
                  pathname === '/dashboard/bucket-list' ? 'text-rose-600 font-semibold' : 'text-taupe-600 hover:text-ink-900'
                }`}
              >
                Bucket List
              </a>
              <div className="flex items-center gap-3 pl-4 border-l border-cream-300">
                <a
                  href="/dashboard/profile"
                  className="flex items-center gap-2 text-sm font-medium text-ink-900 hover:text-rose-600 px-3 py-1.5 rounded-full bg-cream-200/80 border border-cream-300"
                >
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.name} className="w-6 h-6 rounded-full object-cover" />
                  ) : (
                    <User className="w-4 h-4 text-taupe-600" />
                  )}
                  <span>{user.name}</span>
                </a>
                <button
                  onClick={handleLogout}
                  className="p-2 text-taupe-500 hover:text-rose-600 transition-colors"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </nav>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 md:hidden">
          {user && (
            <a href="/dashboard/profile" className="p-1">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt={user.name} className="w-7 h-7 rounded-full object-cover border border-cream-300" />
              ) : (
                <User className="w-5 h-5 text-taupe-600" />
              )}
            </a>
          )}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-lg text-ink-900 hover:bg-cream-200 transition-colors"
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-cream-100 border-b border-cream-300 px-6 py-6 space-y-4 animate-in slide-in-from-top duration-200 shadow-soft-lg">
          {!user ? (
            <div className="flex flex-col gap-3">
              <a
                href="#how-it-works"
                onClick={() => setMenuOpen(false)}
                className="text-base font-medium text-taupe-600 py-2 border-b border-cream-200"
              >
                How It Works
              </a>
              <a
                href="#features"
                onClick={() => setMenuOpen(false)}
                className="text-base font-medium text-taupe-600 py-2 border-b border-cream-200"
              >
                Features
              </a>
              <a
                href="/login"
                className="text-center font-medium text-ink-900 py-2.5 rounded-full border border-cream-300 bg-white"
              >
                Log in
              </a>
              <a
                href="/signup"
                className="text-center font-medium bg-rose-500 text-white py-2.5 rounded-full shadow-soft"
              >
                Create Wishlist
              </a>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 pb-3 border-b border-cream-200">
                {user.avatar_url && (
                  <img src={user.avatar_url} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                )}
                <div>
                  <p className="font-semibold text-ink-900">{user.name}</p>
                  <p className="text-xs text-taupe-500">{user.email}</p>
                </div>
              </div>
              <a
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="text-base font-medium text-ink-900 py-2"
              >
                Dashboard Overview
              </a>
              <a
                href="/dashboard/events"
                onClick={() => setMenuOpen(false)}
                className="text-base font-medium text-ink-900 py-2"
              >
                My Events & Registries
              </a>
              <a
                href="/dashboard/bucket-list"
                onClick={() => setMenuOpen(false)}
                className="text-base font-medium text-ink-900 py-2"
              >
                Personal Bucket List
              </a>
              <a
                href="/dashboard/profile"
                onClick={() => setMenuOpen(false)}
                className="text-base font-medium text-ink-900 py-2"
              >
                Profile & Settings
              </a>
              <button
                onClick={handleLogout}
                className="w-full text-left text-base font-medium text-rose-600 py-2 border-t border-cream-200 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" /> Log out
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
