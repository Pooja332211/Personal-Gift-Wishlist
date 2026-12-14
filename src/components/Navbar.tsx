'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Gift, Heart, User, LogOut, Menu, X, Sparkles, Camera, Home, Calendar } from 'lucide-react';
import { FlowerIcon } from '@/components/FloralDecorations';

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

  const isNavActive = (path: string) => {
    if (path === '/dashboard') return pathname === '/dashboard';
    if (path === '/dashboard/events') return pathname?.startsWith('/dashboard/events');
    if (path === '/dashboard/memories') return pathname?.startsWith('/dashboard/memories');
    if (path === '/dashboard/wishes') return pathname === '/dashboard/wishes' || pathname === '/dashboard/bucket-list';
    if (path === '/dashboard/profile') return pathname === '/dashboard/profile';
    return false;
  };

  return (
    <header className="sticky top-0 z-40 bg-floral-ivory/95 backdrop-blur-md border-b border-floral-petal/90 transition-all shadow-delicate">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        {/* Brand Logo with Elder-Friendly Click Target */}
        <a href={user ? "/dashboard" : "/"} className="flex items-center gap-2.5 group py-2">
          <div className="w-11 h-11 rounded-full bg-floral-petal border border-floral-rose/30 flex items-center justify-center text-floral-berry shadow-delicate group-hover:bg-floral-rose/20 transition-colors">
            <FlowerIcon className="w-6 h-6 text-floral-dusty group-hover:scale-110 transition-transform" />
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-2xl sm:text-2xl font-bold tracking-tight text-floral-text leading-none">
              Giftwish
            </span>
            <span className="text-[10px] tracking-wider uppercase text-floral-dusty font-bold mt-1 flex items-center gap-1">
              <span>Botanical Registries</span>
              <span className="text-floral-rose">✿</span>
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-2">
          {!user ? (
            <>
              <div className="flex items-center gap-6 mr-4">
                <a href="/#how-it-works" className="text-sm font-semibold text-floral-text/80 hover:text-floral-berry transition-colors">
                  How It Works
                </a>
                <a href="/#inspiration-feed" className="text-sm font-semibold text-floral-text/80 hover:text-floral-berry transition-colors flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-floral-dusty" />
                  <span>Explore Giftwish</span>
                </a>
                <a href="/#features" className="text-sm font-semibold text-floral-text/80 hover:text-floral-berry transition-colors">
                  Features
                </a>
              </div>
              <div className="flex items-center gap-3 pl-4 border-l border-floral-petal">
                <a
                  href="/login"
                  className="text-sm font-bold text-floral-text hover:text-floral-berry transition-colors px-4 py-2.5 rounded-full hover:bg-floral-petal/40"
                >
                  Log in
                </a>
                <a
                  href="/signup"
                  className="text-sm font-bold bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry text-white px-5 py-2.5 rounded-full shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-1.5"
                >
                  <FlowerIcon className="w-3.5 h-3.5 text-floral-petal" />
                  <span>Create your wishlist</span>
                </a>
              </div>
            </>
          ) : (
            <>
              {/* Primary Connected Destinations */}
              <a
                href="/dashboard"
                className={`px-3.5 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-1.5 ${
                  isNavActive('/dashboard')
                    ? 'bg-floral-petal text-floral-berry shadow-delicate'
                    : 'text-floral-text/75 hover:text-floral-text hover:bg-floral-petal/40'
                }`}
              >
                <Home className="w-4 h-4 text-floral-dusty" />
                <span>Home</span>
              </a>

              <a
                href="/dashboard/events"
                className={`px-3.5 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-1.5 ${
                  isNavActive('/dashboard/events')
                    ? 'bg-floral-petal text-floral-berry shadow-delicate'
                    : 'text-floral-text/75 hover:text-floral-text hover:bg-floral-petal/40'
                }`}
              >
                <Calendar className="w-4 h-4 text-floral-dusty" />
                <span>Celebrations</span>
              </a>

              <a
                href="/dashboard/memories"
                className={`px-3.5 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-1.5 ${
                  isNavActive('/dashboard/memories')
                    ? 'bg-floral-petal text-floral-berry shadow-delicate'
                    : 'text-floral-text/75 hover:text-floral-text hover:bg-floral-petal/40'
                }`}
              >
                <Camera className="w-4 h-4 text-floral-berry" />
                <span>Memories 📸</span>
              </a>

              <a
                href="/dashboard/wishes"
                className={`px-3.5 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-1.5 ${
                  isNavActive('/dashboard/wishes')
                    ? 'bg-floral-petal text-floral-berry shadow-delicate'
                    : 'text-floral-text/75 hover:text-floral-text hover:bg-floral-petal/40'
                }`}
              >
                <Heart className="w-4 h-4 text-floral-dusty" />
                <span>My Wishes</span>
              </a>

              <div className="flex items-center gap-2 pl-3 ml-2 border-l border-floral-petal">
                <a
                  href="/dashboard/profile"
                  className={`flex items-center gap-2 text-sm font-bold px-3.5 py-2 rounded-full transition-colors ${
                    isNavActive('/dashboard/profile')
                      ? 'bg-floral-petal text-floral-berry'
                      : 'text-floral-text hover:bg-floral-petal/40'
                  }`}
                >
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.name} className="w-6 h-6 rounded-full object-cover border border-floral-rose/40" />
                  ) : (
                    <User className="w-4 h-4 text-floral-dusty" />
                  )}
                  <span>{user.name.split(' ')[0]}</span>
                </a>

                <button
                  onClick={handleLogout}
                  className="p-2 text-floral-text/60 hover:text-floral-berry hover:bg-floral-petal/40 rounded-full transition-colors"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </nav>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 lg:hidden">
          {user && (
            <a href="/dashboard/profile" className="p-1">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt={user.name} className="w-8 h-8 rounded-full object-cover border border-floral-rose/40" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-floral-petal flex items-center justify-center text-floral-berry font-bold text-xs">
                  {user.name.charAt(0)}
                </div>
              )}
            </a>
          )}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2.5 rounded-xl text-floral-text hover:bg-floral-petal transition-colors border border-floral-rose/20"
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown with Elder-Friendly Large Tap Targets */}
      {menuOpen && (
        <div className="lg:hidden bg-floral-ivory border-b border-floral-petal px-6 py-6 space-y-4 shadow-soft-lg animate-fade-in">
          {!user ? (
            <div className="flex flex-col gap-3">
              <a
                href="/#how-it-works"
                onClick={() => setMenuOpen(false)}
                className="text-base font-bold text-floral-text py-3 border-b border-floral-petal"
              >
                How It Works
              </a>
              <a
                href="/#inspiration-feed"
                onClick={() => setMenuOpen(false)}
                className="text-base font-bold text-floral-text py-3 border-b border-floral-petal flex items-center justify-between"
              >
                <span>Explore Giftwish</span>
                <Sparkles className="w-4 h-4 text-floral-dusty" />
              </a>
              <a
                href="/#features"
                onClick={() => setMenuOpen(false)}
                className="text-base font-bold text-floral-text py-3 border-b border-floral-petal"
              >
                Features
              </a>
              <a
                href="/login"
                className="text-center font-bold text-floral-text py-3.5 rounded-2xl border border-floral-rose/40 bg-white shadow-delicate"
              >
                Log in
              </a>
              <a
                href="/signup"
                className="text-center font-bold bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry text-white py-3.5 rounded-2xl shadow-soft"
              >
                Create your wishlist
              </a>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3 pb-3 border-b border-floral-petal">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt={user.name} className="w-12 h-12 rounded-full object-cover border border-floral-rose/30" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center font-serif text-lg font-bold">
                    {user.name.charAt(0)}
                  </div>
                )}
                <div>
                  <p className="font-serif text-lg font-bold text-floral-text">{user.name}</p>
                  <p className="text-xs text-floral-dusty">{user.email}</p>
                </div>
              </div>

              {/* Connected Destination Links with Large Tap Targets */}
              <a
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className={`text-base font-bold py-3.5 px-4 rounded-2xl flex items-center gap-3 transition-colors ${
                  isNavActive('/dashboard') ? 'bg-floral-petal text-floral-berry' : 'text-floral-text hover:bg-floral-petal/30'
                }`}
              >
                <Home className="w-5 h-5 text-floral-dusty" />
                <span>Home</span>
              </a>

              <a
                href="/dashboard/events"
                onClick={() => setMenuOpen(false)}
                className={`text-base font-bold py-3.5 px-4 rounded-2xl flex items-center gap-3 transition-colors ${
                  isNavActive('/dashboard/events') ? 'bg-floral-petal text-floral-berry' : 'text-floral-text hover:bg-floral-petal/30'
                }`}
              >
                <Calendar className="w-5 h-5 text-floral-dusty" />
                <span>Celebrations</span>
              </a>

              <a
                href="/dashboard/memories"
                onClick={() => setMenuOpen(false)}
                className={`text-base font-bold py-3.5 px-4 rounded-2xl flex items-center gap-3 transition-colors ${
                  isNavActive('/dashboard/memories') ? 'bg-floral-petal text-floral-berry' : 'text-floral-text hover:bg-floral-petal/30'
                }`}
              >
                <Camera className="w-5 h-5 text-floral-berry" />
                <span>Shared Memories 📸</span>
              </a>

              <a
                href="/dashboard/wishes"
                onClick={() => setMenuOpen(false)}
                className={`text-base font-bold py-3.5 px-4 rounded-2xl flex items-center gap-3 transition-colors ${
                  isNavActive('/dashboard/wishes') ? 'bg-floral-petal text-floral-berry' : 'text-floral-text hover:bg-floral-petal/30'
                }`}
              >
                <Heart className="w-5 h-5 text-floral-dusty" />
                <span>My Wishes & Vision Board</span>
              </a>

              <a
                href="/dashboard/profile"
                onClick={() => setMenuOpen(false)}
                className={`text-base font-bold py-3.5 px-4 rounded-2xl flex items-center gap-3 transition-colors ${
                  isNavActive('/dashboard/profile') ? 'bg-floral-petal text-floral-berry' : 'text-floral-text hover:bg-floral-petal/30'
                }`}
              >
                <User className="w-5 h-5 text-floral-dusty" />
                <span>Profile & Preferences</span>
              </a>

              <button
                onClick={handleLogout}
                className="w-full text-left text-base font-bold text-floral-berry py-3.5 px-4 rounded-2xl hover:bg-floral-petal/30 border-t border-floral-petal mt-2 flex items-center gap-3"
              >
                <LogOut className="w-5 h-5" />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
