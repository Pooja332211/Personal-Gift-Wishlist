'use client';

import React, { useState } from 'react';
import { X, Copy, Check, MessageCircle, QrCode, Mail, UserPlus, Users, Trash2, Lock, ShieldCheck } from 'lucide-react';
import { FlowerIcon } from '@/components/FloralDecorations';

interface Contributor {
  id: string;
  name?: string;
  email?: string;
  role: string;
  status: string;
}

interface ShareAlbumModalProps {
  albumId: string;
  albumTitle: string;
  shareToken: string;
  privacy: string;
  isOpen: boolean;
  onClose: () => void;
  contributors?: Contributor[];
  isOwner?: boolean;
  onRefreshContributors?: () => void;
}

export default function ShareAlbumModal({
  albumId,
  albumTitle,
  shareToken,
  privacy,
  isOpen,
  onClose,
  contributors = [],
  isOwner = false,
  onRefreshContributors,
}: ShareAlbumModalProps) {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'contributor' | 'viewer'>('contributor');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  if (!isOpen) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const shareUrl = `${origin}/memories/share/${shareToken}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback
    }
  };

  const handleWhatsAppShare = () => {
    const text = `Hi! I created a shared family album for "${albumTitle}" on Giftwish. 🌸\n\nTap this link to view our family photos and add your own:\n${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() && !name.trim()) return;

    setIsSubmitting(true);
    setStatusMessage('');

    try {
      const res = await fetch(`/api/memories/albums/${albumId}/contributors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          name: name.trim() || 'Invited Family Member',
          role,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to invite contributor');
      }

      setStatusMessage('Invitation created successfully! ♡');
      setEmail('');
      setName('');
      onRefreshContributors?.();
    } catch (err: any) {
      setStatusMessage(err.message || 'Could not send invitation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveContributor = async (contribId: string) => {
    try {
      const res = await fetch(`/api/memories/albums/${albumId}/contributors/${contribId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        onRefreshContributors?.();
      }
    } catch (err) {
      console.error('Error removing contributor:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-xl bg-floral-ivory rounded-3xl border border-floral-petal/80 shadow-soft-xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-floral-petal/60 via-floral-ivory to-floral-petal/40 border-b border-floral-petal/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center border border-floral-rose/30">
              <FlowerIcon className="w-5 h-5 text-floral-dusty" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-floral-text">
                Share Family Album 🌸
              </h2>
              <p className="text-xs text-floral-dusty font-medium truncate max-w-xs">
                {albumTitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 rounded-full text-floral-text/60 hover:text-floral-text hover:bg-floral-petal transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Privacy Notice */}
          <div className="p-4 rounded-2xl bg-white border border-floral-rose/30 flex items-start gap-3 shadow-delicate">
            <ShieldCheck className="w-5 h-5 text-floral-botanical flex-shrink-0 mt-0.5" />
            <div className="text-xs text-floral-text/80 space-y-1">
              <p className="font-bold text-floral-text">
                Safe Family Sharing
              </p>
              <p>
                Anyone who opens the family link can view the album and contribute their own photos. Contributors can only delete their own uploads.
              </p>
            </div>
          </div>

          {/* Quick Actions: WhatsApp & Copy Link */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-floral-text">
              Share directly with family & friends
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="w-full py-3 px-4 rounded-2xl bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-sm shadow-delicate transition-all flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Share on WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => setShowQr(!showQr)}
                className="w-full py-3 px-4 rounded-2xl bg-floral-petal hover:bg-floral-rose/30 text-floral-text font-bold text-sm border border-floral-rose/30 shadow-delicate transition-all flex items-center justify-center gap-2"
              >
                <QrCode className="w-5 h-5 text-floral-berry" />
                <span>{showQr ? 'Hide QR Code' : 'Show Camera QR Code'}</span>
              </button>
            </div>

            {/* QR Code Container */}
            {showQr && (
              <div className="p-5 rounded-2xl bg-white border border-floral-rose/40 text-center space-y-3 animate-fade-in shadow-delicate">
                <p className="text-xs text-floral-text font-semibold">
                  Family members can scan this with their phone camera to open the album:
                </p>
                <div className="flex justify-center">
                  <img
                    src={`/api/qr?text=${encodeURIComponent(shareUrl)}`}
                    alt="Album QR Code"
                    className="w-48 h-48 rounded-xl border border-floral-petal shadow-md p-2 bg-white"
                  />
                </div>
              </div>
            )}

            {/* Link Copy Input */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 px-4 py-3 rounded-2xl border border-floral-rose/40 bg-white text-xs font-mono text-floral-text truncate shadow-delicate"
              />
              <button
                type="button"
                onClick={copyLink}
                className="px-5 py-3 rounded-2xl bg-floral-berry hover:bg-floral-dusty text-white font-bold text-sm shadow-delicate transition-all flex items-center gap-1.5 flex-shrink-0"
              >
                {copied ? <Check className="w-4 h-4 text-floral-butter" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied! ♡' : 'Copy Link'}</span>
              </button>
            </div>
          </div>

          {/* Individual Email Invites (for owner) */}
          {isOwner && (
            <div className="space-y-4 pt-4 border-t border-floral-petal/80">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-floral-berry" />
                <h3 className="font-serif font-bold text-base text-floral-text">
                  Invite by Name or Email
                </h3>
              </div>

              <form onSubmit={handleInviteSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Name (e.g. Aunt Meena)"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="px-4 py-2.5 rounded-xl border border-floral-rose/30 bg-white text-sm text-floral-text placeholder:text-floral-text/40 focus:outline-none focus:ring-1 focus:ring-floral-berry shadow-delicate"
                  />
                  <input
                    type="email"
                    placeholder="Email address (optional)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="px-4 py-2.5 rounded-xl border border-floral-rose/30 bg-white text-sm text-floral-text placeholder:text-floral-text/40 focus:outline-none focus:ring-1 focus:ring-floral-berry shadow-delicate"
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-floral-text">
                    <span>Role:</span>
                    <button
                      type="button"
                      onClick={() => setRole('contributor')}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                        role === 'contributor'
                          ? 'bg-floral-berry text-white'
                          : 'bg-floral-petal text-floral-text/70'
                      }`}
                    >
                      Can Upload (Contributor)
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('viewer')}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                        role === 'viewer'
                          ? 'bg-floral-berry text-white'
                          : 'bg-floral-petal text-floral-text/70'
                      }`}
                    >
                      View Only (Viewer)
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || (!name.trim() && !email.trim())}
                    className="px-5 py-2.5 rounded-full bg-floral-berry text-white text-xs font-bold shadow-delicate hover:bg-floral-dusty transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? 'Adding...' : 'Add Member'}
                  </button>
                </div>

                {statusMessage && (
                  <p className="text-xs font-semibold text-floral-berry mt-1">{statusMessage}</p>
                )}
              </form>
            </div>
          )}

          {/* Contributors List */}
          {contributors.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-floral-petal/80">
              <div className="flex items-center gap-2 text-sm font-bold text-floral-text">
                <Users className="w-4 h-4 text-floral-dusty" />
                <span>Family & Contributors ({contributors.length})</span>
              </div>

              <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                {contributors.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-2xl bg-white border border-floral-rose/20 flex items-center justify-between text-xs shadow-delicate"
                  >
                    <div>
                      <p className="font-bold text-floral-text">{c.name || c.email}</p>
                      <p className="text-floral-dusty capitalize">{c.role} {c.email ? `• ${c.email}` : ''}</p>
                    </div>

                    {isOwner && c.role !== 'owner' && (
                      <button
                        onClick={() => handleRemoveContributor(c.id)}
                        className="p-1.5 rounded-full hover:bg-red-50 text-floral-text/50 hover:text-red-600 transition-colors"
                        title="Remove member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-floral-petal/30 border-t border-floral-petal/80 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-floral-ivory border border-floral-rose/40 text-floral-text font-bold text-sm hover:bg-floral-petal transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
