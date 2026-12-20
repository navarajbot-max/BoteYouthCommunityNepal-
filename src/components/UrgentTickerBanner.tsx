/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Megaphone, X, ArrowRight } from 'lucide-react';
import { CommunityPost, LiveTickerAlert, TabType } from '../types';
import { communityRepository, isPostExpired } from '../services/communityRepository';
import { useLanguage } from '../context/LanguageContext';

interface UrgentTickerBannerProps {
  posts: CommunityPost[];
  setCurrentTab: (tab: TabType) => void;
  onOpenNotice?: (post: CommunityPost) => void;
}

const DISMISS_STORAGE_KEY = 'bycn_dismissed_banner_ids_v2';

export default function UrgentTickerBanner({
  posts,
  setCurrentTab,
  onOpenNotice
}: UrgentTickerBannerProps) {
  const { isNepali } = useLanguage();
  const [liveAlerts, setLiveAlerts] = useState<LiveTickerAlert[]>(() =>
    communityRepository.getLiveTickerAlerts()
  );
  const [dismissedIds, setDismissedIds] = useState<string[]>(() => {
    try {
      const raw = sessionStorage.getItem(DISMISS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const refresh = () => setLiveAlerts(communityRepository.getLiveTickerAlerts());
    window.addEventListener('bycn_live_alerts_updated', refresh);
    return () => window.removeEventListener('bycn_live_alerts_updated', refresh);
  }, []);

  const items = useMemo(() => {
    const now = Date.now();
    const list: Array<{
      id: string;
      text: string;
      priority: 'urgent' | 'event' | 'info';
      dismissible: boolean;
      onClick: () => void;
    }> = [];

    for (const alert of liveAlerts) {
      if (!alert.active || dismissedIds.includes(alert.id)) continue;
      const text = isNepali ? alert.textNe || alert.textEn : alert.textEn || alert.textNe;
      if (!text.trim()) continue;
      list.push({
        id: alert.id,
        text,
        priority: alert.priority,
        dismissible: alert.dismissible,
        onClick: () => setCurrentTab(alert.targetTab || 'notices')
      });
    }

    for (const p of posts) {
      if (!p.isPublished || isPostExpired(p, now)) continue;
      if (!(p.priority === 'urgent' || p.pinned)) continue;
      if (dismissedIds.includes(`post-${p.id}`)) continue;
      const text = isNepali && p.titleNepali ? p.titleNepali : p.title;
      list.push({
        id: `post-${p.id}`,
        text,
        priority: p.priority === 'urgent' ? 'urgent' : 'event',
        dismissible: true,
        onClick: () => (onOpenNotice ? onOpenNotice(p) : setCurrentTab('notices'))
      });
    }

    return list;
  }, [liveAlerts, posts, dismissedIds, isNepali, setCurrentTab, onOpenNotice]);

  if (items.length === 0) return null;

  const hasUrgent = items.some((i) => i.priority === 'urgent');
  const handleDismissCurrent = () => {
    const firstDismissible = items.find((i) => i.dismissible);
    if (!firstDismissible) return;
    const next = [...dismissedIds, firstDismissible.id];
    setDismissedIds(next);
    try {
      sessionStorage.setItem(DISMISS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  return (
    <div
      role="region"
      aria-label={isNepali ? 'लाइभ सूचना टिकर' : 'Pinned community announcement ticker'}
      className="bycn-ticker-wrapper w-full bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 h-9 flex items-center overflow-hidden"
    >
      {/* Left Fixed Crimson Badge */}
      <div
        className={`h-full px-3 sm:px-4 flex items-center gap-1.5 text-white text-[11px] font-bold uppercase tracking-wider shrink-0 z-10 ${
          hasUrgent ? 'bg-[#DC143C]' : 'bg-[#003893]'
        }`}
      >
        <Megaphone className="w-3.5 h-3.5 shrink-0" />
        <span className="whitespace-nowrap">
          {hasUrgent
            ? isNepali ? 'ताजा सूचना' : 'Updates'
            : isNepali ? 'सूचना' : 'Notice'}
        </span>
      </div>

      {/* Marquee Track (duplicated for seamless loop) */}
      <div className="flex-1 overflow-hidden relative">
        <div className="bycn-ticker-track items-center">
          {[...items, ...items].map((item, idx) => (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              onClick={item.onClick}
              className="inline-flex items-center gap-2 px-5 text-xs font-medium text-slate-800 dark:text-slate-100 hover:text-[#DC143C] dark:hover:text-rose-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  item.priority === 'urgent'
                    ? 'text-[#DC143C] dark:text-rose-400'
                    : 'text-[#003893] dark:text-sky-400'
                }`}
              >
                {item.priority === 'urgent'
                  ? isNepali ? 'जरुरी' : 'Urgent'
                  : item.priority === 'event'
                  ? isNepali ? 'कार्यक्रम' : 'Event'
                  : isNepali ? 'जानकारी' : 'Info'}
              </span>
              <span className="text-slate-400" aria-hidden="true">·</span>
              <span>{item.text}</span>
              <ArrowRight className="w-3 h-3 opacity-60" />
            </button>
          ))}
        </div>
      </div>

      {/* Right Dismiss */}
      <button
        type="button"
        onClick={handleDismissCurrent}
        aria-label={isNepali ? 'सूचना लुकाउनुहोस्' : 'Dismiss top ticker notice'}
        className="h-full px-2.5 text-slate-500 hover:text-[#DC143C] hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer border-l border-slate-200 dark:border-slate-800"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
