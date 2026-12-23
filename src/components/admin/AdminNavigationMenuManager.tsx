/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Menu,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Save,
  RotateCcw,
  ShieldCheck,
  IdCard,
  AlertCircle
} from 'lucide-react';
import { NavigationMenuItem, TabType } from '../../types';
import { useCommunityData } from '../../context/CommunityDataContext';
import {
  AVAILABLE_NAV_TABS,
  DEFAULT_NAVIGATION_MENU,
  resolveNavigationMenu
} from '../../services/navigationConfig';
import { syncNavMenuItemBilingual } from '../../utils/bilingualSync';
import { translateStringToNepali } from '../../utils/fullSiteTranslator';
import AdminHomeSectionsManager from './AdminHomeSectionsManager';

interface AdminNavigationMenuManagerProps {
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export default function AdminNavigationMenuManager({ onNotify }: AdminNavigationMenuManagerProps) {
  const { siteIdentity, saveSiteIdentity } = useCommunityData();
  const [items, setItems] = useState<NavigationMenuItem[]>(() =>
    resolveNavigationMenu(siteIdentity?.navigationMenu)
  );
  const [previewLang, setPreviewLang] = useState<'en' | 'ne'>('en');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setItems(resolveNavigationMenu(siteIdentity?.navigationMenu));
  }, [siteIdentity?.navigationMenu]);

  const updateItem = (id: string, patch: Partial<NavigationMenuItem>) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        let next = { ...item, ...patch };
        if (patch.tab && patch.tab !== item.tab) {
          const meta = AVAILABLE_NAV_TABS.find((t) => t.tab === patch.tab);
          if (meta) {
            next.labelEn = meta.defaultEn;
            next.labelNe = meta.defaultNe;
          }
        } else if (patch.labelNe !== undefined && patch.labelEn === undefined) {
          next = syncNavMenuItemBilingual(next, 'labelNe', translateStringToNepali);
        }
        return next;
      })
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next.map((item, idx) => ({ ...item, order: idx }));
    });
  };

  const handleAddItem = () => {
    const usedTabs = new Set(items.map((i) => i.tab));
    const suggested = AVAILABLE_NAV_TABS.find((t) => !usedTabs.has(t.tab)) || AVAILABLE_NAV_TABS[0];
    const newItem: NavigationMenuItem = {
      id: `nav-${suggested.tab}-${Date.now().toString().slice(-5)}`,
      tab: suggested.tab,
      labelEn: suggested.defaultEn,
      labelNe: suggested.defaultNe,
      visible: true,
      order: items.length
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) {
      onNotify('Keep at least one navigation menu item.', 'error');
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== id).map((item, idx) => ({ ...item, order: idx })));
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const defaults = DEFAULT_NAVIGATION_MENU.map((item) => ({ ...item }));
      setItems(defaults);
      const ok = await saveSiteIdentity({ navigationMenu: defaults });
      if (!ok) {
        onNotify('Menu reset locally, but server sync failed. Check admin login.', 'error');
        return;
      }
      onNotify('Navigation menu reset to default (Donation replaces Timeline).', 'success');
    } catch {
      onNotify('Could not reset navigation menu.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    const visibleCount = items.filter((i) => i.visible).length;
    if (visibleCount === 0) {
      onNotify('At least one menu item must remain visible.', 'error');
      return;
    }
    setSaving(true);
    try {
      const normalized = resolveNavigationMenu(
        items.map((item, idx) => syncNavMenuItemBilingual({ ...item, order: idx }, undefined, translateStringToNepali))
      );
      setItems(normalized);
      const ok = await saveSiteIdentity({ navigationMenu: normalized });
      if (!ok) {
        onNotify('Menu saved locally, but server sync failed. Please verify admin access.', 'error');
        return;
      }
      onNotify('Navigation menu saved and applied live across the website.', 'success');
    } catch {
      onNotify('Could not save navigation menu changes.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const hasVisibleAdmin = items.some((i) => i.visible && i.tab === 'admin');
  const visiblePreview = items.filter((i) => i.visible);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-xl bg-[#003893] text-white p-5 border-b-4 border-[#DC143C] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-rose-200 text-xs font-bold uppercase tracking-wider">
            <Menu className="w-4 h-4" />
            <span>Navigation Menu Editor</span>
          </div>
          <h2 className="font-display font-bold text-xl">
            Customize Header Menu Items (EN / ने)
          </h2>
          <p className="text-xs text-blue-100 max-w-2xl">
            Add, rename, reorder, hide, or link header menu items to any page. Changes apply live in both desktop and mobile navigation and sync automatically.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[38px] px-3 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="min-h-[38px] px-4 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Menu'}</span>
          </button>
        </div>
      </div>

      {/* Live Preview Strip */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Live Header Preview
          </p>
          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setPreviewLang('en')}
              className={`px-2.5 py-1 rounded-md cursor-pointer ${
                previewLang === 'en' ? 'bg-[#003893] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setPreviewLang('ne')}
              className={`px-2.5 py-1 rounded-md cursor-pointer ${
                previewLang === 'ne' ? 'bg-[#003893] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              ने
            </button>
          </div>
        </div>
        <div className="rounded-lg bg-[#003893] border-b-2 border-[#DC143C] px-3 py-2.5 flex flex-wrap items-center gap-1.5">
          {visiblePreview.map((item, idx) => (
            <span
              key={item.id}
              className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1 ${
                idx === 0 ? 'bg-[#DC143C] text-white font-semibold' : 'text-blue-50 bg-white/10'
              }`}
            >
              {item.tab === 'admin' && <ShieldCheck className="w-3 h-3" />}
              {item.tab === 'digital-id' && <IdCard className="w-3 h-3" />}
              <span>{previewLang === 'ne' ? item.labelNe : item.labelEn}</span>
            </span>
          ))}
        </div>
      </div>

      {!hasVisibleAdmin && (
        <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            Note: The Admin menu item is currently hidden from the top bar. You can still access Admin from the footer button or #admin URL.
          </span>
        </div>
      )}

      {/* Editable Menu Items List */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Menu Items ({items.length}) · {visiblePreview.length} visible
          </span>
          <button
            type="button"
            onClick={handleAddItem}
            className="min-h-[34px] px-3 rounded-lg bg-[#003893] hover:bg-[#002B70] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Menu Item</span>
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={`p-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center ${
                item.visible ? '' : 'opacity-60 bg-slate-50/70 dark:bg-slate-950/50'
              }`}
            >
              {/* Reorder */}
              <div className="lg:col-span-1 flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  title="Move up"
                  aria-label="Move menu item up"
                  className="p-1.5 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  title="Move down"
                  aria-label="Move menu item down"
                  className="p-1.5 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* English Label */}
              <div className="lg:col-span-3">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  English Label
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={item.labelEn}
                  onChange={(e) => updateItem(item.id, { labelEn: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              {/* Nepali Label */}
              <div className="lg:col-span-3">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Nepali Label (नेपाली)
                </label>
                <input
                  type="text"
                  maxLength={50}
                  value={item.labelNe}
                  onChange={(e) => updateItem(item.id, { labelNe: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              {/* Target Page */}
              <div className="lg:col-span-3">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Linked Page
                </label>
                <select
                  value={item.tab}
                  onChange={(e) => updateItem(item.id, { tab: e.target.value as TabType })}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                >
                  {AVAILABLE_NAV_TABS.map((opt) => (
                    <option key={opt.tab} value={opt.tab}>
                      {opt.defaultEn} ({opt.defaultNe})
                    </option>
                  ))}
                </select>
              </div>

              {/* Visibility & Delete */}
              <div className="lg:col-span-2 flex items-center lg:justify-end gap-1.5 pt-2 lg:pt-4">
                <button
                  type="button"
                  onClick={() => updateItem(item.id, { visible: !item.visible })}
                  title={item.visible ? 'Hide item' : 'Show item'}
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 border cursor-pointer ${
                    item.visible
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {item.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{item.visible ? 'Shown' : 'Hidden'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveItem(item.id)}
                  title="Delete menu item"
                  aria-label="Delete menu item"
                  className="min-h-[34px] w-[34px] rounded-lg border border-rose-200 dark:border-rose-900 text-[#DC143C] dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="min-h-[42px] px-6 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Navigation Menu'}</span>
        </button>
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
        <AdminHomeSectionsManager onNotify={onNotify} />
      </div>
    </div>
  );
}
