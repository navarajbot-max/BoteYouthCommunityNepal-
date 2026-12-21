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
  const { registeredMembers, posts, leaders, communityMetrics } = useCommunityData();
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

  const verifiedMetricCards = useMemo(() => {
    const tabMap: Record<string, TabType> = {
      population: 'about',
      wards: 'community',
      scholarship: 'scholarships',
      pride: 'cultures'
    };
    const neLabelMap: Record<string, { label: string; sub: string }> = {
      population: { label: 'बोटे जनसंख्या', sub: 'राष्ट्रिय जनगणना २०२१ (NSO)' },
      wards: { label: 'परिषद वडाहरू', sub: 'सर्लाही र नारायणी केन्द्र' },
      scholarship: { label: 'छात्रवृत्ति कोष', sub: 'SEE तथा विश्वविद्यालय अनुदान' },
      pride: { label: 'आदिवासी पहिचान', sub: 'जल पूजा र तराही भाषा' }
    };
    return (communityMetrics || []).slice(0, 4).map((m) => {
      const ne = neLabelMap[m.id];
      return {
        id: `verified-${m.id}`,
        label: isNepali && ne ? ne.label : m.title,
        sublabel: isNepali && ne ? ne.sub : m.subtitle || m.lastUpdated || 'Verified record',
        displayValue: m.value,
        targetTab: tabMap[m.id] || 'about'
      };
    });
  }, [communityMetrics, isNepali]);

  const liveCards: Array<{
    id: string;
    label: string;
    sublabel: string;
    value: number;
    suffix?: string;
    targetTab: TabType;
  }> = [];

  if (metricsConfig.showMembers) {
    liveCards.push({
      id: 'members',
      label: isNepali ? 'दर्ता भएका सदस्य' : 'Registered Members',
      sublabel: isNepali ? 'प्रत्यक्ष सदस्य अभिलेख' : 'Live member registry',
      value: live.registeredMembers,
      targetTab: 'digital-id'
    });
  }

  if (metricsConfig.showNotices) {
    liveCards.push({
      id: 'notices',
      label: isNepali ? 'सार्वजनिक सूचना' : 'Published Notices',
      sublabel: isNepali ? 'सक्रिय सूचना पाटी' : 'Active official notices',
      value: live.publishedNotices,
      targetTab: 'notices'
    });
  }

  if (leaders.length > 0) {
    liveCards.push({
      id: 'leaders',
      label: isNepali ? 'कार्यसमिति नेतृत्व' : 'Executive Leaders',
      sublabel: isNepali ? 'केन्द्रीय तथा स्थानीय प्रतिनिधि' : 'Verified committee profiles',
      value: leaders.length,
      targetTab: 'leaders'
    });
  }

  if (metricsConfig.showChapters) {
    liveCards.push({
      id: 'chapters',
      label: isNepali ? 'स्थानीय शाखाहरू' : 'Active Chapters',
      sublabel: isNepali ? 'सर्लाही, रौतहट, चितवन, नवलपुर' : 'Working regional units',
      value: live.localChapters,
      targetTab: 'community'
    });
  }

  for (const counter of live.customCounters) {
    liveCards.push({
      id: counter.id,
      label: isNepali && counter.labelNepali ? counter.labelNepali : counter.label,
      sublabel: isNepali ? 'समुदाय सूचक' : 'Community record',
      value: counter.value,
      suffix: counter.suffix,
      targetTab: 'community'
    });
  }

  if (verifiedMetricCards.length === 0 && liveCards.length === 0) return null;

  return (
    <section
      aria-label={isNepali ? 'समुदायको प्रत्यक्ष तथ्याङ्क' : 'Live community metrics'}
      className="w-full"
    >
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--border-subtle)] overflow-hidden grid grid-cols-2 lg:grid-cols-4 gap-px">
        {verifiedMetricCards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => setCurrentTab(card.targetTab)}
            className={`group text-left bg-[var(--surface-elevated)] hover:bg-[var(--surface-subtle)] transition-colors flex flex-col justify-between cursor-pointer ${
              compact ? 'p-4' : 'p-5'
            }`}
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

            <div className="mt-2.5 text-2xl sm:text-[28px] font-display font-bold tracking-tight leading-none tabular-nums text-[var(--accent-navy)]">
              {card.displayValue}
            </div>

            <p className="mt-2 text-xs sm:text-[13px] text-[var(--text-muted)] leading-snug">
              {card.sublabel}
            </p>
          </button>
        ))}

        {liveCards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => setCurrentTab(card.targetTab)}
            className={`group text-left bg-[var(--surface-elevated)] hover:bg-[var(--surface-subtle)] transition-colors flex flex-col justify-between cursor-pointer ${
              compact ? 'p-4' : 'p-5'
            }`}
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

            <div className="mt-2.5 text-2xl sm:text-[28px] font-display font-bold tracking-tight leading-none tabular-nums text-[var(--accent-navy)]">
              <AnimatedCounter value={card.value} suffix={card.suffix} />
            </div>

            <p className="mt-2 text-xs sm:text-[13px] text-[var(--text-muted)] leading-snug">
              {card.sublabel}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}
