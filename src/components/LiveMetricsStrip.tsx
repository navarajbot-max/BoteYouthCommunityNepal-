/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { TabType } from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';
import { communityRepository, computeLiveMetrics } from '../services/communityRepository';
import AnimatedCounter from './AnimatedCounter';

interface LiveMetricsStripProps {
  setCurrentTab: (tab: TabType) => void;
  compact?: boolean;
}

export default function LiveMetricsStrip({ setCurrentTab, compact = false }: LiveMetricsStripProps) {
  const { registeredMembers, posts } = useCommunityData();
  const { isNepali } = useLanguage();

  const [metricsConfig, setMetricsConfig] = useState(() => communityRepository.getMetricsConfig().data);
  const [chapters, setChapters] = useState(() => communityRepository.getChapters().data);

  useEffect(() => {
    const onMetricsUpdate = () => setMetricsConfig(communityRepository.getMetricsConfig().data);
    const onChaptersUpdate = () => setChapters(communityRepository.getChapters().data);
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'bycn_cms_metrics_config_v1') onMetricsUpdate();
      if (e.key === 'bycn_cms_chapters_v1') onChaptersUpdate();
    };

    window.addEventListener('bycn_metrics_config_updated', onMetricsUpdate);
    window.addEventListener('bycn_chapters_updated', onChaptersUpdate);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('bycn_metrics_config_updated', onMetricsUpdate);
      window.removeEventListener('bycn_chapters_updated', onChaptersUpdate);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const live = useMemo(
    () =>
      computeLiveMetrics({
        members: registeredMembers,
        posts,
        chapters,
        customCounters: metricsConfig.customCounters
      }),
    [registeredMembers, posts, chapters, metricsConfig.customCounters]
  );

  const cards: Array<{
    id: string;
    label: string;
    sublabel: string;
    value: number;
    suffix?: string;
    targetTab: TabType;
  }> = [];

  if (metricsConfig.showMembers) {
    cards.push({
      id: 'members',
      label: isNepali ? 'सक्रिय युवा सदस्य' : 'Registered Members',
      sublabel: isNepali ? 'प्रत्यक्ष दर्ता रेकर्ड' : 'Active youth registry',
      value: live.registeredMembers,
      targetTab: 'digital-id'
    });
  }

  if (metricsConfig.showEvents) {
    cards.push({
      id: 'events',
      label: isNepali ? 'सक्रिय कार्यक्रम' : 'Programs & Events',
      sublabel: isNepali ? 'आगामी तथा चालु' : 'Scheduled initiatives',
      value: live.activeEvents,
      targetTab: 'notices'
    });
  }

  if (metricsConfig.showNotices) {
    cards.push({
      id: 'notices',
      label: isNepali ? 'सार्वजनिक सूचना' : 'Published Notices',
      sublabel: isNepali ? 'मान्य तथा सक्रिय' : 'Official notice board',
      value: live.publishedNotices,
      targetTab: 'notices'
    });
  }

  if (metricsConfig.showChapters) {
    cards.push({
      id: 'chapters',
      label: isNepali ? 'स्थानीय शाखाहरू' : 'Local Chapters',
      sublabel: isNepali ? 'जिल्ला कार्यक्षेत्र' : 'Active working units',
      value: live.localChapters,
      targetTab: 'community'
    });
  }

  for (const counter of live.customCounters) {
    cards.push({
      id: counter.id,
      label: isNepali && counter.labelNepali ? counter.labelNepali : counter.label,
      sublabel: isNepali ? 'समुदाय सूचक' : 'Community counter',
      value: counter.value,
      suffix: counter.suffix,
      targetTab: 'community'
    });
  }

  if (cards.length === 0) return null;

  return (
    <section
      aria-label={isNepali ? 'समुदायको प्रत्यक्ष तथ्याङ्क' : 'Live community metrics'}
      className="w-full"
    >
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-[var(--border-subtle)]">
        {cards.map((card, idx) => (
          <button
            key={card.id}
            type="button"
            onClick={() => setCurrentTab(card.targetTab)}
            className={`group text-left bg-[var(--surface-elevated)] hover:bg-[var(--surface-subtle)] transition-colors flex flex-col justify-between cursor-pointer ${
              compact ? 'p-4' : 'p-5'
            } ${idx >= 4 ? 'border-t border-[var(--border-subtle)]' : ''}`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-[var(--text-secondary)] leading-snug">
                {card.label}
              </p>
              <ArrowUpRight
                className="w-4 h-4 text-[var(--text-muted)] opacity-60 group-hover:opacity-100 group-hover:text-[var(--accent-crimson)] transition-all shrink-0 mt-0.5"
                aria-hidden="true"
              />
            </div>

            <div className="mt-2.5 text-3xl sm:text-[32px] font-display font-bold tracking-tight leading-none tabular-nums text-[var(--accent-navy)]">
              <AnimatedCounter value={card.value} suffix={card.suffix} />
            </div>

            <p className="mt-2 text-xs sm:text-[13px] text-[var(--text-muted)]">
              {card.sublabel}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}
