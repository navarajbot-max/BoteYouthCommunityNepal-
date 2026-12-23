/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  LayoutList,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Save,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal
} from 'lucide-react';
import { HomeSectionConfig, HomeSectionId } from '../../types';
import { useCommunityData } from '../../context/CommunityDataContext';
import {
  DEFAULT_HOME_SECTIONS,
  HOME_SECTION_META,
  resolveHomeSections
} from '../../services/homeSectionsConfig';
import AdminStoryOfTheBoteManager from './AdminStoryOfTheBoteManager';

interface AdminHomeSectionsManagerProps {
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export default function AdminHomeSectionsManager({ onNotify }: AdminHomeSectionsManagerProps) {
  const { siteIdentity, saveSiteIdentity } = useCommunityData();
  const [sections, setSections] = useState<HomeSectionConfig[]>(() =>
    resolveHomeSections(siteIdentity?.homeSections)
  );
  const [expandedId, setExpandedId] = useState<HomeSectionId | null>('about-and-purpose');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSections(resolveHomeSections(siteIdentity?.homeSections));
  }, [siteIdentity?.homeSections]);

  const updateSection = (id: HomeSectionId, patch: Partial<HomeSectionConfig>) => {
    setSections((prev) => prev.map((sec) => (sec.id === id ? { ...sec, ...patch } : sec)));
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    setSections((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next.map((sec, idx) => ({ ...sec, order: idx }));
    });
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const defaults = DEFAULT_HOME_SECTIONS.map((s) => ({ ...s }));
      setSections(defaults);
      const ok = await saveSiteIdentity({ homeSections: defaults });
      if (!ok) {
        onNotify('Homepage sections reset locally, but server sync failed.', 'error');
        return;
      }
      onNotify('Homepage section order and titles reset to default.', 'success');
    } catch {
      onNotify('Could not reset homepage sections.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    const visibleCount = sections.filter((s) => s.visible).length;
    if (visibleCount === 0) {
      onNotify('Keep at least one homepage section visible.', 'error');
      return;
    }
    setSaving(true);
    try {
      const normalized = resolveHomeSections(
        sections.map((s, idx) => ({
          ...s,
          order: idx,
          kickerEn: (s.kickerEn || '').trim(),
          kickerNe: (s.kickerNe || '').trim(),
          titleEn: (s.titleEn || '').trim(),
          titleNe: (s.titleNe || '').trim(),
          subtitleEn: (s.subtitleEn || '').trim(),
          subtitleNe: (s.subtitleNe || '').trim()
        }))
      );
      setSections(normalized);
      const ok = await saveSiteIdentity({ homeSections: normalized });
      if (!ok) {
        onNotify('Sections saved locally, but server sync failed. Please verify admin access.', 'error');
        return;
      }
      onNotify('Homepage sections updated and reordered live.', 'success');
    } catch {
      onNotify('Could not save homepage section settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const visibleCount = sections.filter((s) => s.visible).length;

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-[#00225C] text-white p-5 border-b-4 border-[#DC143C] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-amber-200 text-xs font-bold uppercase tracking-wider">
            <LayoutList className="w-4 h-4" />
            <span>Homepage Section Builder</span>
          </div>
          <h3 className="font-display font-bold text-lg sm:text-xl">
            Edit, Adjust &amp; Reorder All Homepage Sections
          </h3>
          <p className="text-xs text-blue-100 max-w-2xl">
            The top sliding banner and slogan stay fixed at the top. Reorder, toggle visibility, adjust spacing, and edit bilingual headings/descriptions for every section below it. Photo &amp; Media Gallery is now inside the three-line navigation menu.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="min-h-[38px] px-3 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Order</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="min-h-[38px] px-4 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Sections'}</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#003893] dark:text-sky-400" />
            <span>
              Homepage Sections ({sections.length}) · {visibleCount} visible
            </span>
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            Fixed at top: Sliding Banner &amp; Official Slogan
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {sections.map((section, idx) => {
            const meta = HOME_SECTION_META[section.id];
            const isExpanded = expandedId === section.id;

            return (
              <div
                key={section.id}
                className={`${section.visible ? '' : 'bg-slate-50/80 dark:bg-slate-950/50 opacity-75'}`}
              >
                <div className="p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        title="Move section up"
                        aria-label={`Move ${meta.label} up`}
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sections.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        title="Move section down"
                        aria-label={`Move ${meta.label} down`}
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="w-6 h-6 rounded-md bg-[#003893]/10 dark:bg-sky-500/20 text-[#003893] dark:text-sky-300 text-xs font-bold inline-flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : section.id)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                        {section.titleEn?.trim() || meta.label}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {meta.label} — {meta.description}
                      </p>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`${meta.label} vertical spacing`}
                      value={section.spacing || 'normal'}
                      onChange={(e) =>
                        updateSection(section.id, {
                          spacing: e.target.value as 'compact' | 'normal' | 'spacious'
                        })
                      }
                      className="h-8 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      <option value="compact">Compact</option>
                      <option value="normal">Normal</option>
                      <option value="spacious">Spacious</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => updateSection(section.id, { visible: !section.visible })}
                      className={`h-8 px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 border cursor-pointer ${
                        section.visible
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {section.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{section.visible ? 'Shown' : 'Hidden'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : section.id)}
                      aria-expanded={isExpanded}
                      className="h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 text-xs font-medium cursor-pointer"
                    >
                      <span>{isExpanded ? 'Close' : 'Edit'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Kicker / Label (English)
                      </label>
                      <input
                        type="text"
                        value={section.kickerEn || ''}
                        onChange={(e) => updateSection(section.id, { kickerEn: e.target.value })}
                        placeholder="Optional eyebrow label"
                        className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Kicker / Label (नेपाली)
                      </label>
                      <input
                        type="text"
                        value={section.kickerNe || ''}
                        onChange={(e) => updateSection(section.id, { kickerNe: e.target.value })}
                        placeholder="वैकल्पिक नेपाली शीर्षक ट्याग"
                        className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Heading Title (English)
                      </label>
                      <input
                        type="text"
                        value={section.titleEn || ''}
                        onChange={(e) => updateSection(section.id, { titleEn: e.target.value })}
                        placeholder={meta.label}
                        className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Heading Title (नेपाली)
                      </label>
                      <input
                        type="text"
                        value={section.titleNe || ''}
                        onChange={(e) => updateSection(section.id, { titleNe: e.target.value })}
                        placeholder="नेपाली मुख्य शीर्षक"
                        className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Description / Subtitle (English)
                      </label>
                      <textarea
                        rows={2}
                        value={section.subtitleEn || ''}
                        onChange={(e) => updateSection(section.id, { subtitleEn: e.target.value })}
                        placeholder="Optional description text shown under the section heading"
                        className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 resize-y"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Description / Subtitle (नेपाली)
                      </label>
                      <textarea
                        rows={2}
                        value={section.subtitleNe || ''}
                        onChange={(e) => updateSection(section.id, { subtitleNe: e.target.value })}
                        placeholder="वैकल्पिक नेपाली विवरण"
                        className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 resize-y"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="min-h-[42px] px-6 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Homepage Sections'}</span>
        </button>
      </div>

      <AdminStoryOfTheBoteManager onNotify={onNotify} />
    </div>
  );
}
