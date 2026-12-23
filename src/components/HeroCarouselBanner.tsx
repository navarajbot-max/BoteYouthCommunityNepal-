/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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
 * Face-safe objectPosition keeps human subjects framed in the upper/clear area above the text overlay.
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'bagmati-river',
    image: '/images/hero_bagmati_river.jpg',
    altEn: 'Bagmati River sunrise near Bote settlements in Karmaiya, Sarlahi, Nepal',
    altNe: 'कर्मैया, सर्लाहीस्थित बागमती नदी तटीय बोटे आदिवासी बस्तीको प्रभात दृश्य',
    captionEn: 'Bagmati River Basin Indigenous Heritage',
    captionNe: 'बागमती नदी तटीय बोटे आदिवासी सम्पदा',
    objectPosition: '50% 52%'
  },
  {
    id: 'canoe-craft',
    image: '/images/timeline_canoe_craft.jpg',
    altEn: 'Traditional hand-carved single-log wooden canoe (Ek-Dunge Nau)',
    altNe: 'परम्परागत हातले कुँदिएको एक-ढुङ्गे काठको डुङ्गा',
    captionEn: 'Single-Log Canoe Craftsmanship (Ek-Dunge Nau)',
    captionNe: 'एक-ढुङ्गे काठको डुङ्गा निर्माण कला',
    objectPosition: '50% 22%'
  },
  {
    id: 'river-festival',
    image: '/images/timeline_river_festival.jpg',
    altEn: 'Bote community gathering for sacred river cultural puja and festival',
    altNe: 'जल पूजा र नदी सांस्कृतिक उत्सवमा सहभागी बोटे समुदाय',
    captionEn: 'Sacred River Puja & Cultural Gatherings',
    captionNe: 'जल पूजा तथा सामुदायिक सांस्कृतिक उत्सव',
    objectPosition: '66% 42%'
  },
  {
    id: 'youth-council',
    image: '/images/timeline_youth_council.jpg',
    altEn: 'Bote youth leaders collaborating on education and river conservation',
    altNe: 'शिक्षा र नदी संरक्षणका लागि सहकार्यरत बोटे युवा नेतृत्व परिषद',
    captionEn: 'Youth Leadership Council & Community Initiatives',
    captionNe: 'युवा नेतृत्व परिषद तथा समुदाय सशक्तीकरण अभियान',
    objectPosition: '50% 26%'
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

const AUTOPLAY_INTERVAL_MS = 4800;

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

  // Always auto-slide on desktop & mobile unless explicitly paused via Pause button
  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, slides.length]);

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
      {/* Ultra-thin waving crimson/white/royal top silk accent */}
      <div aria-hidden="true" className="bycn-flag-ribbon h-[3px] w-full relative z-20" />

      <section
        role="region"
        aria-roledescription="carousel"
        aria-label={isNepali ? 'नेपाल बोटे युवा समुदाय फोटो ग्यालरी' : 'Bote Youth Community hero gallery'}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full min-h-[480px] sm:min-h-[580px] lg:min-h-[76vh] max-h-[800px] flex flex-col justify-end overflow-hidden bg-[#001438] text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#DC143C]"
      >
        {/* Full-Bleed Auto-Sliding Background Images */}
        <div className="absolute inset-0 z-0" aria-hidden="true">
          <AnimatePresence mode="sync">
            <motion.img
              key={activeSlide.id}
              src={activeSlide.image}
              alt={isNepali ? activeSlide.altNe : activeSlide.altEn}
              style={{ objectPosition: activeSlide.objectPosition || '50% 30%' }}
              initial={{ opacity: 0, scale: 1.045 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.01 }}
              transition={{
                opacity: { duration: 0.78, ease: [0.22, 1, 0.36, 1] },
                scale: { duration: 5.2, ease: 'easeOut' }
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
        </div>

        {/* Soft Animated Waving Silk Aura Layer (transparent, never creates a box) */}
        <div
          aria-hidden="true"
          className="bycn-hero-silk-sweep pointer-events-none absolute inset-0 z-[1] opacity-40"
        />

        {/* Bottom-Feathered Gradient Scrim ONLY — keeps upper faces vivid & bright, ensures AA contrast under text */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[78%] z-[2] bg-gradient-to-t from-[#001233]/88 via-[#001a48]/46 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[62%] z-[2] bg-gradient-to-r from-[#001233]/52 via-[#001842]/18 to-transparent"
        />

        {/* Text Overlaid DIRECTLY on Top of the Background Image — NO Bounding Box, NO Card */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-14 lg:px-20 pt-24 pb-20 sm:pb-24 lg:pb-28">
          <div className="banner-text max-w-3xl space-y-2.5 sm:space-y-3.5 bycn-option-entrance">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wide text-amber-200 drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
              <NepaliPennantAccent size={18} className="shrink-0" />
              <span>{isNepali ? 'कर्मैया, सर्लाही • नेपाल' : 'Karmaiya, Sarlahi • Nepal'}</span>
            </div>

            <h1
              className="font-display font-bold tracking-tight text-white leading-[1.08] drop-shadow-[0_3px_14px_rgba(0,0,0,0.65)]"
              style={{ fontSize: 'clamp(2rem, 4.3vw, 3.6rem)' }}
            >
              {title}
            </h1>

            {/* Official Slogan */}
            <p className="text-sm sm:text-base lg:text-[18px] font-medium text-blue-50 leading-relaxed max-w-[60ch] drop-shadow-[0_2px_10px_rgba(0,0,0,0.72)]">
              {slogan}
            </p>

            <div aria-hidden="true" className="bycn-flag-ribbon h-[2px] w-28 rounded-full opacity-95" />

            <p className="text-sm sm:text-base lg:text-[17px] text-white/95 leading-relaxed max-w-[58ch] drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]">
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
                  className="min-h-[46px] px-5 rounded-md border border-white/60 bg-black/25 hover:bg-white/20 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Bell className="w-4 h-4" aria-hidden="true" />
                  <span>{secondaryCtaLabel || (isNepali ? 'सार्वजनिक सूचनाहरू' : 'Public Notices')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentTab('digital-id')}
                  className="min-h-[46px] px-3 text-sm font-semibold text-amber-200 hover:text-white underline underline-offset-4 inline-flex items-center gap-1.5 transition-colors cursor-pointer drop-shadow"
                >
                  <IdCard className="w-4 h-4" aria-hidden="true" />
                  <span>{isNepali ? 'डिजिटल ID' : 'Digital ID'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Caption & Auto-Slide Controls Bar pinned cleanly near bottom */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <p
                className="text-xs sm:text-sm font-medium text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]"
                aria-live="polite"
              >
                {isNepali ? activeSlide.captionNe : activeSlide.captionEn}
              </p>
            </div>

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
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer shadow-xs ${
                        isActive ? 'w-7 bg-[#DC143C]' : 'w-2 bg-white/60 hover:bg-white'
                      }`}
                    />
                  );
                })}
              </div>

              <span className="text-[11px] font-mono text-white/90 tabular-nums ml-1 drop-shadow">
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
                className="w-8 h-8 rounded-full border border-white/45 bg-black/30 hover:bg-[#DC143C] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                {isPaused ? (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Floating subtle heritage emblems in lower right corner (desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:flex items-center gap-3 absolute right-14 bottom-24 opacity-60"
          >
            <RhododendronMotif size={36} variant="crimson" />
            <DanpheMotif size={44} variant="white" />
          </div>
        </div>

        {/* Left / Right Carousel Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label={isNepali ? 'अघिल्लो तस्बिर' : 'Previous slide'}
              className="hidden sm:inline-flex absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/35 hover:bg-[#DC143C] border border-white/45 text-white items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={isNepali ? 'अर्को तस्बिर' : 'Next slide'}
              className="hidden sm:inline-flex absolute right-3 lg:right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/35 hover:bg-[#DC143C] border border-white/45 text-white items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Auto-Slide Progress Rail along the bottom edge */}
        <div className="absolute inset-x-0 bottom-0 h-[3px] z-20 bg-white/15 overflow-hidden" aria-hidden="true">
          {!isPaused ? (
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
      </section>

      {/* Multi-Layer Interactive Waving Transition directly blending hero into homepage */}
      <InteractiveWaveDivider variant="hero-to-page" />
    </div>
  );
}
