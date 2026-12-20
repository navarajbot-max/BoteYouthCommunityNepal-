/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Users,
  MapPin,
  Landmark,
  BookOpen,
  Sparkles,
  GraduationCap,
  HeartHandshake,
  Info,
  Clock,
  ArrowRight
} from 'lucide-react';
import { TabType } from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';
import { communityRepository } from '../services/communityRepository';

interface CommunityViewProps {
  setCurrentTab: (tab: TabType) => void;
}

export default function CommunityView({ setCurrentTab }: CommunityViewProps) {
  const { leaders, culturalTraditions, dictionaryWords, dressItems } = useCommunityData();
  const { isNepali } = useLanguage();
  const [chapters, setChapters] = useState(() => communityRepository.getChapters().data);

  useEffect(() => {
    const refresh = () => setChapters(communityRepository.getChapters().data);
    window.addEventListener('bycn_chapters_updated', refresh);
    return () => window.removeEventListener('bycn_chapters_updated', refresh);
  }, []);

  const sections: Array<{
    tab: TabType;
    title: string;
    desc: string;
    meta: string;
    icon: React.ReactNode;
  }> = [
    {
      tab: 'leaders',
      title: isNepali ? 'कार्यसमिति तथा नेतृत्व' : 'Leadership & Council',
      desc: isNepali ? 'अध्यक्ष, पदाधिकारी तथा समुदाय प्रतिनिधिहरूको विवरण।' : 'Directory of executive council representatives and community elders.',
      meta: `${leaders.length} profiles`,
      icon: <Users className="w-5 h-5 text-[#0E3B6E] dark:text-sky-400" />
    },
    {
      tab: 'cultures',
      title: isNepali ? 'संस्कृति तथा जल पूजा' : 'River Culture & Rituals',
      desc: isNepali ? 'जल पूजा, संसारी देवी पूजा, माघे संक्रान्ति र परम्परा।' : 'Sacred river rites, festivals, and ancestral traditions.',
      meta: `${culturalTraditions.length} traditions`,
      icon: <Landmark className="w-5 h-5 text-[#0E3B6E] dark:text-sky-400" />
    },
    {
      tab: 'language',
      title: isNepali ? 'तराही बोटे भाषा शब्दकोश' : 'Tarahi Bote Language',
      desc: isNepali ? 'नेपाली, अंग्रेजी र उच्चारणसहित शब्दकोश।' : 'Searchable indigenous lexicon with phonetic guides.',
      meta: `${dictionaryWords.length} words`,
      icon: <BookOpen className="w-5 h-5 text-[#0E3B6E] dark:text-sky-400" />
    },
    {
      tab: 'dress',
      title: isNepali ? 'सांस्कृतिक पोशाक र गहना' : 'Traditional Dress & Silver',
      desc: isNepali ? 'गुन्यू, चोलो, हँसुली, बुलाकी र कल्ली।' : 'Authentic garments, fabrics, and heirloom silver ornaments.',
      meta: `${dressItems.length} items`,
      icon: <Sparkles className="w-5 h-5 text-[#0E3B6E] dark:text-sky-400" />
    },
    {
      tab: 'scholarships',
      title: isNepali ? 'छात्रवृत्ति तथा अनुदान' : 'Scholarships & Grants',
      desc: isNepali ? 'विद्यार्थीहरूको लागि शैक्षिक अनुदान र योग्यता विवरण।' : 'Active student awards, criteria, and deadlines.',
      meta: 'Education fund',
      icon: <GraduationCap className="w-5 h-5 text-[#0E3B6E] dark:text-sky-400" />
    },
    {
      tab: 'empower',
      title: isNepali ? 'युवा सशक्तीकरण कार्यक्रम' : 'Youth Programs',
      desc: isNepali ? 'तालिम, नेतृत्व विकास र संरक्षण अभियान।' : 'Skills, leadership circles, and river conservation initiatives.',
      meta: 'Initiatives',
      icon: <HeartHandshake className="w-5 h-5 text-[#0E3B6E] dark:text-sky-400" />
    },
    {
      tab: 'history',
      title: isNepali ? 'बोटे समुदाय इतिहास' : 'History & Origins',
      desc: isNepali ? 'नदी सभ्यता र एक-ढुङ्गे डुङ्गा कलाको इतिहास।' : 'Detailed historical narratives and canoe heritage.',
      meta: 'Archive',
      icon: <Clock className="w-5 h-5 text-[#0E3B6E] dark:text-sky-400" />
    },
    {
      tab: 'about',
      title: isNepali ? 'हाम्रो बारेमा र कार्यालय' : 'About & Central Office',
      desc: isNepali ? 'कर्मैया केन्द्रीय कार्यालय, दर्ता विवरण र सम्पर्क।' : 'Karmaiya headquarters, registration, and contact details.',
      meta: 'Governance',
      icon: <Info className="w-5 h-5 text-[#0E3B6E] dark:text-sky-400" />
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0E3B6E] dark:text-sky-400">
          {isNepali ? 'समुदाय केन्द्र' : 'Heritage, Governance & Chapters'}
        </p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-slate-100 mt-0.5">
          {isNepali ? 'बोटे समुदाय निर्देशिका' : 'Community Hub'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
          {isNepali
            ? 'नेतृत्व, स्थानीय शाखाहरू, भाषा संरक्षण, सांस्कृतिक सम्पदा र युवा कार्यक्रमहरू एकै ठाउँमा।'
            : 'Explore executive leadership, local chapters, river culture, endangered language resources, and youth scholarships.'}
        </p>
      </div>

      {/* Directory Grid */}
      <section aria-label="Community sections" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {sections.map((sec) => (
          <button
            key={sec.tab}
            type="button"
            onClick={() => setCurrentTab(sec.tab)}
            className="group p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#0E3B6E]/40 dark:hover:border-sky-500/40 transition-all text-left flex flex-col justify-between gap-3 cursor-pointer"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                {sec.icon}
                <ArrowRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-[#0E3B6E] dark:group-hover:text-sky-400 transition-colors" />
              </div>
              <h2 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                {sec.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {sec.desc}
              </p>
            </div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {sec.meta}
            </p>
          </button>
        ))}
      </section>

      {/* Active Local Chapters */}
      <section aria-label="Local chapters and working areas" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#0E3B6E] dark:text-sky-400" />
            <span>{isNepali ? 'स्थानीय शाखा तथा कार्यक्षेत्रहरू' : 'Local Chapters & Working Areas'}</span>
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {chapters.length} active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {chapters.map((ch) => (
            <div
              key={ch.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1"
            >
              <p className="text-xs font-semibold text-[#0E3B6E] dark:text-sky-400">{ch.district}</p>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{ch.name}</h3>
              {ch.coordinator && (
                <p className="text-xs text-slate-500 dark:text-slate-400">{ch.coordinator}</p>
              )}
              {typeof ch.memberEstimate === 'number' && ch.memberEstimate > 0 && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums pt-1">
                  ~{ch.memberEstimate} community households
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
