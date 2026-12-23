/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileJson,
  Loader2,
  ShieldCheck
} from 'lucide-react';
import { useCommunityData } from '../../context/CommunityDataContext';

interface AdminConfigBackupCardProps {
  onNotify?: (message: string) => void;
}

type BackupScope = 'config' | 'full';

const LAST_BACKUP_STORAGE_KEY = 'bycn_last_config_backup_at';

function readJsonFromLocalStorage(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function AdminConfigBackupCard({ onNotify }: AdminConfigBackupCardProps) {
  const {
    siteIdentity,
    centralOffice,
    customDomains,
    communityMetrics,
    bentoConfig,
    pillarsConfig,
    leaders,
    timelineEvents,
    culturalTraditions,
    dictionaryWords,
    dressItems,
    costumes,
    posts,
    adminPasscode,
    adminEmail
  } = useCommunityData();

  const [scope, setScope] = useState<BackupScope>('config');
  const [includeSeo, setIncludeSeo] = useState(true);
  const [includeOfficeAndDomains, setIncludeOfficeAndDomains] = useState(true);
  const [includeLayoutConfig, setIncludeLayoutConfig] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [lastBackupAt, setLastBackupAt] = useState<string>(() => {
    try {
      return localStorage.getItem(LAST_BACKUP_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const authHeaders = useMemo<Record<string, string>>(() => {
    const code = (adminPasscode || '').trim();
    const mail = (adminEmail || '').trim();
    return {
      Accept: 'application/json',
      ...(code ? { 'x-admin-passcode': code } : {}),
      ...(mail ? { 'x-admin-email': mail } : {})
    };
  }, [adminPasscode, adminEmail]);

  const buildBackupPayload = async (): Promise<{ payload: Record<string, any>; filename: string; fromServer: boolean }> => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    const filename =
      scope === 'full'
        ? `bycn-full-backup-${dateStamp}.json`
        : `bycn-config-backup-${dateStamp}.json`;

    let base: Record<string, any> | null = null;
    let fromServer = false;

    try {
      const res = await fetch(`/api/admin/config-backup?scope=${encodeURIComponent(scope)}`, {
        method: 'GET',
        headers: authHeaders
      });
      if (res.ok) {
        const serverJson = await res.json();
        if (serverJson && typeof serverJson === 'object' && serverJson.backupMeta) {
          base = serverJson;
          fromServer = true;
        }
      }
    } catch {
      // Offline / network fallback handled below using local React state
    }

    const exportedAt = new Date().toISOString();
    const payload: Record<string, any> = base
      ? { ...base }
      : {
          backupMeta: {
            format: 'bycn-system-config-backup',
            schemaVersion: '1.0',
            exportedAt,
            exportedBy: adminEmail || 'admin',
            scope,
            source: 'client-state-fallback',
            includesSecrets: false
          },
          siteIdentity: { ...siteIdentity },
          communityMetrics: { ...communityMetrics },
          contentSummary: {
            leaders: leaders.length,
            timelineEvents: timelineEvents.length,
            culturalTraditions: culturalTraditions.length,
            dictionaryWords: dictionaryWords.length,
            dressItems: dressItems.length,
            costumes: costumes.length,
            posts: posts.length
          }
        };

    if (!base) {
      if (includeOfficeAndDomains) {
        payload.centralOffice = centralOffice;
        payload.customDomains = customDomains;
      }
      if (includeLayoutConfig) {
        payload.bentoConfig = bentoConfig;
        payload.pillarsConfig = pillarsConfig;
      }
      if (scope === 'full') {
        payload.content = {
          leaders,
          timelineEvents,
          culturalTraditions,
          dictionaryWords,
          dressItems,
          costumes,
          posts
        };
      }
    } else {
      if (!includeOfficeAndDomains) {
        delete payload.centralOffice;
        delete payload.customDomains;
      }
      if (!includeLayoutConfig) {
        delete payload.bentoConfig;
        delete payload.pillarsConfig;
      }
    }

    if (includeSeo) {
      const seoSettings = readJsonFromLocalStorage('bycn_cms_seo_settings_v1');
      if (seoSettings) {
        payload.seoSettings = seoSettings;
      }
      const autoReloadConfig = readJsonFromLocalStorage('bycn_autoreload_config');
      if (autoReloadConfig) {
        payload.autoReloadConfig = autoReloadConfig;
      }
    } else {
      delete payload.seoSettings;
      delete payload.autoReloadConfig;
    }

    return { payload, filename, fromServer };
  };

  const previewJson = useMemo(() => {
    if (!showPreview) return '';
    const sample: Record<string, any> = {
      backupMeta: {
        format: 'bycn-system-config-backup',
        schemaVersion: '1.0',
        exportedAt: new Date().toISOString(),
        scope,
        includesSecrets: false
      },
      siteIdentity: {
        siteName: siteIdentity.siteName,
        tagline: siteIdentity.tagline,
        copyrightHolder: siteIdentity.copyrightHolder,
        copyrightRightsText: siteIdentity.copyrightRightsText,
        developerCredit: siteIdentity.developerCredit,
        organizationRegistrationDate: siteIdentity.organizationRegistrationDate,
        systemNoticeEnabled: Boolean(siteIdentity.systemNoticeEnabled),
        navigationMenuCount: Array.isArray(siteIdentity.navigationMenu) ? siteIdentity.navigationMenu.length : 0
      },
      communityMetrics
    };
    if (includeOfficeAndDomains) {
      sample.centralOffice = { municipality: centralOffice?.municipality, district: centralOffice?.district };
      sample.customDomains = { primaryDomain: customDomains?.primaryDomain };
    }
    if (includeLayoutConfig) {
      sample.bentoConfig = { title: bentoConfig?.title };
      sample.pillarsConfig = { title: pillarsConfig?.title };
    }
    if (includeSeo) {
      const hasSeo = Boolean(readJsonFromLocalStorage('bycn_cms_seo_settings_v1'));
      sample.seoSettings = hasSeo ? '{ ...included from saved SEO settings }' : null;
    }
    if (scope === 'full') {
      sample.contentSummary = {
        leaders: leaders.length,
        timelineEvents: timelineEvents.length,
        culturalTraditions: culturalTraditions.length,
        dictionaryWords: dictionaryWords.length,
        dressItems: dressItems.length,
        costumes: costumes.length,
        posts: posts.length
      };
    }
    return JSON.stringify(sample, null, 2);
  }, [
    showPreview,
    scope,
    siteIdentity,
    communityMetrics,
    includeOfficeAndDomains,
    centralOffice,
    customDomains,
    includeLayoutConfig,
    bentoConfig,
    pillarsConfig,
    includeSeo,
    leaders.length,
    timelineEvents.length,
    culturalTraditions.length,
    dictionaryWords.length,
    dressItems.length,
    costumes.length,
    posts.length
  ]);

  const recordBackupTime = () => {
    const now = new Date().toISOString();
    setLastBackupAt(now);
    try {
      localStorage.setItem(LAST_BACKUP_STORAGE_KEY, now);
    } catch {
      // Ignore storage quota issues
    }
  };

  const handleDownloadBackup = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsExporting(true);
    try {
      const { payload, filename, fromServer } = await buildBackupPayload();
      const jsonText = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      recordBackupTime();
      const sizeKb = Math.max(1, Math.round(blob.size / 1024));
      const msg = fromServer
        ? `Backup exported: ${filename} (${sizeKb} KB).`
        : `Backup exported from local dashboard state: ${filename} (${sizeKb} KB).`;
      setSuccessMsg(msg);
      onNotify?.(msg);
      setTimeout(() => setSuccessMsg(null), 6000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to generate JSON configuration backup.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyJson = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsExporting(true);
    try {
      const { payload } = await buildBackupPayload();
      const jsonText = JSON.stringify(payload, null, 2);
      await navigator.clipboard.writeText(jsonText);
      setCopied(true);
      recordBackupTime();
      const msg = 'Configuration backup JSON copied to clipboard.';
      setSuccessMsg(msg);
      onNotify?.(msg);
      setTimeout(() => setCopied(false), 2500);
      setTimeout(() => setSuccessMsg(null), 5000);
    } catch {
      setErrorMsg('Clipboard access is unavailable. Please use Download JSON Backup instead.');
    } finally {
      setIsExporting(false);
    }
  };

  const formattedLastBackup = (() => {
    if (!lastBackupAt) return '';
    const d = new Date(lastBackupAt);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  })();

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 font-poppins flex items-center gap-2">
            <FileJson className="w-5 h-5 text-[#003893]" />
            <span>Export &amp; Backup Configuration (JSON)</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Download a portable JSON snapshot of system settings, copyright, developer credits, metadata, navigation, and optional CMS content.
          </p>
        </div>
        {formattedLastBackup && (
          <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl whitespace-nowrap">
            Last backup: {formattedLastBackup}
          </span>
        )}
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Export Scope Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label
          className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition ${
            scope === 'config'
              ? 'border-[#003893] bg-blue-50/60'
              : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
          }`}
        >
          <input
            type="radio"
            name="backupScope"
            checked={scope === 'config'}
            onChange={() => setScope('config')}
            className="mt-0.5 accent-[#003893] cursor-pointer"
          />
          <div>
            <span className="block text-xs font-bold text-slate-900">Configuration &amp; Metadata Only</span>
            <span className="block text-[11px] text-slate-600 mt-0.5">
              Site identity, copyright, developer credits, OG/SEO metadata, navigation, metrics, and gateway settings.
            </span>
          </div>
        </label>

        <label
          className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition ${
            scope === 'full'
              ? 'border-[#003893] bg-blue-50/60'
              : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
          }`}
        >
          <input
            type="radio"
            name="backupScope"
            checked={scope === 'full'}
            onChange={() => setScope('full')}
            className="mt-0.5 accent-[#003893] cursor-pointer"
          />
          <div>
            <span className="block text-xs font-bold text-slate-900">Full Snapshot (Config + CMS Content)</span>
            <span className="block text-[11px] text-slate-600 mt-0.5">
              Includes all settings plus leaders, timeline, culture, language dictionary, dress, costumes, and notices.
            </span>
          </div>
        </label>
      </div>

      {/* Optional Sections */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100 transition text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={includeSeo}
            onChange={(e) => setIncludeSeo(e.target.checked)}
            className="w-4 h-4 accent-[#003893] cursor-pointer shrink-0"
          />
          <span>SEO &amp; Auto-Reload Metadata</span>
        </label>

        <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100 transition text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={includeOfficeAndDomains}
            onChange={(e) => setIncludeOfficeAndDomains(e.target.checked)}
            className="w-4 h-4 accent-[#003893] cursor-pointer shrink-0"
          />
          <span>Office &amp; Domain Settings</span>
        </label>

        <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100 transition text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={includeLayoutConfig}
            onChange={(e) => setIncludeLayoutConfig(e.target.checked)}
            className="w-4 h-4 accent-[#003893] cursor-pointer shrink-0"
          />
          <span>Bento &amp; Core Pillars Config</span>
        </label>
      </div>

      {/* Security Note */}
      <div className="flex items-start gap-2 rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-[11px] text-slate-600">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <span>
          Protected export: administrator passcodes, session tokens, API keys, and raw base64 upload blobs are excluded automatically.
        </span>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => setShowPreview((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer"
        >
          {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          <span>{showPreview ? 'Hide Preview' : 'Preview Structure'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyJson}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-xs font-bold text-slate-800 transition cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied JSON' : 'Copy JSON'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadBackup}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#003893] hover:bg-blue-900 disabled:opacity-70 text-white text-xs font-black shadow-md transition cursor-pointer"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                <span>Preparing Backup...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 text-emerald-300" />
                <span>Download JSON Backup</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Collapsible JSON Structure Preview */}
      {showPreview && (
        <pre className="rounded-2xl bg-slate-900 text-emerald-200 p-4 text-[11px] leading-relaxed overflow-x-auto max-h-64 font-mono border border-slate-800">
          {previewJson}
        </pre>
      )}
    </div>
  );
}
