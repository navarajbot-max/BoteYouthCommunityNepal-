/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Code2,
  Copyright,
  ExternalLink,
  Eye,
  Loader2,
  Megaphone,
  RotateCcw,
  Save,
  Settings2,
  SlidersHorizontal
} from 'lucide-react';
import { useCommunityData } from '../../context/CommunityDataContext';
import { latinDigitsToDevanagari } from '../../utils/bilingualSync';
import AdminConfigBackupCard from './AdminConfigBackupCard';

interface AdminSystemConfigManagerProps {
  onNotify?: (message: string) => void;
}

const DEFAULTS = {
  copyrightHolder: 'Bote Youth Community Nepal',
  copyrightHolderNe: 'बोटे युवा समुदाय नेपाल',
  copyrightStartYear: '',
  copyrightDynamicYear: true,
  copyrightCustomYear: '',
  copyrightCustomText: '',
  copyrightCustomTextNe: '',
  copyrightAllRightsText: 'All Rights Reserved.',
  copyrightAllRightsTextNe: 'सर्वाधिकार सुरक्षित।',
  copyrightRightsText: 'Honoring Indigenous Water Traditions.',
  copyrightRightsTextNe: 'आदिवासी जल परम्पराको सम्मान।',
  showRegistrationDetails: true,
  developerCredit: 'Developed by Navaraj Bot',
  developerCreditUrl: '',
  showDeveloperCredit: true,
  footerDescription:
    'Official bilingual civic & cultural portal safeguarding Bagmati river heritage, revitalizing the Tarahi Bote dialect, and connecting members nationwide.',
  footerDescriptionNe:
    'बागमती तथा नारायणी नदी तटीय बोटे आदिवासी सम्पदा, तराही भाषा संरक्षण र युवा नेतृत्व सशक्तीकरणको आधिकारिक द्विभाषिक पोर्टल।',
  showSocialLinksInFooter: true,
  showAdminShortcutInFooter: true,
  systemNoticeEnabled: false,
  systemNoticeText: '',
  systemNoticeTextNe: ''
};

function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export default function AdminSystemConfigManager({ onNotify }: AdminSystemConfigManagerProps) {
  const { siteIdentity, centralOffice, saveSiteIdentity } = useCommunityData();

  const buildFromStore = () => ({
    copyrightHolder: siteIdentity.copyrightHolder ?? DEFAULTS.copyrightHolder,
    copyrightHolderNe: siteIdentity.copyrightHolderNe ?? DEFAULTS.copyrightHolderNe,
    copyrightStartYear: siteIdentity.copyrightStartYear ?? DEFAULTS.copyrightStartYear,
    copyrightDynamicYear:
      siteIdentity.copyrightDynamicYear !== undefined
        ? Boolean(siteIdentity.copyrightDynamicYear)
        : DEFAULTS.copyrightDynamicYear,
    copyrightCustomYear: siteIdentity.copyrightCustomYear ?? DEFAULTS.copyrightCustomYear,
    copyrightCustomText: siteIdentity.copyrightCustomText ?? DEFAULTS.copyrightCustomText,
    copyrightCustomTextNe: siteIdentity.copyrightCustomTextNe ?? DEFAULTS.copyrightCustomTextNe,
    copyrightAllRightsText: siteIdentity.copyrightAllRightsText ?? DEFAULTS.copyrightAllRightsText,
    copyrightAllRightsTextNe: siteIdentity.copyrightAllRightsTextNe ?? DEFAULTS.copyrightAllRightsTextNe,
    copyrightRightsText: siteIdentity.copyrightRightsText ?? DEFAULTS.copyrightRightsText,
    copyrightRightsTextNe: siteIdentity.copyrightRightsTextNe ?? DEFAULTS.copyrightRightsTextNe,
    showRegistrationDetails:
      siteIdentity.showRegistrationDetails !== undefined
        ? Boolean(siteIdentity.showRegistrationDetails)
        : DEFAULTS.showRegistrationDetails,
    developerCredit: siteIdentity.developerCredit ?? DEFAULTS.developerCredit,
    developerCreditUrl: siteIdentity.developerCreditUrl ?? DEFAULTS.developerCreditUrl,
    showDeveloperCredit:
      siteIdentity.showDeveloperCredit !== undefined
        ? Boolean(siteIdentity.showDeveloperCredit)
        : DEFAULTS.showDeveloperCredit,
    footerDescription: siteIdentity.footerDescription ?? DEFAULTS.footerDescription,
    footerDescriptionNe: siteIdentity.footerDescriptionNe ?? DEFAULTS.footerDescriptionNe,
    showSocialLinksInFooter:
      siteIdentity.showSocialLinksInFooter !== undefined
        ? Boolean(siteIdentity.showSocialLinksInFooter)
        : DEFAULTS.showSocialLinksInFooter,
    showAdminShortcutInFooter:
      siteIdentity.showAdminShortcutInFooter !== undefined
        ? Boolean(siteIdentity.showAdminShortcutInFooter)
        : DEFAULTS.showAdminShortcutInFooter,
    systemNoticeEnabled: Boolean(siteIdentity.systemNoticeEnabled),
    systemNoticeText: siteIdentity.systemNoticeText ?? DEFAULTS.systemNoticeText,
    systemNoticeTextNe: siteIdentity.systemNoticeTextNe ?? DEFAULTS.systemNoticeTextNe
  });

  const [formData, setFormData] = useState(buildFromStore);
  const [previewLang, setPreviewLang] = useState<'en' | 'ne'>('en');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setFormData(buildFromStore());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteIdentity]);

  const currentYear = new Date().getFullYear();

  const previewYearRange = useMemo(() => {
    if (!formData.copyrightDynamicYear) {
      return formData.copyrightCustomYear.trim() || String(currentYear);
    }
    const start = formData.copyrightStartYear.trim();
    if (/^\d{4}$/.test(start) && Number(start) >= 1900 && Number(start) < currentYear) {
      return `${start}–${currentYear}`;
    }
    return String(currentYear);
  }, [formData.copyrightDynamicYear, formData.copyrightCustomYear, formData.copyrightStartYear, currentYear]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage(null);
    if (successMessage) setSuccessMessage(null);
  };

  const handleToggle = (key: keyof typeof formData) => {
    setFormData((prev) => ({ ...prev, [key]: !prev[key] }));
    if (errorMessage) setErrorMessage(null);
    if (successMessage) setSuccessMessage(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedStartYear = formData.copyrightStartYear.trim();
    if (
      trimmedStartYear &&
      (!/^\d{4}$/.test(trimmedStartYear) ||
        Number(trimmedStartYear) < 1900 ||
        Number(trimmedStartYear) > currentYear)
    ) {
      setErrorMessage(`Copyright Start Year must be a 4-digit year between 1900 and ${currentYear}.`);
      return;
    }

    if (!formData.copyrightHolder.trim()) {
      setErrorMessage('Copyright Holder (English) cannot be empty.');
      return;
    }

    if (!isValidOptionalUrl(formData.developerCreditUrl)) {
      setErrorMessage('Developer Credit URL must be a valid http:// or https:// link.');
      return;
    }

    if (
      formData.systemNoticeEnabled &&
      !formData.systemNoticeText.trim() &&
      !formData.systemNoticeTextNe.trim()
    ) {
      setErrorMessage('Enter a notice message before enabling the site-wide system notice banner.');
      return;
    }

    const payload = {
      copyrightHolder: formData.copyrightHolder.trim(),
      copyrightHolderNe: formData.copyrightHolderNe.trim() || DEFAULTS.copyrightHolderNe,
      copyrightStartYear: trimmedStartYear,
      copyrightDynamicYear: formData.copyrightDynamicYear,
      copyrightCustomYear: formData.copyrightCustomYear.trim(),
      copyrightCustomText: formData.copyrightCustomText.trim(),
      copyrightCustomTextNe: formData.copyrightCustomTextNe.trim(),
      copyrightAllRightsText: formData.copyrightAllRightsText.trim(),
      copyrightAllRightsTextNe: formData.copyrightAllRightsTextNe.trim(),
      copyrightRightsText: formData.copyrightRightsText.trim() || DEFAULTS.copyrightRightsText,
      copyrightRightsTextNe: formData.copyrightRightsTextNe.trim() || DEFAULTS.copyrightRightsTextNe,
      showRegistrationDetails: formData.showRegistrationDetails,
      developerCredit: formData.developerCredit.trim() || DEFAULTS.developerCredit,
      developerCreditUrl: formData.developerCreditUrl.trim(),
      showDeveloperCredit: formData.showDeveloperCredit,
      footerDescription: formData.footerDescription.trim() || DEFAULTS.footerDescription,
      footerDescriptionNe: formData.footerDescriptionNe.trim() || DEFAULTS.footerDescriptionNe,
      showSocialLinksInFooter: formData.showSocialLinksInFooter,
      showAdminShortcutInFooter: formData.showAdminShortcutInFooter,
      systemNoticeEnabled: formData.systemNoticeEnabled,
      systemNoticeText: formData.systemNoticeText.trim(),
      systemNoticeTextNe: formData.systemNoticeTextNe.trim()
    };

    setIsSaving(true);
    try {
      const ok = await saveSiteIdentity(payload);
      const msg = ok
        ? 'Copyright, developer credits, and system configuration saved and updated live.'
        : 'Configuration saved locally on this device and will sync when connected.';
      setSuccessMessage(msg);
      onNotify?.(msg);
      setTimeout(() => setSuccessMessage(null), 6000);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to save system configuration.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmReset = async () => {
    setConfirmReset(false);
    setErrorMessage(null);
    setSuccessMessage(null);
    setFormData(DEFAULTS);
    setIsSaving(true);
    try {
      const ok = await saveSiteIdentity(DEFAULTS);
      const msg = ok
        ? 'Copyright, developer credits, and general configuration reset to defaults.'
        : 'Defaults applied locally on this device.';
      setSuccessMessage(msg);
      onNotify?.(msg);
      setTimeout(() => setSuccessMessage(null), 6000);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to reset configuration.');
    } finally {
      setIsSaving(false);
    }
  };

  const previewIsNe = previewLang === 'ne';
  const previewYearLabel = previewIsNe ? latinDigitsToDevanagari(previewYearRange) : previewYearRange;
  const previewHolder = previewIsNe
    ? formData.copyrightHolderNe.trim() || DEFAULTS.copyrightHolderNe
    : formData.copyrightHolder.trim() || DEFAULTS.copyrightHolder;
  const previewCustomTemplate = previewIsNe
    ? formData.copyrightCustomTextNe.trim() || formData.copyrightCustomText.trim()
    : formData.copyrightCustomText.trim();
  const previewCopyrightPrefix = previewCustomTemplate
    ? previewCustomTemplate.replace(/\{year\}/gi, previewYearLabel)
    : `© ${previewYearLabel} ${previewHolder}`;
  const previewAllRights = previewIsNe
    ? formData.copyrightAllRightsTextNe.trim()
    : formData.copyrightAllRightsText.trim();
  const previewRights = previewIsNe
    ? formData.copyrightRightsTextNe.trim() || DEFAULTS.copyrightRightsTextNe
    : formData.copyrightRightsText.trim() || DEFAULTS.copyrightRightsText;
  const previewCredit = formData.developerCredit.trim() || DEFAULTS.developerCredit;
  const previewRegDate = (siteIdentity.organizationRegistrationDate || '').trim();
  const previewDao = centralOffice?.daoRegistrationNo
    ? centralOffice.daoRegistrationNo.split('(')[0].trim()
    : previewIsNe
    ? 'दर्ता नं. १४२/०८०/०८१'
    : 'DAO Reg. 142/080/081';
  const previewSwc = centralOffice?.swcAffiliationNo
    ? centralOffice.swcAffiliationNo.split('(')[0].trim()
    : previewIsNe
    ? 'आवद्धता नं. ५६२१४'
    : 'SWC 56214';

  return (
    <div className="space-y-6">
    <form onSubmit={handleSave} className="space-y-6">
      {/* Section Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900 font-poppins flex items-center gap-2.5">
              <Settings2 className="w-5 h-5 text-[#003893]" />
              <span>Copyright, Developer Credits &amp; System Configuration</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Dynamically manage footer copyright ownership, developer attribution, footer visibility toggles, and optional site-wide notices without editing source code.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5">
                <span className="text-[11px] font-bold text-amber-800">Reset all?</span>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="px-2.5 py-1 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-[11px] font-bold cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1 rounded-lg text-[11px] font-bold text-slate-600 hover:bg-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {successMessage && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setSuccessMessage(null)}
              className="text-emerald-600 hover:text-emerald-900 cursor-pointer"
              aria-label="Dismiss success message"
            >
              &times;
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* 1. Copyright Information */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900 font-poppins flex items-center gap-2">
            <Copyright className="w-4 h-4 text-[#DC143C]" />
            <span>Copyright Information</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Controls the copyright statement and rights line rendered across the shared site footer.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="copyrightHolder" className="block text-xs font-bold text-slate-700 mb-1.5">
              Copyright Holder (English)
            </label>
            <input
              id="copyrightHolder"
              type="text"
              name="copyrightHolder"
              value={formData.copyrightHolder}
              onChange={handleTextChange}
              required
              placeholder={DEFAULTS.copyrightHolder}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-semibold focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            />
          </div>

          <div>
            <label htmlFor="copyrightHolderNe" className="block text-xs font-bold text-slate-700 mb-1.5">
              Copyright Holder (Nepali / नेपाली)
            </label>
            <input
              id="copyrightHolderNe"
              type="text"
              name="copyrightHolderNe"
              value={formData.copyrightHolderNe}
              onChange={handleTextChange}
              placeholder={DEFAULTS.copyrightHolderNe}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-semibold focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            />
          </div>

          <label className="sm:col-span-2 flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-blue-200 bg-blue-50/60 cursor-pointer hover:bg-blue-50 transition">
            <div>
              <span className="block text-xs font-bold text-[#003893]">Enable Dynamic Year Updating</span>
              <span className="block text-[11px] text-slate-600">
                Automatically displays the current year ({currentYear}) or a range from Start Year. Turn off to use a fixed year.
              </span>
            </div>
            <input
              type="checkbox"
              checked={formData.copyrightDynamicYear}
              onChange={() => handleToggle('copyrightDynamicYear')}
              className="w-4 h-4 accent-[#003893] cursor-pointer shrink-0"
            />
          </label>

          {formData.copyrightDynamicYear ? (
            <div>
              <label htmlFor="copyrightStartYear" className="block text-xs font-bold text-slate-700 mb-1.5">
                Start Year (Optional)
              </label>
              <input
                id="copyrightStartYear"
                type="text"
                inputMode="numeric"
                maxLength={4}
                name="copyrightStartYear"
                value={formData.copyrightStartYear}
                onChange={handleTextChange}
                placeholder={`Leave blank for ${currentYear} only, or e.g. 2024`}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-semibold tabular-nums focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Renders as <strong className="text-slate-600">&copy; {previewYearRange}</strong> (auto-updates each year).
              </p>
            </div>
          ) : (
            <div>
              <label htmlFor="copyrightCustomYear" className="block text-xs font-bold text-slate-700 mb-1.5">
                Fixed Copyright Year / Range
              </label>
              <input
                id="copyrightCustomYear"
                type="text"
                name="copyrightCustomYear"
                value={formData.copyrightCustomYear}
                onChange={handleTextChange}
                placeholder="e.g. 2025 or 2021–2025"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-semibold tabular-nums focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Static year used while dynamic year updating is turned off.
              </p>
            </div>
          )}

          <div className="flex items-center">
            <label className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100 transition">
              <div>
                <span className="block text-xs font-bold text-slate-800">Show DAO / SWC &amp; Reg. Date</span>
                <span className="block text-[11px] text-slate-500">Include registration numbers alongside copyright.</span>
              </div>
              <input
                type="checkbox"
                checked={formData.showRegistrationDetails}
                onChange={() => handleToggle('showRegistrationDetails')}
                className="w-4 h-4 accent-[#003893] cursor-pointer shrink-0"
              />
            </label>
          </div>

          <div>
            <label htmlFor="copyrightCustomText" className="block text-xs font-bold text-slate-700 mb-1.5">
              Custom Copyright Text (English, Optional)
            </label>
            <input
              id="copyrightCustomText"
              type="text"
              name="copyrightCustomText"
              value={formData.copyrightCustomText}
              onChange={handleTextChange}
              placeholder="e.g. © {year} Bote Youth Community Nepal"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            />
            <p className="text-[10px] text-slate-400 mt-1">Use {'{year}'} to insert the dynamic/fixed year automatically.</p>
          </div>

          <div>
            <label htmlFor="copyrightCustomTextNe" className="block text-xs font-bold text-slate-700 mb-1.5">
              Custom Copyright Text (Nepali / नेपाली, Optional)
            </label>
            <input
              id="copyrightCustomTextNe"
              type="text"
              name="copyrightCustomTextNe"
              value={formData.copyrightCustomTextNe}
              onChange={handleTextChange}
              placeholder="उदाहरण: © {year} बोटे युवा समुदाय नेपाल"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            />
          </div>

          <div>
            <label htmlFor="copyrightAllRightsText" className="block text-xs font-bold text-slate-700 mb-1.5">
              &ldquo;All Rights Reserved&rdquo; Text (English)
            </label>
            <input
              id="copyrightAllRightsText"
              type="text"
              name="copyrightAllRightsText"
              value={formData.copyrightAllRightsText}
              onChange={handleTextChange}
              placeholder={DEFAULTS.copyrightAllRightsText}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            />
          </div>

          <div>
            <label htmlFor="copyrightAllRightsTextNe" className="block text-xs font-bold text-slate-700 mb-1.5">
              &ldquo;All Rights Reserved&rdquo; Text (Nepali / नेपाली)
            </label>
            <input
              id="copyrightAllRightsTextNe"
              type="text"
              name="copyrightAllRightsTextNe"
              value={formData.copyrightAllRightsTextNe}
              onChange={handleTextChange}
              placeholder={DEFAULTS.copyrightAllRightsTextNe}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            />
          </div>

          <div>
            <label htmlFor="copyrightRightsText" className="block text-xs font-bold text-slate-700 mb-1.5">
              Rights / Legal Tagline (English)
            </label>
            <input
              id="copyrightRightsText"
              type="text"
              name="copyrightRightsText"
              value={formData.copyrightRightsText}
              onChange={handleTextChange}
              placeholder={DEFAULTS.copyrightRightsText}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            />
          </div>

          <div>
            <label htmlFor="copyrightRightsTextNe" className="block text-xs font-bold text-slate-700 mb-1.5">
              Rights / Legal Tagline (Nepali / नेपाली)
            </label>
            <input
              id="copyrightRightsTextNe"
              type="text"
              name="copyrightRightsTextNe"
              value={formData.copyrightRightsTextNe}
              onChange={handleTextChange}
              placeholder={DEFAULTS.copyrightRightsTextNe}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            />
          </div>
        </div>
      </div>

      {/* 2. Developer Credits */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 flex-wrap">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-poppins flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[#003893]" />
              <span>Developer Credits</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage the subtle attribution credit shown at the bottom of the footer.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.showDeveloperCredit}
              onChange={() => handleToggle('showDeveloperCredit')}
              className="w-4 h-4 accent-[#003893] cursor-pointer"
            />
            <span>Display in Footer</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="developerCreditText" className="block text-xs font-bold text-slate-700 mb-1.5">
              Developer Credit Text
            </label>
            <input
              id="developerCreditText"
              type="text"
              name="developerCredit"
              value={formData.developerCredit}
              onChange={handleTextChange}
              placeholder={DEFAULTS.developerCredit}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-semibold focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            />
            <p className="text-[10px] text-slate-400 mt-1">Default: {DEFAULTS.developerCredit}</p>
          </div>

          <div>
            <label htmlFor="developerCreditUrl" className="block text-xs font-bold text-slate-700 mb-1.5">
              Developer Website / Profile URL (Optional)
            </label>
            <input
              id="developerCreditUrl"
              type="url"
              name="developerCreditUrl"
              value={formData.developerCreditUrl}
              onChange={handleTextChange}
              placeholder="https://example.com"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            />
            <p className="text-[10px] text-slate-400 mt-1">Leave blank for plain text; valid links open in a new tab.</p>
          </div>
        </div>
      </div>

      {/* 3. General System Configuration */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900 font-poppins flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
            <span>General System Configuration</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure footer summary copy, footer shortcuts, and an optional site-wide announcement banner.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="footerDescription" className="block text-xs font-bold text-slate-700 mb-1.5">
              Footer Organization Summary (English)
            </label>
            <textarea
              id="footerDescription"
              name="footerDescription"
              rows={3}
              value={formData.footerDescription}
              onChange={handleTextChange}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            />
          </div>

          <div>
            <label htmlFor="footerDescriptionNe" className="block text-xs font-bold text-slate-700 mb-1.5">
              Footer Organization Summary (Nepali / नेपाली)
            </label>
            <textarea
              id="footerDescriptionNe"
              name="footerDescriptionNe"
              rows={3}
              value={formData.footerDescriptionNe}
              onChange={handleTextChange}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            />
          </div>

          <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100 transition">
            <div>
              <span className="block text-xs font-bold text-slate-800">Show Social Media Links in Footer</span>
              <span className="block text-[11px] text-slate-500">Toggle the &ldquo;Follow Us&rdquo; social bar in the footer.</span>
            </div>
            <input
              type="checkbox"
              checked={formData.showSocialLinksInFooter}
              onChange={() => handleToggle('showSocialLinksInFooter')}
              className="w-4 h-4 accent-[#003893] cursor-pointer shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100 transition">
            <div>
              <span className="block text-xs font-bold text-slate-800">Show Admin Panel Button in Footer</span>
              <span className="block text-[11px] text-slate-500">Show or hide the quick Admin Panel link in the footer.</span>
            </div>
            <input
              type="checkbox"
              checked={formData.showAdminShortcutInFooter}
              onChange={() => handleToggle('showAdminShortcutInFooter')}
              className="w-4 h-4 accent-[#003893] cursor-pointer shrink-0"
            />
          </label>
        </div>

        {/* Optional Site-Wide System Notice */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-600" />
              <span className="text-sm font-bold text-slate-900">Site-Wide System Notice Banner</span>
            </div>
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.systemNoticeEnabled}
                onChange={() => handleToggle('systemNoticeEnabled')}
                className="w-4 h-4 accent-[#DC143C] cursor-pointer"
              />
              <span>{formData.systemNoticeEnabled ? 'Enabled (Visible to all visitors)' : 'Disabled'}</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="systemNoticeText" className="block text-xs font-bold text-slate-700 mb-1.5">
                Notice Message (English)
              </label>
              <input
                id="systemNoticeText"
                type="text"
                name="systemNoticeText"
                value={formData.systemNoticeText}
                onChange={handleTextChange}
                placeholder="e.g., Scheduled portal update this Friday at 10 PM NPT."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
              />
            </div>
            <div>
              <label htmlFor="systemNoticeTextNe" className="block text-xs font-bold text-slate-700 mb-1.5">
                Notice Message (Nepali / नेपाली)
              </label>
              <input
                id="systemNoticeTextNe"
                type="text"
                name="systemNoticeTextNe"
                value={formData.systemNoticeTextNe}
                onChange={handleTextChange}
                placeholder="उदाहरण: शुक्रबार राति १० बजे पोर्टल अद्यावधिक हुँदैछ।"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4. Live Footer Preview */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#003893]" />
            <span>Live Footer Copyright &amp; Credit Preview</span>
          </h3>
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setPreviewLang('en')}
              className={`px-3 py-1 rounded-md cursor-pointer transition ${
                previewLang === 'en' ? 'bg-white text-[#003893] shadow-xs' : 'text-slate-600'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setPreviewLang('ne')}
              className={`px-3 py-1 rounded-md cursor-pointer transition ${
                previewLang === 'ne' ? 'bg-white text-[#003893] shadow-xs' : 'text-slate-600'
              }`}
            >
              नेपाली
            </button>
          </div>
        </div>

        <div className="rounded-2xl border-t-4 border-[#DC143C] bg-[#003893] text-white p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-blue-100">
            <p>
              {previewCopyrightPrefix}
              {previewAllRights ? ` ${previewAllRights}` : ''}
              {formData.showRegistrationDetails && previewRegDate && (
                <>
                  {' · '}
                  <span>
                    {previewIsNe
                      ? `दर्ता मिति: ${latinDigitsToDevanagari(previewRegDate)}`
                      : `Reg. Date: ${previewRegDate}`}
                  </span>
                </>
              )}
            </p>
            <p>{previewRights}</p>
          </div>
          {formData.showDeveloperCredit && (
            <p className="text-[11px] text-blue-200/80 sm:text-right">
              {isValidOptionalUrl(formData.developerCreditUrl) && formData.developerCreditUrl.trim() ? (
                <span className="inline-flex items-center gap-1 underline underline-offset-2">
                  <span>{previewCredit}</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              ) : (
                previewCredit
              )}
            </p>
          )}
        </div>
      </div>

      {/* Save Action Bar */}
      <div className="flex items-center justify-end gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="bg-[#003893] hover:bg-blue-900 disabled:opacity-75 text-white px-7 py-3 rounded-2xl text-xs font-black shadow-lg transition-all inline-flex items-center gap-2 cursor-pointer"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 text-amber-300 animate-spin" />
              <span>Saving Configuration...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4 text-emerald-300" />
              <span>Save System Configuration</span>
            </>
          )}
        </button>
      </div>
    </form>

    {/* Dedicated JSON Configuration Export & Backup Panel */}
    <AdminConfigBackupCard onNotify={onNotify} />
    </div>
  );
}
