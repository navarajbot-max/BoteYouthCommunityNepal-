/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Users,
  BookOpen,
  GraduationCap,
  Landmark,
  Clock,
  Sparkles,
  HeartHandshake,
  FileText,
  CreditCard,
  UserPlus,
  X,
  Image as ImageIcon,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  Globe,
  ExternalLink
} from 'lucide-react';
import { CommunityPost, LeaderProfile, TabType } from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';
import {
  formatBilingualText,
  localizeLeaderRole,
  localizeLeaderTerm
} from '../utils/bilingualSync';
import { translateStringToNepali } from '../utils/fullSiteTranslator';
import {
  communityRepository,
  getNoticeCategory,
  isPostExpired
} from '../services/communityRepository';
import LiveMetricsStrip from '../components/LiveMetricsStrip';
import InteractiveTimelineSlider from '../components/InteractiveTimelineSlider';
import QuickMembershipContactSection from '../components/QuickMembershipContactSection';
import HeroCarouselBanner from '../components/HeroCarouselBanner';

interface HomeViewProps {
  setCurrentTab: (tab: TabType) => void;
  openCustomizer?: () => void;
  onSelectLeader?: (leader: LeaderProfile) => void;
  onOpenNotice?: (post: CommunityPost) => void;
}

const GALLERY_PHOTOS = [
  {
    src: '/images/hero_bagmati_river.jpg',
    titleEn: 'Bagmati River Sunrise Heritage',
    titleNe: 'बागमती नदी प्रभात सम्पदा',
    captionEn: 'Ancestral river basin near Karmaiya, Sarlahi.',
    captionNe: 'कर्मैया, सर्लाहीस्थित पुर्ख्यौली नदी तटीय क्षेत्र।'
  },
  {
    src: '/images/timeline_canoe_craft.jpg',
    titleEn: 'Single-Log Canoe Craftsmanship',
    titleNe: 'एक-ढुङ्गे काठको डुङ्गा कला',
    captionEn: 'Hand-carved Ek-Dunge Nau river navigation tradition.',
    captionNe: 'हातले कुँदिएको परम्परागत एक-ढुङ्गे डुङ्गा निर्माण कला।'
  },
  {
    src: '/images/timeline_river_festival.jpg',
    titleEn: 'River Cultural Gathering',
    titleNe: 'नदी सांस्कृतिक उत्सव तथा पूजा',
    captionEn: 'Community celebration honoring sacred river rites.',
    captionNe: 'जल पूजा र नदी सभ्यताको सम्मानमा सामुदायिक उत्सव।'
  },
  {
    src: '/images/timeline_youth_council.jpg',
    titleEn: 'Youth Leadership Council',
    titleNe: 'युवा नेतृत्व परिषद बैठक',
    captionEn: 'Bote youth collaborating on education & conservation.',
    captionNe: 'शिक्षा र संरक्षणका लागि बोटे युवाहरूको सहकार्य।'
  }
];

export default function HomeView({
  setCurrentTab,
  onSelectLeader,
  onOpenNotice
}: HomeViewProps) {
  const { posts, timelineEvents, leaders } = useCommunityData();
  const { isNepali } = useLanguage();
  const [heroConfig, setHeroConfig] = useState(() => communityRepository.getHeroConfig().data);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    const onHeroUpdate = () => setHeroConfig(communityRepository.getHeroConfig().data);
    window.addEventListener('bycn_hero_config_updated', onHeroUpdate);
    return () => window.removeEventListener('bycn_hero_config_updated', onHeroUpdate);
  }, []);

  const latestNotices = useMemo(() => {
    const now = Date.now();
    return posts
      .filter((p) => p.isPublished && !isPostExpired(p, now))
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        if (a.priority === 'urgent' && b.priority !== 'urgent') return -1;
        if (b.priority === 'urgent' && a.priority !== 'urgent') return 1;
        return (Date.parse(b.publishedDate || b.createdAt) || 0) - (Date.parse(a.publishedDate || a.createdAt) || 0);
      })
      .slice(0, 4);
  }, [posts]);

  const youthLeaders = useMemo(
    () => leaders.filter((leader) => leader.category === 'youth'),
    [leaders]
  );
  const communityElders = useMemo(
    () => leaders.filter((leader) => leader.category !== 'youth'),
    [leaders]
  );
  const lang = isNepali ? 'ne' : 'en';

  const heroTitle = isNepali && heroConfig.titleNepali ? heroConfig.titleNepali : heroConfig.title;
  const heroSlogan =
    isNepali && heroConfig.sloganNepali
      ? heroConfig.sloganNepali
      : heroConfig.slogan || 'Preserving Heritage • Empowering the Future';
  const heroSubtitle = isNepali && heroConfig.subtitleNepali ? heroConfig.subtitleNepali : heroConfig.subtitle;
  const heroPhoto =
    heroConfig.heroImage && !heroConfig.heroImage.includes('unsplash.com')
      ? heroConfig.heroImage
      : '/images/hero_bagmati_river.jpg';

  const primaryCtaLabel =
    isNepali && (!heroConfig.ctaPrimaryLabel || heroConfig.ctaPrimaryLabel === 'Join Community')
      ? 'समुदायमा आबद्ध हुनुहोस्'
      : heroConfig.ctaPrimaryLabel || (isNepali ? 'समुदायमा आबद्ध हुनुहोस्' : 'Join the Community');

  return (
    <>
      {/* Full-Width, Full-Height Sliding Background Hero Gallery */}
      <HeroCarouselBanner
        title={heroTitle}
        slogan={heroSlogan}
        subtitle={heroSubtitle}
        primaryCtaLabel={primaryCtaLabel}
        secondaryCtaLabel={
          isNepali && (!heroConfig.ctaSecondaryLabel || heroConfig.ctaSecondaryLabel === 'Public Notices')
            ? 'सार्वजनिक सूचनाहरू'
            : heroConfig.ctaSecondaryLabel || (isNepali ? 'सार्वजनिक सूचनाहरू' : 'Public Notices')
        }
        customFirstImage={heroPhoto}
        showOverlayActions={false}
        setCurrentTab={setCurrentTab}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {/* Unified Card Container: Two-Column Row (Join the Community + Digital Member ID) */}
        <section
          id="community-notices-digital-id"
          aria-label={
            isNepali
              ? 'समुदायमा आबद्ध हुनुहोस् तथा डिजिटल परिचयपत्र'
              : 'Join the Community and Digital Member ID'
          }
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-sm"
        >
          {/* Two-Column Row: Join the Community & Digital Member ID side-by-side */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            {/* Column 1: Join the Community */}
            <div className="rounded-xl border border-[#C81035]/20 dark:border-rose-500/30 bg-rose-50/60 dark:bg-rose-950/20 p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#DC143C] dark:text-rose-400">
                  {isNepali ? 'समुदाय सदस्यता' : 'Community Membership'}
                </p>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[#003893] dark:text-sky-300 leading-snug">
                  {isNepali ? 'समुदायमा आबद्ध हुनुहोस्' : 'Join the Community'}
                </h2>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  {isNepali
                    ? 'नेपाल बोटे युवा समुदायको आधिकारिक सदस्य बनेर सांस्कृतिक संरक्षण, शिक्षा र युवा नेतृत्व अभियानमा सहभागी हुनुहोस्।'
                    : 'Register as a member to connect with chapters, receive updates, and support Bote heritage and youth programs.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCurrentTab('join')}
                className="min-h-[48px] px-5 rounded-lg bg-[#C81035] hover:bg-[#A60D2B] text-white text-sm sm:text-base font-bold inline-flex items-center justify-between gap-3 shadow-sm transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <UserPlus className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
                  <span>{primaryCtaLabel}</span>
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>

            {/* Column 2: Digital Member ID */}
            <div className="rounded-xl border border-[#003893]/20 dark:border-sky-500/30 bg-[#003893] text-white p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-sm">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-200 inline-flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isNepali ? 'आधिकारिक सदस्य परिचयपत्र' : 'Official Member Credential'}</span>
                </p>
                <h2 className="font-display font-bold text-xl sm:text-2xl leading-snug">
                  {isNepali ? 'डिजिटल सदस्य परिचयपत्र' : 'Digital Member ID'}
                </h2>
                <p className="text-sm sm:text-base text-sky-100 leading-relaxed">
                  {isNepali
                    ? 'नेपाल बोटे युवा समुदायको प्रमाणित डिजिटल परिचयपत्र (ISO ID-1) हेर्नुहोस्, PDF वा PNG मा डाउनलोड गर्नुहोस् र प्रिन्ट गर्नुहोस्।'
                    : 'Access, verify, download (PDF/PNG), and print your official ISO ID-1 Bote Youth Community Nepal membership card.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCurrentTab('digital-id')}
                className="min-h-[48px] px-5 rounded-lg bg-white text-[#003893] hover:bg-sky-50 text-sm sm:text-base font-bold inline-flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <span>{isNepali ? 'डिजिटल ID खोल्नुहोस् / डाउनलोड' : 'Open & Download Digital ID'}</span>
                <ArrowRight className="w-4 h-4 text-[#DC143C] shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

      {/* Live Metrics & Community Counters (moved higher up in the layout) */}
      <section id="program-metrics" className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-bold text-lg sm:text-xl text-[#003893] dark:text-sky-300">
            {isNepali ? 'प्रत्यक्ष तथ्याङ्क तथा सामग्री विवरण' : 'Live Metrics & Community Counters'}
          </h2>
          <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {isNepali ? 'राष्ट्रिय जनगणना २०२१ तथा प्रत्यक्ष अभिलेख' : 'NSO Census 2021 & Live Registry'}
          </span>
        </div>
        <LiveMetricsStrip setCurrentTab={setCurrentTab} compact />
      </section>

      {/* Interactive Historical Timeline */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg sm:text-xl text-[#003893] dark:text-sky-300 inline-flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#DC143C]" />
            <span>{isNepali ? 'ऐतिहासिक समयरेखा' : 'Interactive Historical Timeline'}</span>
          </h2>
          <button
            type="button"
            onClick={() => setCurrentTab('timeline')}
            className="text-sm font-semibold text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>{isNepali ? 'पूरा समयरेखा' : 'Open full timeline'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <InteractiveTimelineSlider events={timelineEvents} compact />
      </section>

      {/* Photo / Media Gallery */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg sm:text-xl text-[#003893] dark:text-sky-300 inline-flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[#DC143C]" />
            <span>{isNepali ? 'फोटो तथा मिडिया ग्यालरी' : 'Photo & Media Gallery'}</span>
          </h2>
          <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {isNepali ? 'ठूलो हेर्न फोटोमा क्लिक गर्नुहोस्' : 'Click any photo to view'}
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {GALLERY_PHOTOS.map((item, idx) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 cursor-pointer text-left"
            >
              <img
                src={item.src}
                alt={isNepali ? item.titleNe : item.titleEn}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#002B70]/85 via-transparent to-transparent" />
              <p className="absolute bottom-2.5 left-3 right-3 text-xs sm:text-sm font-semibold text-white leading-snug drop-shadow">
                {isNepali ? item.titleNe : item.titleEn}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* About & Purpose (हाम्रो परिचय तथा उद्देश्य) — directly above Community Leadership */}
      <section
        id="about-and-purpose"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#DC143C] dark:text-rose-400">
            {isNepali ? 'हाम्रो परिचय तथा उद्देश्य' : 'Our Introduction & Objectives'}
          </p>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#003893] dark:text-sky-300 leading-snug">
            {isNepali ? 'पहिचान, भाषा र युवा सशक्तीकरण' : 'Protecting Identity, Elevating Youth'}
          </h2>
          <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-[65ch]">
            {isNepali
              ? 'नेपाल बोटे युवा समुदायले बागमती तथा नारायणी नदी किनारका आदिवासी बोटे समुदायको संस्कृति, लोपोन्मुख तराही भाषा, परम्परागत डुङ्गा कला र शिक्षाको प्रवर्द्धन गर्दै आएको छ।'
              : 'Bote Youth Community Nepal unites youth, elders, and river artisans from Karmaiya, Sarlahi and across Nepal to safeguard indigenous water traditions, revitalize the Tarahi Bote language, and fund education.'}
          </p>
          <button
            type="button"
            onClick={() => setCurrentTab('about')}
            className="text-sm font-bold text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1.5 hover:underline cursor-pointer pt-1"
          >
            <span>{isNepali ? 'थप जानकारी पढ्नुहोस्' : 'Learn more about our mission'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg sm:text-xl text-[#003893] dark:text-sky-300 inline-flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-[#DC143C]" />
              <span>{isNepali ? 'कार्यक्रम तथा पहलहरू' : 'Programs & Initiatives'}</span>
            </h2>
            <button
              type="button"
              onClick={() => setCurrentTab('empower')}
              className="text-sm font-semibold text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>{isNepali ? 'सबै कार्यक्रम' : 'View all'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                tab: 'scholarships' as TabType,
                title: isNepali ? 'शैक्षिक छात्रवृत्ति कार्यक्रम' : 'Scholarship Grants',
                desc: isNepali ? 'विद्यालय तथा कलेज स्तरका बोटे विद्यार्थीलाई आर्थिक सहयोग।' : 'Merit and need-based support for Bote students across Nepal.',
                icon: <GraduationCap className="w-4 h-4 text-[#DC143C]" />
              },
              {
                tab: 'language' as TabType,
                title: isNepali ? 'तराही बोटे भाषा पुनरुत्थान' : 'Tarahi Language Revival',
                desc: isNepali ? 'शब्दकोश निर्माण, अभिलेखीकरण र युवा सिकाइ कक्षा।' : 'Digital lexicon, oral history recording, and youth classes.',
                icon: <BookOpen className="w-4 h-4 text-[#003893] dark:text-sky-400" />
              },
              {
                tab: 'cultures' as TabType,
                title: isNepali ? 'नदी संरक्षण र जल पूजा' : 'River Conservation & Rituals',
                desc: isNepali ? 'बागमती सरसफाइ, जल पूजा र सांस्कृतिक उत्सव संरक्षण।' : 'Safeguarding sacred waterways, canoe craft, and festivals.',
                icon: <Landmark className="w-4 h-4 text-[#003893] dark:text-sky-400" />
              },
              {
                tab: 'leaders' as TabType,
                title: isNepali ? 'युवा नेतृत्व विकास' : 'Youth Leadership Council',
                desc: isNepali ? 'स्थानीय शाखा समन्वय र नेतृत्व क्षमता अभिवृद्धि।' : 'Coordinating chapter delegates, workshops, and civic advocacy.',
                icon: <Users className="w-4 h-4 text-[#DC143C]" />
              }
            ].map((prog) => (
              <button
                key={prog.tab}
                type="button"
                onClick={() => setCurrentTab(prog.tab)}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#003893]/50 dark:hover:border-sky-500/40 text-left space-y-1.5 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  {prog.icon}
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{prog.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{prog.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Community Leadership (समुदाय नेतृत्व) with Detailed Youth Leadership Biodata Cards */}
      {leaders.length > 0 && (
        <section id="community-leadership" className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-[#003893] dark:text-sky-300 inline-flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#DC143C]" />
                <span>{isNepali ? 'समुदाय नेतृत्व' : 'Community Leadership'}</span>
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                {isNepali
                  ? 'युवा नेतृत्व तथा समुदायका प्रतिनिधिहरूको विस्तृत परिचय र योगदान'
                  : 'Detailed profiles, backgrounds, and contributions of our youth and community leaders'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCurrentTab('leaders')}
              className="text-sm font-semibold text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>{isNepali ? 'सबै प्रतिनिधि' : 'All leaders'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Youth Leadership (युवा नेतृत्व) Detailed Biodata Cards */}
          {youthLeaders.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                <Users className="w-4 h-4 text-[#DC143C]" />
                <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100">
                  {isNepali ? 'युवा नेतृत्व' : 'Youth Leadership'}
                </h3>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  ({youthLeaders.length})
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {youthLeaders.map((leader) => {
                  const displayName = isNepali && leader.nameNepali ? leader.nameNepali : leader.name;
                  const secondaryName = isNepali ? leader.name : leader.nameNepali;
                  const displayRole = localizeLeaderRole(leader, lang, translateStringToNepali);
                  const displayTerm = localizeLeaderTerm(leader.term, lang);
                  const displayBio = formatBilingualText(leader.bio, lang, leader.bioNepali);
                  const displayWard = formatBilingualText(leader.ward, lang);
                  const displayEducation = formatBilingualText(
                    leader.education,
                    lang,
                    leader.educationNepali
                  );
                  const contributionList =
                    leader.contributions && leader.contributions.length > 0
                      ? leader.contributions
                      : leader.responsibilities || [];
                  const socialEntries = leader.socialLinks
                    ? ([
                        ['Facebook', leader.socialLinks.facebook],
                        ['Instagram', leader.socialLinks.instagram],
                        ['LinkedIn', leader.socialLinks.linkedin],
                        ['Website', leader.socialLinks.website]
                      ].filter(([, url]) => Boolean(url && url.trim())) as Array<[string, string]>)
                    : [];

                  return (
                    <article
                      key={leader.id}
                      onClick={() => (onSelectLeader ? onSelectLeader(leader) : setCurrentTab('leaders'))}
                      className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#DC143C]/60 dark:hover:border-rose-500/60 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden cursor-pointer"
                    >
                      <div className="h-1 w-full bg-gradient-to-r from-[#003893] via-white to-[#DC143C]" />

                      <div className="p-5 space-y-4 flex-1">
                        {/* Avatar + Name + Role */}
                        <div className="flex items-start gap-3.5">
                          <img
                            src={leader.image || '/assets/leader_avatar_placeholder.svg'}
                            alt={leader.name}
                            loading="lazy"
                            className="w-16 h-16 rounded-xl object-cover border-2 border-[#DC143C]/70 shrink-0 bg-slate-100 dark:bg-slate-800"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = '/assets/leader_avatar_placeholder.svg';
                            }}
                          />
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <h4 className="font-display font-bold text-base text-slate-900 dark:text-slate-100 leading-snug group-hover:text-[#DC143C] dark:group-hover:text-rose-400 transition-colors">
                              {displayName}
                            </h4>
                            {secondaryName && (
                              <p
                                data-keep-nepali={!isNepali ? 'true' : undefined}
                                className="text-xs text-slate-500 dark:text-slate-400 truncate"
                              >
                                {secondaryName}
                              </p>
                            )}
                            <p className="text-xs sm:text-[13px] font-bold text-[#DC143C] dark:text-rose-400 leading-snug pt-0.5">
                              {displayRole}
                            </p>
                            {displayTerm && (
                              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                {displayTerm}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Short Bio */}
                        {displayBio && (
                          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-3">
                            {displayBio}
                          </p>
                        )}

                        {/* Education / Background */}
                        {displayEducation && (
                          <div className="flex items-start gap-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2 border border-slate-200/70 dark:border-slate-700/70">
                            <GraduationCap className="w-4 h-4 text-[#003893] dark:text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                            <div className="min-w-0 text-xs leading-relaxed">
                              <span className="font-bold text-slate-800 dark:text-slate-100 block">
                                {isNepali ? 'शिक्षा / पृष्ठभूमि' : 'Education / Background'}
                              </span>
                              <span className="text-slate-600 dark:text-slate-300">{displayEducation}</span>
                            </div>
                          </div>
                        )}

                        {/* Key Contributions */}
                        {contributionList.length > 0 && (
                          <div className="space-y-1.5">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              {isNepali ? 'प्रमुख योगदानहरू' : 'Key Contributions'}
                            </p>
                            <ul className="space-y-1.5">
                              {contributionList.slice(0, 3).map((item, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-snug"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#003893] dark:text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                                  <span>{formatBilingualText(item, lang)}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Contact & Optional Social Links Footer */}
                      <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200/80 dark:border-slate-800 space-y-2 text-xs">
                        {displayWard && (
                          <p className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                            <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                            <span className="truncate">{displayWard}</span>
                          </p>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-3 min-w-0">
                            {leader.phone && (
                              <a
                                href={`tel:${leader.phone}`}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200 hover:text-[#DC143C] dark:hover:text-rose-400 tabular-nums"
                              >
                                <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>{leader.phone}</span>
                              </a>
                            )}
                            {leader.email && (
                              <a
                                href={`mailto:${leader.email}`}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-[#003893] dark:hover:text-sky-400 truncate max-w-[180px]"
                                title={leader.email}
                              >
                                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span className="truncate">{leader.email}</span>
                              </a>
                            )}
                          </div>
                          {socialEntries.length > 0 && (
                            <div className="flex items-center gap-2">
                              {socialEntries.map(([label, url]) => (
                                <a
                                  key={label}
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#003893] dark:text-sky-300 hover:underline"
                                >
                                  <Globe className="w-3 h-3" aria-hidden="true" />
                                  <span>{label}</span>
                                  <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* Community Elders / Advisory Council compact row */}
          {communityElders.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="font-display font-bold text-sm sm:text-base text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                {isNepali ? 'समुदाय अग्रज तथा सल्लाहकार परिषद्' : 'Community Elders & Advisory Council'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {communityElders.map((leader) => (
                  <button
                    key={leader.id}
                    type="button"
                    onClick={() => (onSelectLeader ? onSelectLeader(leader) : setCurrentTab('leaders'))}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#003893]/50 transition-all text-left flex items-center gap-3 cursor-pointer"
                  >
                    <img
                      src={leader.image || '/assets/leader_avatar_placeholder.svg'}
                      alt={leader.name}
                      loading="lazy"
                      className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/assets/leader_avatar_placeholder.svg';
                      }}
                    />
                    <div className="min-w-0">
                      <p className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {isNepali && leader.nameNepali ? leader.nameNepali : leader.name}
                      </p>
                      <p className="text-sm text-[#003893] dark:text-sky-400 font-medium truncate">
                        {localizeLeaderRole(leader, lang, translateStringToNepali)}
                      </p>
                      <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 truncate">
                        {formatBilingualText(leader.ward, lang)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Embedded Membership Registration, Contact Form & Social Links */}
      <QuickMembershipContactSection setCurrentTab={setCurrentTab} />

      {/* Public Notices & Resources & Downloads (right above the footer) */}
      <div
        id="notices-and-resources"
        className="space-y-8 pt-6 pb-2 border-t border-slate-200 dark:border-slate-800"
      >
        {/* Public Notices */}
        <section id="public-notices-section" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-lg sm:text-xl text-[#003893] dark:text-sky-300">
              {isNepali ? 'सार्वजनिक सूचना तथा कार्यक्रम' : 'Public Notices'}
            </h2>
            <button
              type="button"
              onClick={() => setCurrentTab('notices')}
              className="text-sm font-semibold text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>{isNepali ? 'सबै हेर्नुहोस्' : 'All notices'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200/80 dark:divide-slate-800 shadow-xs">
            {latestNotices.length === 0 ? (
              <div className="p-6 text-center text-base text-slate-600 dark:text-slate-300">
                {isNepali ? 'हाल कुनै सक्रिय सूचना छैन।' : 'No active public notices right now.'}
              </div>
            ) : (
              latestNotices.map((post) => {
                const cat = getNoticeCategory(post);
                const dateLabel = (post.publishedDate || post.date || post.createdAt).slice(0, 10);
                return (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => (onOpenNotice ? onOpenNotice(post) : setCurrentTab('notices'))}
                    className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        <span
                          className={
                            cat === 'Urgent'
                              ? 'text-[#DC143C] dark:text-rose-400 font-bold'
                              : 'text-[#003893] dark:text-sky-400 font-bold'
                          }
                        >
                          {cat}
                        </span>
                        {' · '}
                        <span className="tabular-nums">{dateLabel}</span>
                      </p>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug">
                        {formatBilingualText(post.title, isNepali ? 'ne' : 'en', post.titleNepali)}
                      </h3>
                      {(post.summary || post.content) && (
                        <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                          {formatBilingualText(post.summary || post.content, isNepali ? 'ne' : 'en', post.contentNepali)}
                        </p>
                      )}
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 mt-1 shrink-0" />
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Resources & Downloads */}
        <section id="resources-and-downloads" className="space-y-3">
          <h2 className="font-display font-bold text-lg sm:text-xl text-[#003893] dark:text-sky-300 inline-flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#DC143C]" />
            <span>{isNepali ? 'स्रोत तथा डाउनलोड' : 'Resources & Downloads'}</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { tab: 'language' as TabType, title: isNepali ? 'तराही बोटे शब्दकोश संग्रह' : 'Tarahi Bote Language Lexicon', sub: isNepali ? 'उच्चारण सहित नेपाली-अंग्रेजी' : 'Bilingual dictionary archive' },
              { tab: 'scholarships' as TabType, title: isNepali ? 'छात्रवृत्ति आवेदन निर्देशिका' : 'Scholarship Guidelines & Forms', sub: isNepali ? 'योग्यता र आवश्यक कागजात' : 'Eligibility & deadlines' },
              { tab: 'dress' as TabType, title: isNepali ? 'परम्परागत पोशाक तथा गहना अभिलेख' : 'Cultural Dress & Silver Catalog', sub: isNepali ? 'फोटो र ऐतिहासिक परिचय' : 'Heritage attire documentation' }
            ].map((res) => (
              <button
                key={res.title}
                type="button"
                onClick={() => setCurrentTab(res.tab)}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#003893]/50 dark:hover:border-sky-500/40 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 truncate">{res.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 truncate">{res.sub}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#DC143C] shrink-0" />
              </button>
            ))}
          </div>
        </section>
      </div>
      </div>

      {/* Gallery Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && GALLERY_PHOTOS[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Gallery preview"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-2xl"
            >
              <div className="relative">
                <img
                  src={GALLERY_PHOTOS[lightboxIdx].src}
                  alt={isNepali ? GALLERY_PHOTOS[lightboxIdx].titleNe : GALLERY_PHOTOS[lightboxIdx].titleEn}
                  className="w-full max-h-[70vh] object-cover"
                />
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Close photo preview"
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-slate-950/70 text-white inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300">
                    {isNepali ? GALLERY_PHOTOS[lightboxIdx].titleNe : GALLERY_PHOTOS[lightboxIdx].titleEn}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                    {isNepali ? GALLERY_PHOTOS[lightboxIdx].captionNe : GALLERY_PHOTOS[lightboxIdx].captionEn}
                  </p>
                </div>
                <span className="text-sm font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                  {lightboxIdx + 1} / {GALLERY_PHOTOS.length}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
