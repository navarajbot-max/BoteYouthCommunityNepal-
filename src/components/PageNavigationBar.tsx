/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowLeft, ChevronRight, Home } from 'lucide-react';
import { TabType } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface PageNavigationBarProps {
  currentTab: TabType;
  previousTab: TabType | null;
  onGoBack: () => void;
  setCurrentTab: (tab: TabType) => void;
}

const TRADITION_TABS: TabType[] = ['cultures', 'language', 'dress'];

export function getTabLabel(tab: TabType, t: (key: string, fallback?: string) => string): string {
  switch (tab) {
    case 'home':
      return t('nav.home', 'Home');
    case 'about':
      return t('nav.about', 'About');
    case 'history':
      return t('nav.bote_story', 'Bote Story');
    case 'timeline':
      return t('nav.timeline', 'Timeline');
    case 'community':
      return t('nav.community', 'Community');
    case 'digital-id':
      return t('nav.digital_id', 'Digital ID');
    case 'donation':
      return t('nav.donation', 'Donation');
    case 'cultures':
      return t('nav.cultures', 'Cultures & River Rituals');
    case 'language':
      return t('nav.language', 'Bote Language (Tarahi)');
    case 'dress':
      return t('nav.culture_dress', 'Culture & Dress');
    case 'leaders':
      return t('nav.leaders', 'Leaders');
    case 'empower':
      return t('nav.programs', 'Programs');
    case 'scholarships':
      return t('nav.scholarships', 'Scholarships');
    case 'notices':
      return t('nav.notices', 'Notices');
    case 'follow':
      return t('nav.follow', 'Community Updates');
    case 'join':
      return t('nav.join', 'Join Community');
    case 'themes-studio':
      return t('nav.themes_studio', 'Theme Studio');
    case 'admin':
      return t('nav.admin', 'Admin');
    default:
      return t('nav.home', 'Home');
  }
}

export default function PageNavigationBar({
  currentTab,
  previousTab,
  onGoBack,
  setCurrentTab
}: PageNavigationBarProps) {
  const { t, isNepali } = useLanguage();

  if (currentTab === 'home') {
    return null;
  }

  const backTarget = previousTab && previousTab !== currentTab ? previousTab : 'home';
  const backLabel = getTabLabel(backTarget, t);
  const currentLabel = getTabLabel(currentTab, t);
  const isTraditionPage = TRADITION_TABS.includes(currentTab);

  return (
    <nav
      aria-label="Page navigation and breadcrumbs"
      className="w-full bg-slate-50/80 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onGoBack}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-[13px] sm:text-sm font-medium transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#0E3B6E] dark:text-sky-400" />
            <span>
              {isNepali ? `${backLabel} मा फर्कनुहोस्` : `Back`}
            </span>
          </button>

          <ol className="flex items-center gap-1.5 text-[13px] sm:text-sm text-slate-600 dark:text-slate-300 min-w-0 overflow-x-auto whitespace-nowrap scrollbar-none">
            <li>
              <button
                type="button"
                onClick={() => setCurrentTab('home')}
                className="inline-flex items-center gap-1 hover:text-[#0E3B6E] dark:hover:text-sky-400 font-medium transition-colors cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>{t('nav.home', 'Home')}</span>
              </button>
            </li>

            {isTraditionPage && (
              <>
                <li aria-hidden="true">
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setCurrentTab('community')}
                    className="hover:text-[#0E3B6E] dark:hover:text-sky-400 font-medium transition-colors cursor-pointer"
                  >
                    {t('nav.community', 'Community')}
                  </button>
                </li>
              </>
            )}

            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </li>
            <li className="font-semibold text-slate-900 dark:text-slate-100 truncate" aria-current="page">
              {currentLabel}
            </li>
          </ol>
        </div>

        {isTraditionPage && (
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
            {TRADITION_TABS.map((tab) => {
              const active = tab === currentTab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCurrentTab(tab)}
                  className={`min-h-[34px] px-3 py-1 rounded-md text-[13px] sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0E3B6E] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab === 'cultures'
                    ? isNepali ? 'संस्कृति' : 'Rituals'
                    : tab === 'language'
                    ? isNepali ? 'भाषा' : 'Language'
                    : isNepali ? 'पोशाक र गहना' : 'Dress & Jewelry'}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}
