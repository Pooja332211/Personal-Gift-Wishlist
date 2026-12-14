'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Calendar,
  Clock,
  MapPin,
  Heart,
  Share2,
  CheckCircle2,
  ExternalLink,
  Camera,
  Play,
  Gift,
  Users,
  ChevronDown,
  Navigation,
  Car,
  Utensils,
  Sparkles,
  Lock,
  ArrowRight,
  MessageSquare,
  AlertCircle,
  Loader2,
  X,
  Phone,
} from 'lucide-react';
import { FlowerIcon, BotanicalSprig, FloralCorner, FloralDivider } from '@/components/FloralDecorations';
import { getTemplate, PALETTES } from '@/lib/invitationTemplates';
import ReserveGiftModal from '@/components/ReserveGiftModal';
import MemoryLightbox from '@/components/MemoryLightbox';

export default function CelebrationInvitationPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // RSVP Form State
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [status, setStatus] = useState<'attending' | 'declined'>('attending');
  const [guestCount, setGuestCount] = useState(1);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [isSubmittingRsvp, setIsSubmittingRsvp] = useState(false);
  const [rsvpSuccessMessage, setRsvpSuccessMessage] = useState('');
  const [rsvpErrorMessage, setRsvpErrorMessage] = useState('');

  // Wishlist reservation modal state
  const [selectedGift, setSelectedGift] = useState<any>(null);

  // Gallery lightbox state
  const [galleryLightboxIndex, setGalleryLightboxIndex] = useState<number | null>(null);

  // Video modal / playing
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  const fetchInvitation = async () => {
    try {
      const res = await fetch(`/api/public/invitation/${slug}`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Invitation not found');
      }
      const json = await res.json();
      setData(json);
    } catch (err: any) {
      setError(err.message || 'Unable to load invitation.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (slug) fetchInvitation();
  }, [slug]);

  // Countdown in days
  const countdown = useMemo(() => {
    if (!data?.event?.event_date) return '';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(data.event.event_date);
    target.setHours(0, 0, 0, 0);
    const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Today!';
    if (diff === 1) return 'Tomorrow';
    if (diff < 0) return 'Celebrated ♡';
    return `${diff} days away`;
  }, [data?.event?.event_date]);

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setRsvpErrorMessage('Please provide your name.');
      return;
    }

    setIsSubmittingRsvp(true);
    setRsvpErrorMessage('');

    try {
      const res = await fetch(`/api/public/invitation/${slug}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest_name: guestName.trim(),
          guest_email: guestEmail.trim() || undefined,
          status,
          guest_count: guestCount,
          dietary_notes: dietaryNotes.trim() || undefined,
          message: rsvpMessage.trim() || undefined,
        }),
      });

      const resJson = await res.json();
      if (!res.ok) {
        throw new Error(resJson.error || 'Failed to submit RSVP');
      }

      setRsvpSuccessMessage(resJson.message || 'Thank you! Your RSVP has been confirmed ♡');
      fetchInvitation();
    } catch (err: any) {
      setRsvpErrorMessage(err.message || 'Error sending RSVP. Please try again.');
    } finally {
      setIsSubmittingRsvp(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-floral-ivory text-floral-text flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <FlowerIcon className="w-8 h-8 text-floral-dusty animate-spin" />
          <p className="font-serif text-lg font-bold">Opening personalized celebration invitation...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-floral-ivory text-floral-text flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-floral-rose/30 text-center space-y-4 shadow-delicate">
          <div className="w-12 h-12 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center mx-auto">
            <FlowerIcon className="w-6 h-6 text-floral-dusty" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-floral-text">
            Invitation Not Available
          </h2>
          <p className="text-sm text-floral-text/80">
            {error || 'This celebration invitation link could not be found.'}
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-floral-berry text-white font-bold text-sm shadow-delicate"
          >
            <span>Return to Giftwish Home</span>
          </Link>
        </div>
      </div>
    );
  }

  const { event, invitation, stories = [], photos = [], wishlistItems = [], memoryAlbum, rsvpStats } = data;
  const template = getTemplate(invitation?.template_id);

  let scheduleList: { time: string; title: string; description?: string }[] = [];
  if (invitation?.schedule_json) {
    try {
      scheduleList = JSON.parse(invitation.schedule_json);
    } catch {
      // fallback
    }
  }

  // Gallery items formatted for lightbox
  const lightboxMemories = photos.map((p: any) => ({
    id: p.id,
    album_id: event.id,
    file_url: p.photo_url,
    file_type: 'photo',
    mime_type: 'image/jpeg',
    caption: p.caption,
    contributor_name: invitation.celebrated_name || event.title,
    taken_at: event.event_date || new Date().toISOString(),
  }));

  return (
    <div className="min-h-screen bg-floral-ivory text-floral-text selection:bg-floral-rose/30 selection:text-floral-berry pb-24">
      {/* Top Floating Mini Bar */}
      <header className="sticky top-0 z-40 bg-floral-ivory/90 backdrop-blur-md border-b border-floral-petal/80 shadow-delicate transition-all">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href={`/w/${event.slug}`} className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-full bg-floral-petal border border-floral-rose/30 flex items-center justify-center text-floral-berry shadow-delicate">
              <FlowerIcon className="w-4 h-4 text-floral-dusty group-hover:scale-110 transition-transform" />
            </div>
            <span className="font-serif text-lg font-bold tracking-tight text-floral-text">
              {invitation.celebrated_name || event.title}
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {invitation.show_wishlist && wishlistItems.length > 0 && (
              <a
                href="#wishlist"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-floral-petal/60 hover:bg-floral-petal text-floral-berry text-xs font-bold transition-colors"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Wishlist ({wishlistItems.length})</span>
              </a>
            )}

            {invitation.show_rsvp && (
              <a
                href="#rsvp"
                className="px-4 py-2 rounded-full bg-floral-berry hover:bg-floral-dusty text-white text-xs font-bold shadow-soft transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>RSVP</span>
              </a>
            )}
          </div>
        </div>
      </header>

      {/* 1. HERO SECTION: Cinematic Personalized Invitation Hero */}
      <section className="relative overflow-hidden bg-ink-950 text-white min-h-[580px] sm:min-h-[680px] flex items-center justify-center">
        {/* Cover image or video */}
        <div className="absolute inset-0 z-0">
          <img
            src={invitation.cover_photo || event.cover_image || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=80'}
            alt={event.title}
            className="w-full h-full object-cover opacity-85 scale-100 animate-fade-in"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${template.heroGradient}`} />
          <div className="absolute inset-0 bg-ink-950/35" />
        </div>

        {/* Botanical Corner Accents */}
        <FloralCorner className="absolute top-6 left-6 w-24 h-24 text-floral-petal/30 pointer-events-none hidden sm:block z-10" />
        <FloralCorner className="absolute top-6 right-6 w-24 h-24 text-floral-petal/30 pointer-events-none rotate-90 hidden sm:block z-10" />

        {/* Hero Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center space-y-6">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-floral-ivory/90 backdrop-blur-md text-xs font-bold text-floral-berry uppercase tracking-widest shadow-lg">
            <FlowerIcon className="w-3.5 h-3.5 text-floral-dusty" />
            <span>{event.event_type} Celebration ✿</span>
          </div>

          {/* Celebrated Person Name */}
          {invitation.celebrated_name && (
            <p className="font-serif italic text-xl sm:text-2xl text-floral-petal drop-shadow-md">
              In celebration of {invitation.celebrated_name}
            </p>
          )}

          {/* Headline */}
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white drop-shadow-lg max-w-3xl mx-auto leading-tight">
            {invitation.headline || event.title}
          </h1>

          {/* Key Event Details Pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black/45 backdrop-blur-md text-white text-xs sm:text-sm font-semibold border border-white/20 shadow-md">
              <Calendar className="w-4 h-4 text-floral-petal" />
              <span>
                {new Date(event.event_date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </span>

            {event.location && (
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black/45 backdrop-blur-md text-white text-xs sm:text-sm font-semibold border border-white/20 shadow-md">
                <MapPin className="w-4 h-4 text-floral-rose" />
                <span>{event.location}</span>
              </span>
            )}

            {countdown && (
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-floral-petal/90 backdrop-blur-md text-floral-berry text-xs sm:text-sm font-bold shadow-md">
                <Clock className="w-4 h-4 text-floral-dusty" />
                <span>{countdown}</span>
              </span>
            )}
          </div>

          {/* Primary CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            {invitation.show_rsvp && (
              <a
                href="#rsvp"
                className="px-8 py-4 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry text-white text-base font-bold shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>RSVP to Celebrate ♡</span>
              </a>
            )}

            <a
              href="#details"
              className="px-6 py-4 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-white border border-white/30 text-sm font-bold shadow-md transition-all flex items-center gap-2"
            >
              <span>View Schedule & Location</span>
              <ChevronDown className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 2. PERSONAL WELCOME MESSAGE: Warm Host Letter */}
      {invitation.invitation_message && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 -mt-10 relative z-20">
          <div className="rounded-3xl bg-white border border-floral-rose/30 p-8 sm:p-12 shadow-soft-lg text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center mx-auto shadow-delicate">
              <FlowerIcon className="w-6 h-6 text-floral-dusty" />
            </div>

            <p className="font-serif italic text-lg sm:text-2xl text-floral-text leading-relaxed max-w-2xl mx-auto">
              &ldquo;{invitation.invitation_message}&rdquo;
            </p>

            <p className="font-serif text-sm font-bold text-floral-berry pt-2">
              — Curated with love by {event.owner_name} ♡
            </p>
          </div>
        </section>
      )}

      {/* 3. STORY TIMELINE: Milestones & Journey */}
      {invitation.show_story && stories.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs uppercase tracking-widest text-floral-dusty font-bold flex items-center justify-center gap-1.5">
              <BotanicalSprig className="w-5 h-5 text-floral-dusty" />
              <span>Personal Story & Milestones</span>
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-floral-text">
              The Journey to This Celebration
            </h2>
            <p className="text-sm text-floral-text/75 max-w-md mx-auto">
              Memories, little steps, and precious moments that brought us to this joyful day.
            </p>
          </div>

          {/* Timeline Cards */}
          <div className="relative border-l-2 border-floral-petal/80 ml-4 sm:ml-32 space-y-8 pl-6 sm:pl-10">
            {stories.map((story: any, idx: number) => (
              <div key={story.id || idx} className="relative group">
                {/* Timeline node */}
                <div className="absolute -left-[31px] sm:-left-[47px] top-1.5 w-6 h-6 rounded-full bg-floral-ivory border-2 border-floral-berry flex items-center justify-center shadow-delicate">
                  <div className="w-2 h-2 rounded-full bg-floral-berry" />
                </div>

                {/* Date marker for desktop */}
                <div className="sm:absolute sm:-left-36 sm:top-1.5 text-xs font-bold text-floral-berry uppercase tracking-wider mb-2 sm:mb-0 sm:text-right sm:w-28">
                  {story.year_or_date}
                </div>

                {/* Milestone Card */}
                <div className="rounded-3xl bg-white border border-floral-rose/30 p-6 shadow-delicate hover:shadow-soft transition-all space-y-4">
                  {story.photo_url && (
                    <div className="aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden bg-taupe-100">
                      <img
                        src={story.photo_url}
                        alt={story.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-floral-text">
                      {story.title}
                    </h3>
                    {story.description && (
                      <p className="text-sm sm:text-base text-floral-text/80 leading-relaxed font-normal">
                        {story.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. PHOTO GALLERY: Curated Scrapbook Grid */}
      {invitation.show_gallery && photos.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          <FloralDivider text="A gallery of treasured memories." className="my-8" />

          <div className="text-center space-y-2">
            <span className="text-xs uppercase tracking-widest text-floral-dusty font-bold flex items-center justify-center gap-1.5">
              <Camera className="w-4 h-4 text-floral-dusty" />
              <span>Photo Gallery</span>
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-floral-text">
              Glimpses of Love & Joy
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((p: any, idx: number) => (
              <div
                key={p.id || idx}
                onClick={() => setGalleryLightboxIndex(idx)}
                className="group relative aspect-square rounded-3xl overflow-hidden bg-taupe-100 border border-floral-rose/30 shadow-delicate cursor-pointer hover:shadow-soft-lg transition-all"
              >
                <img
                  src={p.photo_url}
                  alt={p.caption || 'Celebration Memory'}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4 text-white">
                  {p.caption && <p className="font-serif text-xs font-semibold line-clamp-2">{p.caption}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. FEATURED VIDEO (if enabled) */}
      {invitation.show_video && invitation.video_url && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
          <div className="text-center space-y-2">
            <h2 className="font-serif text-3xl font-bold text-floral-text">
              {invitation.video_title || 'Celebration Video'}
            </h2>
          </div>

          <div className="aspect-video rounded-3xl overflow-hidden shadow-2xl border border-floral-rose/30 bg-ink-950">
            {invitation.video_url.includes('youtube') || invitation.video_url.includes('vimeo') ? (
              <iframe
                src={invitation.video_url}
                className="w-full h-full"
                allowFullScreen
                title="Celebration Video"
              />
            ) : (
              <video
                src={invitation.video_url}
                controls
                className="w-full h-full object-contain"
              />
            )}
          </div>
        </section>
      )}

      {/* 6. EVENT DETAILS & SCHEDULE */}
      {invitation.show_details && (
        <section id="details" className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-10 scroll-mt-20">
          <div className="text-center space-y-2">
            <span className="text-xs uppercase tracking-widest text-floral-dusty font-bold flex items-center justify-center gap-1.5">
              <Calendar className="w-4 h-4 text-floral-dusty" />
              <span>Event Details</span>
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-floral-text">
              When & Where We Gather
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Venue & Location Card */}
            <div className="rounded-3xl bg-white border border-floral-rose/30 p-8 shadow-delicate space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center shadow-delicate">
                    <MapPin className="w-6 h-6 text-floral-dusty" />
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-floral-text">
                      {invitation.venue_name || event.location || 'The Venue'}
                    </h3>
                    <p className="text-xs text-floral-dusty">Celebration Location</p>
                  </div>
                </div>

                <p className="text-sm text-floral-text/80 leading-relaxed">
                  {invitation.venue_address || event.location}
                </p>

                {invitation.parking_info && (
                  <div className="p-3.5 rounded-2xl bg-floral-ivory border border-floral-petal flex items-start gap-2.5 text-xs text-floral-text/80">
                    <Car className="w-4 h-4 text-floral-berry flex-shrink-0 mt-0.5" />
                    <span>{invitation.parking_info}</span>
                  </div>
                )}

                {invitation.dress_code && (
                  <div className="p-3.5 rounded-2xl bg-floral-petal/30 border border-floral-rose/30 flex items-start gap-2.5 text-xs text-floral-text/80">
                    <Sparkles className="w-4 h-4 text-floral-berry flex-shrink-0 mt-0.5" />
                    <span><strong>Dress Code:</strong> {invitation.dress_code}</span>
                  </div>
                )}
              </div>

              {/* Get Directions Button */}
              {invitation.venue_address && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(invitation.venue_address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 rounded-2xl bg-floral-petal hover:bg-floral-rose/30 text-floral-berry font-bold text-xs text-center shadow-delicate transition-all flex items-center justify-center gap-2"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Open in Google Maps</span>
                </a>
              )}
            </div>

            {/* Day Schedule Card */}
            <div className="rounded-3xl bg-white border border-floral-rose/30 p-8 shadow-delicate space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center shadow-delicate">
                  <Clock className="w-6 h-6 text-floral-dusty" />
                </div>
                <div>
                  <h3 className="font-serif text-2xl font-bold text-floral-text">
                    Order of Events
                  </h3>
                  <p className="text-xs text-floral-dusty">Schedule of the day</p>
                </div>
              </div>

              {scheduleList.length === 0 ? (
                <p className="text-xs text-floral-text/70 italic">Full day schedule will be announced shortly.</p>
              ) : (
                <div className="space-y-4">
                  {scheduleList.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3.5 pb-3 border-b border-floral-petal/60 last:border-0">
                      <span className="px-2.5 py-1 rounded-xl bg-floral-petal text-floral-berry text-xs font-bold font-mono flex-shrink-0">
                        {item.time}
                      </span>
                      <div className="space-y-0.5">
                        <p className="font-serif font-bold text-sm text-floral-text">{item.title}</p>
                        {item.description && (
                          <p className="text-xs text-floral-text/75">{item.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 7. RSVP SECTION */}
      {invitation.show_rsvp && (
        <section id="rsvp" className="max-w-2xl mx-auto px-4 sm:px-6 py-16 scroll-mt-20">
          <div className="rounded-3xl bg-white border border-floral-rose/30 p-8 sm:p-12 shadow-soft-xl space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center mx-auto shadow-delicate">
                <CheckCircle2 className="w-6 h-6 text-floral-berry" />
              </div>
              <h2 className="font-serif text-3xl font-bold text-floral-text">
                Will You Join Us?
              </h2>
              <p className="text-sm text-floral-text/75 max-w-sm mx-auto">
                Kindly respond by{' '}
                <span className="font-bold text-floral-berry">
                  {invitation.rsvp_deadline || event.event_date || 'celebration day'}
                </span>{' '}
                so we can save a place for you.
              </p>
            </div>

            {rsvpSuccessMessage ? (
              <div className="p-6 rounded-2xl bg-floral-sage/50 border border-floral-botanical/40 text-center space-y-2 animate-fade-in">
                <CheckCircle2 className="w-8 h-8 text-floral-botanical mx-auto" />
                <h3 className="font-serif text-xl font-bold text-floral-text">
                  Response Confirmed!
                </h3>
                <p className="text-sm text-floral-text/80">{rsvpSuccessMessage}</p>
              </div>
            ) : (
              <form onSubmit={handleRsvpSubmit} className="space-y-4">
                {rsvpErrorMessage && (
                  <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
                    {rsvpErrorMessage}
                  </div>
                )}

                {/* Attending / Declining choice */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setStatus('attending')}
                    className={`py-3.5 px-4 rounded-2xl font-bold text-sm border transition-all ${
                      status === 'attending'
                        ? 'bg-floral-berry text-white border-floral-berry shadow-delicate'
                        : 'bg-floral-ivory text-floral-text/70 border-floral-rose/30 hover:bg-floral-petal/30'
                    }`}
                  >
                    Joyfully Attend ♡
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('declined')}
                    className={`py-3.5 px-4 rounded-2xl font-bold text-sm border transition-all ${
                      status === 'declined'
                        ? 'bg-floral-berry text-white border-floral-berry shadow-delicate'
                        : 'bg-floral-ivory text-floral-text/70 border-floral-rose/30 hover:bg-floral-petal/30'
                    }`}
                  >
                    Regretfully Decline
                  </button>
                </div>

                {/* Name */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-floral-text">
                    Your Full Name <span className="text-floral-berry">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aunt Meena, David & Sarah..."
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-floral-text text-sm font-medium focus:outline-none focus:ring-2 focus:ring-floral-berry shadow-delicate"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-floral-text">
                    Email Address (optional)
                  </label>
                  <input
                    type="email"
                    placeholder="Where we can send updates..."
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-floral-text text-sm font-medium focus:outline-none focus:ring-2 focus:ring-floral-berry shadow-delicate"
                  />
                </div>

                {status === 'attending' && (
                  <>
                    {/* Headcount */}
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-floral-text">
                        Number of Guests Attending
                      </label>
                      <select
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        className="w-full px-4 py-3 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-floral-text text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-floral-berry shadow-delicate"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Dietary / Allergies */}
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-floral-text">
                        Dietary Preferences / Allergies (optional)
                      </label>
                      <input
                        type="text"
                        placeholder="Vegetarian, vegan, nut allergy, gluten-free..."
                        value={dietaryNotes}
                        onChange={(e) => setDietaryNotes(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-floral-text text-sm focus:outline-none focus:ring-2 focus:ring-floral-berry shadow-delicate"
                      />
                    </div>
                  </>
                )}

                {/* Personal Message */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-floral-text">
                    A Note for the Celebration (optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Leave a sweet congratulatory note for the host..."
                    value={rsvpMessage}
                    onChange={(e) => setRsvpMessage(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-floral-text text-sm focus:outline-none focus:ring-2 focus:ring-floral-berry shadow-delicate"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingRsvp}
                  className="w-full py-4 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry text-white font-bold text-base shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
                >
                  {isSubmittingRsvp ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Submitting RSVP...</span>
                    </>
                  ) : (
                    <span>Submit RSVP ♡</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </section>
      )}

      {/* 8. OPTIONAL WISHLIST SECTION */}
      {invitation.show_wishlist && wishlistItems.length > 0 && (
        <section id="wishlist" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-8 scroll-mt-20">
          <FloralDivider text="Thoughtfully curated celebration wishlist." className="my-8" />

          <div className="text-center space-y-3">
            <span className="text-xs uppercase tracking-widest text-floral-dusty font-bold flex items-center justify-center gap-1.5">
              <Gift className="w-4 h-4 text-floral-dusty" />
              <span>Celebration Registry</span>
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-floral-text">
              Wishes & Gift Ideas
            </h2>

            {/* Gentle pressure-free note */}
            <p className="text-xs sm:text-sm text-floral-text/80 max-w-2xl mx-auto leading-relaxed">
              &ldquo;If you&apos;d like to bring a gift, we&apos;ve gathered a few things we would genuinely love. Your presence is the greatest gift of all, and there is absolutely no pressure.&rdquo; ♡
            </p>
          </div>

          {/* Wishlist Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map((item: any) => (
              <div
                key={item.id}
                className="rounded-3xl overflow-hidden bg-white border border-floral-rose/30 shadow-delicate hover:shadow-soft transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-square bg-taupe-100 overflow-hidden relative">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-floral-dusty">
                        <Gift className="w-10 h-10" />
                      </div>
                    )}

                    {item.is_reserved ? (
                      <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-floral-sage/95 text-floral-botanical font-bold text-xs shadow-md">
                        Reserved ♡
                      </div>
                    ) : (
                      item.price && (
                        <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-bold text-xs">
                          ${item.price}
                        </div>
                      )
                    )}
                  </div>

                  <div className="p-5 space-y-2">
                    <span className="text-[10px] font-bold uppercase text-floral-dusty bg-floral-petal/60 px-2.5 py-0.5 rounded-full">
                      {item.category}
                    </span>
                    <h3 className="font-serif text-lg font-bold text-floral-text line-clamp-1">{item.title}</h3>
                    {item.description && (
                      <p className="text-xs text-floral-text/75 line-clamp-2">{item.description}</p>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-floral-ivory/60 border-t border-floral-petal flex items-center justify-between gap-3">
                  {item.is_reserved ? (
                    <span className="text-xs font-bold text-floral-botanical flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Reserved by a guest ♡</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedGift(item)}
                      className="w-full py-2.5 rounded-full bg-floral-berry hover:bg-floral-dusty text-white font-bold text-xs shadow-delicate transition-all"
                    >
                      Reserve This Gift ♡
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 9. CONNECTED SHARED MEMORIES ALBUM */}
      {invitation.show_memories && memoryAlbum && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
          <div className="rounded-3xl p-8 bg-gradient-to-r from-floral-petal/60 via-floral-ivory to-floral-peach/40 border border-floral-rose/30 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="w-14 h-14 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center flex-shrink-0 shadow-delicate">
                <Camera className="w-7 h-7 text-floral-dusty" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-2xl font-bold text-floral-text">
                  Shared Celebration Memories Album 📸
                </h3>
                <p className="text-xs sm:text-sm text-floral-text/80 max-w-lg">
                  Did you take pictures or videos during this celebration? Add them directly to the family shared album so everyone can cherish the moments!
                </p>
              </div>
            </div>

            <Link
              href={`/memories/share/${memoryAlbum.share_token}`}
              className="px-6 py-3.5 rounded-full bg-floral-berry text-white font-bold text-sm shadow-delicate hover:bg-floral-dusty transition-all flex items-center gap-2 flex-shrink-0"
            >
              <Camera className="w-4 h-4" />
              <span>Add Your Photos →</span>
            </Link>
          </div>
        </section>
      )}

      {/* Reservation Modal (Atomic, surprise-protected) */}
      {selectedGift && (
        <ReserveGiftModal
          isOpen={Boolean(selectedGift)}
          onClose={() => setSelectedGift(null)}
          item={selectedGift}
          ownerName={event.owner_name || 'the host'}
          onSuccess={() => {
            fetchInvitation();
            setSelectedGift(null);
          }}
        />
      )}

      {/* Photo Gallery Fullscreen Lightbox */}
      {galleryLightboxIndex !== null && (
        <MemoryLightbox
          memories={lightboxMemories}
          currentIndex={galleryLightboxIndex}
          isOpen={galleryLightboxIndex !== null}
          onClose={() => setGalleryLightboxIndex(null)}
          onNavigate={(newIdx) => setGalleryLightboxIndex(newIdx)}
        />
      )}
    </div>
  );
}
