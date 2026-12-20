/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, Bell, Clock, IdCard, Users } from 'lucide-react';
import { TabType } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface MobileBottomNavProps {
  currentTab: TabType;
  setCurrentTab: (tab: TabType) => void;
}

export default function MobileBottomNav({ currentTab, setCurrentTab }: MobileBottomNavProps) {
  const { isNepali } = useLanguage();

  const items: Array<{ tab: TabType; label: string; icon: React.ReactNode }> = [
    { tab: 'home', label: isNepali ? 'गृह' : 'Home', icon: <Home className="w-4 h-4" /> },
    { tab: 'notices', label: isNepali ? 'सूचना' : 'Notices', icon: <Bell className="w-4 h-4" /> },
    { tab: 'timeline', label: isNepali ? 'समयरेखा' : 'Timeline', icon: <Clock className="w-4 h-4" /> },
    { tab: 'digital-id', label: isNepali ? 'कार्ड' : 'Digital ID', icon: <IdCard className="w-4 h-4" /> },
    { tab: 'community', label: isNepali ? 'समुदाय' : 'Community', icon: <Users className="w-4 h-4" /> }
  ];

  const isActive = (tab: TabType) => {
    if (tab === 'community') {
      return ['community', 'leaders', 'cultures', 'language', 'dress', 'empower', 'scholarships', 'about', 'history'].includes(currentTab);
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
                ? 'text-[#0E3B6E] dark:text-sky-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {item.icon}
            <span className="whitespace-nowrap">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
