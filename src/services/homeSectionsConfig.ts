/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HomeSectionConfig, HomeSectionId } from '../types';

export interface HomeSectionMeta {
  id: HomeSectionId;
  label: string;
  description: string;
}

export const HOME_SECTION_META: Record<HomeSectionId, HomeSectionMeta> = {
  'about-and-purpose': {
    id: 'about-and-purpose',
    label: 'Our Introduction',
    description: 'Introduction, objectives, and key community programs grid.'
  },
  'story-of-the-bote': {
    id: 'story-of-the-bote',
    label: 'Story of the Bote',
    description: '7 river systems, traditional roles, Nepal Bote Samaj pillars, and existential threats.'
  },
  'why-this-matches': {
    id: 'why-this-matches',
    label: 'Why This Platform Is Special',
    description: 'Four trust and value cards (Verified ID, Bilingual, Giving, Archive).'
  },
  'heritage-empowerment': {
    id: 'heritage-empowerment',
    label: 'Heritage Preservation & Empowerment',
    description: 'Community membership Join card and Digital Member ID card.'
  },
  'our-four-pillars': {
    id: 'our-four-pillars',
    label: 'Our Four Pillars',
    description: 'Four numbered heritage pillar cards linked to admin pillar settings.'
  },
  'program-metrics': {
    id: 'program-metrics',
    label: 'Live Data & Content Details',
    description: 'Census 2021 counters and live registry metrics strip.'
  },
  'historical-timeline': {
    id: 'historical-timeline',
    label: 'Historical Timeline',
    description: 'Interactive historical timeline slider.'
  },
  'stories-that-matter': {
    id: 'stories-that-matter',
    label: "Community's Latest Stories & Initiatives",
    description: 'Three editorial story cards pulled from latest notices or heritage highlights.'
  },
  'community-leadership': {
    id: 'community-leadership',
    label: 'Community Leadership',
    description: 'Detailed youth leadership and community elder biodata cards.'
  },
  'contact-join-section': {
    id: 'contact-join-section',
    label: 'Membership & Contact Form',
    description: 'Embedded quick membership registration and inquiry form.'
  },
  'notices-and-resources': {
    id: 'notices-and-resources',
    label: 'Public Notices & Resources',
    description: 'Latest public notices list and downloadable community resource links.'
  }
};

export const DEFAULT_HOME_SECTIONS: HomeSectionConfig[] = [
  {
    id: 'about-and-purpose',
    order: 0,
    visible: true,
    kickerEn: 'Our Introduction & Objectives',
    kickerNe: 'हाम्रो परिचय तथा उद्देश्य',
    titleEn: 'Protecting Identity, Elevating Youth',
    titleNe: 'पहिचान, भाषा र युवा सशक्तीकरण',
    subtitleEn:
      'Bote Youth Community Nepal unites youth, elders, and river artisans from Karmaiya, Sarlahi and across Nepal to safeguard indigenous water traditions, revitalize the Tarahi Bote language, and fund education.',
    subtitleNe:
      'नेपाल बोटे युवा समुदायले बागमती तथा नारायणी नदी किनारका आदिवासी बोटे समुदायको संस्कृति, लोपोन्मुख तराही भाषा, परम्परागत डुङ्गा कला र शिक्षाको प्रवर्द्धन गर्दै आएको छ।',
    spacing: 'normal'
  },
  {
    id: 'story-of-the-bote',
    order: 1,
    visible: true,
    kickerEn: 'Indigenous Heritage & Identity',
    kickerNe: 'आदिवासी पहिचान र इतिहास',
    titleEn: 'Story of the Bote',
    titleNe: 'बोटे समुदायको कथा',
    subtitleEn:
      'The Bote are an indigenous community native to seven river systems in Nepal. With a population of roughly 12,000 to 15,000 people, they carry centuries of riparian knowledge alongside a critically endangered ancestral language.',
    subtitleNe:
      'बोटे समुदाय नेपालका सात प्रमुख नदी प्रणालीहरूसँग पुस्तौँदेखि गाँसिएको आदिम आदिवासी समुदाय हो। करिब १२,००० देखि १५,००० को जनसंख्या रहेको यस समुदायसँग आफ्नै समृद्ध जल–संस्कृति, परम्परागत ज्ञान र अति लोपोन्मुख मातृभाषा छ।',
    spacing: 'normal'
  },
  {
    id: 'why-this-matches',
    order: 2,
    visible: true,
    kickerEn: 'Why This Platform Is Special',
    kickerNe: 'किन यो प्लेटफर्म विशेष छ',
    titleEn: 'Built for Heritage, Transparency & Action',
    titleNe: 'विश्वासनीय समुदाय, सुरक्षित अभिलेख र प्रत्यक्ष पहुँच',
    subtitleEn: '',
    subtitleNe: '',
    spacing: 'normal'
  },
  {
    id: 'heritage-empowerment',
    order: 3,
    visible: true,
    kickerEn: 'Heritage & Youth Action',
    kickerNe: 'सम्पदा र युवा अभियान',
    titleEn: 'Heritage Preservation & Empowerment of the New Generation',
    titleNe: 'सम्पदाको संरक्षण, नयाँ पुस्ताको सशक्तीकरण',
    subtitleEn:
      'From the banks of the Bagmati River in Karmaiya, Sarlahi to settlements across inner-Terai Nepal, join the community and claim your official Digital Member ID.',
    subtitleNe:
      'कर्मैया, सर्लाहीस्थित बागमती नदी किनारदेखि नेपालभरका बोटे बस्तीहरूसम्म समुदायमा आबद्ध भई आफ्नो आधिकारिक डिजिटल परिचयपत्र प्राप्त गर्नुहोस्।',
    spacing: 'normal'
  },
  {
    id: 'our-four-pillars',
    order: 4,
    visible: true,
    kickerEn: 'Our Four Pillars',
    kickerNe: 'हाम्रा चार आधार स्तम्भ',
    titleEn: '',
    titleNe: '',
    subtitleEn: '',
    subtitleNe: '',
    spacing: 'normal'
  },
  {
    id: 'program-metrics',
    order: 5,
    visible: true,
    kickerEn: 'NSO Census 2021 & Live Registry',
    kickerNe: 'राष्ट्रिय जनगणना २०२१ तथा प्रत्यक्ष अभिलेख',
    titleEn: 'Live Data & Content Details',
    titleNe: 'प्रत्यक्ष तथ्याङ्क तथा सामग्री विवरण',
    subtitleEn: '',
    subtitleNe: '',
    spacing: 'normal'
  },
  {
    id: 'historical-timeline',
    order: 6,
    visible: true,
    kickerEn: 'Interactive Archive',
    kickerNe: 'ऐतिहासिक अभिलेख',
    titleEn: 'Historical Timeline',
    titleNe: 'ऐतिहासिक समयरेखा',
    subtitleEn: '',
    subtitleNe: '',
    spacing: 'normal'
  },
  {
    id: 'stories-that-matter',
    order: 7,
    visible: true,
    kickerEn: 'Stories That Matter',
    kickerNe: 'महत्त्वपूर्ण कथा र गतिविधि',
    titleEn: "Community's Latest Stories & Initiatives",
    titleNe: 'समुदायका पछिल्ला कथा र पहलहरू',
    subtitleEn: '',
    subtitleNe: '',
    spacing: 'normal'
  },
  {
    id: 'community-leadership',
    order: 8,
    visible: true,
    kickerEn: 'Youth & Elders',
    kickerNe: 'युवा तथा समुदाय प्रतिनिधि',
    titleEn: 'Community Leadership',
    titleNe: 'समुदाय नेतृत्व',
    subtitleEn:
      'Detailed profiles, backgrounds, and contributions of our youth and community leaders',
    subtitleNe:
      'युवा नेतृत्व तथा समुदायका प्रतिनिधिहरूको विस्तृत परिचय र योगदान',
    spacing: 'normal'
  },
  {
    id: 'contact-join-section',
    order: 9,
    visible: true,
    kickerEn: 'Get Involved',
    kickerNe: 'सहभागिता तथा सम्पर्क',
    titleEn: 'Join & Contact',
    titleNe: 'सदस्यता तथा सम्पर्क',
    subtitleEn: '',
    subtitleNe: '',
    spacing: 'normal'
  },
  {
    id: 'notices-and-resources',
    order: 10,
    visible: true,
    kickerEn: 'Updates & Downloads',
    kickerNe: 'सूचना तथा डाउनलोड',
    titleEn: 'Public Notices & Resources',
    titleNe: 'सार्वजनिक सूचना तथा स्रोत',
    subtitleEn: '',
    subtitleNe: '',
    spacing: 'normal'
  }
];

const VALID_SECTION_IDS = new Set<string>(DEFAULT_HOME_SECTIONS.map((s) => s.id));

export function resolveHomeSections(raw?: HomeSectionConfig[] | null): HomeSectionConfig[] {
  const defaultsMap = new Map<HomeSectionId, HomeSectionConfig>(
    DEFAULT_HOME_SECTIONS.map((s) => [s.id, { ...s }])
  );

  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_HOME_SECTIONS.map((s) => ({ ...s }));
  }

  const seen = new Set<HomeSectionId>();
  const sanitized: HomeSectionConfig[] = [];

  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object' || !VALID_SECTION_IDS.has(entry.id)) continue;
    const id = entry.id as HomeSectionId;
    if (seen.has(id)) continue;
    seen.add(id);

    const def = defaultsMap.get(id)!;
    const spacing =
      entry.spacing === 'compact' || entry.spacing === 'spacious' ? entry.spacing : 'normal';

    sanitized.push({
      id,
      order: Number.isFinite(Number(entry.order)) ? Number(entry.order) : i,
      visible: entry.visible !== false,
      kickerEn: typeof entry.kickerEn === 'string' ? entry.kickerEn : def.kickerEn,
      kickerNe: typeof entry.kickerNe === 'string' ? entry.kickerNe : def.kickerNe,
      titleEn: typeof entry.titleEn === 'string' ? entry.titleEn : def.titleEn,
      titleNe: typeof entry.titleNe === 'string' ? entry.titleNe : def.titleNe,
      subtitleEn: typeof entry.subtitleEn === 'string' ? entry.subtitleEn : def.subtitleEn,
      subtitleNe: typeof entry.subtitleNe === 'string' ? entry.subtitleNe : def.subtitleNe,
      spacing
    });
  }

  // Append any default sections not yet stored so newly introduced sections are never dropped
  for (const def of DEFAULT_HOME_SECTIONS) {
    if (!seen.has(def.id)) {
      sanitized.push({ ...def, order: sanitized.length });
    }
  }

  return sanitized
    .sort((a, b) => a.order - b.order)
    .map((item, idx) => ({ ...item, order: idx }));
}
