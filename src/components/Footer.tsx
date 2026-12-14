import React from 'react';
import { Heart, ShieldCheck, Lock } from 'lucide-react';
import { FlowerIcon, FloralDivider } from '@/components/FloralDecorations';

export default function Footer() {
  return (
    <footer className="bg-floral-ivory border-t border-floral-petal pt-16 pb-12 text-floral-text relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-floral-petal">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-floral-petal border border-floral-rose/30 flex items-center justify-center text-floral-berry shadow-delicate">
                <FlowerIcon className="w-4 h-4 text-floral-dusty" />
              </div>
              <span className="font-serif text-xl font-bold tracking-tight text-floral-text">
                Giftwish
              </span>
            </div>
            <p className="text-sm text-floral-text/75 leading-relaxed">
              Curated botanical registries & personal wishlists. No guessing. No duplicates. Designed to make celebrations joyous, thoughtful, and blossoming with love.
            </p>
            <div className="flex items-center gap-2 text-xs font-medium text-floral-text/75 bg-white border border-floral-petal px-3 py-1.5 rounded-full w-fit shadow-delicate">
              <Lock className="w-3.5 h-3.5 text-floral-berry" />
              <span>Surprise-preserving privacy guarantee</span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-serif font-semibold text-floral-text mb-4 text-base">Explore</h4>
            <ul className="space-y-2.5 text-sm text-floral-text/75">
              <li>
                <a href="/#how-it-works" className="hover:text-floral-berry transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#features" className="hover:text-floral-berry transition-colors">
                  Features & Benefits
                </a>
              </li>
              <li>
                <a href="/signup" className="hover:text-floral-berry transition-colors">
                  Create Registry
                </a>
              </li>
              <li>
                <a href="/login" className="hover:text-floral-berry transition-colors">
                  Manage My Wishlist
                </a>
              </li>
            </ul>
          </div>

          {/* Celebration Types */}
          <div>
            <h4 className="font-serif font-semibold text-floral-text mb-4 text-base">Occasions</h4>
            <ul className="space-y-2.5 text-sm text-floral-text/75">
              <li>Birthday Celebrations</li>
              <li>Engagement Registries</li>
              <li>Weddings & Anniversaries</li>
              <li>Baby Showers & Graduations</li>
              <li>Housewarmings & Festivals</li>
            </ul>
          </div>

          {/* Privacy & Account */}
          <div>
            <h4 className="font-serif font-semibold text-floral-text mb-4 text-base">Account & Trust</h4>
            <ul className="space-y-2.5 text-sm text-floral-text/75">
              <li>
                <a href="/login" className="hover:text-floral-berry transition-colors">
                  Log In
                </a>
              </li>
              <li>
                <a href="/signup" className="hover:text-floral-berry transition-colors">
                  Sign Up
                </a>
              </li>
              <li>
                <a href="/forgot-password" className="hover:text-floral-berry transition-colors">
                  Reset Password
                </a>
              </li>
              <li className="pt-2 text-xs text-floral-text/70 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-floral-botanical shrink-0" />
                <span>Zero duplicate reservations via atomic database locks.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Botanical Divider */}
        <FloralDivider text="Curated with love for life's blossoming celebrations." className="my-8" />

        {/* Bottom copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-floral-text/60 gap-4">
          <p>© {new Date().getFullYear()} Giftwish. Thoughtful registries & botanical celebrations ♡</p>
          <div className="flex items-center gap-6">
            <span>Built for web & mobile</span>
            <span>WhatsApp Ready</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
