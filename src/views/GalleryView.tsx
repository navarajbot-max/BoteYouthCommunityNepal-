/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Image as ImageIcon, X, ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-react';
import { TabType } from '../types';
import { useLanguage } from '../context/LanguageContext';

export interface GalleryPhotoItem {
  src: string;
  titleEn: string;
  titleNe: string;
  captionEn: string;
  captionNe: string;
  categoryEn: string;
  categoryNe: string;
}

export const GALLERY_PHOTOS: GalleryPhotoItem[] = [
  {
    src: '/images/hero_bagmati_river.jpg',
    titleEn: 'Bagmati River Sunrise Heritage',
    titleNe: 'बागमती नदी प्रभात सम्पदा',
    captionEn: 'Ancestral river basin near Karmaiya, Sarlahi.',
    captionNe: 'कर्मैया, सर्लाहीस्थित पुर्ख्यौली नदी तटीय क्षेत्र।',
    categoryEn: 'River Heritage',
    categoryNe: 'नदी सम्पदा'
  },
  {
    src: '/images/timeline_canoe_craft.jpg',
    titleEn: 'Single-Log Canoe Craftsmanship',
    titleNe: 'एक-ढुङ्गे काठको डुङ्गा कला',
    captionEn: 'Hand-carved Ek-Dunge Nau river navigation tradition.',
    captionNe: 'हातले कुँदिएको परम्परागत एक-ढुङ्गे डुङ्गा निर्माण कला।',
    categoryEn: 'Craftsmanship',
    categoryNe: 'शिल्पकला'
  },
  {
    src: '/images/timeline_river_festival.jpg',
    titleEn: 'River Cultural Gathering',
    titleNe: 'नदी सांस्कृतिक उत्सव तथा पूजा',
    captionEn: 'Community celebration honoring sacred river rites.',
    captionNe: 'जल पूजा र नदी सभ्यताको सम्मानमा सामुदायिक उत्सव।',
    categoryEn: 'Festivals',
    categoryNe: 'पर्व तथा उत्सव'
  },
  {
    src: '/images/timeline_youth_council.jpg',
    titleEn: 'Youth Leadership Council',
    titleNe: 'युवा नेतृत्व परिषद बैठक',
    captionEn: 'Bote youth collaborating on education & conservation.',
    captionNe: 'शिक्षा र संरक्षणका लागि बोटे युवाहरूको सहकार्य।',
    categoryEn: 'Youth Leadership',
    categoryNe: 'युवा नेतृत्व'
  }
];

interface GalleryViewProps {
  setCurrentTab: (tab: TabType) => void;
}

export default function GalleryView({ setCurrentTab }: GalleryViewProps) {
  const { isNepali } = useLanguage();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? 0 : (prev + 1) % GALLERY_PHOTOS.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? 0 : (prev - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4" />
            <span>{isNepali ? 'सम्पदा अभिलेख' : 'Heritage Archive'}</span>
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#003893] dark:text-sky-300">
            {isNepali ? 'फोटो तथा मिडिया ग्यालरी' : 'Photo & Media Gallery'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
            {isNepali
              ? 'बागमती नदी सम्पदा, परम्परागत डुङ्गा कला, जल पूजा र युवा नेतृत्वका क्षणहरू। ठूलो हेर्न कुनै पनि फोटोमा क्लिक गर्नुहोस्।'
              : 'Visual documentation of Bagmati river heritage, canoe craftsmanship, sacred rituals, and youth leadership. Click any photo to view full size.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCurrentTab('home')}
          className="min-h-[40px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isNepali ? 'गृहपृष्ठमा फर्कनुहोस्' : 'Back to Home'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {GALLERY_PHOTOS.map((item, idx) => (
          <button
            key={item.src}
            type="button"
            onClick={() => setLightboxIdx(idx)}
            className="group rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99] transition-all text-left flex flex-col cursor-pointer"
          >
            <div className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <img
                src={item.src}
                alt={isNepali ? item.titleNe : item.titleEn}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#002B70]/75 via-transparent to-transparent" />
              <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#003893]/85 text-amber-200 text-[11px] font-semibold backdrop-blur-xs">
                {isNepali ? item.categoryNe : item.categoryEn}
              </span>
            </div>
            <div className="p-4 space-y-1">
              <h2 className="font-display font-bold text-base text-[#003893] dark:text-sky-300 leading-snug">
                {isNepali ? item.titleNe : item.titleEn}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isNepali ? item.captionNe : item.captionEn}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIdx !== null && GALLERY_PHOTOS[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 bg-slate-950/88 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={isNepali ? 'ग्यालरी पूर्वावलोकन' : 'Gallery preview'}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="relative bg-slate-950">
                <img
                  src={GALLERY_PHOTOS[lightboxIdx].src}
                  alt={isNepali ? GALLERY_PHOTOS[lightboxIdx].titleNe : GALLERY_PHOTOS[lightboxIdx].titleEn}
                  className="w-full max-h-[70vh] object-contain mx-auto"
                />
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label={isNepali ? 'बन्द गर्नुहोस्' : 'Close photo preview'}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-slate-950/75 hover:bg-slate-900 text-white inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length)
                  }
                  aria-label={isNepali ? 'अघिल्लो फोटो' : 'Previous photo'}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-950/70 hover:bg-[#DC143C] text-white inline-flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % GALLERY_PHOTOS.length)}
                  aria-label={isNepali ? 'अर्को फोटो' : 'Next photo'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-950/70 hover:bg-[#DC143C] text-white inline-flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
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
    </div>
  );
}
