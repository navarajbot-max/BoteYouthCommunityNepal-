/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Calendar, MapPin, Paperclip, ExternalLink, Clock } from 'lucide-react';
import { CommunityPost } from '../types';
import { getNoticeCategory, isPostExpired } from '../services/communityRepository';
import { useLanguage } from '../context/LanguageContext';
import { formatBilingualText } from '../utils/bilingualSync';

interface NoticeDetailModalProps {
  notice: CommunityPost | null;
  onClose: () => void;
}

function isSafeUrl(url: string): boolean {
  const trimmed = (url || '').trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
}

export default function NoticeDetailModal({ notice, onClose }: NoticeDetailModalProps) {
  const { isNepali } = useLanguage();

  useEffect(() => {
    if (!notice) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [notice, onClose]);

  const category = notice ? getNoticeCategory(notice) : 'General';
  const expired = notice ? isPostExpired(notice) : false;

  return (
    <AnimatePresence>
      {notice && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notice-detail-title"
        >
          <motion.article
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl"
          >
            <div className="sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 flex items-start justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <span
                    className={`font-semibold ${
                      category === 'Urgent'
                        ? 'text-[#B91C1C] dark:text-red-400'
                        : 'text-[#0E3B6E] dark:text-sky-400'
                    }`}
                  >
                    {category}
                  </span>
                  {' · '}
                  <span className="tabular-nums">
                    {(notice.publishedDate || notice.date || notice.createdAt).slice(0, 10)}
                  </span>
                  {' · '}
                  <span className={expired ? 'text-slate-400' : 'text-emerald-700 dark:text-emerald-400 font-medium'}>
                    {expired ? (isNepali ? 'म्याद सकिएको' : 'Expired') : isNepali ? 'सक्रिय' : 'Active'}
                  </span>
                  {notice.pinned ? ' · Pinned' : ''}
                </p>
                <h2
                  id="notice-detail-title"
                  className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 leading-snug"
                >
                  {formatBilingualText(notice.title, isNepali ? 'ne' : 'en', notice.titleNepali)}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close notice detail"
                className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {notice.summary && (
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                  {formatBilingualText(notice.summary, isNepali ? 'ne' : 'en', notice.contentNepali)}
                </p>
              )}

              <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {formatBilingualText(notice.content, isNepali ? 'ne' : 'en', notice.contentNepali)}
              </div>

              {(notice.validUntil || notice.eventDate || notice.eventVenue || notice.meetingLocation) && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600 dark:text-slate-400">
                  {notice.validUntil && (
                    <p className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#0E3B6E] dark:text-sky-400 shrink-0" />
                      <span>
                        {isNepali ? 'म्याद:' : 'Valid until:'}{' '}
                        <strong className="text-slate-800 dark:text-slate-200 tabular-nums">
                          {notice.validUntil.slice(0, 10)}
                        </strong>
                      </span>
                    </p>
                  )}
                  {(notice.eventStartDate || notice.eventDate || notice.meetingDate) && (
                    <p className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#0E3B6E] dark:text-sky-400 shrink-0" />
                      <span>
                        {(notice.eventStartDate || notice.eventDate || notice.meetingDate)?.slice(0, 10)}
                        {notice.eventTime || notice.meetingTime ? ` · ${notice.eventTime || notice.meetingTime}` : ''}
                      </span>
                    </p>
                  )}
                  {(notice.eventVenue || notice.meetingLocation || notice.meetingVenue) && (
                    <p className="flex items-center gap-2 sm:col-span-2">
                      <MapPin className="w-3.5 h-3.5 text-[#0E3B6E] dark:text-sky-400 shrink-0" />
                      <span>{notice.eventVenue || notice.meetingLocation || notice.meetingVenue}</span>
                    </p>
                  )}
                </div>
              )}

              {Array.isArray(notice.files) && notice.files.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {isNepali ? 'संलग्न कागजातहरू' : 'Attachments'}
                  </p>
                  <ul className="space-y-1.5">
                    {notice.files
                      .filter((f) => isSafeUrl(f.url))
                      .map((file, idx) => (
                        <li key={file.id || idx}>
                          <a
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-xs font-medium text-[#0E3B6E] dark:text-sky-400 hover:underline"
                          >
                            <Paperclip className="w-3.5 h-3.5 shrink-0" />
                            <span>{file.name || 'Attachment'}</span>
                            <ExternalLink className="w-3 h-3 opacity-70" />
                          </a>
                        </li>
                      ))}
                  </ul>
                </div>
              )}

              {notice.dispatchNumber && (
                <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                  Ref: {notice.dispatchNumber}
                </p>
              )}
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
