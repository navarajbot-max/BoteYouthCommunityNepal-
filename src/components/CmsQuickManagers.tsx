/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Save,
  Eye,
  EyeOff,
  CheckCircle2,
  Users,
  Calendar,
  FileText,
  MapPin,
  Clock,
  Sparkles,
  ExternalLink,
  Rocket,
  Menu,
  HeartHandshake
} from 'lucide-react';
import {
  ChapterRecord,
  CustomMetricCounter,
  HeroContentConfig,
  MetricsVisibilityConfig,
  TabType
} from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';
import {
  communityRepository,
  computeLiveMetrics,
  orderTimelineEvents
} from '../services/communityRepository';
import { containsDevanagari, translateNepaliToEnglish } from '../utils/bilingualSync';

interface CmsQuickManagersProps {
  onNotify: (msg: string) => void;
  setCurrentTab: (tab: TabType) => void;
  onJumpToAdminTab: (tab: 'notices' | 'members' | 'history' | 'leaders' | 'navigation-menu' | 'donations') => void;
}

export default function CmsQuickManagers({
  onNotify,
  setCurrentTab,
  onJumpToAdminTab
}: CmsQuickManagersProps) {
  const { registeredMembers, posts, timelineEvents, leaders } = useCommunityData();
  const { isNepali } = useLanguage();

  const existingDraft = useMemo(() => communityRepository.getCmsDraft(), []);
  const [hero, setHero] = useState<HeroContentConfig>(
    () => existingDraft?.hero || communityRepository.getHeroConfig().data
  );
  const [metricsCfg, setMetricsCfg] = useState<MetricsVisibilityConfig>(
    () => existingDraft?.metricsConfig || communityRepository.getMetricsConfig().data
  );
  const [chapters, setChapters] = useState<ChapterRecord[]>(
    () => existingDraft?.chapters || communityRepository.getChapters().data
  );
  const [orderTick, setOrderTick] = useState(0);
  const [newChapter, setNewChapter] = useState({ name: '', district: '', coordinator: '' });
  const [newCounter, setNewCounter] = useState({ label: '', labelNepali: '', value: '', suffix: '+' });
  const [hasDraftChanges, setHasDraftChanges] = useState(false);
  const [lastPublishedAt, setLastPublishedAt] = useState<string | null>(
    existingDraft?.publishedAt || null
  );
  const [publishing, setPublishing] = useState(false);

  const orderedTimeline = useMemo(() => {
    void orderTick;
    return orderTimelineEvents(timelineEvents);
  }, [timelineEvents, orderTick]);

  const liveMetrics = useMemo(
    () =>
      computeLiveMetrics({
        members: registeredMembers,
        posts,
        chapters,
        customCounters: metricsCfg.customCounters
      }),
    [registeredMembers, posts, chapters, metricsCfg.customCounters]
  );

  const markDirty = (
    nextHero = hero,
    nextMetrics = metricsCfg,
    nextChapters = chapters
  ) => {
    setHasDraftChanges(true);
    communityRepository.saveCmsDraft({
      hero: nextHero,
      metricsConfig: nextMetrics,
      chapters: nextChapters
    });
  };

  const handleSaveDraft = () => {
    communityRepository.saveCmsDraft({ hero, metricsConfig: metricsCfg, chapters });
    setHasDraftChanges(true);
    onNotify(isNepali ? 'ड्राफ्ट सुरक्षित गरियो। लाइभ गर्न Publish Changes थिच्नुहोस्।' : 'Draft saved. Click Publish Changes to push updates live.');
  };

  const handlePublishChanges = async () => {
    if (!hero.title.trim()) {
      onNotify('Hero title is required.');
      return;
    }
    setPublishing(true);
    const res = await communityRepository.publishCmsDraft({
      hero: { ...hero, title: hero.title.trim(), subtitle: hero.subtitle.trim() },
      metricsConfig: metricsCfg,
      chapters
    });
    setPublishing(false);
    setHasDraftChanges(false);
    setLastPublishedAt(res.publishedAt);
    onNotify(
      res.error
        ? `Published locally (${res.error}).`
        : isNepali
        ? 'परिवर्तनहरू सफलतापूर्वक लाइभ प्रकाशित भए!'
        : 'All changes published live across the bilingual site!'
    );
  };

  const handleAddChapter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChapter.name.trim() || !newChapter.district.trim()) {
      onNotify('Chapter name and district are required.');
      return;
    }
    const next: ChapterRecord[] = [
      ...chapters,
      {
        id: `ch-${Date.now()}`,
        name: newChapter.name.trim(),
        district: newChapter.district.trim(),
        coordinator: newChapter.coordinator.trim() || undefined
      }
    ];
    setChapters(next);
    setNewChapter({ name: '', district: '', coordinator: '' });
    markDirty(hero, metricsCfg, next);
    onNotify('Chapter added to draft. Click Publish Changes to push live.');
  };

  const handleRemoveChapter = (id: string) => {
    const next = chapters.filter((c) => c.id !== id);
    setChapters(next);
    markDirty(hero, metricsCfg, next);
  };

  const handleAddCounter = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(newCounter.value);
    if (!newCounter.label.trim() || !Number.isFinite(numeric)) {
      onNotify('Enter a valid counter label and number.');
      return;
    }
    const item: CustomMetricCounter = {
      id: `cnt-${Date.now()}`,
      label: newCounter.label.trim(),
      labelNepali: newCounter.labelNepali.trim() || undefined,
      value: Math.round(numeric),
      suffix: newCounter.suffix.trim(),
      visible: true
    };
    const next: MetricsVisibilityConfig = {
      ...metricsCfg,
      customCounters: [...metricsCfg.customCounters, item]
    };
    setMetricsCfg(next);
    setNewCounter({ label: '', labelNepali: '', value: '', suffix: '+' });
    markDirty(hero, next, chapters);
    onNotify('Material counter added to draft.');
  };

  const handleUpdateCounterValue = (id: string, raw: string) => {
    const val = Number(raw);
    if (!Number.isFinite(val)) return;
    const next: MetricsVisibilityConfig = {
      ...metricsCfg,
      customCounters: metricsCfg.customCounters.map((c) =>
        c.id === id ? { ...c, value: Math.round(val) } : c
      )
    };
    setMetricsCfg(next);
    markDirty(hero, next, chapters);
  };

  const handleRemoveCounter = (id: string) => {
    const next: MetricsVisibilityConfig = {
      ...metricsCfg,
      customCounters: metricsCfg.customCounters.filter((c) => c.id !== id)
    };
    setMetricsCfg(next);
    markDirty(hero, next, chapters);
  };

  const handleToggleCounter = (id: string) => {
    const next: MetricsVisibilityConfig = {
      ...metricsCfg,
      customCounters: metricsCfg.customCounters.map((c) =>
        c.id === id ? { ...c, visible: !c.visible } : c
      )
    };
    setMetricsCfg(next);
    markDirty(hero, next, chapters);
  };

  const handleMoveTimeline = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= orderedTimeline.length) return;
    const ids = orderedTimeline.map((t) => t.id);
    const tmp = ids[index];
    ids[index] = ids[target];
    ids[target] = tmp;
    communityRepository.saveTimelineOrder(ids);
    setOrderTick((n) => n + 1);
    onNotify('Timeline order updated live.');
  };

  return (
    <div className="space-y-6">
      {/* Explicit Draft -> Publish Changes Action Bar */}
      <div className="rounded-xl bg-[#003893] text-white p-4 sm:p-5 border-b-4 border-[#DC143C] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
            {isNepali ? 'समुदाय डेटा तथा प्रकाशन कार्यप्रवाह' : 'Community Data & Publish Workflow'}
          </p>
          <h2 className="font-display font-bold text-lg text-white">
            {hasDraftChanges
              ? isNepali ? 'अप्रकाशित ड्राफ्ट परिवर्तनहरू तयार छन्' : 'Unpublished Draft Changes Ready'
              : isNepali ? 'सबै परिवर्तनहरू लाइभ छन्' : 'Site is Up to Date'}
          </h2>
          {lastPublishedAt && (
            <p className="text-[11px] text-blue-100 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              <span>Last published: {new Date(lastPublishedAt).toLocaleString()}</span>
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="min-h-[38px] px-3.5 rounded-lg border border-white/35 text-white hover:bg-white/10 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isNepali ? 'ड्राफ्ट सुरक्षित' : 'Save Draft'}</span>
          </button>
          <button
            type="button"
            onClick={handlePublishChanges}
            disabled={publishing}
            className="min-h-[38px] px-5 rounded-lg bg-[#DC143C] hover:bg-[#B81031] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow cursor-pointer"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>{publishing ? 'Publishing...' : isNepali ? 'परिवर्तन प्रकाशित गर्नुहोस्' : 'Publish Changes'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCurrentTab('home')}
            className="min-h-[38px] px-3 rounded-lg bg-white text-[#003893] hover:bg-blue-50 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <span>{isNepali ? 'हेर्नुहोस्' : 'View Live'}</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Quick Admin Shortcuts: Menu Editing & Donations */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onJumpToAdminTab('navigation-menu')}
          className="min-h-[38px] px-4 rounded-lg border border-[#003893]/30 dark:border-sky-700 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 text-[#003893] dark:text-sky-300 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span>{isNepali ? 'नेभिगेसन मेनु सम्पादन' : 'Edit Navigation Menu'}</span>
        </button>
        <button
          type="button"
          onClick={() => onJumpToAdminTab('donations')}
          className="min-h-[38px] px-4 rounded-lg border border-[#DC143C]/30 dark:border-rose-700 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-slate-800 text-[#DC143C] dark:text-rose-300 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <HeartHandshake className="w-4 h-4" />
          <span>{isNepali ? 'दान र पेमेन्ट गेटवे' : 'Donations & Gateways'}</span>
        </button>
      </div>

      {/* Live Data-Bound KPI Summary */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: isNepali ? 'दर्ता सदस्य' : 'Registered Members', val: liveMetrics.registeredMembers, icon: <Users className="w-4 h-4 text-[#DC143C]" />, action: () => onJumpToAdminTab('members') },
          { label: isNepali ? 'सक्रिय कार्यक्रम' : 'Active Events', val: liveMetrics.activeEvents, icon: <Calendar className="w-4 h-4 text-[#003893] dark:text-sky-400" />, action: () => onJumpToAdminTab('notices') },
          { label: isNepali ? 'प्रकाशित सूचना' : 'Published Notices', val: liveMetrics.publishedNotices, icon: <FileText className="w-4 h-4 text-[#003893] dark:text-sky-400" />, action: () => onJumpToAdminTab('notices') },
          { label: isNepali ? 'स्थानीय शाखा' : 'Local Chapters', val: liveMetrics.localChapters, icon: <MapPin className="w-4 h-4 text-[#DC143C]" />, action: undefined }
        ].map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={kpi.action}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-left hover:border-[#DC143C]/50 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1.5">
              {kpi.icon}
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Live</span>
            </div>
            <p className="text-2xl font-display font-bold tabular-nums text-[#003893] dark:text-sky-300">
              {kpi.val}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">{kpi.label}</p>
          </button>
        ))}
      </section>

      {/* Hero Content & Slogan Editor with Live Preview */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#003893] dark:text-sky-300 inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#DC143C]" />
            <span>{isNepali ? 'हिरो नारा तथा सामग्री (ड्राफ्ट)' : 'Hero Slogan & Content (Draft Preview)'}</span>
          </h3>
          <span className="text-[11px] text-slate-400">{leaders.length} leaders · {timelineEvents.length} milestones</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Headline (English)"
                value={hero.title}
                onChange={(e) => {
                  const next = { ...hero, title: e.target.value };
                  setHero(next);
                  markDirty(next);
                }}
                className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                placeholder="शीर्षक (नेपाली)"
                value={hero.titleNepali}
                onChange={(e) => {
                  const val = e.target.value;
                  const translated = translateNepaliToEnglish(val);
                  const next = {
                    ...hero,
                    titleNepali: val,
                    title: translated && !containsDevanagari(translated) ? translated : hero.title
                  };
                  setHero(next);
                  markDirty(next);
                }}
                className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Official Slogan (English)"
                value={hero.slogan || ''}
                onChange={(e) => {
                  const next = { ...hero, slogan: e.target.value };
                  setHero(next);
                  markDirty(next);
                }}
                className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                placeholder="आधिकारिक नारा (नेपाली)"
                value={hero.sloganNepali || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  const translated = translateNepaliToEnglish(val);
                  const next = {
                    ...hero,
                    sloganNepali: val,
                    slogan: translated && !containsDevanagari(translated) ? translated : hero.slogan
                  };
                  setHero(next);
                  markDirty(next);
                }}
                className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Subtitle (English)"
              value={hero.subtitle}
              onChange={(e) => {
                const next = { ...hero, subtitle: e.target.value };
                setHero(next);
                markDirty(next);
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            />
            <textarea
              rows={2}
              placeholder="उपशीर्षक (नेपाली)"
              value={hero.subtitleNepali}
              onChange={(e) => {
                const val = e.target.value;
                const translated = translateNepaliToEnglish(val);
                const next = {
                  ...hero,
                  subtitleNepali: val,
                  subtitle: translated && !containsDevanagari(translated) ? translated : hero.subtitle
                };
                setHero(next);
                markDirty(next);
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="rounded-xl overflow-hidden bg-[#003893] text-white border-b-4 border-[#DC143C] flex flex-col justify-between">
            <div className="p-4 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                Draft Preview ({isNepali ? 'नेपाली' : 'English'})
              </span>
              <p className="font-display font-bold text-lg leading-tight">
                {isNepali ? hero.titleNepali || hero.title : hero.title}
              </p>
              <p className="text-xs font-semibold text-amber-200 border-l-2 border-[#DC143C] pl-2">
                {isNepali ? hero.sloganNepali || hero.slogan : hero.slogan}
              </p>
              <p className="text-[11px] text-blue-100 line-clamp-2">
                {isNepali ? hero.subtitleNepali || hero.subtitle : hero.subtitle}
              </p>
            </div>
            <div className="px-4 py-2.5 bg-[#002B70] flex gap-2">
              <span className="px-2.5 py-1 rounded bg-[#DC143C] text-[10px] font-bold">
                {hero.ctaPrimaryLabel || 'Join Community'}
              </span>
              <span className="px-2.5 py-1 rounded bg-white text-[#003893] text-[10px] font-bold">
                {hero.ctaSecondaryLabel || 'Public Notices'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Editable Material Counters */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h3 className="font-display font-bold text-base text-[#003893] dark:text-sky-300 border-b border-slate-100 dark:border-slate-800 pb-2">
          {isNepali ? 'लाइभ तथ्याङ्क तथा सामग्री काउन्टरहरू' : 'Editable Live Metrics & Material Counters'}
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(
            [
              ['showMembers', 'Members KPI'],
              ['showEvents', 'Active Events KPI'],
              ['showNotices', 'Notices KPI'],
              ['showChapters', 'Chapters KPI']
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={metricsCfg[key]}
                onChange={(e) => {
                  const next = { ...metricsCfg, [key]: e.target.checked };
                  setMetricsCfg(next);
                  markDirty(hero, next, chapters);
                }}
                className="accent-[#DC143C]"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <div className="space-y-2">
          {metricsCfg.customCounters.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs"
            >
              <div className="min-w-0 flex-1">
                <span className="font-semibold text-slate-900 dark:text-slate-100">{c.label}</span>
                {c.labelNepali && (
                  <span className="text-slate-500 dark:text-slate-400"> · {c.labelNepali}</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={c.value}
                  onChange={(e) => handleUpdateCounterValue(c.id, e.target.value)}
                  className="w-20 h-8 px-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs font-mono tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => handleToggleCounter(c.id)}
                  className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label={c.visible ? 'Hide counter' : 'Show counter'}
                >
                  {c.visible ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveCounter(c.id)}
                  className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/40 text-[#DC143C] cursor-pointer"
                  aria-label="Remove counter"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          <form onSubmit={handleAddCounter} className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
            <input
              type="text"
              placeholder="Label (EN)"
              value={newCounter.label}
              onChange={(e) => setNewCounter({ ...newCounter, label: e.target.value })}
              className="sm:col-span-4 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs"
            />
            <input
              type="text"
              placeholder="लेबल (नेपाली)"
              value={newCounter.labelNepali}
              onChange={(e) => {
                const val = e.target.value;
                const translated = translateNepaliToEnglish(val);
                setNewCounter((prev) => ({
                  ...prev,
                  labelNepali: val,
                  label: !prev.label.trim() && translated && !containsDevanagari(translated) ? translated : prev.label
                }));
              }}
              className="sm:col-span-3 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs"
            />
            <input
              type="number"
              placeholder="Count"
              value={newCounter.value}
              onChange={(e) => setNewCounter({ ...newCounter, value: e.target.value })}
              className="sm:col-span-2 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs"
            />
            <input
              type="text"
              placeholder="+"
              value={newCounter.suffix}
              onChange={(e) => setNewCounter({ ...newCounter, suffix: e.target.value })}
              className="sm:col-span-1 h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs"
            />
            <button
              type="submit"
              className="sm:col-span-2 h-9 rounded-lg bg-[#003893] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>
        </div>
      </section>

      {/* Chapters & Timeline Reorder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h3 className="font-display font-bold text-base text-[#003893] dark:text-sky-300 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#DC143C]" />
            <span>Local Chapters ({chapters.length})</span>
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto">
            {chapters.map((ch) => (
              <div key={ch.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{ch.name}</p>
                  <p className="text-slate-500 truncate">{ch.district}{ch.coordinator ? ` · ${ch.coordinator}` : ''}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveChapter(ch.id)}
                  className="p-1.5 text-[#DC143C] hover:bg-red-50 rounded cursor-pointer"
                  aria-label={`Delete ${ch.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddChapter} className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <input
              type="text"
              placeholder="Chapter name"
              value={newChapter.name}
              onChange={(e) => setNewChapter({ ...newChapter, name: e.target.value })}
              className="flex-1 min-w-[120px] h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs"
            />
            <input
              type="text"
              placeholder="District"
              value={newChapter.district}
              onChange={(e) => setNewChapter({ ...newChapter, district: e.target.value })}
              className="w-28 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs"
            />
            <button type="submit" className="h-9 px-3 rounded-lg bg-[#003893] text-white text-xs font-bold cursor-pointer">
              + Add
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-[#003893] dark:text-sky-300 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#DC143C]" />
              <span>Reorder Timeline</span>
            </h3>
            <button
              type="button"
              onClick={() => onJumpToAdminTab('history')}
              className="text-xs font-semibold text-[#DC143C] hover:underline cursor-pointer"
            >
              Add / Edit
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
            {orderedTimeline.map((ev, idx) => (
              <div key={ev.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0 flex items-center gap-2">
                  <span className="font-mono font-bold text-[#003893] dark:text-sky-400 tabular-nums w-12 shrink-0">
                    {ev.year}
                  </span>
                  <span className="truncate font-medium">{ev.title}</span>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMoveTimeline(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                    aria-label="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveTimeline(idx, 1)}
                    disabled={idx === orderedTimeline.length - 1}
                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                    aria-label="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
