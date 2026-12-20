/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bell, Plus, Trash2, Pin, Eye, EyeOff } from 'lucide-react';
import { LiveTickerAlert, TabType } from '../../types';
import { communityRepository } from '../../services/communityRepository';
import { useLanguage } from '../../context/LanguageContext';

interface AdminLiveAlertsManagerProps {
  onNotify: (msg: string) => void;
}

export default function AdminLiveAlertsManager({ onNotify }: AdminLiveAlertsManagerProps) {
  const { isNepali } = useLanguage();
  const [alerts, setAlerts] = useState<LiveTickerAlert[]>(() =>
    communityRepository.getLiveTickerAlerts()
  );
  const [textEn, setTextEn] = useState('');
  const [textNe, setTextNe] = useState('');
  const [priority, setPriority] = useState<'urgent' | 'event' | 'info'>('urgent');
  const [targetTab, setTargetTab] = useState<TabType>('notices');

  const persist = async (next: LiveTickerAlert[], msg?: string) => {
    setAlerts(next);
    await communityRepository.saveLiveTickerAlerts(next);
    if (msg) onNotify(msg);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textEn.trim() && !textNe.trim()) {
      onNotify('Enter alert text in English or Nepali.');
      return;
    }
    const created: LiveTickerAlert = {
      id: `alert-${Date.now()}`,
      textEn: textEn.trim() || textNe.trim(),
      textNe: textNe.trim() || textEn.trim(),
      priority,
      pinned: true,
      active: true,
      dismissible: true,
      targetTab,
      createdAt: new Date().toISOString()
    };
    setTextEn('');
    setTextNe('');
    await persist([created, ...alerts], 'Live ticker alert published instantly.');
  };

  const toggleActive = async (id: string) => {
    const next = alerts.map((a) => (a.id === id ? { ...a, active: !a.active } : a));
    await persist(next, 'Ticker alert visibility updated.');
  };

  const removeAlert = async (id: string) => {
    const next = alerts.filter((a) => a.id !== id);
    await persist(next, 'Ticker alert removed.');
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
          <h2 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300 flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#DC143C]" />
            <span>{isNepali ? 'लाइभ नोटिफिकेशन तथा टिकर प्रबन्धक' : 'Live Ticker & Notification Manager'}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isNepali
              ? 'हेडर मुनि देखिने पिन गरिएको सूचना टिकर तुरुन्त प्रकाशित वा बन्द गर्नुहोस्।'
              : 'Compose, pin, toggle, or dismiss real-time bilingual alerts shown in the ticker below the header.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Ticker Text (English)
            </label>
            <input
              type="text"
              value={textEn}
              onChange={(e) => setTextEn(e.target.value)}
              placeholder="e.g. River cleanup drive starts Sunday 7:00 AM..."
              className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Ticker Text (Nepali / नेपाली)
            </label>
            <input
              type="text"
              value={textNe}
              onChange={(e) => setTextNe(e.target.value)}
              placeholder="जस्तै: बागमती सरसफाइ अभियान आइतबार बिहान ७ बजे..."
              className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'urgent' | 'event' | 'info')}
              className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="urgent">Urgent (Crimson)</option>
              <option value="event">Event (Navy)</option>
              <option value="info">General Info</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Click Destination
            </label>
            <select
              value={targetTab}
              onChange={(e) => setTargetTab(e.target.value as TabType)}
              className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="notices">Notices Board</option>
              <option value="scholarships">Scholarships</option>
              <option value="digital-id">Digital ID Portal</option>
              <option value="timeline">Timeline</option>
              <option value="join">Join Community</option>
            </select>
          </div>
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Publish to Ticker</span>
          </button>
        </div>
      </form>

      <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h3 className="font-display font-bold text-sm text-[#003893] dark:text-sky-300 flex items-center gap-1.5">
          <Pin className="w-3.5 h-3.5 text-[#DC143C]" />
          <span>Active &amp; Saved Ticker Alerts ({alerts.length})</span>
        </h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {alerts.map((alert) => (
            <div key={alert.id} className="py-3 flex items-start justify-between gap-3 text-xs">
              <div className="min-w-0 space-y-0.5">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  <span
                    className={`uppercase text-[10px] font-bold mr-2 ${
                      alert.priority === 'urgent' ? 'text-[#DC143C]' : 'text-[#003893] dark:text-sky-400'
                    }`}
                  >
                    {alert.priority}
                  </span>
                  {alert.textEn}
                </p>
                <p className="text-slate-500 dark:text-slate-400">{alert.textNe}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleActive(alert.id)}
                  aria-label={alert.active ? 'Hide alert' : 'Show alert'}
                  className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {alert.active ? <Eye className="w-4 h-4 text-emerald-600" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
                </button>
                <button
                  type="button"
                  onClick={() => removeAlert(alert.id)}
                  aria-label="Delete alert"
                  className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/40 text-[#DC143C] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
