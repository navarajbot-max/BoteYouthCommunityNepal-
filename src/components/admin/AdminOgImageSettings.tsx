/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  Share2,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Info,
  ExternalLink,
  Image as ImageIcon,
  Lock
} from 'lucide-react';
import { useCommunityData } from '../../context/CommunityDataContext';
import { DEFAULT_OG_IMAGE_URL, normalizeOgImageUrl } from '../../utils/ogImageUrl';

interface AdminOgImageSettingsProps {
  showNotification?: (message: string) => void;
}

export default function AdminOgImageSettings({ showNotification }: AdminOgImageSettingsProps) {
  const { adminPasscode, adminEmail, isAdminAuthenticated } = useCommunityData();

  const [inputUrl, setInputUrl] = useState<string>('');
  const [savedOriginalUrl, setSavedOriginalUrl] = useState<string>('');
  const [savedNormalizedUrl, setSavedNormalizedUrl] = useState<string>(DEFAULT_OG_IMAGE_URL);
  const [savedIsCustom, setSavedIsCustom] = useState<boolean>(false);
  const [savedUpdatedAt, setSavedUpdatedAt] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState<boolean>(false);
  const [previewLoaded, setPreviewLoaded] = useState<boolean>(false);

  const authHeaders = useMemo<Record<string, string>>(() => {
    const code = (adminPasscode || '').trim();
    const mail = (adminEmail || '').trim();
    return {
      'Content-Type': 'application/json',
      ...(code ? { 'x-admin-passcode': code } : {}),
      ...(mail ? { 'x-admin-email': mail } : {})
    };
  }, [adminPasscode, adminEmail]);

  // Fetch current admin-only setting on mount
  useEffect(() => {
    if (!isAdminAuthenticated) {
      setIsLoading(false);
      return;
    }
    let active = true;
    setIsLoading(true);
    fetch('/api/admin/og-image-settings', { headers: authHeaders })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok || !json?.success) {
          setErrorMsg(json?.error || `Could not load OG Image settings (HTTP ${res.status}).`);
          return;
        }
        const orig = String(json.originalUrl || '');
        const norm = String(json.normalizedUrl || DEFAULT_OG_IMAGE_URL);
        setInputUrl(orig);
        setSavedOriginalUrl(orig);
        setSavedNormalizedUrl(norm);
        setSavedIsCustom(Boolean(json.isCustom));
        setSavedUpdatedAt(String(json.updatedAt || ''));
      })
      .catch(() => {
        if (active) setErrorMsg('Network error loading Site Logo & Open Graph settings.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAdminAuthenticated, authHeaders]);

  // Live normalization of whatever the admin types/pastes (before saving)
  const liveAnalysis = useMemo(() => {
    const trimmed = inputUrl.trim();
    if (!trimmed) return null;
    return normalizeOgImageUrl(trimmed);
  }, [inputUrl]);

  const previewUrl = useMemo(() => {
    if (liveAnalysis?.valid) return liveAnalysis.normalizedUrl;
    if (!inputUrl.trim()) return savedNormalizedUrl || DEFAULT_OG_IMAGE_URL;
    return savedNormalizedUrl || DEFAULT_OG_IMAGE_URL;
  }, [liveAnalysis, inputUrl, savedNormalizedUrl]);

  useEffect(() => {
    setPreviewFailed(false);
    setPreviewLoaded(false);
  }, [previewUrl]);

  const hasChanges = inputUrl.trim() !== savedOriginalUrl.trim();

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const check = normalizeOgImageUrl(inputUrl);
    if (!check.valid) {
      setErrorMsg(check.error || 'Please enter a valid HTTPS image URL or Google Drive share link.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/og-image-settings', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ url: inputUrl.trim() })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        setErrorMsg(json?.error || `Failed to save settings (HTTP ${res.status}).`);
        return;
      }

      const nextOrig = String(json.originalUrl || inputUrl.trim());
      const nextNorm = String(json.normalizedUrl || check.normalizedUrl);
      setInputUrl(nextOrig);
      setSavedOriginalUrl(nextOrig);
      setSavedNormalizedUrl(nextNorm);
      setSavedIsCustom(true);
      setSavedUpdatedAt(String(json.updatedAt || new Date().toISOString()));

      // Keep local client SEO cache aligned immediately
      try {
        const raw = localStorage.getItem('bycn_cms_seo_settings_v1');
        const parsed = raw ? JSON.parse(raw) : {};
        localStorage.setItem(
          'bycn_cms_seo_settings_v1',
          JSON.stringify({ ...parsed, ogImage: nextNorm })
        );
      } catch {}

      const msg =
        json.message ||
        'Open Graph & Twitter image settings saved. Server-side meta tags are now live.';
      setSuccessMsg(msg);
      showNotification?.(msg);
    } catch {
      setErrorMsg('Network error while saving Open Graph settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsResetting(true);
    try {
      const res = await fetch('/api/admin/og-image-settings', {
        method: 'DELETE',
        headers: authHeaders
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        setErrorMsg(json?.error || `Failed to reset settings (HTTP ${res.status}).`);
        return;
      }

      setInputUrl('');
      setSavedOriginalUrl('');
      setSavedNormalizedUrl(DEFAULT_OG_IMAGE_URL);
      setSavedIsCustom(false);
      setSavedUpdatedAt(String(json.updatedAt || new Date().toISOString()));

      try {
        const raw = localStorage.getItem('bycn_cms_seo_settings_v1');
        const parsed = raw ? JSON.parse(raw) : {};
        delete parsed.ogImage;
        localStorage.setItem('bycn_cms_seo_settings_v1', JSON.stringify(parsed));
      } catch {}

      const msg = 'Reset to default site logo / Open Graph image.';
      setSuccessMsg(msg);
      showNotification?.(msg);
    } catch {
      setErrorMsg('Network error while resetting Open Graph settings.');
    } finally {
      setIsResetting(false);
    }
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex items-center gap-3 text-sm text-slate-600">
        <Lock className="w-5 h-5 text-slate-400 shrink-0" />
        <span>Authenticated admin access is required to view or edit Open Graph image settings.</span>
      </div>
    );
  }

  return (
    <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <h2 className="text-lg font-black text-slate-900 font-poppins flex items-center gap-2">
            <Share2 className="w-5 h-5 text-[#003893]" />
            <span>Site Logo &amp; Open Graph (og:image) Settings</span>
          </h2>
          <p className="text-xs text-slate-500">
            Configure the site-wide social sharing preview image injected server-side into{' '}
            <code className="font-mono text-slate-700">og:image</code>,{' '}
            <code className="font-mono text-slate-700">og:image:secure_url</code>, and{' '}
            <code className="font-mono text-slate-700">twitter:image</code>.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md border shrink-0 self-start sm:self-auto ${
            savedIsCustom
              ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
              : 'text-[#003893] bg-blue-50 border-blue-200'
          }`}
        >
          <span>{savedIsCustom ? 'Custom og:image Live' : 'Using Default Fallback'}</span>
        </span>
      </div>

      {isLoading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-[#003893]" />
          <span>Loading Open Graph settings...</span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left: Controls */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-og-image-drive-url"
                className="block text-xs font-bold text-slate-800"
              >
                OG Image / Logo URL (Google Drive)
              </label>
              <input
                id="admin-og-image-drive-url"
                type="url"
                value={inputUrl}
                onChange={(e) => {
                  setInputUrl(e.target.value);
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                placeholder="https://drive.google.com/file/d/YOUR_FILE_ID/view?usp=sharing"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#003893] focus:border-[#003893] bg-white font-mono text-slate-900"
                autoComplete="off"
              />
            </div>

            {/* Sharing helper note */}
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-[#002B70]">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#003893]" />
              <p className="leading-relaxed">
                When using a Google Drive link, make sure the file&apos;s sharing permission is set to{' '}
                <strong className="font-bold">&ldquo;Anyone with the link can view&rdquo;</strong>{' '}
                so social media crawlers (Facebook, WhatsApp, X/Twitter, LinkedIn) can fetch the image.
              </p>
            </div>

            {/* Live Normalization Feedback */}
            {liveAnalysis && liveAnalysis.valid && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] space-y-1 font-mono break-all text-slate-700">
                <div className="font-sans font-semibold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {liveAnalysis.isGoogleDrive
                      ? `Google Drive link detected (FILE_ID: ${liveAnalysis.fileId})`
                      : 'Valid direct HTTPS image URL'}
                  </span>
                </div>
                <div>
                  <span className="font-sans font-semibold text-slate-600">Normalized URL:</span>{' '}
                  {liveAnalysis.normalizedUrl}
                </div>
              </div>
            )}

            {liveAnalysis && !liveAnalysis.valid && (
              <div
                role="alert"
                className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>{liveAnalysis.error}</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 flex items-start gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={isSaving || isResetting || !inputUrl.trim() || (liveAnalysis !== null && !liveAnalysis.valid)}
                className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#003893] hover:bg-blue-900 transition flex items-center justify-center gap-2 shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{isSaving ? 'Saving Settings...' : 'Save Settings'}</span>
              </button>

              <button
                type="button"
                disabled={isSaving || isResetting || (!savedIsCustom && !inputUrl.trim())}
                onClick={handleReset}
                className="py-2.5 px-3.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-red-700 bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-200 transition flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isResetting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                <span>Reset to Default</span>
              </button>
            </div>
          </div>

          {/* Right: Live Social Preview & Active Meta Tags */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Live Preview {hasChanges && liveAnalysis?.valid ? '(Unsaved)' : '(Active)'}
              </p>
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-semibold text-[#003893] hover:underline inline-flex items-center gap-1"
              >
                <span>Open image</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Simulated Social Share Card */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden shadow-xs">
              <div className="relative aspect-[1.91/1] bg-slate-100 flex items-center justify-center overflow-hidden">
                {!previewFailed ? (
                  <img
                    src={previewUrl}
                    alt="Open Graph social share preview"
                    className="w-full h-full object-contain bg-white"
                    onLoad={() => setPreviewLoaded(true)}
                    onError={() => {
                      setPreviewFailed(true);
                      setPreviewLoaded(false);
                    }}
                  />
                ) : (
                  <div className="p-4 text-center space-y-1.5 text-slate-500">
                    <ImageIcon className="w-7 h-7 mx-auto text-slate-400" />
                    <p className="text-xs font-semibold text-red-700">Preview failed to load</p>
                    <p className="text-[11px]">
                      Verify the link is public (&ldquo;Anyone with the link can view&rdquo;) and points to a valid image.
                    </p>
                  </div>
                )}
              </div>
              <div className="p-3.5 bg-white border-t border-slate-200 space-y-0.5">
                <p className="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">
                  boteyouthcommunity.org.np
                </p>
                <p className="text-sm font-bold text-slate-900 truncate">
                  Bote Youth Community Nepal – Heritage &amp; Youth Portal
                </p>
                <p className="text-xs text-slate-500 line-clamp-1">
                  {previewLoaded
                    ? 'Image loaded successfully — ready for social sharing cards.'
                    : previewFailed
                    ? 'Unable to verify image preview.'
                    : 'Loading preview...'}
                </p>
              </div>
            </div>

            {/* Active Server-Side Meta Tag Snapshot */}
            <div className="rounded-xl border border-slate-200 bg-slate-900 text-slate-100 p-3 text-[11px] font-mono space-y-1 overflow-x-auto">
              <div className="text-slate-400 font-sans text-[10px] uppercase tracking-wider font-bold mb-1">
                Active Meta Tags (SSR Injected)
              </div>
              <div className="whitespace-nowrap">
                &lt;meta property=&quot;og:image&quot; content=&quot;{savedNormalizedUrl}&quot; /&gt;
              </div>
              <div className="whitespace-nowrap">
                &lt;meta property=&quot;og:image:secure_url&quot; content=&quot;{savedNormalizedUrl}&quot; /&gt;
              </div>
              <div className="whitespace-nowrap">
                &lt;meta name=&quot;twitter:card&quot; content=&quot;summary_large_image&quot; /&gt;
              </div>
              <div className="whitespace-nowrap">
                &lt;meta name=&quot;twitter:image&quot; content=&quot;{savedNormalizedUrl}&quot; /&gt;
              </div>
              {savedUpdatedAt && (
                <div className="text-slate-400 pt-1 font-sans text-[10px]">
                  Last updated: {new Date(savedUpdatedAt).toLocaleString()}
                </div>
              )}
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
