'use client';

import React, { useState } from 'react';
import { X, Heart, ShieldCheck, Check, Sparkles, Loader2, Copy } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReserveGiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  item: {
    id: string;
    title: string;
    brand?: string;
    price?: number;
    currency?: string;
    image_url?: string;
    color_preference?: string;
    size_preference?: string;
    model_spec?: string;
    scent_or_flavor?: string;
    personal_notes?: string;
  };
  ownerName: string;
}

export default function ReserveGiftModal({
  isOpen,
  onClose,
  onSuccess,
  item,
  ownerName,
}: ReserveGiftModalProps) {
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [personalMessage, setPersonalMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reservedSuccess, setReservedSuccess] = useState<any>(null);
  const [copiedToken, setCopiedToken] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/public/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item_id: item.id,
          guest_name: guestName.trim() || null,
          guest_email: guestEmail.trim() || null,
          personal_message: personalMessage.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to reserve gift. Please try another item.');
      } else {
        setReservedSuccess(data);
        try {
          confetti({
            particleCount: 65,
            spread: 55,
            origin: { y: 0.65 },
            colors: ['#DE6451', '#489B77', '#7E66B8', '#DC7E5A', '#CCA025'],
          });
        } catch {}
        onSuccess();
      }
    } catch (err: any) {
      setError('An error occurred while reserving. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const cancelUrl = typeof window !== 'undefined' && reservedSuccess
    ? `${window.location.origin}/reserve/manage?token=${reservedSuccess.cancellation_token}`
    : '';

  const copyCancelLink = () => {
    navigator.clipboard.writeText(cancelUrl);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2500);
  };

  const safeOwner = ownerName || 'the host';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-ink-950/45 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-8 shadow-soft-xl border border-cream-300 relative my-6 max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-taupe-400 hover:text-ink-900 hover:bg-cream-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {!reservedSuccess ? (
          <div>
            <div className="space-y-1 mb-6 text-center">
              <div className="w-12 h-12 rounded-full bg-peach-100 border border-peach-200 text-coral-500 mx-auto flex items-center justify-center mb-3">
                <Heart className="w-6 h-6 fill-coral-500/20 text-coral-500" />
              </div>
              <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold">
                Gift Reservation
              </span>
              <h3 className="font-serif text-2xl font-bold text-ink-900">I&apos;ll get this gift ♡</h3>
              <p className="text-sm text-taupe-600">
                You&apos;re about to reserve this gift for {safeOwner}.
              </p>
            </div>

            {/* Item summary card - Focus on the gift, not loud price numbers */}
            <div className="flex gap-4 items-center p-3.5 bg-cream-50 rounded-2xl border border-cream-200 mb-6">
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-16 h-16 rounded-xl object-cover border border-cream-300 bg-white shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-cream-200 border border-cream-300 flex items-center justify-center text-taupe-400 text-xs shrink-0">
                  Gift
                </div>
              )}
              <div className="flex-1 min-w-0">
                {item.brand && (
                  <span className="text-[10px] font-semibold tracking-wider uppercase text-coral-500 block truncate">
                    {item.brand}
                  </span>
                )}
                <h4 className="font-serif font-bold text-ink-900 text-sm truncate">{item.title}</h4>
                {(item.color_preference || item.size_preference || item.scent_or_flavor) && (
                  <p className="text-[11px] text-taupe-600 mt-0.5 truncate">
                    {[item.color_preference, item.size_preference, item.scent_or_flavor].filter(Boolean).join(' • ')}
                  </p>
                )}
                {item.personal_notes && (
                  <p className="text-[11px] text-taupe-500 italic mt-0.5 truncate">
                    &quot;{item.personal_notes}&quot;
                  </p>
                )}
              </div>
            </div>

            {error && (
              <div className="p-3 mb-4 text-xs bg-coral-50 border border-coral-200 text-coral-700 rounded-xl">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">
                  Your Name <span className="text-taupe-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Maya or Aunt Claire"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">
                  Your Email <span className="text-taupe-400 font-normal">(optional, for your cancellation link)</span>
                </label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">
                  Personal Secret Note <span className="text-taupe-400 font-normal">(optional)</span>
                </label>
                <textarea
                  rows={2}
                  placeholder={`Write a thoughtful message for ${safeOwner}...`}
                  value={personalMessage}
                  onChange={(e) => setPersonalMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
                />
              </div>

              <div className="p-3 bg-mint-50/80 border border-mint-200/80 rounded-xl flex items-start gap-2.5 text-xs text-taupe-700">
                <ShieldCheck className="w-4 h-4 text-mint-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Surprise protected:</strong> {safeOwner} will see this gift is reserved, but will <em>not</em> see your identity or message until the celebration!
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-full border border-cream-300 text-taupe-700 text-xs font-semibold hover:bg-cream-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Reservation ♡</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Success Screen */
          <div className="text-center space-y-6 py-2">
            <div className="w-16 h-16 rounded-full bg-mint-100 border border-mint-300 text-mint-600 mx-auto flex items-center justify-center">
              <Check className="w-8 h-8 stroke-[2.5]" />
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-2xl font-bold text-ink-900">Thank you! ♡</h3>
              <p className="text-sm font-medium text-ink-900">
                This gift is now reserved by you. Other guests will no longer see it as available.
              </p>
              <p className="text-xs text-taupe-600 max-w-sm mx-auto">
                {safeOwner} will cherish this thoughtful gesture!
              </p>
            </div>

            {/* Cancellation link */}
            <div className="p-4 bg-cream-100 rounded-2xl border border-cream-300 text-left space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-taupe-600 block">
                Your Secret Reservation Link
              </span>
              <p className="text-xs text-taupe-600">
                Changed your mind or need to cancel later? Keep this link:
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={cancelUrl}
                  className="w-full text-xs font-mono bg-white border border-cream-300 rounded-lg px-2.5 py-1.5 outline-none truncate text-ink-900"
                />
                <button
                  type="button"
                  onClick={copyCancelLink}
                  className="px-3 py-1.5 rounded-lg bg-white border border-cream-300 text-xs font-semibold hover:bg-cream-200 transition-colors shrink-0 flex items-center gap-1"
                >
                  {copiedToken ? (
                    <>
                      <Check className="w-3 h-3 text-mint-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" /> Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-full bg-ink-900 hover:bg-ink-950 text-white text-xs font-semibold shadow-soft transition-all"
            >
              Back to Wishlist
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
