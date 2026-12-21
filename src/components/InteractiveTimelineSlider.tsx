/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, MapPin, Calendar, Layers, ChevronDown, ChevronUp, SlidersHorizontal, List } from 'lucide-react';
import { TimelineEvent } from '../types';
import { orderTimelineEvents } from '../services/communityRepository';
import { useLanguage } from '../context/LanguageContext';

interface InteractiveTimelineSliderProps {
  events: TimelineEvent[];
  compact?: boolean;
}

const FALLBACK_IMAGES = [
  '/images/hero_bagmati_river.jpg',
  '/images/timeline_canoe_craft.jpg',
  '/images/timeline_river_festival.jpg',
  '/images/timeline_youth_council.jpg'
];

function resolveTimelinePhoto(ev: TimelineEvent, index: number): string {
  const img = (ev.image || '').trim();
  if (
    img &&
    !img.includes('unsplash.com') &&
    !img.includes('favicon.svg') &&
    !img.startsWith('data:image/svg')
  ) {
    return img;
  }
  return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
}

export default function InteractiveTimelineSlider({
  events,
  compact = false
}: InteractiveTimelineSliderProps) {
  const { isNepali } = useLanguage();
  const [orderTick, setOrderTick] = useState(0);
  const [layoutMode, setLayoutMode] = useState<'horizontal' | 'vertical'>('horizontal');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const bump = () => setOrderTick((n) => n + 1);
    window.addEventListener('bycn_timeline_order_updated', bump);
    return () => window.removeEventListener('bycn_timeline_order_updated', bump);
  }, []);

  const orderedEvents = useMemo(() => {
    void orderTick;
    return orderTimelineEvents(events);
  }, [events, orderTick]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (activeIndex >= orderedEvents.length) {
      setActiveIndex(Math.max(0, orderedEvents.length - 1));
    }
  }, [orderedEvents.length, activeIndex]);

  if (orderedEvents.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {isNepali ? 'अहिले कुनै समयरेखा घटना उपलब्ध छैन।' : 'No timeline milestones have been added yet.'}
        </p>
      </div>
    );
  }

  const clampedIndex = Math.min(activeIndex, orderedEvents.length - 1);
  const active = orderedEvents[clampedIndex];
  const photoSrc = resolveTimelinePhoto(active, clampedIndex);

  const goTo = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(orderedEvents.length - 1, nextIdx));
    if (bounded === clampedIndex) return;
    setDirection(bounded > clampedIndex ? 1 : -1);
    setActiveIndex(bounded);
  };

  const handlePrev = () => goTo(clampedIndex > 0 ? clampedIndex - 1 : orderedEvents.length - 1);
  const handleNext = () => goTo(clampedIndex < orderedEvents.length - 1 ? clampedIndex + 1 : 0);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (layoutMode !== 'horizontal') return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || layoutMode !== 'horizontal') return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) handleNext();
      else handlePrev();
    }
  };

  const progressPct =
    orderedEvents.length > 1 ? Math.round((clampedIndex / (orderedEvents.length - 1)) * 100) : 100;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Bote Youth Community heritage timeline"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC143C]"
    >
      {/* Mode Switch Bar */}
      <div className="px-4 py-2.5 bg-[#003893] text-white flex items-center justify-between gap-2">
        <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">
          {isNepali ? 'इतिहास तथा युवा पहल समयरेखा' : 'Historical Timeline & Milestones'}
        </span>
        <div className="inline-flex items-center rounded-md bg-[#002B70] p-0.5 gap-0.5">
          <button
            type="button"
            onClick={() => setLayoutMode('horizontal')}
            className={`px-3 py-1.5 rounded text-xs sm:text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              layoutMode === 'horizontal' ? 'bg-[#DC143C] text-white' : 'text-blue-100 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isNepali ? 'स्लाइडर' : 'Slider'}</span>
          </button>
          <button
            type="button"
            onClick={() => setLayoutMode('vertical')}
            className={`px-3 py-1.5 rounded text-xs sm:text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              layoutMode === 'vertical' ? 'bg-[#DC143C] text-white' : 'text-blue-100 hover:text-white'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isNepali ? 'सूची' : 'Expandable'}</span>
          </button>
        </div>
      </div>

      {layoutMode === 'horizontal' ? (
        <>
          <div className={`grid grid-cols-1 md:grid-cols-12 ${compact ? 'min-h-[260px]' : 'min-h-[340px]'}`}>
            <div className="md:col-span-5 relative bg-slate-100 dark:bg-slate-800 overflow-hidden min-h-[190px] md:min-h-full">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.img
                  key={active.id}
                  src={photoSrc}
                  alt={active.title}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGES[0];
                  }}
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-[#002B70]/85 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white">
                <span className="font-display font-bold text-2xl sm:text-3xl tracking-tight tabular-nums drop-shadow">
                  {active.year}
                </span>
                <span className="text-xs sm:text-sm font-semibold tracking-wide uppercase opacity-95 tabular-nums">
                  {clampedIndex + 1} / {orderedEvents.length}
                </span>
              </div>
            </div>

            <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.article
                  key={active.id}
                  aria-live="polite"
                  initial={{ opacity: 0, x: direction > 0 ? 18 : -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction > 0 ? -18 : 18 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-3"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#DC143C] dark:text-rose-400">
                    {active.periodLabel || active.categoryLabel}
                    {active.tag ? ` · ${active.tag}` : ''}
                  </p>

                  <h3 className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-slate-100 leading-snug">
                    {isNepali && active.titleNepali ? active.titleNepali : active.title}
                  </h3>

                  <p className="text-[15px] sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-[65ch]">
                    {active.summary}
                  </p>

                  {/* Expandable milestone details */}
                  {(active.culturalImpact || (active.artifacts && active.artifacts.length > 0)) && (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setExpandedId(expandedId === active.id ? null : active.id)}
                        className="text-sm font-semibold text-[#003893] dark:text-sky-400 inline-flex items-center gap-1.5 hover:underline cursor-pointer"
                      >
                        {expandedId === active.id ? (
                          <>
                            <ChevronUp className="w-4 h-4" />
                            <span>{isNepali ? 'विवरण लुकाउनुहोस्' : 'Hide details'}</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-4 h-4" />
                            <span>{isNepali ? 'विस्तृत विवरण हेर्नुहोस्' : 'Expand milestone details'}</span>
                          </>
                        )}
                      </button>
                      {expandedId === active.id && (
                        <div className="mt-2 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300 leading-relaxed space-y-1.5">
                          {active.culturalImpact && (
                            <p>
                              <strong className="text-slate-900 dark:text-white">
                                {isNepali ? 'सांस्कृतिक प्रभाव: ' : 'Cultural Impact: '}
                              </strong>
                              {active.culturalImpact}
                            </p>
                          )}
                          {active.artifacts?.length > 0 && (
                            <p className="inline-flex items-center gap-1.5">
                              <Layers className="w-3.5 h-3.5 text-[#DC143C] shrink-0" />
                              <span>{active.artifacts.join(' · ')}</span>
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 pt-1">
                    {active.riverLocation && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#003893] dark:text-sky-400" />
                        {active.riverLocation}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#003893] dark:text-sky-400" aria-hidden="true" />
                      <time className="tabular-nums">{active.year}</time>
                    </span>
                  </div>
                </motion.article>
              </AnimatePresence>

              <div className="mt-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous milestone"
                    className="min-w-[40px] min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#003893] hover:text-white hover:border-[#003893] text-slate-700 dark:text-slate-200 inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next milestone"
                    className="min-w-[40px] min-h-[40px] rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 hidden sm:inline">
                  {isNepali ? '← → कुञ्जी वा स्वाइप गर्नुहोस्' : 'Use ← → keys or swipe'}
                </span>
              </div>
            </div>
          </div>

          <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-xs sm:text-sm font-mono text-slate-700 dark:text-slate-300 tabular-nums shrink-0">
                {orderedEvents[0].year}
              </span>
              <input
                type="range"
                min={0}
                max={Math.max(0, orderedEvents.length - 1)}
                step={1}
                value={clampedIndex}
                onChange={(e) => goTo(Number(e.target.value))}
                aria-label="Scrub timeline milestones"
                aria-valuetext={`${active.year}: ${active.title}`}
                className="timeline-scrubber flex-1"
                style={{
                  background: `linear-gradient(to right, #DC143C 0%, #DC143C ${progressPct}%, rgba(0,56,147,0.2) ${progressPct}%, rgba(0,56,147,0.2) 100%)`
                }}
              />
              <span className="text-xs sm:text-sm font-mono text-slate-700 dark:text-slate-300 tabular-nums shrink-0">
                {orderedEvents[orderedEvents.length - 1].year}
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none" role="tablist" aria-label="Timeline milestones">
              {orderedEvents.map((ev, idx) => {
                const isSelected = idx === clampedIndex;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => goTo(idx)}
                    className={`px-3 py-1.5 rounded-md text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#003893] text-white font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#DC143C]' : 'bg-slate-400'}`} />
                    <span className="tabular-nums">{ev.year}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <ol className="p-4 sm:p-5 divide-y divide-[var(--border-subtle)] max-h-[460px] overflow-y-auto list-none m-0">
          {orderedEvents.map((ev, idx) => {
            const isOpen = expandedId === ev.id;
            return (
              <li key={ev.id} className="py-3 first:pt-1 last:pb-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedId(isOpen ? null : ev.id)}
                  className="w-full flex items-start justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <time className="font-mono text-xs sm:text-sm font-bold text-white bg-[#003893] px-2.5 py-0.5 rounded shrink-0 tabular-nums mt-0.5">
                      {ev.year}
                    </time>
                    <div className="min-w-0">
                      <p className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {isNepali && ev.titleNepali ? ev.titleNepali : ev.title}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                        {ev.periodLabel || ev.categoryLabel}
                        {ev.riverLocation ? ` · ${ev.riverLocation}` : ''}
                      </p>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#DC143C] shrink-0 mt-1" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  )}
                </button>
                {isOpen && (
                  <div className="mt-3 pl-0 sm:pl-16 grid grid-cols-1 sm:grid-cols-12 gap-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    <div className="sm:col-span-4">
                      <img
                        src={resolveTimelinePhoto(ev, idx)}
                        alt={ev.title}
                        className="w-full h-32 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                        loading="lazy"
                      />
                    </div>
                    <div className="sm:col-span-8 space-y-2 max-w-[65ch]">
                      <p className="leading-relaxed">{ev.summary}</p>
                      {ev.culturalImpact && (
                        <p className="text-slate-600 dark:text-slate-300">
                          <strong className="text-slate-900 dark:text-slate-100">
                            {isNepali ? 'प्रभाव: ' : 'Impact: '}
                          </strong>
                          {ev.culturalImpact}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
