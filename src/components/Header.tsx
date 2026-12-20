/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, Menu, X, Sun, Moon, ShieldCheck, IdCard } from 'lucide-react';
import { LeaderProfile, TabType } from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';
import { useColorMode } from '../context/ColorModeContext';
import { DEFAULT_LOGO_URL } from '../data/communityData';
import { resolveNavigationMenu } from '../services/navigationConfig';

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
  'themes-studio'
];

export default function Header({
  currentTab,
  setCurrentTab,
  onOpenSearch
}: HeaderProps) {
  const { siteIdentity } = useCommunityData();
  const { isNepali, setLanguage, t } = useLanguage();
  const { isDark, toggleMode } = useColorMode();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const logoSrc = (siteIdentity?.headerLogo && siteIdentity.headerLogo.trim()) || DEFAULT_LOGO_URL;

  const navItems: Array<{ tab: TabType; label: string; isAdmin?: boolean; id: string }> =
    resolveNavigationMenu(siteIdentity?.navigationMenu)
      .filter((item) => item.visible)
      .map((item) => ({
        id: item.id,
        tab: item.tab,
        label: isNepali ? item.labelNe : item.labelEn,
        isAdmin: item.tab === 'admin'
      }));

  const isNavActive = (tab: TabType) => {
    if (tab === 'community') return COMMUNITY_SUB_TABS.includes(currentTab);
    return currentTab === tab;
  };

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const handleNavClick = (tab: TabType) => {
    setCurrentTab(tab);
    setDrawerOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full h-14 bg-[#003893] dark:bg-[#00225C] text-white border-b-2 border-[#DC143C] shadow-sm transition-colors">
      <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand Wordmark + Official Unified Logo */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 min-w-0 shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg pr-1"
          aria-label="Bote Youth Community Nepal — Go to home"
        >
          <img
            src={logoSrc}
            alt="Bote Youth Community official logo"
            className="w-8 h-8 rounded-lg object-contain bg-white border border-white/80 shrink-0 p-0.5"
            width={32}
            height={32}
          />
          <div className="flex flex-col text-left leading-tight min-w-0">
            <span className="font-display font-bold text-[13px] sm:text-[15px] tracking-tight text-white whitespace-nowrap truncate">
              {isNepali ? 'बोटे युवा समुदाय' : 'Bote Youth Community'}
            </span>
            <span className="hidden sm:block text-[10px] text-blue-100/90 whitespace-nowrap truncate">
              {isNepali ? 'नेपाल · कर्मैया, सर्लाही' : 'Nepal · Karmaiya, Sarlahi'}
            </span>
          </div>
        </button>

        {/* Primary Desktop Navigation — Single Row */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
          {navItems.map((item) => {
            const active = isNavActive(item.tab);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.tab)}
                aria-current={active ? 'page' : undefined}
                className={`relative px-2 xl:px-2.5 py-1.5 rounded-md text-[12px] xl:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1 ${
                  active
                    ? 'bg-[#DC143C] text-white font-semibold shadow-sm'
                    : 'text-blue-50 hover:text-white hover:bg-white/12'
                }`}
              >
                {item.isAdmin && <ShieldCheck className="w-3.5 h-3.5 hidden xl:inline" />}
                {item.tab === 'digital-id' && <IdCard className="w-3.5 h-3.5 hidden xl:inline" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Quick Controls — Prominent EN / ने Bilingual Toggle */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Segmented EN / ने Toggle */}
          <div
            role="group"
            aria-label="Language toggle"
            className="inline-flex items-center rounded-lg bg-[#002B70] border border-white/25 p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={!isNepali}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                !isNepali ? 'bg-[#DC143C] text-white shadow-sm' : 'text-blue-100 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ne')}
              aria-pressed={isNepali}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                isNepali ? 'bg-[#DC143C] text-white shadow-sm' : 'text-blue-100 hover:text-white'
              }`}
            >
              ने
            </button>
          </div>

          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={t('action.search', 'Search')}
              className="min-w-[36px] min-h-[36px] sm:px-2.5 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">{t('action.search', 'Search')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleMode}
            aria-label={isDark ? t('action.light_mode', 'Switch to light mode') : t('action.dark_mode', 'Switch to dark mode')}
            className="min-w-[36px] min-h-[36px] rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-blue-100" />}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            className="lg:hidden min-w-[40px] min-h-[40px] rounded-lg hover:bg-white/15 text-white inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden fixed inset-x-0 top-14 bg-[#002B70] text-white border-b-2 border-[#DC143C] shadow-xl z-40"
          >
            <nav aria-label="Mobile menu" className="max-w-7xl mx-auto px-3 py-3 flex flex-col gap-1">
              {navItems.map((item) => {
                const active = isNavActive(item.tab);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.tab)}
                    className={`w-full min-h-[44px] px-3 rounded-lg text-sm font-medium text-left flex items-center justify-between transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#DC143C] text-white font-semibold'
                        : 'text-blue-50 hover:bg-white/10'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {item.isAdmin && <ShieldCheck className="w-4 h-4" />}
                      {item.tab === 'digital-id' && <IdCard className="w-4 h-4" />}
                      {item.label}
                    </span>
                  </button>
                );
              })}

              <div className="mt-2 pt-2 border-t border-white/15 flex flex-wrap gap-2">
                {(['leaders', 'scholarships', 'cultures', 'language', 'about'] as TabType[]).map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => handleNavClick(sub)}
                    className="min-h-[38px] px-3 rounded-lg text-xs font-medium text-white bg-white/10 hover:bg-white/20 cursor-pointer"
                  >
                    {t(`nav.${sub}`, sub.charAt(0).toUpperCase() + sub.slice(1))}
                  </button>
                ))}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
