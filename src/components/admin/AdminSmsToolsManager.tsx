/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { MessageSquare, Send, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import { SmsBroadcastRecord } from '../../types';
import { useCommunityData } from '../../context/CommunityDataContext';
import { communityRepository } from '../../services/communityRepository';
import { useLanguage } from '../../context/LanguageContext';

interface AdminSmsToolsManagerProps {
  onNotify: (msg: string) => void;
}

const TEMPLATES = [
  {
    label: 'Meeting Reminder',
    en: 'Bote Youth Community: General assembly this Saturday at 10:00 AM, Karmaiya Ward 11 Office.',
    ne: 'बोटे युवा समुदाय: आगामी शनिबार बिहान १०:०० बजे कर्मैया वडा ११ कार्यालयमा बैठक।'
  },
  {
    label: 'Scholarship Alert',
    en: 'Reminder: Annual Bote Youth Scholarship applications close soon. Visit boteyouthcommunity.org.np.',
    ne: 'सूचना: वार्षिक बोटे युवा छात्रवृत्ति आवेदनको म्याद नजिकिँदैछ। कृपया समयमै आवेदन दिनुहोस्।'
  },
  {
    label: 'Emergency Notice',
    en: 'URGENT: Riverbank safety alert for Karmaiya & Bagmati communities. Please contact helpline immediately.',
    ne: 'अत्यन्त जरुरी: बागमती नदी तटीय क्षेत्रका लागि सतर्कता सूचना। आवश्यक परे हटलाइनमा सम्पर्क गर्नुहोस्।'
  }
];

export default function AdminSmsToolsManager({ onNotify }: AdminSmsToolsManagerProps) {
  const { registeredMembers } = useCommunityData();
  const { isNepali } = useLanguage();

  const [targetGroup, setTargetGroup] = useState<SmsBroadcastRecord['targetGroup']>('all');
  const [customNumbers, setCustomNumbers] = useState('');
  const [language, setLanguage] = useState<'en' | 'ne' | 'both'>('ne');
  const [message, setMessage] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [history, setHistory] = useState<SmsBroadcastRecord[]>(() =>
    communityRepository.getSmsHistory()
  );

  const recipientsCount = useMemo(() => {
    if (targetGroup === 'custom') {
      return customNumbers
        .split(/[\s,;]+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 7).length;
    }
    if (targetGroup === 'volunteers') {
      const roles = communityRepository.getRoleAssignments();
      const count = roles.filter((r) => r.role === 'volunteer').length;
      return count || Math.min(12, registeredMembers.length);
    }
    if (targetGroup === 'chapter') {
      return Math.max(1, Math.round(registeredMembers.length / 2));
    }
    return registeredMembers.length;
  }, [targetGroup, customNumbers, registeredMembers.length]);

  const segments = Math.max(1, Math.ceil((message.length || 1) / (language === 'ne' ? 70 : 160)));

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      onNotify('Enter an SMS message before queuing.');
      return;
    }
    if (recipientsCount === 0) {
      onNotify('No recipients selected.');
      return;
    }

    const labelMap: Record<SmsBroadcastRecord['targetGroup'], string> = {
      all: 'All Registered Members',
      chapter: 'Selected Local Chapter',
      volunteers: 'Active Volunteers',
      urgent: 'Emergency Alert Group',
      custom: 'Custom Phone List'
    };

    const record = communityRepository.addSmsRecord({
      targetGroup,
      targetLabel: labelMap[targetGroup],
      recipientsCount,
      message: message.trim(),
      language,
      scheduledAt: scheduledAt || undefined,
      status: scheduledAt ? 'queued' : 'simulated',
      notes: 'Stored in dispatch queue; connect a Nepali SMS gateway API (e.g. Sparrow SMS) on the server for live telecom delivery.'
    });

    setHistory([record, ...history]);
    setMessage('');
    setScheduledAt('');
    onNotify(
      scheduledAt
        ? `SMS scheduled for ${recipientsCount} recipients.`
        : `SMS broadcast queued for ${recipientsCount} recipients (gateway integration required for carrier send).`
    );
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleDispatch}
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#DC143C]" />
              <span>{isNepali ? 'SMS प्रसारण तथा अलर्ट उपकरण' : 'SMS Broadcast & Alert Tools'}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isNepali
                ? 'सदस्यहरूलाई कार्यक्रम, सूचना वा आपतकालीन SMS पठाउन तयार गर्नुहोस्।'
                : 'Compose bulk or targeted SMS alerts, event reminders, and emergency notices.'}
            </p>
          </div>
          <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400 inline-flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Gateway mode: Queue / Preview</span>
          </span>
        </div>

        {/* Quick Templates */}
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              onClick={() => setMessage(language === 'en' ? tpl.en : tpl.ne)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-[#003893] text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              + {tpl.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Target Audience
            </label>
            <select
              value={targetGroup}
              onChange={(e) => setTargetGroup(e.target.value as SmsBroadcastRecord['targetGroup'])}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="all">All Registered Members</option>
              <option value="volunteers">Volunteers</option>
              <option value="chapter">Local Chapter Members</option>
              <option value="urgent">Emergency Alert List</option>
              <option value="custom">Custom Phone Numbers</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Message Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'en' | 'ne' | 'both')}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="ne">Nepali (नेपाली)</option>
              <option value="en">English</option>
              <option value="both">Bilingual (EN + ने)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Schedule (optional)
            </label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {targetGroup === 'custom' && (
          <input
            type="text"
            placeholder="Comma-separated numbers e.g. 9800000001, 9841000002"
            value={customNumbers}
            onChange={(e) => setCustomNumbers(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100"
          />
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            SMS Content
          </label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={isNepali ? 'यहाँ SMS सन्देश लेख्नुहोस्...' : 'Write your SMS broadcast message...'}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              {message.length} chars · {segments} SMS {segments === 1 ? 'segment' : 'segments'}
            </span>
            <span>Estimated recipients: {recipientsCount}</span>
          </div>
        </div>

        <button
          type="submit"
          className="min-h-[40px] px-5 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{scheduledAt ? 'Schedule SMS Broadcast' : 'Queue SMS Broadcast'}</span>
        </button>
      </form>

      {/* Delivery Status Log */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h3 className="font-display font-bold text-sm text-[#003893] dark:text-sky-300">
          Delivery &amp; Queue Log ({history.length})
        </h3>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
            No SMS broadcasts queued yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {history.map((item) => (
              <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs">
                <div className="space-y-0.5 min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                    {item.message}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 tabular-nums">
                    {item.targetLabel} · {item.recipientsCount} recipients · {new Date(item.sentAt).toLocaleString()}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                    item.status === 'queued'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-[#003893] dark:text-sky-400'
                  }`}
                >
                  {item.status === 'queued' ? <Clock className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  {item.status === 'queued' ? 'Scheduled' : 'Queued (Simulated)'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
