/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bell, ChevronLeft, ChevronRight, IdCard, UserPlus } from 'lucide-react';
import { TabType } from '../types';
import { useLanguage } from '../context/LanguageContext';

export interface HeroSlide {
  id: string;
  image: string;
  altEn: string;
  altNe: string;
  captionEn: string;
  captionNe: string;
}

/**
 * Heritage & community hero slides.
 * Keep the Bagmati river heritage photo first; add or swap slide entries here anytime.
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'bagmati-river',
    image: '/images/hero_bagmati_river.jpg',
    altEn: 'Bagmati River sunrise near Bote settlements in Karmaiya, Sarlahi, Nepal',
    altNe: 'कर्मैया, सर्लाहीस्थित बागमती नदी तटीय बोटे आदिवासी बस्तीको प्रभात दृश्य',
    captionEn: 'Bagmati River Basin Indigenous Heritage',
    captionNe: 'बागमती नदी तटीय बोटे आदिवासी सम्पदा'
  },
  {
    id: 'canoe-craft',
    image: '/images/timeline_canoe_craft.jpg',
    altEn: 'Traditional hand-carved single-log wooden canoe (Ek-Dunge Nau)',
    altNe: 'परम्परागत हातले कुँदिएको एक-ढुङ्गे काठको डुङ्गा',
    captionEn: 'Single-Log Canoe Craftsmanship (Ek-Dunge Nau)',
    captionNe: 'एक-ढुङ्गे काठको डुङ्गा निर्माण कला'
  },
  {
    id: 'river-festival',
    image: '/images/timeline_river_festival.jpg',
    altEn: 'Bote community gathering for sacred river cultural puja and festival',
    altNe: 'जल पूजा र नदी सांस्कृतिक उत्सवमा सहभागी बोटे समुदाय',
    captionEn: 'Sacred River Puja & Cultural Gatherings',
    captionNe: 'जल पूजा तथा सामुदायिक सांस्कृतिक उत्सव'
  },
  {
    id: 'youth-council',
    image: '/images/timeline_youth_council.jpg',
    altEn: 'Bote youth leaders collaborating on education and river conservation',
    altNe: 'शिक्षा र नदी संरक्षणका लागि सहकार्यरत बोटे युवा नेतृत्व परिषद',
    captionEn: 'Youth Leadership Council & Community Initiatives',
    captionNe: 'युवा नेतृत्व परिषद तथा समुदाय सशक्तीकरण अभियान'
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

const AUTOPLAY_INTERVAL_MS = 5000;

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
    if (!cleanCustom) {
      return HERO_SLIDES;
    }

    let isUnsplashHost = false;
    try {
      const { hostname } = new URL(cleanCustom);
      isUnsplashHost = hostname === 'unsplash.com' || hostname.endsWith('.unsplash.com');
    } catch {
      return HERO_SLIDES;
    }

    if (isUnsplashHost) {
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
      className="relative w-full min-h-[540px] sm:min-h-[600px] lg:min-h-[78vh] max-h-[820px] flex items-center overflow-hidden bg-[#001842] text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-300"
    >
      {/* Full-Bleed Sliding Background Images */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <AnimatePresence mode="sync">
          <motion.img
            key={activeSlide.id}
            src={activeSlide.image}
            alt={isNepali ? activeSlide.altNe : activeSlide.altEn}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.01 }}
            transition={{
              opacity: { duration: prefersReducedMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: prefersReducedMotion ? 0 : 5.2, ease: 'easeOut' }
            }}
            className="absolute inset-0 w-full h-full object-cover object-center select-none"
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

      {/* Rich Dark Gradient Scrims for High WCAG Contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-r from-[#001336]/92 via-[#00225C]/72 to-[#001336]/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-t from-[#00102B]/88 via-transparent to-[#001336]/40"
      />

      {/* Overlaid Hero Content (generous horizontal padding clears left/right nav arrows on sm+) */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-20 lg:px-24 pt-12 pb-20 sm:py-16 sm:pb-24 lg:py-20 lg:pb-24">
        <div className="max-w-3xl space-y-4 sm:space-y-5">
          <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wide text-amber-200 drop-shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#DC143C] shrink-0" aria-hidden="true" />
            <span>{isNepali ? 'कर्मैया, सर्लाही • नेपाल' : 'Karmaiya, Sarlahi • Nepal'}</span>
          </p>

          <h1
            className="font-display font-bold tracking-tight text-white leading-[1.1] drop-shadow-md"
            style={{ fontSize: 'clamp(2rem, 4.4vw, 3.45rem)' }}
          >
            {title}
          </h1>

          {/* Official Slogan */}
          <p className="text-sm sm:text-base lg:text-[17px] font-medium text-blue-100 leading-relaxed max-w-[62ch] pb-3.5 border-b border-white/20 drop-shadow-sm">
            {slogan}
          </p>

          <p className="text-base sm:text-lg text-white/95 leading-relaxed max-w-[58ch] drop-shadow-sm">
            {subtitle}
          </p>

          {showOverlayActions && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCurrentTab('join')}
                className="min-h-[48px] px-6 rounded-md bg-[#C81035] hover:bg-[#A60D2B] text-white text-sm sm:text-base font-bold inline-flex items-center gap-2 shadow-lg transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                <span>{primaryCtaLabel || (isNepali ? 'समुदायमा आबद्ध हुनुहोस्' : 'Join Community')}</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentTab('notices')}
                className="min-h-[48px] px-5 rounded-md border border-white/55 bg-[#001842]/45 hover:bg-white/20 backdrop-blur-[2px] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                <span>{secondaryCtaLabel || (isNepali ? 'सार्वजनिक सूचनाहरू' : 'Public Notices')}</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentTab('digital-id')}
                className="min-h-[48px] px-3 text-sm sm:text-base font-semibold text-amber-200 hover:text-white underline underline-offset-4 inline-flex items-center gap-1.5 transition-colors cursor-pointer drop-shadow-sm"
              >
                <IdCard className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                <span>{isNepali ? 'डिजिटल ID' : 'Digital ID'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Subtle Previous / Next Carousel Arrows (desktop & tablet) */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label={isNepali ? 'अघिल्लो तस्बिर' : 'Previous slide'}
            className="hidden sm:inline-flex absolute left-3 sm:left-4 lg:left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#001842]/60 hover:bg-[#DC143C] border border-white/30 text-white items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label={isNepali ? 'अर्को तस्बिर' : 'Next slide'}
            className="hidden sm:inline-flex absolute right-3 sm:right-4 lg:right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#001842]/60 hover:bg-[#DC143C] border border-white/30 text-white items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </>
      )}

      {/* Bottom Bar: Slide Caption & Pagination Dots */}
      <div className="absolute inset-x-0 bottom-0 z-20 pointer-events-none">
        <div className="max-w-7xl mx-auto px-5 sm:px-20 lg:px-24 pb-4 sm:pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div className="space-y-1 pointer-events-auto" aria-live="polite">
            <p className="text-xs sm:text-sm font-medium text-white/95 drop-shadow">
              {isNepali ? activeSlide.captionNe : activeSlide.captionEn}
            </p>
            <div className="flex items-center gap-2" role="tablist" aria-label={isNepali ? 'स्लाइड चयन' : 'Choose slide'}>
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
                        ? 'w-7 bg-[#DC143C]'
                        : 'w-2 bg-white/55 hover:bg-white/90'
                    }`}
                  />
                );
              })}
              <span className="ml-2 text-xs font-mono text-white/85 tabular-nums">
                {activeIndex + 1} / {slides.length}
              </span>
            </div>
          </div>

          {/* Mobile Compact Prev/Next Buttons */}
          {slides.length > 1 && (
            <div className="flex sm:hidden items-center gap-2 pointer-events-auto self-end">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={isNepali ? 'अघिल्लो तस्बिर' : 'Previous slide'}
                className="w-10 h-10 rounded-full bg-[#001842]/70 active:bg-[#DC143C] border border-white/30 text-white inline-flex items-center justify-center"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={isNepali ? 'अर्को तस्बिर' : 'Next slide'}
                className="w-10 h-10 rounded-full bg-[#001842]/70 active:bg-[#DC143C] border border-white/30 text-white inline-flex items-center justify-center"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
