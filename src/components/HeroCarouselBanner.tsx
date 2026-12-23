/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bell, ChevronLeft, ChevronRight, IdCard, Pause, Play, UserPlus } from 'lucide-react';
import { TabType } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { DanpheMotif, NepaliPennantAccent, RhododendronMotif } from './NepaliHeritageMotifs';
import InteractiveWaveDivider from './InteractiveWaveDivider';

export interface HeroSlide {
  id: string;
  image: string;
  altEn: string;
  altNe: string;
  captionEn: string;
  captionNe: string;
  objectPosition?: string;
}

/**
 * Heritage & community hero slides.
 * Face-safe objectPosition ensures human subjects stay clearly framed without cropping.
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'bagmati-river',
    image: '/images/hero_bagmati_river.jpg',
    altEn: 'Bagmati River sunrise near Bote settlements in Karmaiya, Sarlahi, Nepal',
    altNe: 'कर्मैया, सर्लाहीस्थित बागमती नदी तटीय बोटे आदिवासी बस्तीको प्रभात दृश्य',
    captionEn: 'Bagmati River Basin Indigenous Heritage',
    captionNe: 'बागमती नदी तटीय बोटे आदिवासी सम्पदा',
    objectPosition: '50% 58%'
  },
  {
    id: 'canoe-craft',
    image: '/images/timeline_canoe_craft.jpg',
    altEn: 'Traditional hand-carved single-log wooden canoe (Ek-Dunge Nau)',
    altNe: 'परम्परागत हातले कुँदिएको एक-ढुङ्गे काठको डुङ्गा',
    captionEn: 'Single-Log Canoe Craftsmanship (Ek-Dunge Nau)',
    captionNe: 'एक-ढुङ्गे काठको डुङ्गा निर्माण कला',
    objectPosition: '50% 24%'
  },
  {
    id: 'river-festival',
    image: '/images/timeline_river_festival.jpg',
    altEn: 'Bote community gathering for sacred river cultural puja and festival',
    altNe: 'जल पूजा र नदी सांस्कृतिक उत्सवमा सहभागी बोटे समुदाय',
    captionEn: 'Sacred River Puja & Cultural Gatherings',
    captionNe: 'जल पूजा तथा सामुदायिक सांस्कृतिक उत्सव',
    objectPosition: '68% 45%'
  },
  {
    id: 'youth-council',
    image: '/images/timeline_youth_council.jpg',
    altEn: 'Bote youth leaders collaborating on education and river conservation',
    altNe: 'शिक्षा र नदी संरक्षणका लागि सहकार्यरत बोटे युवा नेतृत्व परिषद',
    captionEn: 'Youth Leadership Council & Community Initiatives',
    captionNe: 'युवा नेतृत्व परिषद तथा समुदाय सशक्तीकरण अभियान',
    objectPosition: '48% 36%'
  }
];

interface HeroCarouselBannerProps {
  title: string;
  slogan: string;
  subtitle: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  customFirstImage?: string;
  showOverlayActions?: boolean;
  setCurrentTab: (tab: TabType) => void;
}

const AUTOPLAY_INTERVAL_MS = 5200;

export default function HeroCarouselBanner({
  title,
  slogan,
  subtitle,
  primaryCtaLabel,
  secondaryCtaLabel,
  customFirstImage,
  showOverlayActions = false,
  setCurrentTab
}: HeroCarouselBannerProps) {
  const { isNepali } = useLanguage();
  const prefersReducedMotion = useReducedMotion();

  const slides: HeroSlide[] = React.useMemo(() => {
    const cleanCustom = (customFirstImage || '').trim();
    if (!cleanCustom || cleanCustom.includes('unsplash.com')) {
      return HERO_SLIDES;
    }
    return HERO_SLIDES.map((slide, idx) =>
      idx === 0 ? { ...slide, image: cleanCustom } : slide
    );
  }, [customFirstImage]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const goTo = (nextIdx: number) => {
    const total = slides.length;
    setActiveIndex(((nextIdx % total) + total) % total);
  };

  const handleNext = () => goTo(activeIndex + 1);
  const handlePrev = () => goTo(activeIndex - 1);

  useEffect(() => {
    if (isPaused || prefersReducedMotion || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion, slides.length]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchStartY.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const endY = e.changedTouches[0]?.clientY ?? touchStartY.current;
    const deltaX = endX - touchStartX.current;
    const deltaY = endY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) handleNext();
      else handlePrev();
    }
  };

  const activeSlide = slides[activeIndex] || slides[0];

  return (
    <div className="relative w-full overflow-hidden">
      <section
        role="region"
        aria-roledescription="carousel"
        aria-label={isNepali ? 'नेपाल बोटे युवा समुदाय फोटो ग्यालरी' : 'Bote Youth Community hero gallery'}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="bycn-hero-flag-canvas relative w-full text-white overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-300"
      >
        {/* Animated Nepali Flag Silk Sheen */}
        <div
          aria-hidden="true"
          className="bycn-hero-silk-sweep pointer-events-none absolute -inset-y-10 -inset-x-24 z-0"
        />

        {/* Ultra-thin waving crimson/white/royal top silk accent */}
        <div aria-hidden="true" className="bycn-flag-ribbon h-[3px] w-full relative z-10" />

        {/* Subtle Floating Rhododendron & Danphe Heritage Motifs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 -left-3 sm:top-4 sm:left-4 opacity-25 z-[1]"
        >
          <RhododendronMotif size={76} variant="white" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute bottom-16 left-[34%] opacity-25 z-[1]"
        >
          <DanpheMotif size={82} variant="white" />
        </div>

        {/* Main Split Heritage Stage: Text Left (uncluttered), Auto-Sliding Community Photos Right (zero text over faces) */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-12 sm:pb-20 lg:pt-14 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* Left Stage: Flag-Inspired Royal Silk Narrative Column */}
            <div className="lg:col-span-5 space-y-4 sm:space-y-5">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold tracking-wide text-amber-200">
                <NepaliPennantAccent size={20} className="shrink-0 drop-shadow-sm" />
                <span>{isNepali ? 'कर्मैया, सर्लाही • नेपाल' : 'Karmaiya, Sarlahi • Nepal'}</span>
              </div>

              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.1] drop-shadow-sm"
                style={{ fontSize: 'clamp(1.95rem, 3.6vw, 3.2rem)' }}
              >
                {title}
              </h1>

              {/* Official Slogan with delicate waving crimson/white accent */}
              <div className="space-y-3">
                <p className="text-sm sm:text-base lg:text-[17px] font-medium text-blue-100 leading-relaxed max-w-[48ch]">
                  {slogan}
                </p>
                <div aria-hidden="true" className="bycn-flag-ribbon h-[2px] w-28 rounded-full opacity-90" />
              </div>

              <p className="text-[15px] sm:text-base text-white/90 leading-relaxed max-w-[52ch]">
                {subtitle}
              </p>

              {showOverlayActions && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setCurrentTab('join')}
                    className="min-h-[46px] px-5 rounded-md bg-[#C81035] hover:bg-[#A60D2B] text-white text-sm font-bold inline-flex items-center gap-2 shadow-lg transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" aria-hidden="true" />
                    <span>{primaryCtaLabel || (isNepali ? 'समुदायमा आबद्ध हुनुहोस्' : 'Join Community')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentTab('notices')}
                    className="min-h-[46px] px-5 rounded-md border border-white/55 bg-white/10 hover:bg-white/20 backdrop-blur-[2px] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Bell className="w-4 h-4" aria-hidden="true" />
                    <span>{secondaryCtaLabel || (isNepali ? 'सार्वजनिक सूचनाहरू' : 'Public Notices')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentTab('digital-id')}
                    className="min-h-[46px] px-3 text-sm font-semibold text-amber-200 hover:text-white underline underline-offset-4 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <IdCard className="w-4 h-4" aria-hidden="true" />
                    <span>{isNepali ? 'डिजिटल ID' : 'Digital ID'}</span>
                  </button>
                </div>
              )}

              {/* Subtle Heritage Line */}
              <div className="pt-1 hidden lg:flex items-center gap-3 text-xs text-blue-200/80">
                <RhododendronMotif size={24} variant="crimson" />
                <span aria-hidden="true" className="h-3 w-px bg-white/25" />
                <DanpheMotif size={30} variant="white" />
              </div>
            </div>

            {/* Right Stage: Unobstructed Automatic Sliding Community Photo Carousel (never covers faces) */}
            <div className="lg:col-span-7">
              <div className="relative rounded-2xl p-[3px] bg-gradient-to-br from-white/70 via-[#DC143C]/85 to-[#003893]/80 shadow-2xl shadow-black/40">
                <div className="rounded-[13px] overflow-hidden bg-[#001438]">
                  {/* Photo Viewport — pure unobstructed photography with face-safe object-position */}
                  <div className="relative aspect-[16/10] sm:aspect-[16/9.5] w-full overflow-hidden bg-[#001438]">
                    <AnimatePresence mode="sync">
                      <motion.img
                        key={activeSlide.id}
                        src={activeSlide.image}
                        alt={isNepali ? activeSlide.altNe : activeSlide.altEn}
                        style={{ objectPosition: activeSlide.objectPosition || '50% 35%' }}
                        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.01 }}
                        transition={{
                          opacity: { duration: prefersReducedMotion ? 0 : 0.72, ease: [0.22, 1, 0.36, 1] },
                          scale: { duration: prefersReducedMotion ? 0 : 5.4, ease: 'easeOut' }
                        }}
                        className="absolute inset-0 w-full h-full object-cover select-none"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement;
                          if (!target.src.endsWith('/images/hero_bagmati_river.jpg')) {
                            target.src = '/images/hero_bagmati_river.jpg';
                          }
                        }}
                      />
                    </AnimatePresence>

                    {/* Side Arrow Controls pinned cleanly at frame outer edges */}
                    {slides.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={handlePrev}
                          aria-label={isNepali ? 'अघिल्लो तस्बिर' : 'Previous slide'}
                          className="absolute left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#001842]/70 hover:bg-[#DC143C] border border-white/40 text-white inline-flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer shadow-md"
                        >
                          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label={isNepali ? 'अर्को तस्बिर' : 'Next slide'}
                          className="absolute right-2.5 sm:right-3.5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#001842]/70 hover:bg-[#DC143C] border border-white/40 text-white inline-flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer shadow-md"
                        >
                          <ChevronRight className="w-5 h-5" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Auto-Slide Progress Rail (Crimson → Crisp White → Royal Blue) */}
                  <div className="relative h-1 w-full bg-white/15 overflow-hidden" aria-hidden="true">
                    {!prefersReducedMotion && !isPaused ? (
                      <motion.div
                        key={`${activeSlide.id}-progress`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: AUTOPLAY_INTERVAL_MS / 1000, ease: 'linear' }}
                        style={{ transformOrigin: 'left center' }}
                        className="h-full w-full bg-gradient-to-r from-[#DC143C] via-white to-[#3B82F6]"
                      />
                    ) : (
                      <div
                        className="h-full bg-[#DC143C]"
                        style={{ width: `${((activeIndex + 1) / slides.length) * 100}%` }}
                      />
                    )}
                  </div>

                  {/* Clean Caption & Carousel Controls Bar BELOW the photo — zero overlap with faces */}
                  <div className="px-4 sm:px-5 py-3 bg-[#001845]/95 flex flex-wrap items-center justify-between gap-3">
                    <p
                      className="text-xs sm:text-sm font-medium text-white/95 truncate max-w-full sm:max-w-[60%]"
                      aria-live="polite"
                    >
                      {isNepali ? activeSlide.captionNe : activeSlide.captionEn}
                    </p>

                    <div className="flex items-center gap-2 shrink-0">
                      <div
                        className="flex items-center gap-1.5"
                        role="tablist"
                        aria-label={isNepali ? 'स्लाइड चयन' : 'Choose slide'}
                      >
                        {slides.map((slide, idx) => {
                          const isActive = idx === activeIndex;
                          return (
                            <button
                              key={slide.id}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              aria-label={
                                isNepali
                                  ? `स्लाइड ${idx + 1}: ${slide.captionNe}`
                                  : `Go to slide ${idx + 1}: ${slide.captionEn}`
                              }
                              onClick={() => goTo(idx)}
                              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                                isActive
                                  ? 'w-6 bg-[#DC143C]'
                                  : 'w-2 bg-white/45 hover:bg-white/85'
                              }`}
                            />
                          );
                        })}
                      </div>

                      <span className="text-[11px] font-mono text-blue-100 tabular-nums ml-1">
                        {activeIndex + 1}/{slides.length}
                      </span>

                      <button
                        type="button"
                        onClick={() => setIsPaused((prev) => !prev)}
                        aria-label={
                          isPaused
                            ? isNepali
                              ? 'स्लाइड सुरु गर्नुहोस्'
                              : 'Play slideshow'
                            : isNepali
                              ? 'स्लाइड रोक्नुहोस्'
                              : 'Pause slideshow'
                        }
                        className="w-7 h-7 rounded-md border border-white/25 bg-white/10 hover:bg-[#DC143C] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                      >
                        {isPaused ? (
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seamless Multi-Layer Interactive Wave Transition into Homepage Content */}
      <InteractiveWaveDivider variant="hero-to-page" />
    </div>
  );
}
