/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Flag,
  UploadCloud,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Link2
} from 'lucide-react';
import { useCommunityData } from '../../context/CommunityDataContext';
import {
  formatFlagBytes,
  isSafeHeaderFlagUrl,
  readRawHeaderFlagAsDataUrl,
  resolveHeaderFlagUrl,
  validateHeaderFlagFile
} from '../../utils/headerFlag';
import HeaderFlag from '../HeaderFlag';

interface AdminHeaderFlagManagerProps {
  showNotification?: (message: string) => void;
}

export default function AdminHeaderFlagManager({ showNotification }: AdminHeaderFlagManagerProps) {
  const { siteIdentity, saveHeaderFlag, resetHeaderFlag } = useCommunityData();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const persistedUrl = siteIdentity?.headerFlagUrl || siteIdentity?.header_flag_url || '';
  const persistedMime = siteIdentity?.headerFlagMime || siteIdentity?.header_flag_mime || '';
  const persistedVersion = siteIdentity?.headerFlagVersion || '';

  // Draft state for live preview BEFORE saving
  const [draftDataUrl, setDraftDataUrl] = useState<string>('');
  const [draftExternalUrl, setDraftExternalUrl] = useState<string>('');
  const [draftFileName, setDraftFileName] = useState<string>('');
  const [draftMime, setDraftMime] = useState<string>('');
  const [draftSizeBytes, setDraftSizeBytes] = useState<number>(0);

  const [isDragOver, setIsDragOver] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  // Sync external URL box with persisted URL when not actively drafting a new upload
  useEffect(() => {
    if (!draftDataUrl) {
      setDraftExternalUrl(persistedUrl);
    }
  }, [persistedUrl, draftDataUrl]);

  const hasUnsavedDraft = Boolean(
    draftDataUrl ||
    (draftExternalUrl.trim() && draftExternalUrl.trim() !== persistedUrl)
  );

  const activePreviewUrl = draftDataUrl
    ? draftDataUrl
    : (draftExternalUrl.trim() !== persistedUrl && isSafeHeaderFlagUrl(draftExternalUrl.trim()))
    ? draftExternalUrl.trim()
    : persistedUrl;

  const activePreviewMime = draftDataUrl
    ? draftMime
    : (draftExternalUrl.trim() && draftExternalUrl.trim() !== persistedUrl)
    ? (draftExternalUrl.toLowerCase().includes('.gif') ? 'image/gif' : 'image/*')
    : persistedMime;

  const isGifActive =
    activePreviewMime === 'image/gif' ||
    activePreviewUrl.toLowerCase().includes('.gif') ||
    activePreviewUrl.toLowerCase().startsWith('data:image/gif');

  const handleSelectedFile = async (file: File | undefined | null) => {
    if (!file) return;
    setErrorMsg(null);
    setSavedBanner(null);

    const check = validateHeaderFlagFile(file);
    if (!check.valid || !check.mimeType) {
      setErrorMsg(check.error || 'Unsupported file.');
      return;
    }

    try {
      // Read EXACT raw bytes — never run through HTML5 canvas or static image compression
      const rawDataUrl = await readRawHeaderFlagAsDataUrl(file, check.mimeType);
      setDraftDataUrl(rawDataUrl);
      setDraftFileName(file.name);
      setDraftMime(check.mimeType);
      setDraftSizeBytes(file.size);
      setDraftExternalUrl('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not read the selected image file.');
    }
  };

  const handleSave = async () => {
    setErrorMsg(null);
    setSavedBanner(null);

    if (!draftDataUrl && !draftExternalUrl.trim()) {
      setErrorMsg('Please upload an animated GIF (or image) or paste a valid URL first.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = draftDataUrl
        ? {
            flagDataUrl: draftDataUrl,
            fileName: draftFileName || 'header_flag.gif',
            mimeType: draftMime || 'image/gif'
          }
        : {
            externalUrl: draftExternalUrl.trim()
          };

      const result = await saveHeaderFlag(payload);
      if (!result.success) {
        setErrorMsg(result.error || 'Failed to save header flag.');
        return;
      }

      // Clear draft so live preview switches seamlessly to the persisted cache-busted asset
      setDraftDataUrl('');
      setDraftFileName('');
      setDraftMime('');
      setDraftSizeBytes(0);
      setDraftExternalUrl(result.url || '');

      const confirmText = result.message || 'Header flag saved and live across all devices.';
      setSavedBanner(confirmText);
      showNotification?.(confirmText);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    setErrorMsg(null);
    setSavedBanner(null);

    // If user only had an unsaved draft and nothing persisted, clear locally
    if (hasUnsavedDraft && !persistedUrl) {
      setDraftDataUrl('');
      setDraftFileName('');
      setDraftMime('');
      setDraftSizeBytes(0);
      setDraftExternalUrl('');
      return;
    }

    setIsResetting(true);
    try {
      const ok = await resetHeaderFlag();
      if (!ok) {
        setErrorMsg('Could not reset header flag. Please check your admin session and try again.');
        return;
      }
      setDraftDataUrl('');
      setDraftFileName('');
      setDraftMime('');
      setDraftSizeBytes(0);
      setDraftExternalUrl('');
      const msg = 'Header flag reset to the default animated national flag of Nepal.';
      setSavedBanner(msg);
      showNotification?.(msg);
    } finally {
      setIsResetting(false);
    }
  };

  const displayResolvedUrl = resolveHeaderFlagUrl(
    persistedUrl,
    persistedVersion
  );

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
      {/* Title & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <h2 className="text-lg font-black text-slate-900 font-poppins flex items-center gap-2">
            <Flag className="w-5 h-5 text-[#DC143C]" />
            <span>Header Flag (Animated GIF Supported)</span>
          </h2>
          <p className="text-xs text-slate-500">
            Upload an animated GIF (.gif, max 5 MB) preserved verbatim with zero compression or frame stripping. Persists across reloads and restarts.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {persistedUrl ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{persistedMime === 'image/gif' ? 'Custom Animated GIF Live' : 'Custom Flag Live'}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#003893] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md">
              <span>Default Official Flag</span>
            </span>
          )}
        </div>
      </div>

      {/* Main Grid: Controls & Live Animated Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: Upload / URL / Save / Reset */}
        <div className="space-y-4">
          <input
            ref={fileInputRef}
            id="admin-header-flag-file-input"
            type="file"
            accept=".gif,image/gif,image/png,image/webp,image/jpeg"
            onChange={(e) => {
              handleSelectedFile(e.target.files?.[0]);
              e.target.value = '';
            }}
            className="hidden"
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              handleSelectedFile(e.dataTransfer.files?.[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors cursor-pointer space-y-2 ${
              isDragOver
                ? 'border-[#DC143C] bg-rose-50/70'
                : 'border-slate-300 hover:border-[#003893] bg-slate-50/80 hover:bg-blue-50/40'
            }`}
          >
            <UploadCloud className="w-7 h-7 mx-auto text-[#003893]" />
            <div className="text-sm font-bold text-slate-800">
              {draftDataUrl || persistedUrl ? 'Replace Header Flag (.gif, .png, .webp, .jpg)' : 'Upload Animated GIF Header Flag'}
            </div>
            <p className="text-xs text-slate-500">
              Click to browse or drag &amp; drop · Max 5 MB · Original GIF frames preserved untouched
            </p>
          </div>

          {/* Selected file summary before saving */}
          {draftDataUrl && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-amber-900">
              <div className="min-w-0">
                <p className="font-bold truncate">{draftFileName || 'Selected header flag'}</p>
                <p className="text-amber-800 mt-0.5">
                  {draftMime || 'image/gif'} · {formatFlagBytes(draftSizeBytes)} · Unsaved preview
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftDataUrl('');
                  setDraftFileName('');
                  setDraftMime('');
                  setDraftSizeBytes(0);
                  setDraftExternalUrl(persistedUrl);
                }}
                className="text-xs font-semibold text-amber-900 hover:text-red-700 underline shrink-0 cursor-pointer"
              >
                Discard
              </button>
            </div>
          )}

          {/* Optional URL input */}
          <div className="space-y-1">
            <label htmlFor="admin-header-flag-url" className="text-[11px] font-bold text-slate-600 inline-flex items-center gap-1">
              <Link2 className="w-3.5 h-3.5" />
              <span>Or paste direct GIF / image URL</span>
            </label>
            <input
              id="admin-header-flag-url"
              type="url"
              value={draftDataUrl ? '' : draftExternalUrl}
              onChange={(e) => {
                setErrorMsg(null);
                setSavedBanner(null);
                setDraftDataUrl('');
                setDraftExternalUrl(e.target.value);
              }}
              placeholder="https://... or /uploads/header_flag_....gif"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#003893] bg-white font-mono"
            />
          </div>

          {errorMsg && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {savedBanner && (
            <div role="status" className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{savedBanner}</span>
            </div>
          )}

          {/* Save & Reset Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isSaving || !hasUnsavedDraft}
              onClick={handleSave}
              className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#003893] hover:bg-blue-900 transition flex items-center justify-center gap-2 shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{isSaving ? 'Saving Flag...' : 'Save Header Flag'}</span>
            </button>
            <button
              type="button"
              disabled={isResetting || (!persistedUrl && !hasUnsavedDraft)}
              onClick={handleReset}
              className="py-2.5 px-3.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-red-700 bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-200 transition flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isResetting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
              <span>Remove / Reset</span>
            </button>
          </div>
        </div>

        {/* Right: Live Animated Preview (Before & After Saving) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Live Animated Preview {hasUnsavedDraft ? '(Unsaved)' : '(Persisted)'}
            </p>
            {isGifActive && (
              <span className="text-[11px] font-semibold text-[#DC143C]">
                Animated GIF · object-contain
              </span>
            )}
          </div>

          {/* Frontend Header Simulation */}
          <div className="bg-[#003893] rounded-xl p-4 border-b-2 border-[#DC143C] flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="text-white leading-tight">
                <div className="text-sm font-bold truncate">Bote Youth Community</div>
                <div className="text-[11px] text-blue-100">Frontend Header Preview</div>
              </div>
              <div className="pl-2.5 border-l border-white/20 flex items-center bg-transparent">
                <HeaderFlag
                  height={44}
                  srcOverride={activePreviewUrl}
                  versionOverride={draftDataUrl ? '' : persistedVersion}
                  className="bg-transparent"
                />
              </div>
            </div>
          </div>

          {/* Admin Panel Header Simulation */}
          <div className="bg-[#003893] rounded-xl p-4 border-b-2 border-[#DC143C] flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="leading-tight min-w-0">
                <div className="text-xs font-bold text-white truncate">Admin Workspace</div>
                <div className="text-[11px] text-blue-100">Admin Panel Header Preview</div>
              </div>
              <div className="pl-2.5 border-l border-white/20 flex items-center bg-transparent">
                <HeaderFlag
                  height={36}
                  srcOverride={activePreviewUrl}
                  versionOverride={draftDataUrl ? '' : persistedVersion}
                  className="bg-transparent"
                />
              </div>
            </div>
          </div>

          {/* Persisted asset metadata */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600 space-y-1 font-mono break-all">
            <div>
              <span className="font-sans font-semibold text-slate-700">header_flag_url:</span>{' '}
              {displayResolvedUrl || '(default Schedule 1 Nepal SVG flag)'}
            </div>
            <div>
              <span className="font-sans font-semibold text-slate-700">header_flag_mime:</span>{' '}
              {persistedMime || 'image/svg+xml (built-in default)'}
            </div>
            {persistedVersion && (
              <div>
                <span className="font-sans font-semibold text-slate-700">cache_version:</span>{' '}
                ?v={persistedVersion}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
