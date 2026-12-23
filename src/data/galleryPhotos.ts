/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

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
