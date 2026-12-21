/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Search, Pin, Paperclip, ArrowRight, LayoutGrid, List } from 'lucide-react';
import { CommunityPost, NoticeCategory, TabType } from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';
import { getNoticeCategory, isPostExpired } from '../services/communityRepository';

interface NoticesViewProps {
  setCurrentTab: (tab: TabType) => void;
  onOpenNotice?: (post: CommunityPost) => void;
}

const CATEGORIES: Array<'All' | NoticeCategory> = [
  'All',
  'Urgent',
  'Event',
  'Meeting',
  'Opportunity',
  'General'
];

export default function NoticesView({ onOpenNotice }: NoticesViewProps) {
  const { posts } = useCommunityData();
  const { isNepali } = useLanguage();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | NoticeCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'expired'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const filtered = useMemo(() => {
    const now = Date.now();
    const q = query.trim().toLowerCase();

    return posts
      .filter((p) => p.isPublished)
      .filter((p) => {
        const cat = getNoticeCategory(p);
        if (category !== 'All' && cat !== category) return false;
        const expired = isPostExpired(p, now);
        if (statusFilter === 'active' && expired) return false;
        if (statusFilter === 'expired' && !expired) return false;
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          (p.titleNepali || '').toLowerCase().includes(q) ||
          (p.summary || '').toLowerCase().includes(q) ||
          (p.content || '').toLowerCase().includes(q) ||
          (p.dispatchNumber || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        const aTime = Date.parse(a.publishedDate || a.date || a.createdAt) || 0;
        const bTime = Date.parse(b.publishedDate || b.date || b.createdAt) || 0;
        return sortOrder === 'newest' ? bTime - aTime : aTime - bTime;
      });
  }, [posts, query, category, statusFilter, sortOrder]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0E3B6E] dark:text-sky-400">
            {isNepali ? 'आधिकारिक सूचना पाटी' : 'Official Announcements'}
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-slate-100 mt-0.5">
            {isNepali ? 'सार्वजनिक सूचना तथा कार्यक्रम' : 'Live Public Notices Board'}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1 max-w-[65ch]">
            {isNepali
              ? 'CMS मार्फत प्रकाशित गरिएका ताजा सूचना, बैठक, कार्यक्रम र अवसरहरू।'
              : 'Search and filter announcements, meetings, opportunities, and upcoming community events.'}
          </p>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums shrink-0 font-medium">
          {filtered.length} {isNepali ? 'सूचना फेला पर्यो' : filtered.length === 1 ? 'notice' : 'notices'}
        </p>
      </div>

      {/* Filter Bar */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isNepali ? 'शीर्षक, विषय वा दर्ता नम्बर खोज्नुहोस्...' : 'Search by keyword, topic, or reference...'}
              aria-label="Search public notices"
              className="w-full min-h-[44px] pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0E3B6E]/30"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'expired')}
              aria-label="Filter notices by status"
              className="min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="all">{isNepali ? 'सबै अवस्था' : 'All Status'}</option>
              <option value="active">{isNepali ? 'सक्रिय' : 'Active'}</option>
              <option value="expired">{isNepali ? 'म्याद सकिएको' : 'Expired'}</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
              aria-label="Sort notices by date"
              className="min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="newest">{isNepali ? 'नयाँ पहिले' : 'Newest First'}</option>
              <option value="oldest">{isNepali ? 'पुरानो पहिले' : 'Oldest First'}</option>
            </select>

            <div className="hidden sm:flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`p-2 rounded-md cursor-pointer ${viewMode === 'list' ? 'bg-slate-100 dark:bg-slate-800 text-[#0E3B6E] dark:text-sky-400' : 'text-slate-400'}`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`p-2 rounded-md cursor-pointer ${viewMode === 'grid' ? 'bg-slate-100 dark:bg-slate-800 text-[#0E3B6E] dark:text-sky-400' : 'text-slate-400'}`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none" role="group" aria-label="Filter notices by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[38px] px-3.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#0E3B6E] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {isNepali ? 'कुनै सूचना फेला परेन।' : 'No notices match your current filters.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setStatusFilter('all');
            }}
            className="text-xs font-semibold text-[#0E3B6E] dark:text-sky-400 hover:underline cursor-pointer"
          >
            {isNepali ? 'फिल्टर रिसेट गर्नुहोस्' : 'Reset all filters'}
          </button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
          {filtered.map((post) => {
            const cat = getNoticeCategory(post);
            const expired = isPostExpired(post);
            const dateStr = (post.publishedDate || post.date || post.createdAt).slice(0, 10);
            const hasFiles = Array.isArray(post.files) && post.files.length > 0;
            return (
              <article key={post.id} className="p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                <button
                  type="button"
                  onClick={() => onOpenNotice?.(post)}
                  className="w-full text-left flex flex-col sm:flex-row sm:items-start justify-between gap-2 cursor-pointer"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <p className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-1.5">
                      <span
                        className={`font-semibold ${
                          cat === 'Urgent'
                            ? 'text-[#B91C1C] dark:text-red-400'
                            : 'text-[#0E3B6E] dark:text-sky-400'
                        }`}
                      >
                        {cat}
                      </span>
                      <span>·</span>
                      <span className="tabular-nums">{dateStr}</span>
                      <span>·</span>
                      <span className={expired ? 'text-slate-400' : 'text-emerald-700 dark:text-emerald-400 font-medium'}>
                        {expired ? 'Expired' : 'Active'}
                      </span>
                      {post.pinned && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-0.5 text-slate-700 dark:text-slate-300 font-medium">
                            <Pin className="w-3 h-3" /> Pinned
                          </span>
                        </>
                      )}
                      {hasFiles && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-0.5">
                            <Paperclip className="w-3 h-3" /> {post.files!.length}
                          </span>
                        </>
                      )}
                    </p>
                    <h2 className="font-display font-semibold text-base sm:text-lg text-slate-900 dark:text-slate-100 leading-snug">
                      {isNepali && post.titleNepali ? post.titleNepali : post.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed max-w-[65ch]">
                      {post.summary || post.content}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#0E3B6E] dark:text-sky-400 shrink-0 pt-0.5">
                    {isNepali ? 'विवरण' : 'Details'}
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.map((post) => {
            const cat = getNoticeCategory(post);
            const expired = isPostExpired(post);
            const dateStr = (post.publishedDate || post.date || post.createdAt).slice(0, 10);
            return (
              <article
                key={post.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3 hover:border-[#0E3B6E]/40 dark:hover:border-sky-500/40 transition-colors"
              >
                <div className="space-y-1.5">
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    <span className={`font-semibold ${cat === 'Urgent' ? 'text-[#B91C1C] dark:text-red-400' : 'text-[#0E3B6E] dark:text-sky-400'}`}>
                      {cat}
                    </span>
                    {' · '}
                    <span className="tabular-nums">{dateStr}</span>
                    {' · '}
                    <span>{expired ? 'Expired' : 'Active'}</span>
                  </p>
                  <h2 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 leading-snug">
                    {isNepali && post.titleNepali ? post.titleNepali : post.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                    {post.summary || post.content}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenNotice?.(post)}
                  className="text-sm font-semibold text-[#0E3B6E] dark:text-sky-400 inline-flex items-center gap-1 hover:underline self-start cursor-pointer"
                >
                  <span>{isNepali ? 'पूरा पढ्नुहोस्' : 'Read notice'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
