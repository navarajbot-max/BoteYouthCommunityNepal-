/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Anchor,
  Fish,
  Gem,
  Leaf,
  Hammer,
  AlertTriangle,
  BookOpen,
  MapPinOff,
  Scale,
  GraduationCap,
  ArrowRight,
  Waves,
  PencilLine,
  CheckCircle2,
  Briefcase
} from 'lucide-react';
import { TabType } from '../types';
import { useLanguage } from '../context/LanguageContext';
import StoryOfTheBoteForm from './StoryOfTheBoteForm';
import {
  STORY_OF_THE_BOTE_UPDATED_EVENT,
  StoryOfTheBoteData,
  fetchStoryOfTheBote,
  loadCachedStoryOfTheBote,
  sanitizeStoryOfTheBote
} from '../services/storyOfTheBoteConfig';

interface StoryOfTheBoteSectionProps {
  setCurrentTab: (tab: TabType) => void;
  kickerEn?: string;
  kickerNe?: string;
  titleEn?: string;
  titleNe?: string;
  subtitleEn?: string;
  subtitleNe?: string;
  className?: string;
  showHistoryLink?: boolean;
}

function getRoleIcon(id: string, idx: number) {
  switch (id) {
    case 'role-boatmen':
      return <Anchor className="w-5 h-5 text-[#003893] dark:text-sky-400" aria-hidden="true" />;
    case 'role-fishermen':
      return <Fish className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />;
    case 'role-gold-panners':
      return <Gem className="w-5 h-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />;
    case 'role-bamboo-crafts':
      return <Hammer className="w-5 h-5 text-[#003893] dark:text-sky-400" aria-hidden="true" />;
    case 'role-herb-collection':
      return <Leaf className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />;
    default: {
      const fallbacks = [
        <Anchor key="a" className="w-5 h-5 text-[#003893] dark:text-sky-400" aria-hidden="true" />,
        <Fish key="f" className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />,
        <Briefcase key="b" className="w-5 h-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />,
        <Leaf key="l" className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
      ];
      return fallbacks[idx % fallbacks.length];
    }
  }
}

function getThreatIcon(id: string) {
  switch (id) {
    case 'threat-language-loss':
      return <BookOpen className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />;
    case 'threat-landlessness':
      return <MapPinOff className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />;
    case 'threat-fishing-criminalization':
      return <Scale className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />;
    case 'threat-education-access':
      return <GraduationCap className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />;
    default:
      return <AlertTriangle className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />;
  }
}

export default function StoryOfTheBoteSection({
  setCurrentTab,
  kickerEn,
  kickerNe,
  titleEn,
  titleNe,
  subtitleEn,
  subtitleNe,
  className = '',
  showHistoryLink = true
}: StoryOfTheBoteSectionProps) {
  const { isNepali } = useLanguage();
  const [story, setStory] = useState<StoryOfTheBoteData>(() => loadCachedStoryOfTheBote());
  const [isEditing, setIsEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    let active = true;
    fetchStoryOfTheBote()
      .then((remote) => {
        if (active) setStory(remote);
      })
      .catch(() => {
        // Keep cached/default content if backend is temporarily unreachable
      });

    const handleUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent).detail;
      if (detail && typeof detail === 'object') {
        setStory(sanitizeStoryOfTheBote(detail));
      }
    };
    window.addEventListener(STORY_OF_THE_BOTE_UPDATED_EVENT, handleUpdated);

    return () => {
      active = false;
      window.removeEventListener(STORY_OF_THE_BOTE_UPDATED_EVENT, handleUpdated);
    };
  }, []);

  const hasSavedBackendVersion = Boolean(story.updatedAt);

  const kicker = isNepali
    ? (hasSavedBackendVersion ? story.kickerNe : (kickerNe || '').trim() || story.kickerNe)
    : (hasSavedBackendVersion ? story.kickerEn : (kickerEn || '').trim() || story.kickerEn);

  const heading = isNepali
    ? (hasSavedBackendVersion ? story.titleNe : (titleNe || '').trim() || story.titleNe)
    : (hasSavedBackendVersion ? story.titleEn : (titleEn || '').trim() || story.titleEn);

  const intro = isNepali
    ? (hasSavedBackendVersion ? story.introductionNe : (subtitleNe || '').trim() || story.introductionNe)
    : (hasSavedBackendVersion ? story.introductionEn : (subtitleEn || '').trim() || story.introductionEn);

  const handleFormSaved = (updated: StoryOfTheBoteData) => {
    setStory(updated);
    setIsEditing(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 4500);
  };

  return (
    <section
      id="story-of-the-bote"
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden ${className}`}
    >
      {/* Top Heritage Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#003893] via-[#DC143C] to-[#003893]" />

      <div className="p-5 sm:p-8 space-y-8">
        {/* Top Action Bar for Editing Story of the Bote */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1.5">
            <Waves className="w-4 h-4" aria-hidden="true" />
            <span>{kicker}</span>
          </p>

          <div className="flex items-center gap-2">
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isNepali ? 'ब्याकएन्डमा सुरक्षित भयो' : 'Saved to backend'}</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsEditing((prev) => !prev)}
              className="min-h-[34px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-[#003893]/40 dark:hover:border-sky-400/50 text-xs font-bold text-[#003893] dark:text-sky-300 inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <PencilLine className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isEditing
                  ? isNepali
                    ? 'फारम बन्द गर्नुहोस्'
                    : 'Close Form'
                  : isNepali
                    ? 'सम्पादन गर्नुहोस्'
                    : 'Edit Story'}
              </span>
            </button>
          </div>
        </div>

        {/* Inline Edit Form */}
        {isEditing && (
          <StoryOfTheBoteForm
            initialData={story}
            onSaved={handleFormSaved}
            onCancel={() => setIsEditing(false)}
          />
        )}

        {/* 1. Introduction + Key Community Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#003893] dark:text-sky-300 leading-tight">
              {heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-[65ch]">
              {intro}
            </p>
            {showHistoryLink && (
              <button
                type="button"
                onClick={() => setCurrentTab('history')}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#DC143C] dark:text-rose-400 hover:underline active:scale-[0.98] transition cursor-pointer pt-1"
              >
                <span>{isNepali ? 'पूरा बोटे इतिहास पढ्नुहोस्' : 'Read full Bote history'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
            {story.stats.map((stat, idx) => (
              <div
                key={`${stat.labelEn}-${idx}`}
                className={`rounded-xl border p-4 flex items-center justify-between gap-3 ${
                  stat.highlight
                    ? 'border-[#DC143C]/25 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50'
                }`}
              >
                <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
                  {isNepali ? stat.labelNe || stat.labelEn : stat.labelEn}
                </span>
                <span
                  className={`font-display font-extrabold text-lg sm:text-xl tabular-nums shrink-0 ${
                    stat.highlight
                      ? 'text-[#DC143C] dark:text-rose-400'
                      : 'text-[#003893] dark:text-sky-300'
                  }`}
                >
                  {isNepali ? stat.valueNe || stat.valueEn : stat.valueEn}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Traditional Roles */}
        <div className="space-y-4 pt-2 border-t border-slate-200/80 dark:border-slate-800">
          <div className="space-y-0.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#003893] dark:text-sky-400">
              {isNepali ? 'पुर्ख्यौली जीविकोपार्जन तथा सीप' : 'Ancestral Livelihoods'}
            </p>
            <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {isNepali ? story.traditionalRolesHeadingNe : story.traditionalRolesHeadingEn}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {story.traditionalRoles.map((role, idx) => (
              <button
                key={role.id}
                type="button"
                onClick={() => setCurrentTab(role.tab)}
                className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 hover:border-[#003893]/40 dark:hover:border-sky-500/40 active:scale-[0.98] p-4 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer"
              >
                <div className="space-y-2.5">
                  <span className="inline-flex p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 shadow-2xs">
                    {getRoleIcon(role.id, idx)}
                  </span>
                  <h4 className="font-display font-bold text-sm sm:text-[15px] text-slate-900 dark:text-slate-100 leading-snug">
                    {isNepali ? role.titleNe || role.titleEn : role.titleEn}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isNepali ? role.descNe || role.descEn : role.descEn}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 3. Existential Threats */}
        <div className="rounded-2xl border border-[#DC143C]/20 dark:border-rose-500/30 bg-rose-50/50 dark:bg-rose-950/15 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                <span>{isNepali ? 'गम्भीर चुनौती तथा संकटहरू' : 'Critical Challenges'}</span>
              </p>
              <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
                {isNepali ? story.threatsHeadingNe : story.threatsHeadingEn}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setCurrentTab('donation')}
              className="min-h-[38px] px-4 rounded-lg bg-[#C81035] hover:bg-[#A60D2B] active:scale-[0.98] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <span>{isNepali ? 'समुदायलाई सहयोग गर्नुहोस्' : 'Support the Community'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {story.existentialThreats.map((threat) => (
              <div
                key={threat.id}
                className="rounded-xl border border-rose-200/80 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-4 flex items-start gap-3.5"
              >
                <span className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 shrink-0 mt-0.5">
                  {getThreatIcon(threat.id)}
                </span>
                <div className="min-w-0 space-y-1.5">
                  <h4 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-snug">
                    {isNepali ? threat.titleNe || threat.titleEn : threat.titleEn}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isNepali ? threat.descNe || threat.descEn : threat.descEn}
                  </p>
                  <button
                    type="button"
                    onClick={() => setCurrentTab(threat.tab)}
                    className="text-xs font-bold text-[#003893] dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer pt-0.5"
                  >
                    <span>{isNepali ? threat.actionLabelNe || threat.actionLabelEn : threat.actionLabelEn}</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
