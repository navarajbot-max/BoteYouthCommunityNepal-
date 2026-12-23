/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useCommunityData } from '../../context/CommunityDataContext';
import {
  Check,
  Loader2,
  MapPin,
  Phone,
  Mail,
  Globe,
  Sparkles,
  AlertCircle,
  Calendar,
  X
} from 'lucide-react';

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (year < 1900 || year > new Date().getFullYear() + 1) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function formatReadableDate(iso: string): string {
  if (!isValidIsoDate(iso)) return iso;
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  });
}

export default function AdminSiteIdentityForm() {
  const { siteIdentity, saveSiteIdentity } = useCommunityData();

  const [formData, setFormData] = useState({
    siteName: siteIdentity.siteName || 'BoteYouthCommunityNepal',
    tagline: siteIdentity.tagline || 'Preserving Heritage • Empowering the Future',
    location: siteIdentity.location || 'Karmaiya,Sarlahi Ward 11, Bagmati Municipality, Sarlahi, Nepal',
    contactPhone: siteIdentity.contactPhone || '+977-9800000001',
    contactEmail: siteIdentity.contactEmail || 'boteyouthcommunitynepal@gmail.com',
    aboutSummary:
      siteIdentity.aboutSummary ||
      'The official collective of Bote youth and elders dedicated to indigenous river protection, Tarahi Bote language preservation, and youth empowerment in Sarlahi and across Nepal.',
    organizationRegistrationDate: siteIdentity.organizationRegistrationDate || '',
    organizationEstablishmentDate: siteIdentity.organizationEstablishmentDate || '',
    organizationEstablishmentDateNe: siteIdentity.organizationEstablishmentDateNe || '',
    organizationRegistrationNo: siteIdentity.organizationRegistrationNo || '',
    organizationAffiliationNo: siteIdentity.organizationAffiliationNo || '',
    showOrgNumbersInHeader: siteIdentity.showOrgNumbersInHeader !== false
  });

  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync state if external siteIdentity changes
  useEffect(() => {
    setFormData({
      siteName: siteIdentity.siteName || 'BoteYouthCommunityNepal',
      tagline: siteIdentity.tagline || 'Preserving Heritage • Empowering the Future',
      location: siteIdentity.location || 'Karmaiya,Sarlahi Ward 11, Bagmati Municipality, Sarlahi, Nepal',
      contactPhone: siteIdentity.contactPhone || '+977-9800000001',
      contactEmail: siteIdentity.contactEmail || 'boteyouthcommunitynepal@gmail.com',
      aboutSummary: siteIdentity.aboutSummary || '',
      organizationRegistrationDate: siteIdentity.organizationRegistrationDate || '',
      organizationEstablishmentDate: siteIdentity.organizationEstablishmentDate || '',
      organizationEstablishmentDateNe: siteIdentity.organizationEstablishmentDateNe || '',
      organizationRegistrationNo: siteIdentity.organizationRegistrationNo || '',
      organizationAffiliationNo: siteIdentity.organizationAffiliationNo || '',
      showOrgNumbersInHeader: siteIdentity.showOrgNumbersInHeader !== false
    });
  }, [siteIdentity]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    const trimmedEmail = formData.contactEmail.trim();
    const trimmedDate = formData.organizationRegistrationDate.trim();

    if (!formData.siteName.trim() || !formData.tagline.trim() || !formData.location.trim()) {
      setErrorMessage('Site Name, Official Tagline, and Headquarters Location are required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid official contact email address.');
      return;
    }
    if (trimmedDate && !isValidIsoDate(trimmedDate)) {
      setErrorMessage('Please enter a valid Organization Registration Date (YYYY-MM-DD).');
      return;
    }

    const payload = {
      ...formData,
      siteName: formData.siteName.trim(),
      tagline: formData.tagline.trim(),
      location: formData.location.trim(),
      contactPhone: formData.contactPhone.trim(),
      contactEmail: trimmedEmail,
      aboutSummary: formData.aboutSummary.trim(),
      organizationRegistrationDate: trimmedDate,
      organizationEstablishmentDate: formData.organizationEstablishmentDate.trim(),
      organizationEstablishmentDateNe: formData.organizationEstablishmentDateNe.trim(),
      organizationRegistrationNo: formData.organizationRegistrationNo.trim(),
      organizationAffiliationNo: formData.organizationAffiliationNo.trim(),
      showOrgNumbersInHeader: formData.showOrgNumbersInHeader
    };

    setIsSaving(true);
    try {
      const ok = await saveSiteIdentity(payload);
      if (ok) {
        setSuccessMessage('Organization details, header registration/affiliation numbers, establishment date, and registration date saved live.');
      } else {
        setSuccessMessage('Settings saved locally on this device and will sync when connected.');
      }
      setTimeout(() => setSuccessMessage(null), 6000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save site identity.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
      <div>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-lg font-bold text-slate-900 font-poppins flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#003893]" />
            <span>Community Site Identity &amp; Contact Info</span>
          </h3>
          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Real-Time Cloud Broadcast Active</span>
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Update official community contact details and organization registration date. Manage copyright &amp; developer credits in Copyright &amp; System Config.
        </p>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button type="button" onClick={() => setSuccessMessage(null)} className="text-emerald-500 hover:text-emerald-800 cursor-pointer">
            &times;
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Site Name
          </label>
          <input
            type="text"
            name="siteName"
            value={formData.siteName}
            onChange={handleChange}
            required
            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-semibold focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            placeholder="BoteYouthCommunityNepal"
          />
          <p className="text-[10px] text-slate-400 mt-1">Displayed on the top navigation bar and meta titles.</p>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Official Tagline
          </label>
          <input
            type="text"
            name="tagline"
            value={formData.tagline}
            onChange={handleChange}
            required
            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-semibold focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            placeholder="Preserving Heritage • Empowering the Future"
          />
          <p className="text-[10px] text-slate-400 mt-1">Official motto displayed under the community brand.</p>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-red-500" />
            <span>Headquarters Location</span>
          </label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            required
            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-semibold focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            placeholder="Karmaiya,Sarlahi Ward 11, Bagmati Municipality, Sarlahi, Nepal"
          />
          <p className="text-[10px] text-slate-400 mt-1">Primary physical secretariat location in Karmaiya, Sarlahi.</p>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-emerald-600" />
            <span>Official Contact Phone</span>
          </label>
          <input
            type="text"
            name="contactPhone"
            value={formData.contactPhone}
            onChange={handleChange}
            required
            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-semibold focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            placeholder="+977-9800000001"
          />
          <p className="text-[10px] text-slate-400 mt-1">Direct official helpline for youth and community inquiries.</p>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-blue-600" />
            <span>Official Contact Email</span>
          </label>
          <input
            type="email"
            name="contactEmail"
            value={formData.contactEmail}
            onChange={handleChange}
            required
            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-semibold focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            placeholder="boteyouthcommunitynepal@gmail.com"
          />
          <p className="text-[10px] text-slate-400 mt-1">Official inbox for national and international correspondence.</p>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="organizationRegistrationDate"
            className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5 text-[#DC143C]" />
            <span>Organization Registration Date</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              id="organizationRegistrationDate"
              type="date"
              name="organizationRegistrationDate"
              value={formData.organizationRegistrationDate}
              onChange={handleChange}
              className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-semibold focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            />
            {formData.organizationRegistrationDate && (
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, organizationRegistrationDate: '' }))}
                className="p-2.5 rounded-xl border border-slate-200 text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                title="Clear registration date"
                aria-label="Clear registration date"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <p className="text-[10px] text-slate-400 mt-1">
            {formData.organizationRegistrationDate && isValidIsoDate(formData.organizationRegistrationDate)
              ? `Preview in footer: Registered ${formatReadableDate(formData.organizationRegistrationDate)}`
              : 'Shown alongside DAO & SWC registration details in the footer.'}
          </p>
        </div>

        {/* Organization Header: Establishment Date, Registration No & Affiliation No */}
        <div className="sm:col-span-2 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h4 className="text-xs font-bold text-[#003893] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#DC143C]" />
                <span>Organization Header — Establishment Date, Reg. No. &amp; Affiliation No.</span>
              </h4>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Displayed dynamically directly beneath the organization name in the public header. Registration and affiliation numbers have been moved out of the footer.
              </p>
            </div>
            {(formData.organizationEstablishmentDate ||
              formData.organizationEstablishmentDateNe ||
              (formData.showOrgNumbersInHeader &&
                (formData.organizationRegistrationNo || formData.organizationAffiliationNo))) && (
              <div className="px-3 py-1.5 rounded-xl bg-[#003893] text-white text-left leading-tight shrink-0 max-w-full">
                <span className="block text-xs font-bold">Bote Youth Community</span>
                <span className="block text-[10px] text-amber-200 font-medium truncate max-w-[280px]">
                  {[
                    formData.organizationEstablishmentDate.trim() ||
                      formData.organizationEstablishmentDateNe.trim(),
                    formData.showOrgNumbersInHeader ? formData.organizationRegistrationNo.trim() : '',
                    formData.showOrgNumbersInHeader ? formData.organizationAffiliationNo.trim() : ''
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="organizationEstablishmentDate"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Establishment Date (English)
              </label>
              <input
                id="organizationEstablishmentDate"
                type="text"
                name="organizationEstablishmentDate"
                value={formData.organizationEstablishmentDate}
                onChange={handleChange}
                placeholder="e.g. Est. 2078 BS (2021 AD)"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-900 font-semibold focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
              />
            </div>
            <div>
              <label
                htmlFor="organizationEstablishmentDateNe"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Establishment Date (Nepali / नेपाली)
              </label>
              <input
                id="organizationEstablishmentDateNe"
                type="text"
                name="organizationEstablishmentDateNe"
                value={formData.organizationEstablishmentDateNe}
                onChange={handleChange}
                placeholder="उदाहरण: स्थापना: २०७८ वि.सं."
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-900 font-semibold focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
              />
            </div>

            <div>
              <label
                htmlFor="organizationRegistrationNo"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Registration Number (Header)
              </label>
              <input
                id="organizationRegistrationNo"
                type="text"
                name="organizationRegistrationNo"
                value={formData.organizationRegistrationNo}
                onChange={handleChange}
                placeholder="e.g. DAO Reg. 142/080/081"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-900 font-semibold focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
              />
            </div>

            <div>
              <label
                htmlFor="organizationAffiliationNo"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Affiliation Number (Header)
              </label>
              <input
                id="organizationAffiliationNo"
                type="text"
                name="organizationAffiliationNo"
                value={formData.organizationAffiliationNo}
                onChange={handleChange}
                placeholder="e.g. SWC 56214"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-900 font-semibold focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
              />
            </div>

            <label className="sm:col-span-2 flex items-center justify-between gap-3 p-3 rounded-xl border border-blue-200 bg-white cursor-pointer hover:bg-blue-50/40 transition">
              <div>
                <span className="block text-xs font-bold text-slate-900">
                  Show Registration &amp; Affiliation Numbers in Public Header
                </span>
                <span className="block text-[11px] text-slate-500">
                  Toggle visibility directly beneath the organization name in the site header.
                </span>
              </div>
              <input
                type="checkbox"
                checked={formData.showOrgNumbersInHeader}
                onChange={() =>
                  setFormData((prev) => ({
                    ...prev,
                    showOrgNumbersInHeader: !prev.showOrgNumbersInHeader
                  }))
                }
                className="w-4 h-4 accent-[#003893] cursor-pointer shrink-0"
              />
            </label>
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Official Community Mission Summary
          </label>
          <textarea
            name="aboutSummary"
            rows={3}
            value={formData.aboutSummary}
            onChange={handleChange}
            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#003893] focus:ring-1 focus:ring-[#003893] transition"
            placeholder="The official collective of Bote youth and community elders dedicated to indigenous river protection, Tarahi Bote language preservation..."
          />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-4">
        <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Clicking 'Save Site Identity' writes directly to cloud and updates all active users.</span>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="bg-[#003893] hover:bg-blue-900 disabled:opacity-75 text-white px-7 py-3 rounded-2xl text-xs font-black shadow-lg transition-all flex items-center gap-2 cursor-pointer"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 text-amber-300 animate-spin" />
              <span>Saving &amp; Broadcasting Live...</span>
            </>
          ) : (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Save Site Identity</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
