/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Save,
  X,
  Plus,
  Trash2,
  RotateCcw,
  Lock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Anchor,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { TabType } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useCommunityData } from '../context/CommunityDataContext';
import {
  DEFAULT_STORY_OF_THE_BOTE,
  STORY_TAB_OPTIONS,
  StoryOfTheBoteData,
  StoryRoleItem,
  StoryThreatItem,
  StorySaveError,
  saveStoryOfTheBote
} from '../services/storyOfTheBoteConfig';

interface StoryOfTheBoteFormProps {
  initialData: StoryOfTheBoteData;
  onSaved: (updated: StoryOfTheBoteData) => void;
  onCancel: () => void;
}

type EditLang = 'en' | 'ne';

function cloneStory(data: StoryOfTheBoteData): StoryOfTheBoteData {
  return {
    ...data,
    stats: data.stats.map((s) => ({ ...s })),
    traditionalRoles: data.traditionalRoles.map((r) => ({ ...r })),
    pillars: data.pillars.map((p) => ({ ...p })),
    existentialThreats: data.existentialThreats.map((t) => ({ ...t }))
  };
}

export default function StoryOfTheBoteForm({
  initialData,
  onSaved,
  onCancel
}: StoryOfTheBoteFormProps) {
  const { isNepali } = useLanguage();
  const { isAdminAuthenticated, adminPasscode, adminEmail } = useCommunityData();

  const [draft, setDraft] = useState<StoryOfTheBoteData>(() => cloneStory(initialData));
  const [editLang, setEditLang] = useState<EditLang>(isNepali ? 'ne' : 'en');
  const [passcodeInput, setPasscodeInput] = useState<string>('');
  const [needsPasscode, setNeedsPasscode] = useState<boolean>(!isAdminAuthenticated);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  const inputClass =
    'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#003893]/40 focus:border-[#003893] dark:focus:border-sky-400 transition';
  const labelClass = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1';

  const updateRole = (idx: number, patch: Partial<StoryRoleItem>) => {
    setDraft((prev) => {
      const next = [...prev.traditionalRoles];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, traditionalRoles: next };
    });
  };

  const addRole = () => {
    if (draft.traditionalRoles.length >= 12) return;
    setDraft((prev) => ({
      ...prev,
      traditionalRoles: [
        ...prev.traditionalRoles,
        {
          id: `role-${Date.now()}`,
          titleEn: '',
          titleNe: '',
          descEn: '',
          descNe: '',
          tab: 'history'
        }
      ]
    }));
  };

  const removeRole = (idx: number) => {
    if (draft.traditionalRoles.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      traditionalRoles: prev.traditionalRoles.filter((_, i) => i !== idx)
    }));
  };

  const updateThreat = (idx: number, patch: Partial<StoryThreatItem>) => {
    setDraft((prev) => {
      const next = [...prev.existentialThreats];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, existentialThreats: next };
    });
  };

  const addThreat = () => {
    if (draft.existentialThreats.length >= 10) return;
    setDraft((prev) => ({
      ...prev,
      existentialThreats: [
        ...prev.existentialThreats,
        {
          id: `threat-${Date.now()}`,
          titleEn: '',
          titleNe: '',
          descEn: '',
          descNe: '',
          actionLabelEn: 'Learn more',
          actionLabelNe: 'थप हेर्नुहोस्',
          tab: 'about'
        }
      ]
    }));
  };

  const removeThreat = (idx: number) => {
    if (draft.existentialThreats.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      existentialThreats: prev.existentialThreats.filter((_, i) => i !== idx)
    }));
  };

  const handleResetDefaults = () => {
    setDraft(cloneStory(DEFAULT_STORY_OF_THE_BOTE));
    setError('');
    setSuccessMsg(
      isNepali
        ? 'पूर्वनिर्धारित सामग्री लोड गरियो। सुरक्षित गर्न "बचत गर्नुहोस्" थिच्नुहोस्।'
        : 'Default content loaded. Click Save Changes to persist to the backend.'
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const titleEn = draft.titleEn.trim();
    const introEn = draft.introductionEn.trim();
    if (!titleEn && !draft.titleNe.trim()) {
      setError(isNepali ? 'कृपया खण्डको शीर्षक लेख्नुहोस्।' : 'Please enter a section title.');
      return;
    }
    if (!introEn && !draft.introductionNe.trim()) {
      setError(isNepali ? 'कृपया परिचय लेख्नुहोस्।' : 'Please enter an introduction.');
      return;
    }

    const passcodeToUse = passcodeInput.trim() || (isAdminAuthenticated ? adminPasscode.trim() : '');
    const emailToUse = isAdminAuthenticated ? adminEmail.trim() : undefined;

    if (!passcodeToUse && !emailToUse) {
      setNeedsPasscode(true);
      setError(
        isNepali
          ? 'ब्याकएन्डमा सुरक्षित गर्न कृपया एडमिन पासकोड हाल्नुहोस्।'
          : 'Please enter the admin passcode to save changes to the backend.'
      );
      return;
    }

    setSaving(true);
    try {
      const saved = await saveStoryOfTheBote(draft, {
        adminPasscode: passcodeToUse || undefined,
        adminEmail: emailToUse || undefined
      });
      setSuccessMsg(
        isNepali
          ? 'बोटे समुदायको कथा सफलतापूर्वक ब्याकएन्डमा सुरक्षित गरियो।'
          : 'Story of the Bote saved to the backend.'
      );
      onSaved(saved);
    } catch (err: any) {
      if (err instanceof StorySaveError && (err.status === 401 || err.status === 403)) {
        setNeedsPasscode(true);
      }
      setError(
        err?.message ||
          (isNepali ? 'सामग्री सुरक्षित गर्न सकिएन। पुन: प्रयास गर्नुहोस्।' : 'Could not save changes. Please try again.')
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isAdminAuthenticated) {
    return null;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#003893]/25 dark:border-sky-500/30 bg-slate-50/90 dark:bg-slate-950/60 p-4 sm:p-6 space-y-6"
    >
      {/* Form Header & Language Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-0.5">
          <h3 className="font-display font-bold text-base sm:text-lg text-[#003893] dark:text-sky-300">
            {isNepali ? 'बोटे समुदायको कथा सम्पादन फारम' : 'Edit Story of the Bote'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {isNepali
              ? 'शीर्षक, परिचय, परम्परागत भूमिका र अस्तित्वका खतराहरू अद्यावधिक गरी ब्याकएन्डमा सुरक्षित गर्नुहोस्।'
              : 'Update the section title, introduction, traditional roles, and existential threats. Changes save directly to the backend.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
            <button
              type="button"
              onClick={() => setEditLang('en')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
                editLang === 'en'
                  ? 'bg-[#003893] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setEditLang('ne')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
                editLang === 'ne'
                  ? 'bg-[#003893] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              नेपाली
            </button>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label={isNepali ? 'फारम बन्द गर्नुहोस्' : 'Close form'}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 1. Section Title & Introduction */}
      <fieldset className="space-y-4">
        <legend className="text-sm font-bold text-slate-900 dark:text-slate-100 inline-flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#003893] dark:text-sky-400" aria-hidden="true" />
          <span>{isNepali ? 'खण्डको शीर्षक र परिचय' : 'Section Title & Introduction'}</span>
        </legend>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass} htmlFor="story-title">
              {editLang === 'en' ? 'Section Title (English)' : 'खण्डको शीर्षक (नेपाली)'}
            </label>
            <input
              id="story-title"
              type="text"
              required={editLang === 'en'}
              maxLength={editLang === 'en' ? 140 : 180}
              value={editLang === 'en' ? draft.titleEn : draft.titleNe}
              onChange={(e) =>
                setDraft((prev) =>
                  editLang === 'en' ? { ...prev, titleEn: e.target.value } : { ...prev, titleNe: e.target.value }
                )
              }
              className={inputClass}
              placeholder={editLang === 'en' ? 'Story of the Bote' : 'बोटे समुदायको कथा'}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="story-kicker">
              {editLang === 'en' ? 'Eyebrow / Kicker (English)' : 'माथिल्लो उप-शीर्षक (नेपाली)'}
            </label>
            <input
              id="story-kicker"
              type="text"
              maxLength={editLang === 'en' ? 100 : 120}
              value={editLang === 'en' ? draft.kickerEn : draft.kickerNe}
              onChange={(e) =>
                setDraft((prev) =>
                  editLang === 'en' ? { ...prev, kickerEn: e.target.value } : { ...prev, kickerNe: e.target.value }
                )
              }
              className={inputClass}
              placeholder={editLang === 'en' ? 'Indigenous Heritage & Identity' : 'आदिवासी पहिचान र इतिहास'}
            />
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="story-intro">
            {editLang === 'en' ? 'Introduction (English)' : 'परिचय (नेपाली)'}
          </label>
          <textarea
            id="story-intro"
            rows={4}
            required={editLang === 'en'}
            maxLength={editLang === 'en' ? 1500 : 1800}
            value={editLang === 'en' ? draft.introductionEn : draft.introductionNe}
            onChange={(e) =>
              setDraft((prev) =>
                editLang === 'en'
                  ? { ...prev, introductionEn: e.target.value }
                  : { ...prev, introductionNe: e.target.value }
              )
            }
            className={inputClass}
            placeholder={
              editLang === 'en'
                ? 'Describe the Bote community, river systems, population, and endangered language...'
                : 'बोटे समुदाय, नदी प्रणाली, जनसंख्या र भाषाको परिचय लेख्नुहोस्...'
            }
          />
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {draft.stats.map((stat, idx) => (
            <div
              key={`stat-${idx}`}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2"
            >
              <div>
                <label className={labelClass} htmlFor={`stat-val-${idx}`}>
                  {isNepali ? `तथ्याङ्क ${idx + 1} मान` : `Metric ${idx + 1} Value`}
                </label>
                <input
                  id={`stat-val-${idx}`}
                  type="text"
                  maxLength={editLang === 'en' ? 40 : 50}
                  value={editLang === 'en' ? stat.valueEn : stat.valueNe}
                  onChange={(e) =>
                    setDraft((prev) => {
                      const next = [...prev.stats];
                      next[idx] =
                        editLang === 'en'
                          ? { ...next[idx], valueEn: e.target.value }
                          : { ...next[idx], valueNe: e.target.value };
                      return { ...prev, stats: next };
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor={`stat-lbl-${idx}`}>
                  {isNepali ? 'विवरण' : 'Label'}
                </label>
                <input
                  id={`stat-lbl-${idx}`}
                  type="text"
                  maxLength={editLang === 'en' ? 80 : 100}
                  value={editLang === 'en' ? stat.labelEn : stat.labelNe}
                  onChange={(e) =>
                    setDraft((prev) => {
                      const next = [...prev.stats];
                      next[idx] =
                        editLang === 'en'
                          ? { ...next[idx], labelEn: e.target.value }
                          : { ...next[idx], labelNe: e.target.value };
                      return { ...prev, stats: next };
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          ))}
        </div>
      </fieldset>

      {/* 2. Traditional Roles */}
      <fieldset className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <legend className="text-sm font-bold text-slate-900 dark:text-slate-100 inline-flex items-center gap-2">
            <Anchor className="w-4 h-4 text-[#003893] dark:text-sky-400" aria-hidden="true" />
            <span>
              {isNepali ? 'परम्परागत भूमिकाहरू' : 'Traditional Roles'} ({draft.traditionalRoles.length})
            </span>
          </legend>
          <button
            type="button"
            onClick={addRole}
            disabled={draft.traditionalRoles.length >= 12}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border border-[#003893]/30 text-[#003893] dark:text-sky-300 hover:bg-[#003893]/5 disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isNepali ? 'भूमिका थप्नुहोस्' : 'Add Role'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {draft.traditionalRoles.map((role, idx) => (
            <div
              key={role.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {isNepali ? `भूमिका ${idx + 1}` : `Role ${idx + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() => removeRole(idx)}
                  disabled={draft.traditionalRoles.length <= 1}
                  aria-label={isNepali ? 'भूमिका हटाउनुहोस्' : 'Remove role'}
                  className="text-slate-400 hover:text-[#DC143C] disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor={`role-title-${idx}`}>
                    {isNepali ? 'शीर्षक' : 'Title'}
                  </label>
                  <input
                    id={`role-title-${idx}`}
                    type="text"
                    maxLength={editLang === 'en' ? 100 : 120}
                    value={editLang === 'en' ? role.titleEn : role.titleNe}
                    onChange={(e) =>
                      updateRole(
                        idx,
                        editLang === 'en' ? { titleEn: e.target.value } : { titleNe: e.target.value }
                      )
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor={`role-tab-${idx}`}>
                    {isNepali ? 'लिङ्क पृष्ठ' : 'Link Page'}
                  </label>
                  <select
                    id={`role-tab-${idx}`}
                    value={role.tab}
                    onChange={(e) => updateRole(idx, { tab: e.target.value as TabType })}
                    className={inputClass}
                  >
                    {STORY_TAB_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isNepali ? opt.labelNe : opt.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className={labelClass} htmlFor={`role-desc-${idx}`}>
                  {isNepali ? 'विवरण' : 'Description'}
                </label>
                <textarea
                  id={`role-desc-${idx}`}
                  rows={2}
                  maxLength={editLang === 'en' ? 400 : 500}
                  value={editLang === 'en' ? role.descEn : role.descNe}
                  onChange={(e) =>
                    updateRole(
                      idx,
                      editLang === 'en' ? { descEn: e.target.value } : { descNe: e.target.value }
                    )
                  }
                  className={inputClass}
                />
              </div>
            </div>
          ))}
        </div>
      </fieldset>

      {/* 3. Existential Threats */}
      <fieldset className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <legend className="text-sm font-bold text-slate-900 dark:text-slate-100 inline-flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />
            <span>
              {isNepali ? 'अस्तित्वमाथिका प्रमुख खतराहरू' : 'Existential Threats'} ({draft.existentialThreats.length})
            </span>
          </legend>
          <button
            type="button"
            onClick={addThreat}
            disabled={draft.existentialThreats.length >= 10}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border border-[#DC143C]/30 text-[#DC143C] dark:text-rose-400 hover:bg-[#DC143C]/5 disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isNepali ? 'चुनौती थप्नुहोस्' : 'Add Threat'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {draft.existentialThreats.map((threat, idx) => (
            <div
              key={threat.id}
              className="rounded-xl border border-rose-200/80 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#DC143C] dark:text-rose-400">
                  {isNepali ? `खतरा ${idx + 1}` : `Threat ${idx + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() => removeThreat(idx)}
                  disabled={draft.existentialThreats.length <= 1}
                  aria-label={isNepali ? 'खतरा हटाउनुहोस्' : 'Remove threat'}
                  className="text-slate-400 hover:text-[#DC143C] disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div>
                <label className={labelClass} htmlFor={`threat-title-${idx}`}>
                  {isNepali ? 'शीर्षक' : 'Title'}
                </label>
                <input
                  id={`threat-title-${idx}`}
                  type="text"
                  maxLength={editLang === 'en' ? 140 : 180}
                  value={editLang === 'en' ? threat.titleEn : threat.titleNe}
                  onChange={(e) =>
                    updateThreat(
                      idx,
                      editLang === 'en' ? { titleEn: e.target.value } : { titleNe: e.target.value }
                    )
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor={`threat-desc-${idx}`}>
                  {isNepali ? 'विवरण' : 'Description'}
                </label>
                <textarea
                  id={`threat-desc-${idx}`}
                  rows={2}
                  maxLength={editLang === 'en' ? 500 : 600}
                  value={editLang === 'en' ? threat.descEn : threat.descNe}
                  onChange={(e) =>
                    updateThreat(
                      idx,
                      editLang === 'en' ? { descEn: e.target.value } : { descNe: e.target.value }
                    )
                  }
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className={labelClass} htmlFor={`threat-action-${idx}`}>
                    {isNepali ? 'बटन पाठ' : 'Link Label'}
                  </label>
                  <input
                    id={`threat-action-${idx}`}
                    type="text"
                    maxLength={editLang === 'en' ? 60 : 80}
                    value={editLang === 'en' ? threat.actionLabelEn : threat.actionLabelNe}
                    onChange={(e) =>
                      updateThreat(
                        idx,
                        editLang === 'en'
                          ? { actionLabelEn: e.target.value }
                          : { actionLabelNe: e.target.value }
                      )
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor={`threat-tab-${idx}`}>
                    {isNepali ? 'लिङ्क पृष्ठ' : 'Link Page'}
                  </label>
                  <select
                    id={`threat-tab-${idx}`}
                    value={threat.tab}
                    onChange={(e) => updateThreat(idx, { tab: e.target.value as TabType })}
                    className={inputClass}
                  >
                    {STORY_TAB_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isNepali ? opt.labelNe : opt.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </fieldset>

      {/* Admin Passcode Verification (shown when not yet authenticated or server rejects auth) */}
      {needsPasscode && (
        <div className="rounded-xl border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 space-y-2">
          <label
            htmlFor="story-admin-passcode"
            className="text-xs font-bold text-amber-900 dark:text-amber-300 inline-flex items-center gap-1.5"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isNepali
                ? 'ब्याकएन्डमा सुरक्षित गर्न एडमिन पासकोड हाल्नुहोस्'
                : 'Admin Passcode Required to Save to Backend'}
            </span>
          </label>
          <input
            id="story-admin-passcode"
            type="password"
            autoComplete="current-password"
            value={passcodeInput}
            onChange={(e) => setPasscodeInput(e.target.value)}
            placeholder={isNepali ? 'एडमिन पासकोड...' : 'Enter admin passcode...'}
            className={inputClass}
          />
        </div>
      )}

      {/* Feedback Messages */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-xs sm:text-sm text-[#B80F30] dark:text-rose-300 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div
          role="status"
          className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={handleResetDefaults}
          disabled={saving}
          className="min-h-[40px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isNepali ? 'पूर्वनिर्धारित राख्नुहोस्' : 'Reset Defaults'}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="min-h-[40px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 transition cursor-pointer disabled:opacity-50"
          >
            {isNepali ? 'रद्द गर्नुहोस्' : 'Cancel'}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-[40px] px-5 rounded-lg bg-[#003893] hover:bg-[#002B70] active:scale-[0.98] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-60 shadow-xs"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{isNepali ? 'बचत हुँदैछ...' : 'Saving...'}</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>{isNepali ? 'ब्याकएन्डमा सुरक्षित गर्नुहोस्' : 'Save Changes'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
