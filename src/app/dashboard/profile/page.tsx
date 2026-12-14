'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  User,
  Mail,
  Calendar,
  MapPin,
  Lock,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  Sparkles,
  Camera,
} from 'lucide-react';

export default function ProfileSettingsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setErrorMsg('');
    try {
      const data = new FormData();
      data.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: data });
      const resJson = await res.json();
      if (res.ok && resJson.url) {
        setProfile((prev: any) => ({ ...prev, avatar_url: resJson.url }));
      } else {
        setErrorMsg(resJson.error || 'Failed to upload avatar');
      }
    } catch {
      setErrorMsg('Error uploading avatar');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordErr, setPasswordErr] = useState('');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) {
          window.location.href = '/login';
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.user) setProfile(data.user);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profile.name,
          avatar_url: profile.avatar_url,
          birthday: profile.birthday,
          currency: profile.currency,
          location: profile.location,
          bio: profile.bio,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to update profile');
      } else {
        setSuccessMsg('Profile updated successfully ♡');
        setProfile(data.user);
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setErrorMsg('An error occurred');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSaving(true);
    setPasswordMsg('');
    setPasswordErr('');

    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setPasswordErr(data.error || 'Failed to update password');
      } else {
        setPasswordMsg('Password changed successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setTimeout(() => setPasswordMsg(''), 4000);
      }
    } catch (err) {
      setPasswordErr('An error occurred');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-coral-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div>
          <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold">
            Account & Preferences
          </span>
          <h1 className="font-serif text-3xl font-bold text-ink-950">Profile & Settings</h1>
          <p className="text-sm text-taupe-600">
            Manage your personal profile, preferred currency, and security.
          </p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-cream-300 shadow-delicate space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-cream-200 text-center sm:text-left">
            <div className="relative group shrink-0">
              <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-coral-200 shadow-delicate bg-cream-200">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-taupe-400">
                    <User className="w-10 h-10" />
                  </div>
                )}
              </div>
              <label className="absolute inset-0 rounded-full bg-black/40 text-white flex flex-col items-center justify-center text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                {uploadingAvatar ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Camera className="w-5 h-5 mb-0.5" />
                    <span>Upload</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  disabled={uploadingAvatar}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-bold text-ink-950">{profile?.name}</h2>
              <p className="text-xs text-taupe-500 flex items-center justify-center sm:justify-start gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                <span>{profile?.email}</span>
              </p>
              <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-peach-100 text-coral-600 mt-1">
                Registry Owner
              </span>
            </div>
          </div>

          {successMsg && (
            <div className="p-4 bg-mint-50 border border-mint-200 text-mint-800 rounded-2xl flex items-center gap-2.5 text-xs">
              <CheckCircle2 className="w-4 h-4 text-mint-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 text-xs bg-coral-50 border border-coral-200 text-coral-700 rounded-xl">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">Full Name</label>
                <input
                  type="text"
                  required
                  value={profile?.name || ''}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={profile?.email || ''}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-100 text-sm text-taupe-500 cursor-not-allowed outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">Birthday (Optional)</label>
                <input
                  type="date"
                  value={profile?.birthday || ''}
                  onChange={(e) => setProfile({ ...profile, birthday: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">Preferred Currency</label>
                <select
                  value={profile?.currency || 'USD'}
                  onChange={(e) => setProfile({ ...profile, currency: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
                >
                  <option value="USD">USD ($)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="CAD">CAD ($)</option>
                  <option value="AUD">AUD ($)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">Location (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. San Francisco"
                  value={profile?.location || ''}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Avatar Photo</label>
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <input
                  type="url"
                  placeholder="https://... or upload photo from device"
                  value={profile?.avatar_url || ''}
                  onChange={(e) => setProfile({ ...profile, avatar_url: e.target.value })}
                  className="w-full sm:flex-1 px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
                />
                <label className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white hover:bg-cream-100 text-ink-900 border border-cream-300 text-xs font-semibold cursor-pointer shadow-delicate flex items-center justify-center gap-1.5 transition-colors shrink-0">
                  {uploadingAvatar ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-coral-500" />
                  ) : (
                    <Camera className="w-3.5 h-3.5 text-coral-500" />
                  )}
                  <span>{uploadingAvatar ? 'Uploading...' : 'Upload Avatar'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={uploadingAvatar}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Bio / About You</label>
              <textarea
                rows={3}
                value={profile?.bio || ''}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#B03362] via-[#C2425A] to-[#8E224B] hover:from-[#8E224B] hover:to-[#B03362] text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg flex items-center gap-1.5 transition-all"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Profile Changes</span>
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-cream-300 shadow-delicate space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-coral-500" />
            <h3 className="font-serif text-xl font-bold text-ink-950">Security & Password</h3>
          </div>

          {passwordMsg && (
            <div className="p-3 bg-mint-50 border border-mint-200 text-mint-800 rounded-xl text-xs">
              {passwordMsg}
            </div>
          )}

          {passwordErr && (
            <div className="p-3 bg-coral-50 border border-coral-200 text-coral-700 rounded-xl text-xs">
              {passwordErr}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={passwordSaving}
              className="px-6 py-2.5 rounded-full bg-ink-900 hover:bg-ink-950 text-white text-xs font-semibold shadow-delicate flex items-center gap-1.5"
            >
              {passwordSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Change Password</span>
            </button>
          </form>
        </div>

        {/* Log out section */}
        <div className="bg-cream-200/50 rounded-3xl p-6 border border-cream-300 flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-sm text-ink-900">Sign Out</h4>
            <p className="text-xs text-taupe-600">Securely sign out of this device.</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-5 py-2.5 rounded-full border border-coral-200 bg-white text-coral-600 hover:bg-coral-50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log out</span>
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
}
