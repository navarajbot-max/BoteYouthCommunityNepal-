/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ThemeProvider } from './context/ThemeContext';
import { CommunityDataProvider, useCommunityData } from './context/CommunityDataContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ColorModeProvider } from './context/ColorModeContext';
import { CommunityPost, LeaderProfile, TabType } from './types';
import { updatePageSeo } from './utils/seoManager';
import ErrorBoundary from './components/ErrorBoundary';

// Core Shell Components
import Header from './components/Header';
import Footer from './components/Footer';
import UrgentTickerBanner from './components/UrgentTickerBanner';
import PageNavigationBar from './components/PageNavigationBar';
import MobileBottomNav from './components/MobileBottomNav';
import QuickSearchModal from './components/QuickSearchModal';
import NoticeDetailModal from './components/NoticeDetailModal';
import ThemeCustomizerModal from './components/ThemeCustomizerModal';
import LeadershipModal from './components/LeadershipModal';
import ScrollProgressBar from './components/ScrollProgressBar';

// Eager view for instant load on the primary landing route
import HomeView from './views/HomeView';

// Retry wrapper for lazy-loaded routes to survive transient proxy/network drops
function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  retries = 2
) {
  return lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await factory();
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
        }
      }
    }
    throw lastError;
  });
}

// Lazy-loaded feature, heritage & admin views
const AdminPanelView = lazyWithRetry(() => import('./views/AdminPanelView'));
const NoticesView = lazyWithRetry(() => import('./views/NoticesView'));
const TimelineView = lazyWithRetry(() => import('./views/TimelineView'));
const CommunityView = lazyWithRetry(() => import('./views/CommunityView'));
const DigitalIdView = lazyWithRetry(() => import('./views/DigitalIdView'));
const AboutView = lazyWithRetry(() => import('./views/AboutView'));
const HistoryView = lazyWithRetry(() => import('./views/HistoryView'));
const CulturesView = lazyWithRetry(() => import('./views/CulturesView'));
const LanguageView = lazyWithRetry(() => import('./views/LanguageView'));
const CultureDressView = lazyWithRetry(() => import('./views/CultureDressView'));
const LeadersView = lazyWithRetry(() => import('./views/LeadersView'));
const EmpowerView = lazyWithRetry(() => import('./views/EmpowerView'));
const ScholarshipsView = lazyWithRetry(() => import('./views/ScholarshipsView'));
const FollowView = lazyWithRetry(() => import('./views/FollowView'));
const ThemeStudioView = lazyWithRetry(() => import('./views/ThemeStudioView'));
const DonationView = lazyWithRetry(() => import('./views/DonationView'));
const GalleryView = lazyWithRetry(() => import('./views/GalleryView'));
const JoiningForm = lazyWithRetry(() => import('./components/JoiningForm'));

const TAB_HASH_MAP: Record<string, TabType> = {
  home: 'home',
  notices: 'notices',
  notice: 'notices',
  timeline: 'timeline',
  community: 'community',
  'digital-id': 'digital-id',
  digitalid: 'digital-id',
  id: 'digital-id',
  about: 'about',
  history: 'history',
  'bote-story': 'history',
  story: 'history',
  culture: 'cultures',
  cultures: 'cultures',
  language: 'language',
  dress: 'dress',
  'culture-dress': 'dress',
  'culture-and-dress': 'dress',
  costumes: 'dress',
  donation: 'donation',
  donate: 'donation',
  leaders: 'leaders',
  leadership: 'leaders',
  empower: 'empower',
  join: 'join',
  register: 'join',
  scholarships: 'scholarships',
  scholarship: 'scholarships',
  follow: 'follow',
  'themes-studio': 'themes-studio',
  gallery: 'gallery',
  photos: 'gallery',
  'media-gallery': 'gallery',
  admin: 'admin',
  'central-office': 'about'
};

function getInitialTab(): TabType {
  if (typeof window === 'undefined') return 'home';
  const rawHash = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase().trim();
  if (rawHash && TAB_HASH_MAP[rawHash]) {
    return TAB_HASH_MAP[rawHash];
  }
  return 'home';
}

function ViewLoadingFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
      <div className="w-7 h-7 rounded-full border-2 border-slate-200 dark:border-slate-700 border-t-[#0E3B6E] dark:border-t-sky-400 animate-spin" />
      <span className="text-xs font-medium tracking-wide">Loading...</span>
    </div>
  );
}

function MainApp() {
  const [currentTab, setCurrentTab] = useState<TabType>(getInitialTab);
  const [tabHistory, setTabHistory] = useState<TabType[]>([]);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedLeader, setSelectedLeader] = useState<LeaderProfile | null>(null);
  const [selectedNotice, setSelectedNotice] = useState<CommunityPost | null>(null);

  const { posts, timelineEvents, leaders, siteIdentity, centralOffice } = useCommunityData();
  const { language } = useLanguage();
  const [seoTick, setSeoTick] = useState(0);

  useEffect(() => {
    const refresh = () => setSeoTick((n) => n + 1);
    window.addEventListener('bycn_seo_updated', refresh);
    return () => window.removeEventListener('bycn_seo_updated', refresh);
  }, []);

  // Dynamic SEO title, meta, canonical, Open Graph, and JSON-LD schema
  useEffect(() => {
    void seoTick;
    updatePageSeo({
      tab: currentTab,
      language,
      posts,
      siteName: siteIdentity?.siteName,
      contactPhone: centralOffice?.primaryPhone || siteIdentity?.contactPhone,
      contactEmail: centralOffice?.officialEmail || siteIdentity?.contactEmail,
      logoUrl: siteIdentity?.headerLogo,
      activeNotice: selectedNotice
    });
  }, [currentTab, language, posts, siteIdentity, centralOffice, selectedNotice, seoTick]);

  // Global Cmd/Ctrl+K quick search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync hash changes
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentTab(getInitialTab());
    };
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, []);

  const handleSetTab = (tab: TabType) => {
    if (tab === currentTab) return;
    setTabHistory((prev) => [...prev.slice(-14), currentTab]);
    setCurrentTab(tab);
    if (window.location.hash.replace(/^#\/?/, '').split('?')[0] !== tab) {
      window.history.pushState(null, '', `#${tab}`);
    }
  };

  const handleGoBack = () => {
    if (tabHistory.length > 0) {
      const prevTab = tabHistory[tabHistory.length - 1];
      setTabHistory((prev) => prev.slice(0, -1));
      setCurrentTab(prevTab);
      if (window.location.hash.replace(/^#\/?/, '').split('?')[0] !== prevTab) {
        window.history.pushState(null, '', `#${prevTab}`);
      }
      return;
    }
    setCurrentTab('home');
    if (window.location.hash.replace(/^#\/?/, '').split('?')[0] !== 'home') {
      window.history.pushState(null, '', '#home');
    }
  };

  const previousTab = tabHistory.length > 0 ? tabHistory[tabHistory.length - 1] : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentTab]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors selection:bg-[#DC143C] selection:text-white">
      <ScrollProgressBar />

      {/* Slim Dismissible Announcement Bar Above Header (session-persisted) */}
      <UrgentTickerBanner
        posts={posts}
        setCurrentTab={handleSetTab}
        onOpenNotice={(post) => setSelectedNotice(post)}
      />

      {/* Optional Admin-Configured Site-Wide System Notice */}
      {siteIdentity?.systemNoticeEnabled &&
        ((language === 'ne'
          ? siteIdentity.systemNoticeTextNe || siteIdentity.systemNoticeText
          : siteIdentity.systemNoticeText || siteIdentity.systemNoticeTextNe) || '').trim() && (
          <div
            role="status"
            aria-live="polite"
            className="w-full bg-amber-50 dark:bg-amber-950/70 border-b border-amber-200 dark:border-amber-800/70 text-amber-950 dark:text-amber-100 text-xs sm:text-sm font-medium px-4 py-2 text-center"
          >
            {language === 'ne'
              ? (siteIdentity.systemNoticeTextNe || siteIdentity.systemNoticeText || '').trim()
              : (siteIdentity.systemNoticeText || siteIdentity.systemNoticeTextNe || '').trim()}
          </div>
        )}

      {/* Sticky Single-Row Header with Backdrop Blur on Scroll */}
      <Header
        currentTab={currentTab}
        setCurrentTab={handleSetTab}
        openCustomizer={() => setIsCustomizerOpen(true)}
        onSelectLeader={(leader) => setSelectedLeader(leader)}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      {/* Main Content Landmark */}
      <main className="flex-1 overflow-x-hidden flex flex-col">
        <PageNavigationBar
          currentTab={currentTab}
          previousTab={previousTab}
          onGoBack={handleGoBack}
          setCurrentTab={handleSetTab}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 w-full"
          >
            <Suspense fallback={<ViewLoadingFallback />}>
              {currentTab === 'home' && (
                <HomeView
                  setCurrentTab={handleSetTab}
                  openCustomizer={() => setIsCustomizerOpen(true)}
                  onSelectLeader={(leader) => setSelectedLeader(leader)}
                  onOpenNotice={(post) => setSelectedNotice(post)}
                />
              )}
              {currentTab === 'notices' && (
                <NoticesView
                  setCurrentTab={handleSetTab}
                  onOpenNotice={(post) => setSelectedNotice(post)}
                />
              )}
              {currentTab === 'timeline' && <TimelineView setCurrentTab={handleSetTab} />}
              {currentTab === 'community' && <CommunityView setCurrentTab={handleSetTab} />}
              {currentTab === 'digital-id' && <DigitalIdView setCurrentTab={handleSetTab} />}
              {currentTab === 'about' && <AboutView setCurrentTab={handleSetTab} />}
              {currentTab === 'history' && <HistoryView setCurrentTab={handleSetTab} />}
              {currentTab === 'cultures' && <CulturesView setCurrentTab={handleSetTab} />}
              {currentTab === 'language' && <LanguageView setCurrentTab={handleSetTab} />}
              {currentTab === 'dress' && <CultureDressView setCurrentTab={handleSetTab} />}
              {currentTab === 'leaders' && (
                <LeadersView
                  setCurrentTab={handleSetTab}
                  onSelectLeader={(leader) => setSelectedLeader(leader)}
                />
              )}
              {currentTab === 'empower' && <EmpowerView setCurrentTab={handleSetTab} />}
              {currentTab === 'join' && (
                <div className="py-8">
                  <JoiningForm />
                </div>
              )}
              {currentTab === 'scholarships' && <ScholarshipsView setCurrentTab={handleSetTab} />}
              {currentTab === 'follow' && <FollowView setCurrentTab={handleSetTab} />}
              {currentTab === 'donation' && <DonationView setCurrentTab={handleSetTab} />}
              {currentTab === 'gallery' && <GalleryView setCurrentTab={handleSetTab} />}
              {currentTab === 'themes-studio' && (
                <ThemeStudioView
                  setCurrentTab={handleSetTab}
                  openCustomizer={() => setIsCustomizerOpen(true)}
                />
              )}
              {currentTab === 'admin' && <AdminPanelView setCurrentTab={handleSetTab} />}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer
        setCurrentTab={handleSetTab}
        openCustomizer={() => setIsCustomizerOpen(true)}
      />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav currentTab={currentTab} setCurrentTab={handleSetTab} />

      {/* Quick Search, Notice Detail, Theme Customizer & Leadership Modals */}
      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        setCurrentTab={handleSetTab}
        posts={posts}
        timelineEvents={timelineEvents}
        leaders={leaders}
        onSelectLeader={(leader) => setSelectedLeader(leader)}
        onOpenNotice={(post) => setSelectedNotice(post)}
      />

      <NoticeDetailModal
        notice={selectedNotice}
        onClose={() => setSelectedNotice(null)}
      />

      <ThemeCustomizerModal
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
      />

      <LeadershipModal
        leader={selectedLeader}
        onClose={() => setSelectedLeader(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ColorModeProvider>
          <ThemeProvider>
            <CommunityDataProvider>
              <LanguageProvider>
                <MainApp />
              </LanguageProvider>
            </CommunityDataProvider>
          </ThemeProvider>
        </ColorModeProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
