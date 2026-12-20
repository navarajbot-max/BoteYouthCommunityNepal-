/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  IdCard,
  Bell,
  ArrowRight,
  Users,
  BookOpen,
  GraduationCap,
  Landmark,
  Clock,
  Sparkles,
  UserPlus,
  HeartHandshake,
  FileText,
  Phone,
  Mail,
  MapPin,
  X,
  Image as ImageIcon
} from 'lucide-react';
import { CommunityPost, LeaderProfile, TabType } from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';
import {
  communityRepository,
  getNoticeCategory,
  isPostExpired
} from '../services/communityRepository';
import LiveMetricsStrip from '../components/LiveMetricsStrip';
import InteractiveTimelineSlider from '../components/InteractiveTimelineSlider';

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
  const { posts, timelineEvents, leaders, centralOffice, siteIdentity } = useCommunityData();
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-10">
      {/* Compact Hero with Nepali Flag Palette & Prominent Official Slogan */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Hero banner"
        className="rounded-2xl overflow-hidden bg-[#003893] text-white shadow-md grid grid-cols-1 lg:grid-cols-12 border-b-4 border-[#DC143C]"
      >
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-3.5">
          <p className="text-xs font-bold uppercase tracking-widest text-rose-300">
            {isNepali ? 'कर्मैया, सर्लाही · नेपाल' : 'Karmaiya, Sarlahi · Nepal'}
          </p>

          <h1 className="font-display font-bold text-2xl sm:text-4xl tracking-tight text-white leading-[1.14]">
            {heroTitle}
          </h1>

          {/* Prominent Official Slogan */}
          <p className="font-display font-semibold text-base sm:text-lg text-amber-200 border-l-4 border-[#DC143C] pl-3">
            {heroSlogan}
          </p>

          <p className="text-sm sm:text-[15px] text-blue-50/90 leading-relaxed max-w-2xl">
            {heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setCurrentTab('join')}
              className="min-h-[42px] px-5 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors shadow cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{heroConfig.ctaPrimaryLabel || (isNepali ? 'सदस्य बन्नुहोस्' : 'Join Community')}</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab('notices')}
              className="min-h-[42px] px-4 rounded-lg bg-white text-[#003893] hover:bg-blue-50 text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4 text-[#DC143C]" />
              <span>{heroConfig.ctaSecondaryLabel || (isNepali ? 'सार्वजनिक सूचना' : 'Public Notices')}</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab('digital-id')}
              className="min-h-[42px] px-3.5 rounded-lg border border-white/35 text-white hover:bg-white/10 text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <IdCard className="w-4 h-4" />
              <span>{isNepali ? 'डिजिटल ID' : 'Digital ID'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[210px] sm:min-h-[250px] lg:min-h-full bg-[#002B70]">
          <img
            src={heroPhoto}
            alt="Bagmati River sunrise near Bote settlements in Nepal"
            className="absolute inset-0 w-full h-full object-cover"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/images/hero_bagmati_river.jpg';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#002B70]/75 via-transparent to-transparent" />
          <p className="absolute bottom-3 left-4 right-4 text-[11px] font-medium text-white/95 drop-shadow">
            {isNepali ? 'बागमती नदी तटीय बोटे आदिवासी सम्पदा' : 'Bagmati River Basin Indigenous Heritage'}
          </p>
        </div>
      </motion.section>

      {/* Animated Live Metrics & Material Counters */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300">
            {isNepali ? 'प्रत्यक्ष तथ्याङ्क तथा सामग्री विवरण' : 'Live Metrics & Community Counters'}
          </h2>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {isNepali ? 'CMS बाट सम्पादन योग्य' : 'Editable in Admin Panel'}
          </span>
        </div>
        <LiveMetricsStrip setCurrentTab={setCurrentTab} compact />
      </div>

      {/* About / Mission + Programs & Initiatives */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#DC143C] dark:text-rose-400">
            {isNepali ? 'हाम्रो परिचय तथा उद्देश्य' : 'About & Mission'}
          </p>
          <h2 className="font-display font-bold text-xl text-[#003893] dark:text-sky-300 leading-snug">
            {isNepali ? 'पहिचान, भाषा र युवा सशक्तीकरण' : 'Protecting Identity, Elevating Youth'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {isNepali
              ? 'नेपाल बोटे युवा समुदायले बागमती तथा नारायणी नदी किनारका आदिवासी बोटे समुदायको संस्कृति, लोपोन्मुख तराही भाषा, परम्परागत डुङ्गा कला र शिक्षाको प्रवर्द्धन गर्दै आएको छ।'
              : 'Bote Youth Community Nepal unites youth, elders, and river artisans from Karmaiya, Sarlahi and across Nepal to safeguard indigenous water traditions, revitalize the Tarahi Bote language, and fund education.'}
          </p>
          <button
            type="button"
            onClick={() => setCurrentTab('about')}
            className="text-xs font-bold text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1 hover:underline cursor-pointer pt-1"
          >
            <span>{isNepali ? 'थप जानकारी पढ्नुहोस्' : 'Learn more about our mission'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300 inline-flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-[#DC143C]" />
              <span>{isNepali ? 'कार्यक्रम तथा पहलहरू' : 'Programs & Initiatives'}</span>
            </h2>
            <button
              type="button"
              onClick={() => setCurrentTab('empower')}
              className="text-xs font-semibold text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>{isNepali ? 'सबै कार्यक्रम' : 'View all'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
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
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{prog.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{prog.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Events & Notices + Resources */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300">
              {isNepali ? 'सूचना तथा आगामी कार्यक्रम' : 'Events & Public Notices'}
            </h2>
            <button
              type="button"
              onClick={() => setCurrentTab('notices')}
              className="text-xs font-semibold text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>{isNepali ? 'सबै हेर्नुहोस्' : 'All notices'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
            {latestNotices.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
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
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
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
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                        {isNepali && post.titleNepali ? post.titleNepali : post.title}
                      </h3>
                      {(post.summary || post.content) && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                          {post.summary || post.content}
                        </p>
                      )}
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 mt-1 shrink-0" />
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300 inline-flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#DC143C]" />
            <span>{isNepali ? 'स्रोत तथा डाउनलोड' : 'Resources & Downloads'}</span>
          </h2>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
            {[
              { tab: 'digital-id' as TabType, title: isNepali ? 'डिजिटल सदस्य परिचयपत्र (PDF/PNG)' : 'Digital Member ID (ISO ID-1 PDF/PNG)', sub: isNepali ? 'तुरुन्त डाउनलोड र प्रिन्ट' : 'Verify, download & print' },
              { tab: 'language' as TabType, title: isNepali ? 'तराही बोटे शब्दकोश संग्रह' : 'Tarahi Bote Language Lexicon', sub: isNepali ? 'उच्चारण सहित नेपाली-अंग्रेजी' : 'Bilingual dictionary archive' },
              { tab: 'scholarships' as TabType, title: isNepali ? 'छात्रवृत्ति आवेदन निर्देशिका' : 'Scholarship Guidelines & Forms', sub: isNepali ? 'योग्यता र आवश्यक कागजात' : 'Eligibility & deadlines' },
              { tab: 'dress' as TabType, title: isNepali ? 'परम्परागत पोशाक तथा गहना अभिलेख' : 'Cultural Dress & Silver Catalog', sub: isNepali ? 'फोटो र ऐतिहासिक परिचय' : 'Heritage attire documentation' }
            ].map((res) => (
              <button
                key={res.title}
                type="button"
                onClick={() => setCurrentTab(res.tab)}
                className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{res.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{res.sub}</p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#DC143C] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Historical Timeline */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300 inline-flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#DC143C]" />
            <span>{isNepali ? 'ऐतिहासिक समयरेखा' : 'Interactive Historical Timeline'}</span>
          </h2>
          <button
            type="button"
            onClick={() => setCurrentTab('timeline')}
            className="text-xs font-semibold text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>{isNepali ? 'पूरा समयरेखा' : 'Open full timeline'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <InteractiveTimelineSlider events={timelineEvents} compact />
      </section>

      {/* Photo / Media Gallery */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300 inline-flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#DC143C]" />
            <span>{isNepali ? 'फोटो तथा मिडिया ग्यालरी' : 'Photo & Media Gallery'}</span>
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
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
              <p className="absolute bottom-2.5 left-3 right-3 text-xs font-semibold text-white leading-tight drop-shadow">
                {isNepali ? item.titleNe : item.titleEn}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Leadership Highlights */}
      {leaders.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300 inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#DC143C]" />
              <span>{isNepali ? 'समुदाय नेतृत्व' : 'Executive Leadership'}</span>
            </h2>
            <button
              type="button"
              onClick={() => setCurrentTab('leaders')}
              className="text-xs font-semibold text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>{isNepali ? 'सबै प्रतिनिधि' : 'All leaders'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {leaders.slice(0, 3).map((leader) => (
              <button
                key={leader.id}
                type="button"
                onClick={() => (onSelectLeader ? onSelectLeader(leader) : setCurrentTab('leaders'))}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#DC143C]/50 transition-all text-left flex items-center gap-3 cursor-pointer"
              >
                <img
                  src={leader.image || '/uploads/Leader_Profile_Photo_1789693773254_i4fzp.png'}
                  alt={leader.name}
                  loading="lazy"
                  className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/assets/leader_avatar_placeholder.svg';
                  }}
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {isNepali && leader.nameNepali ? leader.nameNepali : leader.name}
                  </p>
                  <p className="text-xs text-[#DC143C] dark:text-rose-400 font-medium truncate">
                    {leader.role}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {leader.ward}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Contact / Join Us Callout Band */}
      <section className="rounded-2xl bg-[#003893] text-white p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border-t-4 border-[#DC143C]">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-rose-300">
            {isNepali ? 'सम्पर्क र सहभागिता' : 'Contact & Join Us'}
          </p>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-white">
            {isNepali ? 'बोटे युवा समुदायमा आबद्ध हुनुहोस्' : 'Become a Registered Member Today'}
          </h2>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-blue-100 pt-1">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-rose-300" />
              {centralOffice?.villageSettlement || 'Karmaiya'}, Ward {centralOffice?.wardNo || '11'}, {centralOffice?.district || 'Sarlahi'}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Phone className="w-3.5 h-3.5 text-rose-300" />
              {centralOffice?.primaryPhone || siteIdentity?.contactPhone || '+977-9800000001'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-rose-300" />
              {centralOffice?.officialEmail || siteIdentity?.contactEmail || 'boteyouthcommunitynepal@gmail.com'}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setCurrentTab('join')}
            className="min-h-[42px] px-5 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{isNepali ? 'अहिले दर्ता हुनुहोस्' : 'Join Now'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCurrentTab('follow')}
            className="min-h-[42px] px-4 rounded-lg bg-white text-[#003893] hover:bg-blue-50 text-sm font-bold cursor-pointer"
          >
            {isNepali ? 'अपडेट फलो गर्नुहोस्' : 'Follow Updates'}
          </button>
        </div>
      </section>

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
                  <h3 className="font-display font-bold text-base text-[#003893] dark:text-sky-300">
                    {isNepali ? GALLERY_PHOTOS[lightboxIdx].titleNe : GALLERY_PHOTOS[lightboxIdx].titleEn}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {isNepali ? GALLERY_PHOTOS[lightboxIdx].captionNe : GALLERY_PHOTOS[lightboxIdx].captionEn}
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {lightboxIdx + 1} / {GALLERY_PHOTOS.length}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
