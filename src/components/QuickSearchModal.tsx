/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X, ArrowRight, FileText, Clock, Users, IdCard, Sparkles } from 'lucide-react';
import { CommunityPost, LeaderProfile, TabType, TimelineEvent } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  setCurrentTab: (tab: TabType) => void;
  posts: CommunityPost[];
  timelineEvents: TimelineEvent[];
  leaders: LeaderProfile[];
  onSelectLeader?: (leader: LeaderProfile) => void;
  onOpenNotice?: (post: CommunityPost) => void;
}

interface SearchResultItem {
  id: string;
  group: 'Pages' | 'Notices' | 'Timeline' | 'Leaders';
  title: string;
  subtitle: string;
  action: () => void;
}

export default function QuickSearchModal({
  isOpen,
  onClose,
  setCurrentTab,
  posts,
  timelineEvents,
  leaders,
  onSelectLeader,
  onOpenNotice
}: QuickSearchModalProps) {
  const { isNepali } = useLanguage();
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'All' | SearchResultItem['group']>('All');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setGroupFilter('All');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();

    const pageItems: SearchResultItem[] = [
      { id: 'pg-home', group: 'Pages', title: isNepali ? 'गृहपृष्ठ' : 'Home', subtitle: 'Overview & Live Metrics', action: () => { setCurrentTab('home'); onClose(); } },
      { id: 'pg-notices', group: 'Pages', title: isNepali ? 'सूचनाहरू' : 'Public Notices Board', subtitle: 'Search alerts, events, meetings & opportunities', action: () => { setCurrentTab('notices'); onClose(); } },
      { id: 'pg-donation', group: 'Pages', title: isNepali ? 'सहयोग / दान' : 'Donation & Support', subtitle: 'Support scholarships, language revival & relief', action: () => { setCurrentTab('donation'); onClose(); } },
      { id: 'pg-community', group: 'Pages', title: isNepali ? 'समुदाय' : 'Community Hub', subtitle: 'Leaders, chapters, rituals, dictionary & scholarships', action: () => { setCurrentTab('community'); onClose(); } },
      { id: 'pg-id', group: 'Pages', title: isNepali ? 'डिजिटल कार्ड' : 'Digital ID Card Portal', subtitle: 'Lookup, print ISO ID-1 card, export PNG/PDF', action: () => { setCurrentTab('digital-id'); onClose(); } },
      { id: 'pg-scholar', group: 'Pages', title: isNepali ? 'छात्रवृत्ति' : 'Scholarships & Grants', subtitle: 'Student eligibility & active funding', action: () => { setCurrentTab('scholarships'); onClose(); } },
      { id: 'pg-story', group: 'Pages', title: isNepali ? 'बोटे कथा' : 'Bote Story', subtitle: 'History, river origins & single-log canoe heritage', action: () => { setCurrentTab('history'); onClose(); } },
      { id: 'pg-dress', group: 'Pages', title: isNepali ? 'संस्कृति र पोशाक' : 'Culture & Dress', subtitle: 'Traditional attire, silver ornaments & costumes', action: () => { setCurrentTab('dress'); onClose(); } },
      { id: 'pg-timeline', group: 'Pages', title: isNepali ? 'समयरेखा' : 'Interactive Timeline', subtitle: 'Explore heritage milestones & council history', action: () => { setCurrentTab('timeline'); onClose(); } },
      { id: 'pg-admin', group: 'Pages', title: isNepali ? 'व्यवस्थापक' : 'Admin CMS Dashboard', subtitle: 'Manage notices, menu, donations, members & metrics', action: () => { setCurrentTab('admin'); onClose(); } }
    ];

    const noticeItems: SearchResultItem[] = posts
      .filter((p) => p.isPublished)
      .map((p) => ({
        id: `n-${p.id}`,
        group: 'Notices',
        title: p.title,
        subtitle: `${p.type} · ${p.publishedDate || p.date || p.createdAt.slice(0, 10)}`,
        action: () => {
          if (onOpenNotice) {
            onOpenNotice(p);
          } else {
            setCurrentTab('notices');
          }
          onClose();
        }
      }));

    const timelineItems: SearchResultItem[] = timelineEvents.map((ev) => ({
      id: `t-${ev.id}`,
      group: 'Timeline',
      title: `${ev.year} — ${ev.title}`,
      subtitle: ev.riverLocation || ev.categoryLabel,
      action: () => {
        setCurrentTab('timeline');
        onClose();
      }
    }));

    const leaderItems: SearchResultItem[] = leaders.map((l) => ({
      id: `l-${l.id}`,
      group: 'Leaders',
      title: l.name,
      subtitle: `${l.role} · ${l.ward}`,
      action: () => {
        if (onSelectLeader) {
          onSelectLeader(l);
        } else {
          setCurrentTab('leaders');
        }
        onClose();
      }
    }));

    const all = [...pageItems, ...noticeItems, ...timelineItems, ...leaderItems];
    const scoped = groupFilter === 'All' ? all : all.filter((item) => item.group === groupFilter);
    if (!q) {
      return groupFilter === 'All'
        ? [...pageItems.slice(0, 5), ...noticeItems.slice(0, 3)]
        : scoped.slice(0, 10);
    }
    return scoped
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [query, groupFilter, posts, timelineEvents, leaders, isNepali, setCurrentTab, onClose, onOpenNotice, onSelectLeader]);

  const groupIcon = (group: SearchResultItem['group']) => {
    switch (group) {
      case 'Notices':
        return <FileText className="w-4 h-4 text-[#0E3B6E] dark:text-sky-400" />;
      case 'Timeline':
        return <Clock className="w-4 h-4 text-[#0E3B6E] dark:text-sky-400" />;
      case 'Leaders':
        return <Users className="w-4 h-4 text-[#0E3B6E] dark:text-sky-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-slate-400 dark:text-slate-500" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-start justify-center pt-16 sm:pt-24 px-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Quick search"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 h-13 border-b border-slate-200 dark:border-slate-800">
              <Search className="w-4 h-4 text-slate-500 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isNepali
                    ? 'सूचना, समयरेखा, नेतृत्व वा डिजिटल कार्ड खोज्नुहोस्...'
                    : 'Search notices, timeline milestones, leaders, or pages...'
                }
                aria-label="Search site content"
                className="flex-1 bg-transparent text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="p-2 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto scrollbar-none" role="group" aria-label="Filter search results">
              {(['All', 'Pages', 'Notices', 'Timeline', 'Leaders'] as const).map((grp) => (
                <button
                  key={grp}
                  type="button"
                  aria-pressed={groupFilter === grp}
                  onClick={() => setGroupFilter(grp)}
                  className={`min-h-[34px] px-3 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    groupFilter === grp
                      ? 'bg-[#003893] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>

            <div className="max-h-[60vh] overflow-y-auto py-2">
              {results.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {isNepali ? 'कुनै परिणाम भेटिएन।' : 'No matching results found.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentTab('digital-id');
                      onClose();
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E3B6E] dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    <IdCard className="w-3.5 h-3.5" />
                    <span>{isNepali ? 'डिजिटल ID पोर्टलमा खोज्नुहोस्' : 'Look up a Member ID in Digital ID Portal'}</span>
                  </button>
                </div>
              ) : (
                <ul role="listbox" aria-label="Search results" className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {results.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={item.action}
                        className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="shrink-0">{groupIcon(item.group)}</span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {item.group} · {item.subtitle}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
              <span>Press Esc to close</span>
              <span>Tip: ⌘K / Ctrl+K opens search anytime</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
