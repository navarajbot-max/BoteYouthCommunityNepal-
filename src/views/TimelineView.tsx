/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Clock, ArrowRight } from 'lucide-react';
import { TabType } from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';
import { orderTimelineEvents } from '../services/communityRepository';
import InteractiveTimelineSlider from '../components/InteractiveTimelineSlider';

interface TimelineViewProps {
  setCurrentTab: (tab: TabType) => void;
}

export default function TimelineView({ setCurrentTab }: TimelineViewProps) {
  const { timelineEvents } = useCommunityData();
  const { isNepali } = useLanguage();
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const categories = useMemo(() => {
    const set = new Set<string>();
    timelineEvents.forEach((e) => {
      if (e.category) set.add(e.category);
    });
    return ['all', ...Array.from(set)];
  }, [timelineEvents]);

  const filtered = useMemo(() => {
    const ordered = orderTimelineEvents(timelineEvents);
    if (categoryFilter === 'all') return ordered;
    return ordered.filter((e) => e.category === categoryFilter);
  }, [timelineEvents, categoryFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0E3B6E] dark:text-sky-400">
            {isNepali ? 'समुदाय इतिहास तथा यात्रा' : 'Interactive Heritage Archive'}
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
            {isNepali ? 'बोटे समुदाय समयरेखा' : 'Bote Youth Community Timeline'}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[65ch]">
            {isNepali
              ? 'बागमती नदी किनारका प्राचीन कथादेखि आधुनिक युवा परिषद र डिजिटल पहिचानसम्मका महत्वपूर्ण कोसेढुङ्गाहरू।'
              : 'Scrub, swipe, or use arrow keys to step through key milestones, river traditions, and community achievements.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Filter timeline milestones">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[38px] px-3.5 rounded-lg text-sm font-medium capitalize transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#0E3B6E] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat === 'all' ? (isNepali ? 'सबै' : 'All') : cat}
            </button>
          ))}
        </div>
      </div>

      <InteractiveTimelineSlider events={filtered} />

      {/* Compact Milestone Index */}
      <section aria-label="Milestone summary list" className="pt-2 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#0E3B6E] dark:text-sky-400" />
            <span>{isNepali ? 'सबै कोसेढुङ्गाहरू' : 'All Milestones'}</span>
          </h2>
          <button
            type="button"
            onClick={() => setCurrentTab('history')}
            className="text-sm font-semibold text-[#0E3B6E] dark:text-sky-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>{isNepali ? 'विस्तृत इतिहास पढ्नुहोस्' : 'Read full history'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <ol className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)] list-none m-0 p-0">
          {filtered.map((ev, index) => (
            <li key={ev.id} className="py-5">
              <article className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-5">
                <div className="flex items-baseline gap-2.5 sm:w-44 shrink-0">
                  <span className="text-xs sm:text-sm font-mono text-[var(--text-muted)] tabular-nums">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                  <time className="font-mono text-sm font-semibold text-[var(--accent-navy)] tabular-nums">
                    {ev.year}
                  </time>
                </div>
                <div className="min-w-0 flex-1 space-y-1.5 max-w-[65ch]">
                  <h3 className="text-base font-semibold text-[var(--text-primary)] leading-snug">
                    {isNepali && ev.titleNepali ? ev.titleNepali : ev.title}
                  </h3>
                  <p className="text-[15px] sm:text-base text-[var(--text-secondary)] leading-relaxed">
                    {ev.summary}
                  </p>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                    {ev.categoryLabel || ev.category}
                    {ev.riverLocation ? ` · ${ev.riverLocation}` : ''}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
