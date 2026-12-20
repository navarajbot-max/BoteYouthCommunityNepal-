/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, Bell, HeartHandshake, IdCard, Users } from 'lucide-react';
import { TabType } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useCommunityData } from '../context/CommunityDataContext';
import { resolveNavigationMenu } from '../services/navigationConfig';

interface MobileBottomNavProps {
  currentTab: TabType;
  setCurrentTab: (tab: TabType) => void;
}

export default function MobileBottomNav({ currentTab, setCurrentTab }: MobileBottomNavProps) {
  const { isNepali } = useLanguage();
  const { siteIdentity } = useCommunityData();

  const liveMenu = resolveNavigationMenu(siteIdentity?.navigationMenu);
  const labelFor = (tab: TabType, fallbackEn: string, fallbackNe: string) => {
    const match = liveMenu.find((m) => m.tab === tab);
    if (match) return isNepali ? match.labelNe : match.labelEn;
    return isNepali ? fallbackNe : fallbackEn;
  };

  const items: Array<{ tab: TabType; label: string; icon: React.ReactNode }> = [
    { tab: 'home', label: labelFor('home', 'Home', 'गृह'), icon: <Home className="w-4 h-4" /> },
    { tab: 'notices', label: labelFor('notices', 'Notices', 'सूचना'), icon: <Bell className="w-4 h-4" /> },
    { tab: 'donation', label: labelFor('donation', 'Donation', 'सहयोग'), icon: <HeartHandshake className="w-4 h-4" /> },
    { tab: 'digital-id', label: labelFor('digital-id', 'Digital ID', 'कार्ड'), icon: <IdCard className="w-4 h-4" /> },
    { tab: 'community', label: labelFor('community', 'Community', 'समुदाय'), icon: <Users className="w-4 h-4" /> }
  ];

  const isActive = (tab: TabType) => {
    if (tab === 'community') {
      return ['community', 'leaders', 'cultures', 'language', 'dress', 'empower', 'scholarships', 'about', 'history', 'timeline'].includes(currentTab);
    }
    return currentTab === tab;
  };

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 flex items-center justify-around px-1"
    >
      {items.map((item) => {
        const active = isActive(item.tab);
        return (
          <button
            key={item.tab}
            type="button"
            onClick={() => setCurrentTab(item.tab)}
            aria-current={active ? 'page' : undefined}
            className={`min-w-[56px] min-h-[44px] px-1.5 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
              active
                ? 'text-[#DC143C] dark:text-rose-400'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#003893] dark:hover:text-sky-300'
            }`}
          >
            {item.icon}
            <span className="whitespace-nowrap truncate max-w-[68px]">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
