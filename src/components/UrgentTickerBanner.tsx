/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Megaphone, X, ArrowRight, Pause, Play } from 'lucide-react';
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
  const [isPaused, setIsPaused] = useState(false);
  const [durationSeconds, setDurationSeconds] = useState(65);
  const halfRef = useRef<HTMLDivElement | null>(null);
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

  // Calibrate scroll speed to a comfortable constant reading pace (~36 px/s mobile, ~42 px/s desktop)
  useEffect(() => {
    const el = halfRef.current;
    if (!el || barDismissed || items.length === 0) return;

    const recalc = () => {
      const width = el.scrollWidth || el.getBoundingClientRect().width;
      if (!width) return;
      const pxPerSec = window.innerWidth < 640 ? 36 : 42;
      const next = Math.max(45, Math.min(240, Math.round(width / pxPerSec)));
      setDurationSeconds(next);
    };

    recalc();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(recalc) : null;
    if (ro) ro.observe(el);
    window.addEventListener('resize', recalc);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', recalc);
    };
  }, [items, barDismissed, isNepali]);

  if (barDismissed || items.length === 0) return null;

  const hasUrgent = items.some((i) => i.priority === 'urgent');

  // Ensure each half is long enough to fill wide desktop viewports seamlessly
  const repeatedItems = items.length === 1 ? [...items, ...items, ...items] : [...items, ...items];

  const handleDismiss = () => {
    setBarDismissed(true);
    const next = [...dismissedIds, ...items.filter((i) => i.dismissible).map((i) => i.id)];
    setDismissedIds(next);
    try {
      sessionStorage.setItem(DISMISS_ALL_KEY, '1');
      sessionStorage.setItem(DISMISS_STORAGE_KEY, JSON.stringify(Array.from(new Set(next))));
    } catch {}
  };

  const renderTickerItem = (item: (typeof items)[number], key: string, tabIndex?: number) => (
    <button
      key={key}
      type="button"
      tabIndex={tabIndex}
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
  );

  return (
    <div
      role="region"
      aria-label={isNepali ? 'समुदाय सूचना पट्टी' : 'Community announcement bar'}
      className="bycn-ticker-wrapper w-full bg-[var(--surface-announcement)] text-white border-b border-white/15 h-[42px] flex items-center overflow-hidden"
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

      {/* Single-Line Seamless Scrolling Marquee Track (pauses on hover, focus, or toggle) */}
      <div className="flex-1 min-w-0 overflow-hidden relative flex items-center self-stretch">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-6 z-[5] bg-gradient-to-r from-[var(--surface-announcement)] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-6 z-[5] bg-gradient-to-l from-[var(--surface-announcement)] to-transparent"
        />

        <div
          className="bycn-ticker-track items-center"
          data-paused={isPaused ? 'true' : 'false'}
          style={
            {
              animationDuration: `${durationSeconds}s`,
              '--bycn-ticker-duration': `${durationSeconds}s`
            } as React.CSSProperties
          }
        >
          <div ref={halfRef} className="bycn-ticker-half">
            {repeatedItems.map((item, idx) =>
              renderTickerItem(item, `a-${item.id}-${idx}`)
            )}
          </div>
          <div className="bycn-ticker-half" aria-hidden="true">
            {repeatedItems.map((item, idx) =>
              renderTickerItem(item, `b-${item.id}-${idx}`, -1)
            )}
          </div>
        </div>
      </div>

      {/* Accessible Pause / Resume Toggle */}
      <button
        type="button"
        onClick={() => setIsPaused((prev) => !prev)}
        aria-pressed={isPaused}
        aria-label={
          isPaused
            ? isNepali ? 'सूचना स्क्रोल पुन: सुरु गर्नुहोस्' : 'Resume announcement scrolling'
            : isNepali ? 'सूचना स्क्रोल रोक्नुहोस्' : 'Pause announcement scrolling'
        }
        className="relative z-10 self-stretch min-w-[38px] px-2 text-blue-100 hover:text-white hover:bg-white/15 transition-colors shrink-0 cursor-pointer border-l border-white/15 inline-flex items-center justify-center"
      >
        {isPaused ? (
          <Play className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
        )}
      </button>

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
