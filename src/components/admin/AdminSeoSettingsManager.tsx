/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Globe, Save, CheckCircle2, Search, Eye, EyeOff } from 'lucide-react';
import { SeoSettingsConfig } from '../../types';
import { communityRepository } from '../../services/communityRepository';
import { useLanguage } from '../../context/LanguageContext';

interface AdminSeoSettingsManagerProps {
  onNotify: (msg: string) => void;
}

export default function AdminSeoSettingsManager({ onNotify }: AdminSeoSettingsManagerProps) {
  const { isNepali } = useLanguage();
  const [seo, setSeo] = useState<SeoSettingsConfig>(() => communityRepository.getSeoSettings().data);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await communityRepository.saveSeoSettings(seo);
    setSaving(false);
    onNotify(
      res.error
        ? isNepali ? 'SEO सेटिङ स्थानीय रूपमा सुरक्षित भयो।' : 'SEO settings saved locally.'
        : isNepali ? 'द्विभाषिक SEO सेटिङ तुरुन्त लागू भयो।' : 'Bilingual SEO settings saved & applied live.'
    );
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300 flex items-center gap-2">
            <Search className="w-4 h-4 text-[#DC143C]" />
            <span>{isNepali ? 'SEO सेटिङ (नेपाली र अंग्रेजी)' : 'Bilingual SEO & Social Sharing Settings'}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isNepali
              ? 'खोज इन्जिन र सामाजिक सञ्जालमा देखिने शीर्षक, विवरण र क्यानोनिकल URL व्यवस्था गर्नुहोस्।'
              : 'Manage English and Nepali meta tags, keywords, Open Graph preview, canonical URL, and search indexing.'}
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="min-h-[38px] px-4 rounded-lg bg-[#DC143C] hover:bg-[#B81031] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Saving...' : isNepali ? 'SEO सुरक्षित गर्नुहोस्' : 'Save SEO Settings'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Meta Title (English)
            </label>
            <input
              type="text"
              value={seo.metaTitleEn}
              onChange={(e) => setSeo({ ...seo, metaTitleEn: e.target.value })}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Meta Description (English)
            </label>
            <textarea
              rows={2}
              value={seo.metaDescriptionEn}
              onChange={(e) => setSeo({ ...seo, metaDescriptionEn: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Meta Title (Nepali / नेपाली)
            </label>
            <input
              type="text"
              value={seo.metaTitleNe}
              onChange={(e) => setSeo({ ...seo, metaTitleNe: e.target.value })}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Meta Description (Nepali / नेपाली)
            </label>
            <textarea
              rows={2}
              value={seo.metaDescriptionNe}
              onChange={(e) => setSeo({ ...seo, metaDescriptionNe: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Keywords (comma-separated)
            </label>
            <input
              type="text"
              value={seo.keywords}
              onChange={(e) => setSeo({ ...seo, keywords: e.target.value })}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Canonical URL
              </label>
              <input
                type="url"
                value={seo.canonicalUrl}
                onChange={(e) => setSeo({ ...seo, canonicalUrl: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Open Graph Image
              </label>
              <input
                type="text"
                value={seo.ogImage}
                onChange={(e) => setSeo({ ...seo, ogImage: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={seo.indexingEnabled}
                onChange={(e) => setSeo({ ...seo, indexingEnabled: e.target.checked })}
                className="accent-[#003893]"
              />
              {seo.indexingEnabled ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
              <span>Search Engine Indexing (index, follow)</span>
            </label>
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={seo.sitemapEnabled}
                onChange={(e) => setSeo({ ...seo, sitemapEnabled: e.target.checked })}
                className="accent-[#003893]"
              />
              <Globe className="w-3.5 h-3.5 text-[#003893]" />
              <span>Include in sitemap.xml</span>
            </label>
          </div>
        </div>

        {/* Live Social & Search Preview */}
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50 dark:bg-slate-950 space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Google Search Preview ({isNepali ? 'नेपाली' : 'English'})
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-400 font-mono truncate">
              {seo.canonicalUrl || 'https://boteyouthcommunity.org.np'}
            </p>
            <p className="text-base font-semibold text-[#003893] dark:text-sky-400 leading-snug">
              {isNepali ? seo.metaTitleNe || seo.metaTitleEn : seo.metaTitleEn}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
              {isNepali ? seo.metaDescriptionNe || seo.metaDescriptionEn : seo.metaDescriptionEn}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-950">
            <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
              Open Graph Social Card Preview
            </p>
            <img
              src={seo.ogImage || '/images/hero_bagmati_river.jpg'}
              alt="Open Graph preview"
              className="w-full h-36 object-cover bg-slate-100"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/images/hero_bagmati_river.jpg';
              }}
            />
            <div className="p-3 space-y-0.5">
              <p className="text-[10px] uppercase text-slate-500 font-mono truncate">
                {(seo.canonicalUrl || 'boteyouthcommunity.org.np').replace(/^https?:\/\//, '')}
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                {seo.metaTitleEn}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                {seo.metaDescriptionEn}
              </p>
            </div>
          </div>

          {seo.updatedAt && (
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Last updated: {new Date(seo.updatedAt).toLocaleString()}</span>
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
