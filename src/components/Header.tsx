/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, Menu, X, Sun, Moon, ShieldCheck, IdCard, Image as ImageIcon } from 'lucide-react';
import { LeaderProfile, TabType } from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';
import { useColorMode } from '../context/ColorModeContext';
import { DEFAULT_LOGO_URL } from '../data/communityData';
import { resolveNavigationMenu } from '../services/navigationConfig';
import { formatBilingualText, latinDigitsToDevanagari } from '../utils/bilingualSync';
import SocialLinksBar from './SocialLinksBar';
import HeaderFlag from './HeaderFlag';

const OFFICIAL_HEADER_SLOGAN =
  'हाम्रो पहिचान, हाम्रो अभियान; संस्कृति बचाउने बोटे युवाको योगदान। परम्परा जगेर्ना, युवाको काँध; बोटे संस्कृति, रीतिरिवाज जोगाउने हाम्रो अभियान।';

interface HeaderProps {
  currentTab: TabType;
  setCurrentTab: (tab: TabType) => void;
  openCustomizer?: () => void;
  onSelectLeader?: (leader: LeaderProfile) => void;
  onOpenSearch?: () => void;
}

const COMMUNITY_SUB_TABS: TabType[] = [
  'community',
  'leaders',
  'cultures',
  'language',
  'empower',
  'scholarships',
  'about',
  'follow',
  'join',
  'themes-studio',
  'timeline',
  'gallery'
];

export default function Header({
  currentTab,
  setCurrentTab,
  onOpenSearch
}: HeaderProps) {
  const { siteIdentity, centralOffice } = useCommunityData();
  const { isNepali, setLanguage, t } = useLanguage();
  const { isDark, toggleMode } = useColorMode();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const logoSrc = (siteIdentity?.headerLogo && siteIdentity.headerLogo.trim()) || DEFAULT_LOGO_URL;

  const allNavItems: Array<{ tab: TabType; label: string; isAdmin?: boolean; id: string }> =
    resolveNavigationMenu(siteIdentity?.navigationMenu)
      .filter((item) => item.visible)
      .map((item) => ({
        id: item.id,
        tab: item.tab,
        label: isNepali ? item.labelNe : item.labelEn,
        isAdmin: item.tab === 'admin'
      }));

  // Single primary CTA in header: Donation (fallback to Join if Donation hidden)
  const ctaItem =
    allNavItems.find((i) => i.tab === 'donation') ||
    allNavItems.find((i) => i.tab === 'join') ||
    null;
  const linkNavItems = (ctaItem ? allNavItems.filter((i) => i.id !== ctaItem.id) : allNavItems).filter(
    (i) => i.tab !== 'admin'
  );

  const isNavActive = (tab: TabType) => {
    if (tab === 'community') return COMMUNITY_SUB_TABS.includes(currentTab);
    return currentTab === tab;
  };

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  const handleNavClick = (tab: TabType) => {
    setCurrentTab(tab);
    setDrawerOpen(false);
  };

  return (
    <>
    <header
      className={`sticky top-0 z-40 w-full text-white border-b border-[var(--accent-crimson)]/90 transition-all duration-200 ${
        scrolled
          ? 'bg-[#003893]/92 dark:bg-[#00225C]/92 backdrop-blur-md shadow-md'
          : 'bg-[var(--surface-header)] shadow-sm'
      }`}
    >
      {/* Animated Nepali Flag Silk Crown Ribbon */}
      <div aria-hidden="true" className="bycn-flag-ribbon h-[3px] w-full" />

      {/* Official Top Header Slogan Ribbon (preserved verbatim) */}
      <div
        data-keep-nepali="true"
        className="w-full bg-[var(--surface-header-deep)] border-b border-white/15 px-3 sm:px-6 lg:px-8 py-2"
      >
        <p className="max-w-7xl mx-auto text-center text-[13px] sm:text-sm font-medium text-amber-200 leading-relaxed">
          {OFFICIAL_HEADER_SLOGAN}
        </p>
      </div>

      {/* Single-Row Sticky Navigation Bar */}
      <div className="max-w-7xl mx-auto min-h-[68px] sm:min-h-[74px] py-1.5 px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-2 sm:gap-3 xl:gap-4">
        {/* Brand Wordmark + Official Unified Logo + Animated National Flag of Nepal */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0 bg-transparent">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 sm:gap-3 min-w-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded-lg"
            aria-label="Bote Youth Community Nepal — Go to home"
          >
            <span className="w-12 h-12 sm:w-14 sm:h-14 md:w-[60px] md:h-[60px] rounded-full overflow-hidden bg-transparent border-0 p-0 shadow-none shrink-0 flex items-center justify-center">
              <img
                src={logoSrc}
                alt="Bote Youth Community official logo"
                className={`w-full h-full object-contain bg-transparent ${
                  logoSrc.includes('header_logo_1789693984575_mmutt') ? 'scale-[1.15]' : ''
                }`}
                width={60}
                height={60}
                decoding="async"
              />
            </span>
            <div className="flex flex-col justify-center text-left leading-tight min-w-0">
              <span className="font-display font-bold text-[15px] sm:text-base tracking-tight text-white whitespace-nowrap truncate max-w-[140px] sm:max-w-none">
                {isNepali ? 'बोटे युवा समुदाय' : 'Bote Youth Community'}
              </span>
              {(() => {
                const lang = isNepali ? 'ne' : 'en';
                const rawEn = (siteIdentity?.organizationEstablishmentDate || '').trim();
                const rawNe = (siteIdentity?.organizationEstablishmentDateNe || '').trim();
                const estLabel = isNepali
                  ? rawNe || (rawEn ? latinDigitsToDevanagari(rawEn) : '')
                  : rawEn || rawNe;

                const showNumbers = siteIdentity?.showOrgNumbersInHeader !== false;
                const rawRegNo =
                  (siteIdentity?.organizationRegistrationNo || '').trim() ||
                  (centralOffice?.daoRegistrationNo ? centralOffice.daoRegistrationNo.split('(')[0].trim() : '');

                const regLabel = rawRegNo ? formatBilingualText(rawRegNo, lang) : '';
                const metaParts: string[] = [];
                if (estLabel) metaParts.push(estLabel);
                if (showNumbers && regLabel) metaParts.push(regLabel);

                if (metaParts.length > 0) {
                  return (
                    <span className="text-[10px] sm:text-[11px] font-medium text-amber-200 whitespace-nowrap truncate max-w-[180px] sm:max-w-[300px] lg:max-w-[360px]">
                      {metaParts.join(' · ')}
                    </span>
                  );
                }
                return (
                  <span className="hidden 2xl:block text-xs text-blue-100 whitespace-nowrap truncate">
                    {isNepali ? 'नेपाल · कर्मैया, सर्लाही' : 'Nepal · Karmaiya, Sarlahi'}
                  </span>
                );
              })()}
            </div>
          </button>
          <div className="pl-2 sm:pl-2.5 border-l border-white/20 flex items-center bg-transparent shrink-0">
            <HeaderFlag height={44} className="bg-transparent" />
          </div>
        </div>

        {/* Primary Desktop Navigation — Shown on xl+ with hard flex containment so Admin never touches EN */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex flex-1 items-center justify-center gap-3 2xl:gap-4 min-w-0 px-2 overflow-x-auto scrollbar-none"
        >
          {linkNavItems.map((item) => {
            const active = isNavActive(item.tab);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.tab)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-2 text-[13px] 2xl:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1 border-b-2 ${
                  active
                    ? 'border-amber-200 text-white font-semibold'
                    : 'border-transparent text-blue-50 hover:text-white hover:border-white/50 font-medium'
                }`}
              >
                {item.isAdmin && <ShieldCheck className="w-3.5 h-3.5 hidden 2xl:inline shrink-0" aria-hidden="true" />}
                {item.tab === 'digital-id' && <IdCard className="w-3.5 h-3.5 hidden 2xl:inline shrink-0" aria-hidden="true" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Language Toggle, Quick Utilities & Single Primary CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language toggle"
            className="inline-flex items-center rounded-md bg-[#00225C] border border-white/25 p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={!isNepali}
              className={`min-h-[32px] px-2.5 rounded text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                !isNepali ? 'bg-white text-[#003893]' : 'text-blue-100 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              data-keep-nepali="true"
              onClick={() => setLanguage('ne')}
              aria-pressed={isNepali}
              className={`min-h-[32px] px-2.5 rounded text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                isNepali ? 'bg-white text-[#003893]' : 'text-blue-100 hover:text-white'
              }`}
            >
              ने
            </button>
          </div>

          {onOpenSearch && (
            <>
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label={t('action.search', 'Search')}
                className="hidden sm:inline-flex xl:hidden 2xl:inline-flex items-center gap-2 h-9 w-36 md:w-44 2xl:w-48 px-3 rounded-md bg-white/12 hover:bg-white/20 border border-white/30 text-blue-50 text-xs sm:text-[13px] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-white"
              >
                <Search className="w-3.5 h-3.5 text-amber-200 shrink-0" aria-hidden="true" />
                <span className="truncate flex-1 text-left">
                  {isNepali ? 'खोज्नुहोस्...' : 'Search...'}
                </span>
                <kbd className="hidden 2xl:inline-block px-1.5 py-0.5 rounded bg-[#00225C]/80 border border-white/20 text-xs font-mono text-blue-100 leading-none shrink-0">
                  ⌘K
                </kbd>
              </button>
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label={t('action.search', 'Search')}
                className="sm:hidden xl:inline-flex 2xl:hidden min-w-[36px] min-h-[36px] rounded-md border border-white/25 hover:bg-white/15 text-white inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={toggleMode}
            aria-label={isDark ? t('action.light_mode', 'Switch to light mode') : t('action.dark_mode', 'Switch to dark mode')}
            className="min-w-[36px] min-h-[36px] rounded-md border border-white/25 hover:bg-white/15 text-white inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-200" aria-hidden="true" /> : <Moon className="w-4 h-4 text-blue-100" aria-hidden="true" />}
          </button>

          {/* Single Primary Header CTA */}
          {ctaItem && (
            <button
              type="button"
              onClick={() => handleNavClick(ctaItem.tab)}
              aria-current={isNavActive(ctaItem.tab) ? 'page' : undefined}
              className={`hidden sm:inline-flex items-center justify-center min-h-[38px] px-4 rounded-md text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isNavActive(ctaItem.tab)
                  ? 'bg-[#A60D2B] text-white ring-2 ring-white/70'
                  : 'bg-[#C81035] hover:bg-[#A60D2B] text-white'
              }`}
            >
              {ctaItem.label}
            </button>
          )}

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            aria-controls="mobile-navigation-drawer"
            className="min-w-[40px] min-h-[40px] -mr-1 rounded-md hover:bg-white/15 text-white inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {drawerOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>

      {/* Accessible Full-Height Slide-Over Mobile & Tablet Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] z-50"
            />
            <motion.aside
              id="mobile-navigation-drawer"
              role="dialog"
              aria-modal="true"
              aria-label={isNepali ? 'मोबाइल मेनु' : 'Navigation menu'}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 w-[min(86vw,340px)] bg-[#00225C] text-white border-l-4 border-[#C81035] shadow-2xl z-50 flex flex-col"
            >
              {/* Drawer Header */}
              <div className="px-4 py-3.5 border-b border-white/15 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-11 h-11 rounded-full overflow-hidden bg-transparent border-0 p-0 shrink-0 flex items-center justify-center">
                    <img
                      src={logoSrc}
                      alt=""
                      className={`w-full h-full object-contain bg-transparent ${
                        logoSrc.includes('header_logo_1789693984575_mmutt') ? 'scale-[1.15]' : ''
                      }`}
                      width={44}
                      height={44}
                      decoding="async"
                    />
                  </span>
                  <span className="font-display font-bold text-base text-white truncate">
                    {isNepali ? 'बोटे युवा समुदाय' : 'Bote Youth Menu'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={isNepali ? 'मेनु बन्द गर्नुहोस्' : 'Close menu'}
                  className="min-w-[44px] min-h-[44px] rounded-md hover:bg-white/15 text-white inline-flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* Embedded Search Button */}
              {onOpenSearch && (
                <div className="px-4 pt-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenSearch();
                    }}
                    className="w-full min-h-[44px] px-3.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-blue-100 text-sm font-medium flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <Search className="w-4 h-4 text-amber-200 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {isNepali ? 'सूचना, नेतृत्व वा पृष्ठ खोज्नुहोस्...' : 'Search notices, leaders, pages...'}
                    </span>
                  </button>
                </div>
              )}

              {/* Scrollable Links (Deduplicated, Grouped by Clear Section Headings) */}
              <nav aria-label={isNepali ? 'साइडबार मेनु' : 'Sidebar navigation'} className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-3">
                {/* Section 1: Core Services (मुख्य सेवा) */}
                <div className="space-y-1">
                  <h3 className="px-3.5 pb-1 text-xs font-bold uppercase tracking-wider text-blue-200">
                    {isNepali ? 'मुख्य सेवा' : 'Core Services'}
                  </h3>
                  {(
                    [
                      ['home', t('nav.home', 'Home')],
                      ['notices', t('nav.notices', 'Public Notices')],
                      ['digital-id', t('nav.digital_id', 'Digital ID Portal')],
                      ['join', t('nav.join', 'Join Us')],
                      ['donation', t('nav.donation', 'Donation')]
                    ] as Array<[TabType, string]>
                  ).map(([tab, label]) => {
                    const active = currentTab === tab;
                    const isDonate = tab === 'donation';
                    return (
                      <button
                        key={`core-${tab}`}
                        type="button"
                        onClick={() => handleNavClick(tab)}
                        aria-current={active ? 'page' : undefined}
                        className={`w-full min-h-[44px] px-3.5 rounded-lg text-sm text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                          isDonate
                            ? active
                              ? 'bg-[#A60D2B] text-white font-bold ring-2 ring-white/60'
                              : 'bg-[#C81035] hover:bg-[#A60D2B] text-white font-bold mt-1'
                            : active
                            ? 'bg-white/15 text-amber-200 font-semibold'
                            : 'text-blue-50 hover:bg-white/10 font-medium'
                        }`}
                      >
                        {tab === 'digital-id' && <IdCard className="w-4 h-4 shrink-0" aria-hidden="true" />}
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Section 2: Heritage & Community (सम्पदा तथा समुदाय) */}
                <div className="pt-3 border-t border-white/15 space-y-1">
                  <h3 className="px-3.5 pb-1 text-xs font-bold uppercase tracking-wider text-blue-200">
                    {isNepali ? 'सम्पदा तथा समुदाय' : 'Heritage & Community'}
                  </h3>
                  {(
                    [
                      ['history', t('nav.bote_story', 'Bote Story')],
                      ['dress', t('nav.culture_dress', 'Culture & Dress')],
                      ['community', t('nav.community', 'Community Hub')],
                      ['leaders', t('nav.leaders', 'Executive Leaders')],
                      ['scholarships', t('nav.scholarships', 'Scholarships & Grants')],
                      ['gallery', isNepali ? 'फोटो तथा मिडिया ग्यालरी' : 'Photo & Media Gallery']
                    ] as Array<[TabType, string]>
                  ).map(([tab, label]) => {
                    const active = currentTab === tab;
                    return (
                      <button
                        key={`heritage-${tab}`}
                        type="button"
                        onClick={() => handleNavClick(tab)}
                        aria-current={active ? 'page' : undefined}
                        className={`w-full min-h-[44px] px-3.5 rounded-lg text-sm text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                          active
                            ? 'bg-white/15 text-amber-200 font-semibold'
                            : 'text-blue-50 hover:bg-white/10 font-medium'
                        }`}
                      >
                        {tab === 'gallery' && <ImageIcon className="w-4 h-4 shrink-0 text-amber-200" aria-hidden="true" />}
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Section 3: More Heritage & Utilities */}
                <div className="pt-3 border-t border-white/15 space-y-2 px-1">
                  <h3 className="px-2.5 text-xs font-bold uppercase tracking-wider text-blue-200">
                    {isNepali ? 'थप सेवा तथा सम्पदा' : 'More Heritage & Services'}
                  </h3>
                  <div className="flex flex-wrap gap-2 px-2">
                    {(['cultures', 'language', 'about', 'timeline', 'follow'] as TabType[]).map((sub) => {
                      const active = currentTab === sub;
                      return (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => handleNavClick(sub)}
                          aria-current={active ? 'page' : undefined}
                          className={`min-h-[38px] px-3 rounded-md text-sm font-medium cursor-pointer transition-colors ${
                            active
                              ? 'bg-white/20 text-amber-200 font-semibold'
                              : 'text-blue-50 bg-white/10 hover:bg-white/20'
                          }`}
                        >
                          {t(`nav.${sub}`, sub.charAt(0).toUpperCase() + sub.slice(1))}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Section 4: Administration */}
                <div className="pt-3 border-t border-white/15 space-y-1">
                  <h3 className="px-3.5 pb-1 text-xs font-bold uppercase tracking-wider text-blue-200">
                    {isNepali ? 'व्यवस्थापन' : 'Administration'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleNavClick('admin')}
                    aria-current={currentTab === 'admin' ? 'page' : undefined}
                    className={`w-full min-h-[44px] px-3.5 rounded-lg text-sm text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                      currentTab === 'admin'
                        ? 'bg-white/15 text-amber-200 font-semibold'
                        : 'text-blue-50 hover:bg-white/10 font-medium'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t('nav.admin', isNepali ? 'व्यवस्थापक प्यानल' : 'Admin Panel')}</span>
                  </button>
                </div>
              </nav>

              {/* Drawer Footer: Social Links + Appearance */}
              <div className="px-4 py-4 border-t border-white/15 bg-[#001945] space-y-3 shrink-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                  {isNepali ? 'सामाजिक सञ्जाल' : 'Follow Us'}
                </p>
                <SocialLinksBar variant="on-dark" />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
