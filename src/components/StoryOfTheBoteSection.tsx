/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Anchor,
  Fish,
  Gem,
  Leaf,
  Hammer,
  Landmark,
  Users,
  HeartHandshake,
  Megaphone,
  AlertTriangle,
  BookOpen,
  MapPinOff,
  Scale,
  GraduationCap,
  ArrowRight,
  Waves
} from 'lucide-react';
import { TabType } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface StoryOfTheBoteSectionProps {
  setCurrentTab: (tab: TabType) => void;
  kickerEn?: string;
  kickerNe?: string;
  titleEn?: string;
  titleNe?: string;
  subtitleEn?: string;
  subtitleNe?: string;
  className?: string;
  showHistoryLink?: boolean;
}

export default function StoryOfTheBoteSection({
  setCurrentTab,
  kickerEn,
  kickerNe,
  titleEn,
  titleNe,
  subtitleEn,
  subtitleNe,
  className = '',
  showHistoryLink = true
}: StoryOfTheBoteSectionProps) {
  const { isNepali } = useLanguage();

  const kicker = isNepali
    ? (kickerNe || '').trim() || 'आदिवासी पहिचान र इतिहास'
    : (kickerEn || '').trim() || 'Indigenous Heritage & Identity';

  const heading = isNepali
    ? (titleNe || '').trim() || 'बोटे समुदायको कथा'
    : (titleEn || '').trim() || 'Story of the Bote';

  const intro = isNepali
    ? (subtitleNe || '').trim() ||
      'बोटे समुदाय नेपालका सात प्रमुख नदी प्रणालीहरूसँग पुस्तौँदेखि गाँसिएको आदिम आदिवासी समुदाय हो। करिब १२,००० देखि १५,००० को जनसंख्या रहेको यस समुदायसँग आफ्नै समृद्ध जल–संस्कृति, परम्परागत ज्ञान र अति लोपोन्मुख मातृभाषा छ।'
    : (subtitleEn || '').trim() ||
      'The Bote are an indigenous community native to seven river systems in Nepal. With a population of roughly 12,000 to 15,000 people, they carry centuries of riparian knowledge alongside a critically endangered ancestral language.';

  const stats = [
    {
      value: isNepali ? '७' : '7',
      label: isNepali ? 'नेपालका प्रमुख नदी प्रणालीहरू' : 'River Systems in Nepal'
    },
    {
      value: isNepali ? '१२,०००–१५,०००' : '12,000–15,000',
      label: isNepali ? 'अनुमानित जनसंख्या' : 'Estimated Population'
    },
    {
      value: isNepali ? '७०%+' : '70%+',
      label: isNepali ? 'जग्गाधनी पुर्जाविहीन' : 'Without Land Titles',
      highlight: true
    }
  ];

  const traditionalRoles = [
    {
      title: isNepali ? 'डुङ्गा चालक (माझी)' : 'Boatmen',
      desc: isNepali
        ? 'हातले कुँदिएका एक-ढुङ्गे काठका डुङ्गामार्फत उर्लँदो नदी पार गराउने पुस्तौँदेखिको सेवा।'
        : 'Master navigators ferrying communities across rapid rivers in hand-carved wooden canoes.',
      icon: <Anchor className="w-5 h-5 text-[#003893] dark:text-sky-400" aria-hidden="true" />,
      tab: 'history' as TabType
    },
    {
      title: isNepali ? 'माछा मार्ने (जालकरी)' : 'Fishermen',
      desc: isNepali
        ? 'दिगो पारम्परिक जाल र नदी पर्यावरणको गहिरो ज्ञानमार्फत जीविकोपार्जन।'
        : 'Stewards of sustainable river fishing guided by seasonal water and ecological knowledge.',
      icon: <Fish className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />,
      tab: 'cultures' as TabType
    },
    {
      title: isNepali ? 'सुन चाल्ने (पनेरो)' : 'Gold Panners',
      desc: isNepali
        ? 'नदी किनारको बालुवाबाट परम्परागत प्रविधिद्वारा सुन छान्ने सीप र श्रम।'
        : 'Skilled artisans panning trace river gold along sandy banks using ancestral methods.',
      icon: <Gem className="w-5 h-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />,
      tab: 'history' as TabType
    },
    {
      title: isNepali ? 'बाँसका हस्तकला' : 'Bamboo Crafts',
      desc: isNepali
        ? 'बाँसबाट माछा राख्ने ढडिया, नाङ्लो, डोको र घरायसी सामग्री निर्माण।'
        : 'Weaving woven fishing traps, baskets, and practical household tools from local bamboo.',
      icon: <Hammer className="w-5 h-5 text-[#003893] dark:text-sky-400" aria-hidden="true" />,
      tab: 'dress' as TabType
    },
    {
      title: isNepali ? 'जडीबुटी संकलन' : 'Herb Collection',
      desc: isNepali
        ? 'वन तथा नदी तटीय क्षेत्रबाट परम्परागत औषधीय जडीबुटीको पहिचान र संकलन।'
        : 'Gathering wild medicinal plants and forest herbs rooted in generational healing wisdom.',
      icon: <Leaf className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />,
      tab: 'cultures' as TabType
    }
  ];

  const samajPillars = [
    {
      num: isNepali ? '०१' : '01',
      title: isNepali ? 'सांस्कृतिक सम्पदा' : 'Cultural Heritage',
      desc: isNepali
        ? 'जल पूजा, भाषा, परम्परागत पोशाक, गीत र नदी सभ्यताको संरक्षण र प्रवर्द्धन।'
        : 'Safeguarding rituals, ancestral music, traditional attire, and indigenous river identity.',
      icon: <Landmark className="w-5 h-5 text-[#003893] dark:text-sky-400" aria-hidden="true" />,
      tab: 'cultures' as TabType
    },
    {
      num: isNepali ? '०२' : '02',
      title: isNepali ? 'युवा नेतृत्व' : 'Youth Leadership',
      desc: isNepali
        ? 'नयाँ पुस्तालाई शिक्षा, सीप विकास, डिजिटल पहुँच र नेतृत्व भूमिकामा अगाडि बढाउने।'
        : 'Preparing the next generation through mentorship, chapters, and civic representation.',
      icon: <Users className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />,
      tab: 'leaders' as TabType
    },
    {
      num: isNepali ? '०३' : '03',
      title: isNepali ? 'सामुदायिक सेवा' : 'Community Service',
      desc: isNepali
        ? 'विपद् राहत, स्वास्थ्य शिविर, छात्रवृत्ति र पारस्परिक सामुदायिक सहयोग।'
        : 'Delivering mutual aid, disaster relief, scholarships, and grassroots welfare.',
      icon: <HeartHandshake className="w-5 h-5 text-[#003893] dark:text-sky-400" aria-hidden="true" />,
      tab: 'donation' as TabType
    },
    {
      num: isNepali ? '०४' : '04',
      title: isNepali ? 'अधिकार तथा पैरवी' : 'Advocacy',
      desc: isNepali
        ? 'भूमिको अधिकार, परम्परागत पेशाको सुरक्षा र आदिवासी न्यायका लागि सामूहिक आवाज।'
        : 'Championing land rights, livelihood protections, and indigenous policy representation.',
      icon: <Megaphone className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />,
      tab: 'about' as TabType
    }
  ];

  const existentialThreats = [
    {
      title: isNepali ? 'भाषाको लोप' : 'Language Loss',
      desc: isNepali
        ? 'अति लोपोन्मुख बोटे/तराही भाषा बोल्ने वक्ताहरू जेष्ठ नागरिकमा सीमित हुँदै गएको चुनौती।'
        : 'Intergenerational transmission of the critically endangered Bote language is rapidly declining.',
      icon: <BookOpen className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />,
      actionLabel: isNepali ? 'भाषा शब्दकोश हेर्नुहोस्' : 'Explore lexicon',
      tab: 'language' as TabType
    },
    {
      title: isNepali ? 'भूमिहीनता (७०% भन्दा बढी पुर्जाविहीन)' : 'Landlessness (Over 70% Without Land Titles)',
      desc: isNepali
        ? '७० प्रतिशतभन्दा बढी बोटे परिवारहरूसँग स्थायी जग्गाधनी पुर्जा नहुँदा आवास र भविष्य असुरक्षित।'
        : 'More than seventy percent of Bote households lack formal land titles, threatening long-term security.',
      icon: <MapPinOff className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />,
      actionLabel: isNepali ? 'पैरवीमा साथ दिनुहोस्' : 'Support advocacy',
      tab: 'join' as TabType
    },
    {
      title: isNepali ? 'परम्परागत माछा मार्ने पेशाको अपराधीकरण' : 'Criminalization of Traditional Fishing',
      desc: isNepali
        ? 'संरक्षित क्षेत्रका कडा नियम र प्रतिबन्धका कारण पुर्ख्यौली जीविकोपार्जन संकटमा।'
        : 'Restrictive conservation laws increasingly penalize customary small-scale river fishing livelihoods.',
      icon: <Scale className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />,
      actionLabel: isNepali ? 'हाम्रो अभियान हेर्नुहोस्' : 'See our mission',
      tab: 'about' as TabType
    },
    {
      title: isNepali ? 'गुणस्तरीय शिक्षाको अभाव' : 'Lack of Access to Quality Education',
      desc: isNepali
        ? 'आर्थिक अभाव, भौगोलिक दूरी र स्रोतको कमीले उच्च शिक्षामा सीमित पहुँच।'
        : 'Economic hardship and geographic marginalization limit equitable access to quality schooling.',
      icon: <GraduationCap className="w-5 h-5 text-[#DC143C] dark:text-rose-400" aria-hidden="true" />,
      actionLabel: isNepali ? 'छात्रवृत्ति कार्यक्रम' : 'View scholarships',
      tab: 'scholarships' as TabType
    }
  ];

  return (
    <section
      id="story-of-the-bote"
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden ${className}`}
    >
      {/* Top Heritage Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#003893] via-[#DC143C] to-[#003893]" />

      <div className="p-5 sm:p-8 space-y-8">
        {/* 1. Introduction + Key Community Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1.5">
              <Waves className="w-4 h-4" aria-hidden="true" />
              <span>{kicker}</span>
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#003893] dark:text-sky-300 leading-tight">
              {heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-[65ch]">
              {intro}
            </p>
            {showHistoryLink && (
              <button
                type="button"
                onClick={() => setCurrentTab('history')}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#DC143C] dark:text-rose-400 hover:underline active:scale-[0.98] transition cursor-pointer pt-1"
              >
                <span>{isNepali ? 'पूरा बोटे इतिहास पढ्नुहोस्' : 'Read full Bote history'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className={`rounded-xl border p-4 flex items-center justify-between gap-3 ${
                  stat.highlight
                    ? 'border-[#DC143C]/25 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50'
                }`}
              >
                <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
                  {stat.label}
                </span>
                <span
                  className={`font-display font-extrabold text-lg sm:text-xl tabular-nums shrink-0 ${
                    stat.highlight
                      ? 'text-[#DC143C] dark:text-rose-400'
                      : 'text-[#003893] dark:text-sky-300'
                  }`}
                >
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Traditional Roles */}
        <div className="space-y-4 pt-2 border-t border-slate-200/80 dark:border-slate-800">
          <div className="space-y-0.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#003893] dark:text-sky-400">
              {isNepali ? 'पुर्ख्यौली जीविकोपार्जन तथा सीप' : 'Ancestral Livelihoods'}
            </p>
            <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              {isNepali ? 'परम्परागत भूमिका तथा पेशाहरू' : 'Traditional Roles'}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {traditionalRoles.map((role) => (
              <button
                key={role.title}
                type="button"
                onClick={() => setCurrentTab(role.tab)}
                className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 hover:border-[#003893]/40 dark:hover:border-sky-500/40 active:scale-[0.98] p-4 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer"
              >
                <div className="space-y-2.5">
                  <span className="inline-flex p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 shadow-2xs">
                    {role.icon}
                  </span>
                  <h4 className="font-display font-bold text-sm sm:text-[15px] text-slate-900 dark:text-slate-100 leading-snug">
                    {role.title}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {role.desc}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 3. Core Pillars of the Nepal Bote Samaj */}
        <div className="space-y-4 pt-2 border-t border-slate-200/80 dark:border-slate-800">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="space-y-0.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#DC143C] dark:text-rose-400">
                {isNepali ? 'नेपाल बोटे समाजका आधारहरू' : 'Nepal Bote Samaj'}
              </p>
              <h3 className="font-display font-bold text-lg sm:text-xl text-[#003893] dark:text-sky-300">
                {isNepali ? 'नेपाल बोटे समाजका चार मूल स्तम्भ' : 'Core Pillars of the Nepal Bote Samaj'}
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {samajPillars.map((pillar) => (
              <button
                key={pillar.title}
                type="button"
                onClick={() => setCurrentTab(pillar.tab)}
                className="group rounded-xl border border-slate-200 dark:border-slate-800 border-t-4 border-t-[#003893] dark:border-t-sky-500 bg-white dark:bg-slate-900 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] p-4 sm:p-5 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">{pillar.icon}</span>
                    <span className="font-display font-extrabold text-xl text-slate-200 dark:text-slate-700 group-hover:text-[#003893]/40 transition-colors tabular-nums">
                      {pillar.num}
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-base text-[#003893] dark:text-sky-300 leading-snug">
                    {pillar.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
                <span className="text-xs font-bold text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1">
                  <span>{isNepali ? 'अझै हेर्नुहोस्' : 'Learn more'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 4. Existential Threats */}
        <div className="rounded-2xl border border-[#DC143C]/20 dark:border-rose-500/30 bg-rose-50/50 dark:bg-rose-950/15 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                <span>{isNepali ? 'गम्भीर चुनौती तथा संकटहरू' : 'Critical Challenges'}</span>
              </p>
              <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
                {isNepali ? 'अस्तित्वमाथिका प्रमुख खतराहरू' : 'Existential Threats'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setCurrentTab('donation')}
              className="min-h-[38px] px-4 rounded-lg bg-[#C81035] hover:bg-[#A60D2B] active:scale-[0.98] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <span>{isNepali ? 'समुदायलाई सहयोग गर्नुहोस्' : 'Support the Community'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {existentialThreats.map((threat) => (
              <div
                key={threat.title}
                className="rounded-xl border border-rose-200/80 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-4 flex items-start gap-3.5"
              >
                <span className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 shrink-0 mt-0.5">
                  {threat.icon}
                </span>
                <div className="min-w-0 space-y-1.5">
                  <h4 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-snug">
                    {threat.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {threat.desc}
                  </p>
                  <button
                    type="button"
                    onClick={() => setCurrentTab(threat.tab)}
                    className="text-xs font-bold text-[#003893] dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer pt-0.5"
                  >
                    <span>{threat.actionLabel}</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
