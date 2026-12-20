/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Users, Calendar, FileText, MapPin, ArrowUpRight, BarChart3 } from 'lucide-react';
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
    accentCrimson?: boolean;
    icon: React.ReactNode;
    targetTab: TabType;
  }> = [];

  if (metricsConfig.showMembers) {
    cards.push({
      id: 'members',
      label: isNepali ? 'सक्रिय युवा सदस्य' : 'Registered Members',
      sublabel: isNepali ? 'प्रत्यक्ष दर्ता रेकर्ड' : 'Active youth registry',
      value: live.registeredMembers,
      accentCrimson: true,
      icon: <Users className="w-4 h-4 text-[#DC143C] dark:text-rose-400" />,
      targetTab: 'digital-id'
    });
  }

  if (metricsConfig.showEvents) {
    cards.push({
      id: 'events',
      label: isNepali ? 'सक्रिय कार्यक्रम' : 'Programs & Events',
      sublabel: isNepali ? 'आगामी तथा चालु' : 'Scheduled initiatives',
      value: live.activeEvents,
      icon: <Calendar className="w-4 h-4 text-[#003893] dark:text-sky-400" />,
      targetTab: 'notices'
    });
  }

  if (metricsConfig.showNotices) {
    cards.push({
      id: 'notices',
      label: isNepali ? 'सार्वजनिक सूचना' : 'Published Notices',
      sublabel: isNepali ? 'मान्य तथा सक्रिय' : 'Official notice board',
      value: live.publishedNotices,
      icon: <FileText className="w-4 h-4 text-[#003893] dark:text-sky-400" />,
      targetTab: 'notices'
    });
  }

  if (metricsConfig.showChapters) {
    cards.push({
      id: 'chapters',
      label: isNepali ? 'स्थानीय शाखाहरू' : 'Local Chapters',
      sublabel: isNepali ? 'जिल्ला कार्यक्षेत्र' : 'Active working units',
      value: live.localChapters,
      accentCrimson: true,
      icon: <MapPin className="w-4 h-4 text-[#DC143C] dark:text-rose-400" />,
      targetTab: 'community'
    });
  }

  for (const counter of live.customCounters) {
    cards.push({
      id: counter.id,
      label: isNepali && counter.labelNepali ? counter.labelNepali : counter.label,
      sublabel: isNepali ? 'समुदाय सूचक' : 'Material counter',
      value: counter.value,
      suffix: counter.suffix,
      icon: <BarChart3 className="w-4 h-4 text-[#003893] dark:text-sky-400" />,
      targetTab: 'community'
    });
  }

  if (cards.length === 0) return null;

  return (
    <section aria-label={isNepali ? 'समुदायको प्रत्यक्ष तथ्याङ्क' : 'Animated live community metrics'} className="w-full">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => setCurrentTab(card.targetTab)}
            className={`group text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#DC143C]/60 dark:hover:border-rose-500/50 transition-all hover:shadow-sm cursor-pointer ${
              compact ? 'p-3.5' : 'p-4'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              {card.icon}
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-[#DC143C] dark:group-hover:text-rose-400 transition-colors" />
            </div>
            <div
              className={`text-2xl sm:text-[26px] font-display font-bold tracking-tight leading-none ${
                card.accentCrimson
                  ? 'text-[#DC143C] dark:text-rose-400'
                  : 'text-[#003893] dark:text-sky-300'
              }`}
            >
              <AnimatedCounter value={card.value} suffix={card.suffix} />
            </div>
            <p className="mt-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
              {card.label}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {card.sublabel}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}
