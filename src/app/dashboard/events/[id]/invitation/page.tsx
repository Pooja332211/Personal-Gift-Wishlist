'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Sparkles,
  Save,
  Eye,
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  Image as ImageIcon,
  Camera,
  Video,
  Plus,
  Trash2,
  Users,
  Share2,
  Globe,
  Palette,
  Type,
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Smartphone,
  Monitor,
} from 'lucide-react';
import ElderBreadcrumb from '@/components/ElderBreadcrumb';
import { FlowerIcon, BotanicalSprig } from '@/components/FloralDecorations';
import { INVITATION_TEMPLATES, PALETTES } from '@/lib/invitationTemplates';

export default function InvitationBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'style' | 'words' | 'story' | 'gallery' | 'details' | 'visibility'>('style');
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  // Event & Invitation State
  const [event, setEvent] = useState<any>(null);
  const [templateId, setTemplateId] = useState('floral_romantic');
  const [themePalette, setThemePalette] = useState('floral_blush');
  const [fontStyle, setFontStyle] = useState('serif_editorial');
  const [celebratedName, setCelebratedName] = useState('');
  const [headline, setHeadline] = useState('');
  const [invitationMessage, setInvitationMessage] = useState('');
  const [coverPhoto, setCoverPhoto] = useState('');
  const [coverVideoUrl, setCoverVideoUrl] = useState('');

  // Toggles
  const [showStory, setShowStory] = useState(true);
  const [showGallery, setShowGallery] = useState(true);
  const [showVideo, setShowVideo] = useState(false);
  const [showDetails, setShowDetails] = useState(true);
  const [showRsvp, setShowRsvp] = useState(true);
  const [showWishlist, setShowWishlist] = useState(true);
  const [showMemories, setShowMemories] = useState(true);

  // Video
  const [videoTitle, setVideoTitle] = useState('Celebration Video');
  const [videoUrl, setVideoUrl] = useState('');

  // Details
  const [venueName, setVenueName] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [dressCode, setDressCode] = useState('Festive Floral / Smart Casual ♡');
  const [parkingInfo, setParkingInfo] = useState('Complimentary on-site guest parking available.');
  const [specialInstructions, setSpecialInstructions] = useState('Kindly let us know of any dietary allergies in your RSVP.');
  const [contactInfo, setContactInfo] = useState('');
  const [rsvpDeadline, setRsvpDeadline] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  // Schedule array
  const [schedule, setSchedule] = useState<{ time: string; title: string; description?: string }[]>([]);

  // Stories array
  const [stories, setStories] = useState<any[]>([]);

  // Photos array
  const [photos, setPhotos] = useState<any[]>([]);

  // RSVP stats
  const [rsvpStats, setRsvpStats] = useState({ totalResponses: 0, totalAttending: 0, totalDeclined: 0 });

  const fetchInvitation = async () => {
    try {
      const res = await fetch(`/api/events/${eventId}/invitation`);
      if (!res.ok) throw new Error('Failed to load invitation');
      const data = await res.json();

      setEvent(data.event);
      const inv = data.invitation;
      if (inv) {
        setTemplateId(inv.template_id || 'floral_romantic');
        setThemePalette(inv.theme_palette || 'floral_blush');
        setFontStyle(inv.font_style || 'serif_editorial');
        setCelebratedName(inv.celebrated_name || '');
        setHeadline(inv.headline || '');
        setInvitationMessage(inv.invitation_message || '');
        setCoverPhoto(inv.cover_photo || '');
        setCoverVideoUrl(inv.cover_video_url || '');

        setShowStory(Boolean(inv.show_story));
        setShowGallery(Boolean(inv.show_gallery));
        setShowVideo(Boolean(inv.show_video));
        setShowDetails(Boolean(inv.show_details));
        setShowRsvp(Boolean(inv.show_rsvp));
        setShowWishlist(Boolean(inv.show_wishlist));
        setShowMemories(Boolean(inv.show_memories));

        setVideoTitle(inv.video_title || 'Celebration Video');
        setVideoUrl(inv.video_url || '');
        setVenueName(inv.venue_name || '');
        setVenueAddress(inv.venue_address || '');
        setDressCode(inv.dress_code || '');
        setParkingInfo(inv.parking_info || '');
        setSpecialInstructions(inv.special_instructions || '');
        setContactInfo(inv.contact_info || '');
        setRsvpDeadline(inv.rsvp_deadline || '');
        setIsPublished(Boolean(inv.is_published));

        if (inv.schedule_json) {
          try {
            setSchedule(JSON.parse(inv.schedule_json));
          } catch {
            setSchedule([]);
          }
        }
      }

      setStories(data.stories || []);
      setPhotos(data.photos || []);
      if (data.rsvpStats) setRsvpStats(data.rsvpStats);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Error loading invitation configuration.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (eventId) fetchInvitation();
  }, [eventId]);

  const handleSave = async () => {
    setSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const res = await fetch(`/api/events/${eventId}/invitation`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_id: templateId,
          celebrated_name: celebratedName.trim(),
          headline: headline.trim(),
          invitation_message: invitationMessage.trim(),
          cover_photo: coverPhoto,
          cover_video_url: coverVideoUrl || null,
          theme_palette: themePalette,
          font_style: fontStyle,
          show_story: showStory ? 1 : 0,
          show_gallery: showGallery ? 1 : 0,
          show_video: showVideo ? 1 : 0,
          show_details: showDetails ? 1 : 0,
          show_rsvp: showRsvp ? 1 : 0,
          show_wishlist: showWishlist ? 1 : 0,
          show_memories: showMemories ? 1 : 0,
          video_title: videoTitle.trim(),
          video_url: videoUrl.trim() || null,
          venue_name: venueName.trim() || null,
          venue_address: venueAddress.trim() || null,
          dress_code: dressCode.trim() || null,
          schedule_json: JSON.stringify(schedule),
          parking_info: parkingInfo.trim() || null,
          special_instructions: specialInstructions.trim() || null,
          contact_info: contactInfo.trim() || null,
          rsvp_deadline: rsvpDeadline || null,
          is_published: isPublished ? 1 : 0,
          stories,
          photos,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to save changes');
      }

      setSuccessMessage('Invitation saved & updated successfully! ♡');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error saving invitation.');
    } finally {
      setSaving(false);
    }
  };

  // Story milestone helpers
  const addStoryMilestone = () => {
    setStories((prev) => [
      ...prev,
      {
        year_or_date: 'New Chapter',
        title: 'Special Milestone',
        description: 'Describe this memorable moment...',
        photo_url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80',
      },
    ]);
  };

  const updateStory = (index: number, field: string, val: string) => {
    setStories((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const removeStory = (index: number) => {
    setStories((prev) => prev.filter((_, i) => i !== index));
  };

  // Gallery photo helpers
  const addGalleryPhoto = () => {
    setPhotos((prev) => [
      ...prev,
      {
        photo_url: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80',
        caption: 'Wonderful family memory ♡',
      },
    ]);
  };

  const updatePhoto = (index: number, field: string, val: string) => {
    setPhotos((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  // Schedule helpers
  const addScheduleItem = () => {
    setSchedule((prev) => [
      ...prev,
      { time: '4:00 PM', title: 'New Schedule Moment', description: 'Details about this event time...' },
    ]);
  };

  const updateScheduleItem = (index: number, field: string, val: string) => {
    setSchedule((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const removeScheduleItem = (index: number) => {
    setSchedule((prev) => prev.filter((_, i) => i !== index));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-floral-ivory text-floral-text flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <FlowerIcon className="w-8 h-8 text-floral-dusty animate-spin" />
          <p className="font-serif text-lg font-bold">Opening Celebration Invitation Studio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-floral-ivory text-floral-text pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        <ElderBreadcrumb
          items={[
            { label: 'Celebrations', href: '/dashboard/events' },
            { label: event?.title || 'Celebration', href: `/dashboard/events/${eventId}/wishlist` },
            { label: 'Invitation & Story Studio 💌' },
          ]}
          backHref={`/dashboard/events/${eventId}/wishlist`}
          backLabel="Back to Celebration"
        />

        {/* Top Header Card */}
        <div className="rounded-3xl bg-white border border-floral-rose/30 p-6 sm:p-8 shadow-delicate mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-floral-petal text-floral-berry text-xs font-bold shadow-delicate">
              <FlowerIcon className="w-3.5 h-3.5 text-floral-dusty" />
              <span>Digital Invitation Website & Story Studio ✿</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-floral-text">
              Personalized Invitation & Story Page
            </h1>
            <p className="text-xs sm:text-sm text-floral-text/75">
              Customize what guests see when they open your invitation: your story, milestones, gallery, schedule, RSVP & wishlist.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/dashboard/events/${eventId}/rsvps`}
              className="px-4 py-2.5 rounded-full bg-floral-petal hover:bg-floral-rose/30 text-floral-berry font-bold text-xs shadow-delicate transition-all flex items-center gap-1.5"
            >
              <Users className="w-4 h-4" />
              <span>View RSVPs ({rsvpStats.totalAttending} attending)</span>
            </Link>

            {event?.slug && (
              <a
                href={`/i/${event.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-full bg-white hover:bg-floral-petal border border-floral-rose/30 text-floral-text font-bold text-xs shadow-delicate transition-all flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4 text-floral-dusty" />
                <span>View Live Invitation</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry text-white font-bold text-sm shadow-soft hover:shadow-soft-lg transition-all flex items-center gap-1.5"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{saving ? 'Saving...' : 'Save & Publish ♡'}</span>
            </button>
          </div>
        </div>

        {successMessage && (
          <div className="p-4 rounded-2xl bg-floral-sage/60 border border-floral-botanical/40 text-floral-text text-sm font-semibold mb-6 flex items-center gap-2 animate-fade-in shadow-delicate">
            <CheckCircle2 className="w-5 h-5 text-floral-botanical" />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold mb-6 shadow-delicate">
            {errorMessage}
          </div>
        )}

        {/* Tab Navigation (Elder-Friendly) */}
        <div className="flex flex-wrap items-center gap-2 mb-6 pb-2 border-b border-floral-petal">
          {[
            { id: 'style', label: '1. Style & Theme 🎨' },
            { id: 'words', label: '2. Words & Message 💌' },
            { id: 'story', label: '3. Story & Milestones 📖' },
            { id: 'gallery', label: '4. Photos & Video 📸' },
            { id: 'details', label: '5. Venue & Schedule 📍' },
            { id: 'visibility', label: '6. Guest Controls ⚙️' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-floral-berry text-white shadow-soft'
                  : 'bg-white text-floral-text/75 hover:bg-floral-petal border border-floral-rose/20'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Style & Theme */}
        {activeTab === 'style' && (
          <div className="rounded-3xl bg-white border border-floral-rose/30 p-6 sm:p-8 space-y-8 shadow-delicate">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-bold text-floral-text">
                Choose Invitation Style & Atmosphere
              </h2>
              <p className="text-xs text-floral-dusty">
                Select a ready-made template and color palette tailored to your celebration.
              </p>
            </div>

            {/* Ready-made Template Presets */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-floral-text">
                Celebration Templates
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.values(INVITATION_TEMPLATES).map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={`rounded-2xl overflow-hidden border-2 text-left transition-all flex flex-col justify-between ${
                      templateId === tpl.id
                        ? 'border-floral-berry ring-2 ring-floral-berry/40 shadow-soft scale-[1.01]'
                        : 'border-floral-rose/20 bg-white hover:border-floral-rose/40'
                    }`}
                  >
                    <div className="aspect-[16/10] bg-taupe-100 overflow-hidden relative">
                      <img src={tpl.previewImage} alt={tpl.name} className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-bold text-floral-berry">
                        {tpl.category}
                      </div>
                    </div>

                    <div className="p-3.5 space-y-1">
                      <p className="font-serif font-bold text-sm text-floral-text">{tpl.name}</p>
                      <p className="text-[11px] text-floral-dusty line-clamp-2 leading-relaxed">{tpl.tagline}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Color Palette */}
            <div className="space-y-3 pt-4 border-t border-floral-petal">
              <label className="block text-sm font-bold text-floral-text">
                Color Palette Accent
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {PALETTES.map((pal) => (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => setThemePalette(pal.id)}
                    className={`p-3 rounded-2xl border text-center transition-all space-y-2 ${
                      themePalette === pal.id
                        ? 'border-floral-berry bg-floral-petal/50 shadow-delicate'
                        : 'border-floral-rose/20 bg-white hover:bg-floral-petal/20'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="w-5 h-5 rounded-full border shadow-sm" style={{ backgroundColor: pal.primary }} />
                      <span className="w-5 h-5 rounded-full border shadow-sm" style={{ backgroundColor: pal.secondary }} />
                    </div>
                    <p className="text-xs font-bold text-floral-text leading-tight">{pal.name}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Words & Message */}
        {activeTab === 'words' && (
          <div className="rounded-3xl bg-white border border-floral-rose/30 p-6 sm:p-8 space-y-6 shadow-delicate">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-bold text-floral-text">
                Invitation Words & Welcome Note
              </h2>
              <p className="text-xs text-floral-dusty">
                Who is being celebrated, the main headline, and the personal note for your guests.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-floral-text">
                  Person(s) Being Celebrated
                </label>
                <input
                  type="text"
                  placeholder="e.g. Baby Maya, Elena & Leo, Grandma Sarah..."
                  value={celebratedName}
                  onChange={(e) => setCelebratedName(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-floral-text text-sm font-medium focus:outline-none focus:ring-2 focus:ring-floral-berry shadow-delicate"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-floral-text">
                  Main Invitation Headline
                </label>
                <input
                  type="text"
                  placeholder="e.g. One year of little smiles, big love and countless memories. Join us!"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-floral-text text-sm font-medium focus:outline-none focus:ring-2 focus:ring-floral-berry shadow-delicate"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-floral-text">
                  Personal Invitation Message / Host Letter
                </label>
                <textarea
                  rows={4}
                  placeholder="Write a personal note from the heart welcoming friends and family..."
                  value={invitationMessage}
                  onChange={(e) => setInvitationMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-floral-text text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-floral-berry shadow-delicate"
                />
              </div>

              <div className="space-y-1.5 pt-2">
                <label className="block text-sm font-bold text-floral-text">
                  Cover Photo URL
                </label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={coverPhoto}
                  onChange={(e) => setCoverPhoto(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-floral-text text-sm font-mono focus:outline-none focus:ring-2 focus:ring-floral-berry shadow-delicate"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Story & Milestones */}
        {activeTab === 'story' && (
          <div className="rounded-3xl bg-white border border-floral-rose/30 p-6 sm:p-8 space-y-6 shadow-delicate">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl font-bold text-floral-text">
                  Personal Story Timeline
                </h2>
                <p className="text-xs text-floral-dusty">
                  Add milestones to share a timeline of your journey (e.g. Baby's first steps, How we met, Travels).
                </p>
              </div>

              <button
                type="button"
                onClick={addStoryMilestone}
                className="px-5 py-2.5 rounded-full bg-floral-berry text-white text-xs font-bold shadow-delicate hover:bg-floral-dusty transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Milestone</span>
              </button>
            </div>

            {stories.length === 0 ? (
              <div className="p-8 rounded-2xl bg-floral-petal/30 border border-dashed border-floral-rose/30 text-center space-y-3">
                <p className="font-serif text-base font-bold text-floral-text">No milestones added yet</p>
                <p className="text-xs text-floral-dusty">Click "Add Milestone" to share the story leading up to this special day.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {stories.map((st, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-floral-ivory border border-floral-rose/30 space-y-3 shadow-delicate relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-floral-berry bg-floral-petal px-2.5 py-0.5 rounded-full">
                        Milestone #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeStory(idx)}
                        className="p-1.5 text-floral-text/50 hover:text-red-600 transition-colors"
                        title="Delete milestone"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Year or Date (e.g. Month 6, 2018, First Steps)"
                        value={st.year_or_date}
                        onChange={(e) => updateStory(idx, 'year_or_date', e.target.value)}
                        className="px-3.5 py-2 rounded-xl border border-floral-rose/30 bg-white text-xs font-bold text-floral-text"
                      />
                      <input
                        type="text"
                        placeholder="Milestone Title"
                        value={st.title}
                        onChange={(e) => updateStory(idx, 'title', e.target.value)}
                        className="px-3.5 py-2 rounded-xl border border-floral-rose/30 bg-white text-xs font-bold text-floral-text"
                      />
                    </div>

                    <textarea
                      rows={2}
                      placeholder="Short story / memory description..."
                      value={st.description || ''}
                      onChange={(e) => updateStory(idx, 'description', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-floral-rose/30 bg-white text-xs text-floral-text"
                    />

                    <input
                      type="text"
                      placeholder="Photo URL for this milestone (optional)"
                      value={st.photo_url || ''}
                      onChange={(e) => updateStory(idx, 'photo_url', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-floral-rose/30 bg-white text-xs font-mono text-floral-text/80"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Photos & Video */}
        {activeTab === 'gallery' && (
          <div className="rounded-3xl bg-white border border-floral-rose/30 p-6 sm:p-8 space-y-6 shadow-delicate">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl font-bold text-floral-text">
                  Photo Gallery & Featured Video
                </h2>
                <p className="text-xs text-floral-dusty">
                  Curate the photos guests can explore and optionally feature a montage video.
                </p>
              </div>

              <button
                type="button"
                onClick={addGalleryPhoto}
                className="px-5 py-2.5 rounded-full bg-floral-berry text-white text-xs font-bold shadow-delicate hover:bg-floral-dusty transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Photo</span>
              </button>
            </div>

            {/* Gallery list */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {photos.map((ph, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-floral-ivory border border-floral-rose/30 space-y-3 shadow-delicate flex gap-3 items-start"
                >
                  <img
                    src={ph.photo_url}
                    alt="preview"
                    className="w-20 h-20 rounded-xl object-cover flex-shrink-0 bg-taupe-100"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      placeholder="Photo URL"
                      value={ph.photo_url}
                      onChange={(e) => updatePhoto(idx, 'photo_url', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-floral-rose/30 bg-white text-xs font-mono"
                    />
                    <input
                      type="text"
                      placeholder="Caption (optional)"
                      value={ph.caption || ''}
                      onChange={(e) => updatePhoto(idx, 'caption', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-floral-rose/30 bg-white text-xs font-medium"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removePhoto(idx)}
                    className="p-1 text-floral-text/40 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Video section */}
            <div className="pt-6 border-t border-floral-petal space-y-3">
              <label className="block text-sm font-bold text-floral-text">
                Featured Video (Optional)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Video Title (e.g. First Year Highlights)"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  className="px-4 py-2.5 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-xs font-medium"
                />
                <input
                  type="text"
                  placeholder="Video URL (YouTube embed or direct mp4)"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="px-4 py-2.5 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-xs font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Venue & Schedule */}
        {activeTab === 'details' && (
          <div className="rounded-3xl bg-white border border-floral-rose/30 p-6 sm:p-8 space-y-6 shadow-delicate">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-bold text-floral-text">
                Venue, Schedule & Guest Guidance
              </h2>
              <p className="text-xs text-floral-dusty">
                Practical information for your guests on celebration day.
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-floral-text">Venue Name</label>
                  <input
                    type="text"
                    placeholder="e.g. The Glasshouse Conservatory"
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-sm font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-floral-text">Venue Address</label>
                  <input
                    type="text"
                    placeholder="e.g. 124 Blossom Lane, New York"
                    value={venueAddress}
                    onChange={(e) => setVenueAddress(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-floral-text">Dress Code</label>
                  <input
                    type="text"
                    placeholder="e.g. Floral Pastels / Festive Casual ♡"
                    value={dressCode}
                    onChange={(e) => setDressCode(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-sm font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-floral-text">Parking Information</label>
                  <input
                    type="text"
                    placeholder="e.g. Free guest parking on-site"
                    value={parkingInfo}
                    onChange={(e) => setParkingInfo(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-sm font-medium"
                  />
                </div>
              </div>

              {/* Day Schedule Array */}
              <div className="pt-4 border-t border-floral-petal space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-bold text-floral-text">Day Schedule Moments</label>
                  <button
                    type="button"
                    onClick={addScheduleItem}
                    className="text-xs font-bold text-floral-berry hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Time Slot</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {schedule.map((sch, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 rounded-2xl bg-floral-ivory border border-floral-rose/20">
                      <input
                        type="text"
                        placeholder="Time (4:00 PM)"
                        value={sch.time}
                        onChange={(e) => updateScheduleItem(idx, 'time', e.target.value)}
                        className="w-28 px-3 py-1.5 rounded-xl border border-floral-rose/30 bg-white text-xs font-mono font-bold"
                      />
                      <input
                        type="text"
                        placeholder="Title (Ceremony)"
                        value={sch.title}
                        onChange={(e) => updateScheduleItem(idx, 'title', e.target.value)}
                        className="flex-1 px-3 py-1.5 rounded-xl border border-floral-rose/30 bg-white text-xs font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => removeScheduleItem(idx)}
                        className="p-1 text-floral-text/40 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 6: Guest Controls & Visibility */}
        {activeTab === 'visibility' && (
          <div className="rounded-3xl bg-white border border-floral-rose/30 p-6 sm:p-8 space-y-6 shadow-delicate">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-bold text-floral-text">
                Choose What Guests Can See
              </h2>
              <p className="text-xs text-floral-dusty">
                Enable or disable sections with one click. Keep your invitation as simple or detailed as you like.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { label: 'Personal Story & Milestones', checked: showStory, setter: setShowStory },
                { label: 'Photo Gallery of Memories', checked: showGallery, setter: setShowGallery },
                { label: 'Featured Celebration Video', checked: showVideo, setter: setShowVideo },
                { label: 'Event Details & Schedule', checked: showDetails, setter: setShowDetails },
                { label: 'RSVP Submission Form', checked: showRsvp, setter: setShowRsvp },
                { label: 'Embedded Gift Wishlist', checked: showWishlist, setter: setShowWishlist },
                { label: 'Link to Shared Memory Album', checked: showMemories, setter: setShowMemories },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 rounded-2xl bg-floral-ivory border border-floral-rose/20"
                >
                  <span className="text-sm font-bold text-floral-text">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={(e) => item.setter(e.target.checked)}
                    className="w-5 h-5 rounded text-floral-berry focus:ring-floral-berry accent-floral-berry cursor-pointer"
                  />
                </div>
              ))}
            </div>

            {/* RSVP Deadline */}
            <div className="pt-4 border-t border-floral-petal space-y-1.5">
              <label className="block text-sm font-bold text-floral-text">RSVP Deadline Date</label>
              <input
                type="date"
                value={rsvpDeadline}
                onChange={(e) => setRsvpDeadline(e.target.value)}
                className="w-full sm:w-64 px-4 py-2.5 rounded-2xl border border-floral-rose/30 bg-floral-ivory text-sm font-medium"
              />
            </div>
          </div>
        )}

        {/* Bottom Save Bar */}
        <div className="mt-8 pt-6 border-t border-floral-petal flex items-center justify-end gap-3">
          <Link
            href={`/dashboard/events/${eventId}/wishlist`}
            className="px-6 py-3 rounded-full text-floral-text/75 hover:bg-floral-petal font-bold text-sm transition-colors"
          >
            Cancel
          </Link>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-8 py-3.5 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry text-white font-bold text-base shadow-soft hover:shadow-soft-lg transition-all flex items-center gap-2"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            <span>Save & Publish Invitation ♡</span>
          </button>
        </div>
      </div>
    </div>
  );
}
