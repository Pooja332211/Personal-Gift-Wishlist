import React from 'react';
import { Heart, ShieldCheck, Sparkles, Lock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-cream-200/60 border-t border-cream-300/80 pt-16 pb-12 text-ink-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-cream-300">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blush-100 border border-blush-300 flex items-center justify-center text-rose-500">
                <Heart className="w-4 h-4 fill-rose-500/20 text-rose-500" />
              </div>
              <span className="font-serif text-xl font-bold tracking-tight text-ink-900">
                Giftwish
              </span>
            </div>
            <p className="text-sm text-taupe-600 leading-relaxed">
              Gifts you&apos;ll love. No guessing. No duplicates. Designed to make celebrations joyous, thoughtful, and stress-free.
            </p>
            <div className="flex items-center gap-2 text-xs font-medium text-taupe-500 bg-white/80 border border-cream-300 px-3 py-1.5 rounded-full w-fit">
              <Lock className="w-3.5 h-3.5 text-rose-500" />
              <span>Surprise-preserving privacy guarantee</span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-serif font-semibold text-ink-900 mb-4 text-base">Explore</h4>
            <ul className="space-y-2.5 text-sm text-taupe-600">
              <li>
                <a href="/#how-it-works" className="hover:text-rose-600 transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#features" className="hover:text-rose-600 transition-colors">
                  Features & Benefits
                </a>
              </li>
              <li>
                <a href="/w/pooja-birthday" className="hover:text-rose-600 transition-colors flex items-center gap-1.5">
                  <span>Sample Guest View</span>
                  <span className="text-[10px] bg-blush-100 text-rose-600 px-1.5 py-0.5 rounded font-medium">Demo</span>
                </a>
              </li>
              <li>
                <a href="/signup" className="hover:text-rose-600 transition-colors">
                  Create Wishlist
                </a>
              </li>
            </ul>
          </div>

          {/* Celebration Types */}
          <div>
            <h4 className="font-serif font-semibold text-ink-900 mb-4 text-base">Occasions</h4>
            <ul className="space-y-2.5 text-sm text-taupe-600">
              <li>Birthday Celebrations</li>
              <li>Engagement Registries</li>
              <li>Weddings & Anniversaries</li>
              <li>Baby Showers & Graduations</li>
              <li>Housewarmings & Festivals</li>
            </ul>
          </div>

          {/* Privacy & Account */}
          <div>
            <h4 className="font-serif font-semibold text-ink-900 mb-4 text-base">Account & Trust</h4>
            <ul className="space-y-2.5 text-sm text-taupe-600">
              <li>
                <a href="/login" className="hover:text-rose-600 transition-colors">
                  Log In
                </a>
              </li>
              <li>
                <a href="/signup" className="hover:text-rose-600 transition-colors">
                  Sign Up
                </a>
              </li>
              <li>
                <a href="/forgot-password" className="hover:text-rose-600 transition-colors">
                  Reset Password
                </a>
              </li>
              <li className="pt-2 text-xs text-taupe-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Zero duplicate reservations via atomic database locks.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-taupe-500 gap-4">
          <p>© {new Date().getFullYear()} Giftwish. Crafted with care for Pooja and mindful gift-givers everywhere ♡</p>
          <div className="flex items-center gap-6">
            <span>Built for web & mobile</span>
            <span>WhatsApp Ready</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
