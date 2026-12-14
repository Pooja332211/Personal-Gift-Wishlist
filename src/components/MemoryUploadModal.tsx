'use client';

import React, { useState, useRef } from 'react';
import { X, Upload, Camera, Image as ImageIcon, Video, AlertCircle, CheckCircle2, Loader2, Trash2 } from 'lucide-react';
import { FlowerIcon } from '@/components/FloralDecorations';

interface MemoryUploadModalProps {
  albumId: string;
  albumTitle: string;
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: () => void;
  shareToken?: string;
  defaultContributorName?: string;
}

interface SelectedFile {
  file: File;
  previewUrl: string;
  isVideo: boolean;
  caption: string;
}

export default function MemoryUploadModal({
  albumId,
  albumTitle,
  isOpen,
  onClose,
  onUploadSuccess,
  shareToken,
  defaultContributorName = '',
}: MemoryUploadModalProps) {
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [contributorName, setContributorName] = useState(defaultContributorName);
  const [contributorEmail, setContributorEmail] = useState('');
  const [generalCaption, setGeneralCaption] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFiles = (files: FileList | File[]) => {
    setErrorMessage('');
    const newItems: SelectedFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isVideo = file.type.startsWith('video/') || Boolean(file.name.match(/\.(mp4|webm|mov)$/i));
      const isPhoto = file.type.startsWith('image/') || Boolean(file.name.match(/\.(jpg|jpeg|png|webp|gif|heic)$/i));

      if (!isPhoto && !isVideo) {
        setErrorMessage(`"${file.name}" is not a recognized photo or video.`);
        continue;
      }

      const maxSize = isVideo ? 50 * 1024 * 1024 : 15 * 1024 * 1024;
      if (file.size > maxSize) {
        setErrorMessage(`"${file.name}" is too large (max ${isVideo ? '50MB' : '15MB'}).`);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);
      newItems.push({
        file,
        previewUrl,
        isVideo,
        caption: '',
      });
    }

    setSelectedFiles((prev) => [...prev, ...newItems]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => {
      const updated = [...prev];
      if (updated[index]?.previewUrl) {
        URL.revokeObjectURL(updated[index].previewUrl);
      }
      updated.splice(index, 1);
      return updated;
    });
  };

  const updateFileCaption = (index: number, text: string) => {
    setSelectedFiles((prev) => {
      const updated = [...prev];
      if (updated[index]) {
        updated[index].caption = text;
      }
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      setErrorMessage('Please choose at least one photo or video to upload.');
      return;
    }

    if (!contributorName.trim()) {
      setErrorMessage('Please enter your name so family members know who shared these memories.');
      return;
    }

    setIsUploading(true);
    setErrorMessage('');
    setUploadProgress({ current: 0, total: selectedFiles.length });

    try {
      const formData = new FormData();
      formData.append('contributor_name', contributorName.trim());
      if (contributorEmail.trim()) {
        formData.append('contributor_email', contributorEmail.trim());
      }
      if (generalCaption.trim()) {
        formData.append('caption', generalCaption.trim());
      }

      const captionsMap: { [filename: string]: string } = {};
      selectedFiles.forEach((item, idx) => {
        formData.append('files', item.file);
        if (item.caption.trim()) {
          captionsMap[item.file.name] = item.caption.trim();
          captionsMap[String(idx)] = item.caption.trim();
        }
      });
      formData.append('captions', JSON.stringify(captionsMap));

      // Build upload URL
      let uploadUrl = `/api/memories/albums/${albumId}/upload`;
      if (shareToken) {
        uploadUrl += `?share_token=${encodeURIComponent(shareToken)}`;
      }

      const res = await fetch(uploadUrl, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload memories. Please try again.');
      }

      setSuccessMessage(data.message || 'Your memories have been added! ♡');
      setUploadProgress({ current: selectedFiles.length, total: selectedFiles.length });

      setTimeout(() => {
        onUploadSuccess();
        onClose();
      }, 1500);
    } catch (err: any) {
      console.error('Upload error:', err);
      setErrorMessage(err.message || 'Something went wrong during upload. Your files are still selected.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-floral-ivory rounded-3xl border border-floral-petal/80 shadow-soft-xl overflow-hidden my-8">
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-floral-petal/50 via-floral-ivory to-floral-petal/30 border-b border-floral-petal/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-floral-rose/20 text-floral-berry flex items-center justify-center">
              <FlowerIcon className="w-5 h-5 text-floral-berry" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-floral-text">
                Add Photos & Videos 📸
              </h2>
              <p className="text-xs text-floral-dusty">
                Adding to <span className="font-semibold text-floral-text">{albumTitle}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isUploading}
            className="p-2.5 rounded-full text-floral-text/60 hover:text-floral-text hover:bg-floral-petal transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {errorMessage && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3 animate-fade-in">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Upload notice</p>
                <p>{errorMessage}</p>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="p-4 rounded-2xl bg-floral-sage/50 border border-floral-botanical/40 text-floral-text text-sm flex items-center gap-3 animate-fade-in">
              <CheckCircle2 className="w-5 h-5 text-floral-botanical flex-shrink-0" />
              <p className="font-semibold">{successMessage}</p>
            </div>
          )}

          {/* Contributor Name (Elder-friendly, high contrast) */}
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-floral-text">
              Your Name <span className="text-floral-berry">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Aunt Meena, Uncle Rajesh, Sarah..."
              value={contributorName}
              onChange={(e) => setContributorName(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-floral-rose/40 bg-white text-floral-text placeholder:text-floral-text/40 focus:outline-none focus:ring-2 focus:ring-floral-berry text-base font-medium shadow-delicate"
            />
            <p className="text-xs text-floral-dusty">
              This helps everyone in the family know who captured these moments.
            </p>
          </div>

          {/* Upload Area / Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files) {
                handleFiles(e.dataTransfer.files);
              }
            }}
            className={`border-2 border-dashed rounded-3xl p-6 text-center transition-all ${
              isDragging
                ? 'border-floral-berry bg-floral-petal/50 scale-[1.01]'
                : 'border-floral-rose/40 bg-white/60 hover:bg-white'
            }`}
          >
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="w-14 h-14 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center shadow-delicate">
                <Upload className="w-7 h-7 text-floral-dusty" />
              </div>

              <div>
                <p className="font-serif text-lg font-bold text-floral-text">
                  Choose photos & videos from your device
                </p>
                <p className="text-sm text-floral-text/70 mt-1">
                  You can select multiple pictures at once. (Supports JPG, PNG, WEBP, MP4, MOV)
                </p>
              </div>

              {/* Action Buttons: Phone Gallery + Camera + Computer */}
              <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-5 py-3 rounded-full bg-floral-berry text-white font-semibold text-sm shadow-soft hover:bg-floral-dusty transition-all flex items-center gap-2 active:scale-95"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Choose from Gallery / Computer</span>
                </button>

                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="px-5 py-3 rounded-full bg-floral-petal text-floral-text border border-floral-rose/40 font-semibold text-sm shadow-delicate hover:bg-floral-rose/30 transition-all flex items-center gap-2 active:scale-95 sm:hidden"
                >
                  <Camera className="w-4 h-4 text-floral-berry" />
                  <span>Take a Photo / Video</span>
                </button>
              </div>

              {/* Hidden file inputs */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*,.heic"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) handleFiles(e.target.files);
                }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*,video/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) handleFiles(e.target.files);
                }}
              />
            </div>
          </div>

          {/* Selected Files Preview Grid */}
          {selectedFiles.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-floral-text text-sm">
                  Selected Memories ({selectedFiles.length})
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedFiles([])}
                  className="text-xs text-floral-berry hover:underline font-semibold"
                >
                  Clear all
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-60 overflow-y-auto p-1">
                {selectedFiles.map((item, idx) => (
                  <div
                    key={idx}
                    className="relative group rounded-2xl overflow-hidden border border-floral-rose/30 bg-white shadow-delicate"
                  >
                    <div className="aspect-square relative bg-taupe-100 flex items-center justify-center overflow-hidden">
                      {item.isVideo ? (
                        <div className="relative w-full h-full flex items-center justify-center bg-ink-950">
                          <video src={item.previewUrl} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-ink-950/40 flex items-center justify-center">
                            <Video className="w-8 h-8 text-white" />
                          </div>
                        </div>
                      ) : (
                        <img
                          src={item.previewUrl}
                          alt="preview"
                          className="w-full h-full object-cover"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center opacity-90 hover:opacity-100 shadow-md transition-opacity"
                        title="Remove file"
                        aria-label="Remove file"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="p-2 bg-floral-ivory">
                      <input
                        type="text"
                        placeholder="Add a caption... (optional)"
                        value={item.caption}
                        onChange={(e) => updateFileCaption(idx, e.target.value)}
                        className="w-full text-xs px-2 py-1 rounded-lg border border-floral-rose/30 bg-white text-floral-text placeholder:text-floral-text/40 focus:outline-none focus:ring-1 focus:ring-floral-berry"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Progress Indicator */}
          {isUploading && (
            <div className="space-y-2 p-4 rounded-2xl bg-floral-petal/40 border border-floral-rose/30">
              <div className="flex items-center justify-between text-sm font-semibold text-floral-text">
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-floral-berry" />
                  Uploading your memories...
                </span>
                <span>
                  {uploadProgress ? `${uploadProgress.current} of ${uploadProgress.total}` : 'Processing'}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-floral-petal overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-floral-berry to-floral-dusty transition-all duration-300"
                  style={{
                    width: uploadProgress && uploadProgress.total > 0
                      ? `${Math.max(10, Math.round((uploadProgress.current / uploadProgress.total) * 100))}%`
                      : '50%',
                  }}
                />
              </div>
            </div>
          )}

          {/* Modal Footer / Actions */}
          <div className="pt-4 border-t border-floral-petal/80 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="px-6 py-3 rounded-full text-floral-text/70 hover:text-floral-text hover:bg-floral-petal font-semibold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading || selectedFiles.length === 0}
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry text-white font-bold text-base shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  <span>Add Memories to Album ♡</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
