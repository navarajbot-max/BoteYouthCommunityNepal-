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
const DISMISS_ALL_KEY = 'bycn_announcement_bar_dismissed_v1';

export default function UrgentTickerBanner({
  posts,
  setCurrentTab,
  onOpenNotice
}: UrgentTickerBannerProps) {
  const { isNepali } = useLanguage();
  const [liveAlerts, setLiveAlerts] = useState<LiveTickerAlert[]>(() =>
    communityRepository.getLiveTickerAlerts()
  );
  const [barDismissed, setBarDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DISMISS_ALL_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [dismissedIds, setDismissedIds] = useState<string[]>(() => {
    try {
      const raw = sessionStorage.getItem(DISMISS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const refresh = () => {
      setLiveAlerts(communityRepository.getLiveTickerAlerts());
      setBarDismissed(false);
      try {
        sessionStorage.removeItem(DISMISS_ALL_KEY);
      } catch {}
    };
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

  if (barDismissed || items.length === 0) return null;

  const hasUrgent = items.some((i) => i.priority === 'urgent');
  const activeItem = items[0];

  const handleDismiss = () => {
    setBarDismissed(true);
    const next = [...dismissedIds, ...items.filter((i) => i.dismissible).map((i) => i.id)];
    setDismissedIds(next);
    try {
      sessionStorage.setItem(DISMISS_ALL_KEY, '1');
      sessionStorage.setItem(DISMISS_STORAGE_KEY, JSON.stringify(Array.from(new Set(next))));
    } catch {}
  };

  return (
    <div
      role="region"
      aria-label={isNepali ? 'समुदाय सूचना पट्टी' : 'Community announcement bar'}
      className="bycn-ticker-wrapper w-full bg-[var(--surface-announcement)] text-white border-b border-white/15 min-h-[42px] flex items-center"
    >
      {/* Left Label */}
      <div
        className={`relative z-10 self-stretch px-3 sm:px-4 flex items-center gap-1.5 text-white text-xs font-bold tracking-wide shrink-0 border-r border-white/20 ${
          hasUrgent ? 'bg-[#B81031]' : 'bg-[#002B70]'
        }`}
      >
        <Megaphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">
          {hasUrgent
            ? isNepali ? 'जरुरी सूचना' : 'Urgent'
            : isNepali ? 'सूचना' : 'Notice'}
        </span>
      </div>

      {/* Slim Single-Line Legible Track (marquee pauses on hover/focus and stops under prefers-reduced-motion) */}
      <div className="flex-1 min-w-0 overflow-hidden relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-6 z-[5] bg-gradient-to-r from-[var(--surface-announcement)] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-6 z-[5] bg-gradient-to-l from-[var(--surface-announcement)] to-transparent"
        />

        <div className="hidden motion-reduce:flex items-center justify-center py-1.5 px-4">
          <button
            type="button"
            onClick={activeItem.onClick}
            className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-amber-200 transition-colors cursor-pointer truncate max-w-full"
          >
            <span className="truncate">{activeItem.text}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div className="bycn-ticker-track items-center motion-reduce:hidden py-1.5 pl-6">
          {[...items, ...items].map((item, idx) => (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              onClick={item.onClick}
              className="inline-flex items-center gap-2 px-6 text-sm font-medium text-white hover:text-amber-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="font-semibold text-amber-200">
                {item.priority === 'urgent'
                  ? isNepali ? 'जरुरी' : 'Urgent'
                  : item.priority === 'event'
                  ? isNepali ? 'कार्यक्रम' : 'Event'
                  : isNepali ? 'जानकारी' : 'Info'}
              </span>
              <span className="text-blue-200/70" aria-hidden="true">·</span>
              <span>{item.text}</span>
              <ArrowRight className="w-3 h-3 text-blue-200 shrink-0" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      {/* Accessible Dismiss Button (session persisted) */}
      <button
        type="button"
        onClick={handleDismiss}
        aria-label={isNepali ? 'सूचना पट्टी बन्द गर्नुहोस्' : 'Dismiss announcement bar'}
        className="relative z-10 self-stretch min-w-[40px] px-2.5 text-blue-100 hover:text-white hover:bg-white/15 transition-colors shrink-0 cursor-pointer border-l border-white/15 inline-flex items-center justify-center"
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
