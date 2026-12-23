/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NavigationMenuItem, TabType } from '../types';

export interface NavTabOption {
  tab: TabType;
  defaultEn: string;
  defaultNe: string;
}

export const AVAILABLE_NAV_TABS: NavTabOption[] = [
  { tab: 'home', defaultEn: 'Home', defaultNe: 'गृहपृष्ठ' },
  { tab: 'history', defaultEn: 'Bote Story', defaultNe: 'बोटे कथा' },
  { tab: 'dress', defaultEn: 'Culture & Dress', defaultNe: 'संस्कृति र पोशाक' },
  { tab: 'notices', defaultEn: 'Notices', defaultNe: 'सूचना' },
  { tab: 'donation', defaultEn: 'Donation', defaultNe: 'सहयोग / दान' },
  { tab: 'community', defaultEn: 'Community', defaultNe: 'समुदाय' },
  { tab: 'digital-id', defaultEn: 'Digital ID', defaultNe: 'डिजिटल परिचयपत्र' },
  { tab: 'timeline', defaultEn: 'Timeline', defaultNe: 'समयरेखा' },
  { tab: 'leaders', defaultEn: 'Leaders', defaultNe: 'नेतृत्व' },
  { tab: 'cultures', defaultEn: 'Cultures', defaultNe: 'संस्कृति' },
  { tab: 'language', defaultEn: 'Language', defaultNe: 'भाषा' },
  { tab: 'empower', defaultEn: 'Empowerment', defaultNe: 'सशक्तीकरण' },
  { tab: 'scholarships', defaultEn: 'Scholarships', defaultNe: 'छात्रवृत्ति' },
  { tab: 'about', defaultEn: 'About Us', defaultNe: 'हाम्रो बारेमा' },
  { tab: 'join', defaultEn: 'Join Us', defaultNe: 'सदस्य बन्नुहोस्' },
  { tab: 'follow', defaultEn: 'Follow Us', defaultNe: 'फलो गर्नुहोस्' },
  { tab: 'gallery', defaultEn: 'Photo Gallery', defaultNe: 'फोटो ग्यालरी' },
  { tab: 'admin', defaultEn: 'Admin', defaultNe: 'व्यवस्थापक' }
];

const VALID_TAB_SET = new Set<string>(AVAILABLE_NAV_TABS.map((item) => item.tab));

export const DEFAULT_NAVIGATION_MENU: NavigationMenuItem[] = [
  { id: 'nav-home', tab: 'home', labelEn: 'Home', labelNe: 'गृहपृष्ठ', visible: true, order: 0 },
  { id: 'nav-history', tab: 'history', labelEn: 'Bote Story', labelNe: 'बोटे कथा', visible: true, order: 1 },
  { id: 'nav-dress', tab: 'dress', labelEn: 'Culture & Dress', labelNe: 'संस्कृति र पोशाक', visible: true, order: 2 },
  { id: 'nav-notices', tab: 'notices', labelEn: 'Notices', labelNe: 'सूचना', visible: true, order: 3 },
  { id: 'nav-donation', tab: 'donation', labelEn: 'Donation', labelNe: 'सहयोग / दान', visible: true, order: 4 },
  { id: 'nav-community', tab: 'community', labelEn: 'Community', labelNe: 'समुदाय', visible: true, order: 5 },
  { id: 'nav-digital-id', tab: 'digital-id', labelEn: 'Digital ID', labelNe: 'डिजिटल परिचयपत्र', visible: true, order: 6 },
  { id: 'nav-admin', tab: 'admin', labelEn: 'Admin', labelNe: 'व्यवस्थापक', visible: true, order: 7 }
];

export function resolveNavigationMenu(raw?: NavigationMenuItem[] | null): NavigationMenuItem[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_NAVIGATION_MENU.map((item) => ({ ...item }));
  }

  const sanitized: NavigationMenuItem[] = raw
    .filter((item): item is NavigationMenuItem => Boolean(item && typeof item === 'object' && VALID_TAB_SET.has(item.tab)))
    .map((item, idx) => {
      const meta = AVAILABLE_NAV_TABS.find((t) => t.tab === item.tab);
      const labelEn = typeof item.labelEn === 'string' && item.labelEn.trim()
        ? item.labelEn.trim().slice(0, 40)
        : meta?.defaultEn || item.tab;
      const labelNe = typeof item.labelNe === 'string' && item.labelNe.trim()
        ? item.labelNe.trim().slice(0, 50)
        : meta?.defaultNe || labelEn;
      return {
        id: typeof item.id === 'string' && item.id.trim() ? item.id.trim().slice(0, 48) : `nav-${item.tab}-${idx}`,
        tab: item.tab,
        labelEn,
        labelNe,
        visible: item.visible !== false,
        order: Number.isFinite(Number(item.order)) ? Number(item.order) : idx
      };
    })
    .sort((a, b) => a.order - b.order)
    .map((item, idx) => ({ ...item, order: idx }));

  return sanitized.length > 0 ? sanitized : DEFAULT_NAVIGATION_MENU.map((item) => ({ ...item }));
}
