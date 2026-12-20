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
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-slate-100">
            {isNepali ? 'बोटे समुदाय समयरेखा' : 'Bote Youth Community Timeline'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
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
              className={`min-h-[34px] px-3 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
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
          <h2 className="font-display font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#0E3B6E] dark:text-sky-400" />
            <span>{isNepali ? 'सबै कोसेढुङ्गाहरू' : 'All Milestones'}</span>
          </h2>
          <button
            type="button"
            onClick={() => setCurrentTab('history')}
            className="text-xs font-semibold text-[#0E3B6E] dark:text-sky-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>{isNepali ? 'विस्तृत इतिहास पढ्नुहोस्' : 'Read full history'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
          {filtered.map((ev) => (
            <article key={ev.id} className="py-3.5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-5">
              <span className="font-mono text-xs font-semibold text-[#0E3B6E] dark:text-sky-400 tabular-nums sm:w-20 shrink-0">
                {ev.year}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {isNepali && ev.titleNepali ? ev.titleNepali : ev.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                  {ev.summary}
                </p>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                {ev.categoryLabel || ev.category}
                {ev.riverLocation ? ` · ${ev.riverLocation}` : ''}
              </span>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
