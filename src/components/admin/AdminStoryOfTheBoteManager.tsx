/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { BookOpenCheck, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { useCommunityData } from '../../context/CommunityDataContext';
import StoryOfTheBoteForm from '../StoryOfTheBoteForm';
import {
  STORY_OF_THE_BOTE_UPDATED_EVENT,
  StoryOfTheBoteData,
  fetchStoryOfTheBote,
  loadCachedStoryOfTheBote,
  sanitizeStoryOfTheBote
} from '../../services/storyOfTheBoteConfig';

interface AdminStoryOfTheBoteManagerProps {
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export default function AdminStoryOfTheBoteManager({ onNotify }: AdminStoryOfTheBoteManagerProps) {
  const { isAdminAuthenticated } = useCommunityData();
  const [story, setStory] = useState<StoryOfTheBoteData>(() => loadCachedStoryOfTheBote());
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isAdminAuthenticated) return;
    let active = true;
    fetchStoryOfTheBote()
      .then((remote) => {
        if (active) setStory(remote);
      })
      .catch(() => {
        // Keep cached/default data if temporarily unreachable
      });

    const handleUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent).detail;
      if (detail && typeof detail === 'object') {
        setStory(sanitizeStoryOfTheBote(detail));
      }
    };
    window.addEventListener(STORY_OF_THE_BOTE_UPDATED_EVENT, handleUpdated);

    return () => {
      active = false;
      window.removeEventListener(STORY_OF_THE_BOTE_UPDATED_EVENT, handleUpdated);
    };
  }, [isAdminAuthenticated]);

  if (!isAdminAuthenticated) {
    return null;
  }

  return (
    <div
      id="admin-story-of-the-bote-editor"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
    >
      <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/40">
        <div className="flex items-start gap-3 min-w-0">
          <div className="p-2.5 rounded-lg bg-[#003893]/10 dark:bg-sky-500/20 text-[#003893] dark:text-sky-300 shrink-0">
            <BookOpenCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                Story of the Bote Content Editor
              </h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Admin Only</span>
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Edit the Story of the Bote section title, introduction, metrics, traditional roles, and existential threats. Saves directly to the backend.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="min-h-[38px] px-4 rounded-lg bg-[#003893] hover:bg-[#002B70] text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
        >
          <span>{isOpen ? 'Hide Editor' : 'Edit Story Content'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {isOpen && (
        <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800">
          <StoryOfTheBoteForm
            initialData={story}
            onSaved={(updated) => {
              setStory(updated);
              setIsOpen(false);
              onNotify('Story of the Bote saved to the backend.', 'success');
            }}
            onCancel={() => setIsOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
