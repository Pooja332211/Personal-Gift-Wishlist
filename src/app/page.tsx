import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  Heart,
  Gift,
  Share2,
  Lock,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Smartphone,
  ShieldCheck,
  ShoppingBag,
  Layers,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
        {/* Soft background ambient glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blush-200/40 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/3 right-10 w-[400px] h-[400px] bg-cream-300/50 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Text column */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blush-100/90 border border-blush-300/80 text-rose-600 text-xs font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                <span>The Modern Registry & Personal Wishlist</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ink-950 leading-[1.15]">
                The gifts you want.{' '}
                <span className="italic font-normal text-rose-500">The joy</span> they want to give.
              </h1>

              <p className="text-lg sm:text-xl text-taupe-600 leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
                Create your wishlist, share it with the people you love, and make gifting easier for everyone.
              </p>

              <div className="pt-2 pb-1">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-taupe-700 bg-white/70 backdrop-blur-sm border border-cream-300 px-4 py-2 rounded-2xl shadow-delicate">
                  <span className="text-rose-500 font-bold">•</span>
                  <span>No guessing</span>
                  <span className="text-rose-500 font-bold">•</span>
                  <span>No unwanted gifts</span>
                  <span className="text-rose-500 font-bold">•</span>
                  <span>No duplicates</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
                <a
                  href="/signup"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-medium text-base shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <span>Create my wishlist</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href="#how-it-works"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-white hover:bg-cream-200 text-ink-900 border border-cream-300 font-medium text-base shadow-delicate transition-all"
                >
                  <span>See how it works</span>
                </a>
              </div>

              {/* Social proof & privacy assurance */}
              <div className="pt-6 flex items-center justify-center lg:justify-start gap-6 text-xs text-taupe-500 border-t border-cream-200/80">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Surprise-preserving reservations</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-rose-500" />
                  <span>Mobile & WhatsApp ready</span>
                </div>
              </div>
            </div>

            {/* Visual Hero Mockup */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-sm lg:max-w-none">
                {/* Decorative background cards */}
                <div className="absolute -top-4 -left-4 w-full h-full bg-blush-100 rounded-3xl transform -rotate-2 border border-blush-200 -z-10" />
                
                {/* Main Card */}
                <div className="bg-white rounded-3xl p-6 shadow-soft-xl border border-cream-300/80 space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-cream-200">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-cream-200 overflow-hidden border border-cream-300">
                        <img
                          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
                          alt="Pooja"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-sm text-ink-900">Pooja&apos;s Birthday Wishlist ♡</h4>
                        <span className="text-[11px] text-taupe-500">October 18 • 45 days away</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Live Guest View
                    </span>
                  </div>

                  {/* Sample gift card 1 */}
                  <div className="p-3.5 bg-cream-50 rounded-2xl border border-cream-200 flex gap-3.5 items-center">
                    <img
                      src="https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=200&q=80"
                      alt="Perfume"
                      className="w-16 h-16 rounded-xl object-cover border border-cream-300 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] uppercase font-semibold text-rose-500 tracking-wider">
                        Maison Margiela
                      </span>
                      <h5 className="font-serif font-semibold text-xs text-ink-900 truncate">
                        REPLICA Coffee Break Eau de Toilette
                      </h5>
                      <p className="text-xs font-semibold text-taupe-600 mt-0.5">$165 • Must have</p>
                    </div>
                    <span className="text-[11px] font-semibold text-white bg-rose-500 px-3 py-1.5 rounded-full shadow-delicate shrink-0">
                      Reserve ♡
                    </span>
                  </div>

                  {/* Sample gift card 2 - Reserved */}
                  <div className="p-3.5 bg-cream-100/50 rounded-2xl border border-cream-200 flex gap-3.5 items-center opacity-85">
                    <img
                      src="https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=200&q=80"
                      alt="Ceramic Teapot"
                      className="w-16 h-16 rounded-xl object-cover border border-cream-300 shrink-0 grayscale-[20%]"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] uppercase font-semibold text-taupe-400 tracking-wider">
                        Artisan Studio
                      </span>
                      <h5 className="font-serif font-semibold text-xs text-ink-900 truncate">
                        Ceramic Teapot & Cups Set
                      </h5>
                      <p className="text-xs font-medium text-taupe-500 mt-0.5">$92 • Oatmeal Glaze</p>
                    </div>
                    <span className="text-[10px] font-semibold text-taupe-600 bg-cream-200/90 border border-cream-300 px-2.5 py-1.5 rounded-full shrink-0 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>Reserved</span>
                    </span>
                  </div>

                  {/* Sample gift card 3 */}
                  <div className="p-3.5 bg-cream-50 rounded-2xl border border-cream-200 flex gap-3.5 items-center">
                    <img
                      src="https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=200&q=80"
                      alt="Earrings"
                      className="w-16 h-16 rounded-xl object-cover border border-cream-300 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] uppercase font-semibold text-rose-500 tracking-wider">
                        Mejuri
                      </span>
                      <h5 className="font-serif font-semibold text-xs text-ink-900 truncate">
                        14k Solid Gold Croissant Hoops
                      </h5>
                      <p className="text-xs font-semibold text-taupe-600 mt-0.5">$198 • Would love</p>
                    </div>
                    <span className="text-[11px] font-semibold text-rose-600 bg-blush-100 border border-blush-300 px-3 py-1.5 rounded-full shrink-0">
                      View
                    </span>
                  </div>

                  {/* Friendly notice footer */}
                  <div className="pt-2 text-center">
                    <p className="text-[11px] italic text-taupe-500">
                      &quot;Your presence is the greatest gift. Please don&apos;t feel obligated to buy anything.&quot;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-cream-200/40 border-y border-cream-300/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-xs uppercase tracking-widest text-rose-500 font-semibold">
              Simple & Elegant
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
              How Giftwish Works
            </h2>
            <p className="text-base text-taupe-600">
              Four easy steps to receive gifts you genuinely love, while making gifting effortless for your loved ones.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-delicate relative group hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-blush-100 border border-blush-300 text-rose-500 flex items-center justify-center font-serif text-xl font-bold mb-5 group-hover:bg-rose-500 group-hover:text-white transition-colors">
                1
              </div>
              <h3 className="font-serif text-lg font-bold text-ink-900 mb-2">Create your event</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Birthdays, engagements, weddings, anniversaries, housewarmings, or personal milestones.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-delicate relative group hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-blush-100 border border-blush-300 text-rose-500 flex items-center justify-center font-serif text-xl font-bold mb-5 group-hover:bg-rose-500 group-hover:text-white transition-colors">
                2
              </div>
              <h3 className="font-serif text-lg font-bold text-ink-900 mb-2">Add gifts you love</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Add photos, links, sizes, colors, perfumes, and notes. Autofill details by pasting product links.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-delicate relative group hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-blush-100 border border-blush-300 text-rose-500 flex items-center justify-center font-serif text-xl font-bold mb-5 group-hover:bg-rose-500 group-hover:text-white transition-colors">
                3
              </div>
              <h3 className="font-serif text-lg font-bold text-ink-900 mb-2">Share your wishlist</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Share your personal link via WhatsApp, copy link, or QR code. Guests can open it instantly without logging in.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-delicate relative group hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-blush-100 border border-blush-300 text-rose-500 flex items-center justify-center font-serif text-xl font-bold mb-5 group-hover:bg-rose-500 group-hover:text-white transition-colors">
                4
              </div>
              <h3 className="font-serif text-lg font-bold text-ink-900 mb-2">Guests choose & reserve</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Guests reserve items with one click. Duplicate reservations are locked out, keeping gifts a surprise for you!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-xs uppercase tracking-widest text-rose-500 font-semibold">
              Thoughtfully Designed
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
              Everything you need for perfect gifting
            </h2>
            <p className="text-base text-taupe-600">
              Crafted with warm aesthetics and robust engineering to eliminate gifting anxiety for both you and your guests.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl p-8 border border-cream-300 shadow-delicate space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blush-100 border border-blush-300 text-rose-500 flex items-center justify-center">
                <Gift className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-ink-900">Personalized Wishlists</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Include photos, exact brands, colors, sizes, scents, models, and personal notes so there is never any guesswork.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-cream-300 shadow-delicate space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blush-100 border border-blush-300 text-rose-500 flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-ink-900">Multiple Celebrations</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Manage separate registries for your Birthday, Engagement, Wedding, Housewarming, and festive gatherings in one place.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-cream-300 shadow-delicate space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blush-100 border border-blush-300 text-rose-500 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-ink-900">Zero Duplicates Guarantee</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Powered by atomic database transactions. Once a guest reserves a gift, it immediately locks out for everyone else.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-cream-300 shadow-delicate space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blush-100 border border-blush-300 text-rose-500 flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-ink-900">Surprise-Preserving Privacy</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                You will see that an item is reserved, but guest identities and surprise messages remain strictly hidden from you until the event.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-cream-300 shadow-delicate space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blush-100 border border-blush-300 text-rose-500 flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-ink-900">Budget-Friendly Browsing</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Guests can easily filter by budget, category, or availability, making it comfortable for any friend or family member to participate.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-cream-300 shadow-delicate space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blush-100 border border-blush-300 text-rose-500 flex items-center justify-center">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-ink-900">Personal Bucket List</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                A private sanctuary for your personal travel dreams, life experiences, things to buy, and goals outside of specific celebrations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="py-20 bg-cream-200/50 border-t border-cream-300">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-blush-100 border border-blush-300 text-rose-500 mx-auto flex items-center justify-center">
            <Heart className="w-8 h-8 fill-rose-500/20 text-rose-500" />
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-ink-950">
            Ready to receive gifts you&apos;ll truly cherish?
          </h2>
          <p className="text-base sm:text-lg text-taupe-600 max-w-xl mx-auto">
            Join Giftwish today. It takes less than two minutes to set up your first event and start curating your dream registry.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-medium text-base shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Get started for free</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/w/pooja-birthday"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-white hover:bg-cream-100 text-ink-900 border border-cream-300 font-medium text-base shadow-delicate transition-all"
            >
              <span>Explore Pooja&apos;s Sample Wishlist</span>
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
