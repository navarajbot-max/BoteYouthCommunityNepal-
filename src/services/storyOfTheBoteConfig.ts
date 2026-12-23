/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TabType } from '../types';

export interface StoryStatItem {
  valueEn: string;
  valueNe: string;
  labelEn: string;
  labelNe: string;
  highlight?: boolean;
}

export interface StoryRoleItem {
  id: string;
  titleEn: string;
  titleNe: string;
  descEn: string;
  descNe: string;
  tab: TabType;
}

export interface StoryPillarItem {
  id: string;
  titleEn: string;
  titleNe: string;
  descEn: string;
  descNe: string;
  tab: TabType;
}

export interface StoryThreatItem {
  id: string;
  titleEn: string;
  titleNe: string;
  descEn: string;
  descNe: string;
  actionLabelEn: string;
  actionLabelNe: string;
  tab: TabType;
}

export interface StoryOfTheBoteData {
  kickerEn: string;
  kickerNe: string;
  titleEn: string;
  titleNe: string;
  introductionEn: string;
  introductionNe: string;
  stats: StoryStatItem[];
  traditionalRolesHeadingEn: string;
  traditionalRolesHeadingNe: string;
  traditionalRoles: StoryRoleItem[];
  pillarsHeadingEn: string;
  pillarsHeadingNe: string;
  pillars: StoryPillarItem[];
  threatsHeadingEn: string;
  threatsHeadingNe: string;
  existentialThreats: StoryThreatItem[];
  updatedAt?: string;
}

export const STORY_OF_THE_BOTE_STORAGE_KEY = 'bycn_story_of_the_bote_v1';
export const STORY_OF_THE_BOTE_UPDATED_EVENT = 'bycn_story_of_the_bote_updated';

export const STORY_TAB_OPTIONS: { value: TabType; labelEn: string; labelNe: string }[] = [
  { value: 'history', labelEn: 'History', labelNe: 'इतिहास' },
  { value: 'cultures', labelEn: 'Culture & Rituals', labelNe: 'संस्कृति र रीतिरिवाज' },
  { value: 'dress', labelEn: 'Dress & Crafts', labelNe: 'पोशाक र शिल्प' },
  { value: 'language', labelEn: 'Bote Language', labelNe: 'बोटे भाषा' },
  { value: 'leaders', labelEn: 'Leaders', labelNe: 'नेतृत्व' },
  { value: 'about', labelEn: 'About & Mission', labelNe: 'परिचय र अभियान' },
  { value: 'scholarships', labelEn: 'Scholarships', labelNe: 'छात्रवृत्ति' },
  { value: 'donation', labelEn: 'Support / Donate', labelNe: 'सहयोग / दान' },
  { value: 'join', labelEn: 'Join Community', labelNe: 'सदस्य बन्नुहोस्' },
  { value: 'empower', labelEn: 'Empowerment', labelNe: 'सशक्तीकरण' }
];

const ALLOWED_STORY_TABS = new Set<TabType>(STORY_TAB_OPTIONS.map((opt) => opt.value));

export const DEFAULT_STORY_OF_THE_BOTE: StoryOfTheBoteData = {
  kickerEn: 'Indigenous Heritage & Identity',
  kickerNe: 'आदिवासी पहिचान र इतिहास',
  titleEn: 'Story of the Bote',
  titleNe: 'बोटे समुदायको कथा',
  introductionEn:
    'The Bote are an indigenous community native to seven river systems in Nepal. With a population of roughly 12,000 to 15,000 people, they carry centuries of riparian knowledge alongside a critically endangered ancestral language.',
  introductionNe:
    'बोटे समुदाय नेपालका सात प्रमुख नदी प्रणालीहरूसँग पुस्तौँदेखि गाँसिएको आदिम आदिवासी समुदाय हो। करिब १२,००० देखि १५,००० को जनसंख्या रहेको यस समुदायसँग आफ्नै समृद्ध जल–संस्कृति, परम्परागत ज्ञान र अति लोपोन्मुख मातृभाषा छ।',
  stats: [
    {
      valueEn: '7',
      valueNe: '७',
      labelEn: 'River Systems in Nepal',
      labelNe: 'नेपालका प्रमुख नदी प्रणालीहरू',
      highlight: false
    },
    {
      valueEn: '12,000–15,000',
      valueNe: '१२,०००–१५,०००',
      labelEn: 'Estimated Population',
      labelNe: 'अनुमानित जनसंख्या',
      highlight: false
    },
    {
      valueEn: '70%+',
      valueNe: '७०%+',
      labelEn: 'Without Land Titles',
      labelNe: 'जग्गाधनी पुर्जाविहीन',
      highlight: true
    }
  ],
  traditionalRolesHeadingEn: 'Traditional Roles',
  traditionalRolesHeadingNe: 'परम्परागत भूमिका तथा पेशाहरू',
  traditionalRoles: [
    {
      id: 'role-boatmen',
      titleEn: 'Boatmen',
      titleNe: 'डुङ्गा चालक (माझी)',
      descEn: 'Master navigators ferrying communities across rapid rivers in hand-carved wooden canoes.',
      descNe: 'हातले कुँदिएका एक-ढुङ्गे काठका डुङ्गामार्फत उर्लँदो नदी पार गराउने पुस्तौँदेखिको सेवा।',
      tab: 'history'
    },
    {
      id: 'role-fishermen',
      titleEn: 'Fishermen',
      titleNe: 'माछा मार्ने (जालकरी)',
      descEn: 'Stewards of sustainable river fishing guided by seasonal water and ecological knowledge.',
      descNe: 'दिगो पारम्परिक जाल र नदी पर्यावरणको गहिरो ज्ञानमार्फत जीविकोपार्जन।',
      tab: 'cultures'
    },
    {
      id: 'role-gold-panners',
      titleEn: 'Gold Panners',
      titleNe: 'सुन चाल्ने (पनेरो)',
      descEn: 'Skilled artisans panning trace river gold along sandy banks using ancestral methods.',
      descNe: 'नदी किनारको बालुवाबाट परम्परागत प्रविधिद्वारा सुन छान्ने सीप र श्रम।',
      tab: 'history'
    },
    {
      id: 'role-bamboo-crafts',
      titleEn: 'Bamboo Crafts',
      titleNe: 'बाँसका हस्तकला',
      descEn: 'Weaving woven fishing traps, baskets, and practical household tools from local bamboo.',
      descNe: 'बाँसबाट माछा राख्ने ढडिया, नाङ्लो, डोको र घरायसी सामग्री निर्माण।',
      tab: 'dress'
    },
    {
      id: 'role-herb-collection',
      titleEn: 'Herb Collection',
      titleNe: 'जडीबुटी संकलन',
      descEn: 'Gathering wild medicinal plants and forest herbs rooted in generational healing wisdom.',
      descNe: 'वन तथा नदी तटीय क्षेत्रबाट परम्परागत औषधीय जडीबुटीको पहिचान र संकलन।',
      tab: 'cultures'
    }
  ],
  pillarsHeadingEn: 'Core Pillars of the Nepal Bote Samaj',
  pillarsHeadingNe: 'नेपाल बोटे समाजका चार मूल स्तम्भ',
  pillars: [
    {
      id: 'pillar-cultural-heritage',
      titleEn: 'Cultural Heritage',
      titleNe: 'सांस्कृतिक सम्पदा',
      descEn: 'Safeguarding rituals, ancestral music, traditional attire, and indigenous river identity.',
      descNe: 'जल पूजा, भाषा, परम्परागत पोशाक, गीत र नदी सभ्यताको संरक्षण र प्रवर्द्धन।',
      tab: 'cultures'
    },
    {
      id: 'pillar-youth-leadership',
      titleEn: 'Youth Leadership',
      titleNe: 'युवा नेतृत्व',
      descEn: 'Preparing the next generation through mentorship, chapters, and civic representation.',
      descNe: 'नयाँ पुस्तालाई शिक्षा, सीप विकास, डिजिटल पहुँच र नेतृत्व भूमिकामा अगाडि बढाउने।',
      tab: 'leaders'
    },
    {
      id: 'pillar-community-service',
      titleEn: 'Community Service',
      titleNe: 'सामुदायिक सेवा',
      descEn: 'Delivering mutual aid, disaster relief, scholarships, and grassroots welfare.',
      descNe: 'विपद् राहत, स्वास्थ्य शिविर, छात्रवृत्ति र पारस्परिक सामुदायिक सहयोग।',
      tab: 'donation'
    },
    {
      id: 'pillar-advocacy',
      titleEn: 'Advocacy',
      titleNe: 'अधिकार तथा पैरवी',
      descEn: 'Championing land rights, livelihood protections, and indigenous policy representation.',
      descNe: 'भूमिको अधिकार, परम्परागत पेशाको सुरक्षा र आदिवासी न्यायका लागि सामूहिक आवाज।',
      tab: 'about'
    }
  ],
  threatsHeadingEn: 'Existential Threats',
  threatsHeadingNe: 'अस्तित्वमाथिका प्रमुख खतराहरू',
  existentialThreats: [
    {
      id: 'threat-language-loss',
      titleEn: 'Language Loss',
      titleNe: 'भाषाको लोप',
      descEn: 'Intergenerational transmission of the critically endangered Bote language is rapidly declining.',
      descNe: 'अति लोपोन्मुख बोटे/तराही भाषा बोल्ने वक्ताहरू जेष्ठ नागरिकमा सीमित हुँदै गएको चुनौती।',
      actionLabelEn: 'Explore lexicon',
      actionLabelNe: 'भाषा शब्दकोश हेर्नुहोस्',
      tab: 'language'
    },
    {
      id: 'threat-landlessness',
      titleEn: 'Landlessness (Over 70% Without Land Titles)',
      titleNe: 'भूमिहीनता (७०% भन्दा बढी पुर्जाविहीन)',
      descEn: 'More than seventy percent of Bote households lack formal land titles, threatening long-term security.',
      descNe: '७० प्रतिशतभन्दा बढी बोटे परिवारहरूसँग स्थायी जग्गाधनी पुर्जा नहुँदा आवास र भविष्य असुरक्षित।',
      actionLabelEn: 'Support advocacy',
      actionLabelNe: 'पैरवीमा साथ दिनुहोस्',
      tab: 'join'
    },
    {
      id: 'threat-fishing-criminalization',
      titleEn: 'Criminalization of Traditional Fishing',
      titleNe: 'परम्परागत माछा मार्ने पेशाको अपराधीकरण',
      descEn: 'Restrictive conservation laws increasingly penalize customary small-scale river fishing livelihoods.',
      descNe: 'संरक्षित क्षेत्रका कडा नियम र प्रतिबन्धका कारण पुर्ख्यौली जीविकोपार्जन संकटमा।',
      actionLabelEn: 'See our mission',
      actionLabelNe: 'हाम्रो अभियान हेर्नुहोस्',
      tab: 'about'
    },
    {
      id: 'threat-education-access',
      titleEn: 'Lack of Access to Quality Education',
      titleNe: 'गुणस्तरीय शिक्षाको अभाव',
      descEn: 'Economic hardship and geographic marginalization limit equitable access to quality schooling.',
      descNe: 'आर्थिक अभाव, भौगोलिक दूरी र स्रोतको कमीले उच्च शिक्षामा सीमित पहुँच।',
      actionLabelEn: 'View scholarships',
      actionLabelNe: 'छात्रवृत्ति कार्यक्रम',
      tab: 'scholarships'
    }
  ]
};

function cleanStr(raw: unknown, fallback: string, maxLen: number): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : fallback;
}

function cleanTab(raw: unknown, fallback: TabType): TabType {
  if (typeof raw === 'string' && ALLOWED_STORY_TABS.has(raw as TabType)) {
    return raw as TabType;
  }
  return fallback;
}

export function sanitizeStoryOfTheBote(raw: unknown): StoryOfTheBoteData {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_STORY_OF_THE_BOTE;
  }
  const input = raw as Partial<StoryOfTheBoteData>;

  const stats =
    Array.isArray(input.stats) && input.stats.length > 0
      ? input.stats.slice(0, 6).map((item, idx) => {
          const def = DEFAULT_STORY_OF_THE_BOTE.stats[idx] || {
            valueEn: '',
            valueNe: '',
            labelEn: '',
            labelNe: '',
            highlight: false
          };
          return {
            valueEn: cleanStr(item?.valueEn, def.valueEn, 40),
            valueNe: cleanStr(item?.valueNe, def.valueNe, 50),
            labelEn: cleanStr(item?.labelEn, def.labelEn, 80),
            labelNe: cleanStr(item?.labelNe, def.labelNe, 100),
            highlight: typeof item?.highlight === 'boolean' ? item.highlight : def.highlight
          };
        })
      : DEFAULT_STORY_OF_THE_BOTE.stats;

  const traditionalRoles =
    Array.isArray(input.traditionalRoles) && input.traditionalRoles.length > 0
      ? input.traditionalRoles.slice(0, 12).map((item, idx) => {
          const def = DEFAULT_STORY_OF_THE_BOTE.traditionalRoles[idx];
          return {
            id: cleanStr(item?.id, def?.id || `role-${idx + 1}`, 60),
            titleEn: cleanStr(item?.titleEn, def?.titleEn || `Role ${idx + 1}`, 100),
            titleNe: cleanStr(item?.titleNe, def?.titleNe || '', 120),
            descEn: cleanStr(item?.descEn, def?.descEn || '', 400),
            descNe: cleanStr(item?.descNe, def?.descNe || '', 500),
            tab: cleanTab(item?.tab, def?.tab || 'history')
          };
        })
      : DEFAULT_STORY_OF_THE_BOTE.traditionalRoles;

  const pillars =
    Array.isArray(input.pillars) && input.pillars.length > 0
      ? input.pillars.slice(0, 8).map((item, idx) => {
          const def = DEFAULT_STORY_OF_THE_BOTE.pillars[idx];
          return {
            id: cleanStr(item?.id, def?.id || `pillar-${idx + 1}`, 60),
            titleEn: cleanStr(item?.titleEn, def?.titleEn || `Pillar ${idx + 1}`, 100),
            titleNe: cleanStr(item?.titleNe, def?.titleNe || '', 120),
            descEn: cleanStr(item?.descEn, def?.descEn || '', 400),
            descNe: cleanStr(item?.descNe, def?.descNe || '', 500),
            tab: cleanTab(item?.tab, def?.tab || 'about')
          };
        })
      : DEFAULT_STORY_OF_THE_BOTE.pillars;

  const existentialThreats =
    Array.isArray(input.existentialThreats) && input.existentialThreats.length > 0
      ? input.existentialThreats.slice(0, 10).map((item, idx) => {
          const def = DEFAULT_STORY_OF_THE_BOTE.existentialThreats[idx];
          return {
            id: cleanStr(item?.id, def?.id || `threat-${idx + 1}`, 60),
            titleEn: cleanStr(item?.titleEn, def?.titleEn || `Threat ${idx + 1}`, 140),
            titleNe: cleanStr(item?.titleNe, def?.titleNe || '', 180),
            descEn: cleanStr(item?.descEn, def?.descEn || '', 500),
            descNe: cleanStr(item?.descNe, def?.descNe || '', 600),
            actionLabelEn: cleanStr(item?.actionLabelEn, def?.actionLabelEn || 'Learn more', 60),
            actionLabelNe: cleanStr(item?.actionLabelNe, def?.actionLabelNe || 'थप हेर्नुहोस्', 80),
            tab: cleanTab(item?.tab, def?.tab || 'about')
          };
        })
      : DEFAULT_STORY_OF_THE_BOTE.existentialThreats;

  return {
    kickerEn: cleanStr(input.kickerEn, DEFAULT_STORY_OF_THE_BOTE.kickerEn, 100),
    kickerNe: cleanStr(input.kickerNe, DEFAULT_STORY_OF_THE_BOTE.kickerNe, 120),
    titleEn: cleanStr(input.titleEn, DEFAULT_STORY_OF_THE_BOTE.titleEn, 140),
    titleNe: cleanStr(input.titleNe, DEFAULT_STORY_OF_THE_BOTE.titleNe, 180),
    introductionEn: cleanStr(input.introductionEn, DEFAULT_STORY_OF_THE_BOTE.introductionEn, 1500),
    introductionNe: cleanStr(input.introductionNe, DEFAULT_STORY_OF_THE_BOTE.introductionNe, 1800),
    stats,
    traditionalRolesHeadingEn: cleanStr(
      input.traditionalRolesHeadingEn,
      DEFAULT_STORY_OF_THE_BOTE.traditionalRolesHeadingEn,
      120
    ),
    traditionalRolesHeadingNe: cleanStr(
      input.traditionalRolesHeadingNe,
      DEFAULT_STORY_OF_THE_BOTE.traditionalRolesHeadingNe,
      150
    ),
    traditionalRoles,
    pillarsHeadingEn: cleanStr(input.pillarsHeadingEn, DEFAULT_STORY_OF_THE_BOTE.pillarsHeadingEn, 140),
    pillarsHeadingNe: cleanStr(input.pillarsHeadingNe, DEFAULT_STORY_OF_THE_BOTE.pillarsHeadingNe, 160),
    pillars,
    threatsHeadingEn: cleanStr(input.threatsHeadingEn, DEFAULT_STORY_OF_THE_BOTE.threatsHeadingEn, 140),
    threatsHeadingNe: cleanStr(input.threatsHeadingNe, DEFAULT_STORY_OF_THE_BOTE.threatsHeadingNe, 160),
    existentialThreats,
    updatedAt: typeof input.updatedAt === 'string' ? input.updatedAt : undefined
  };
}

export function loadCachedStoryOfTheBote(): StoryOfTheBoteData {
  try {
    const raw = localStorage.getItem(STORY_OF_THE_BOTE_STORAGE_KEY);
    if (raw) {
      return sanitizeStoryOfTheBote(JSON.parse(raw));
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_STORY_OF_THE_BOTE;
}

export function cacheStoryOfTheBote(data: StoryOfTheBoteData): void {
  try {
    localStorage.setItem(STORY_OF_THE_BOTE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchStoryOfTheBote(): Promise<StoryOfTheBoteData> {
  const res = await fetch('/api/story-of-the-bote', {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store'
  });
  if (!res.ok) {
    throw new Error(`Failed to load Story of the Bote (HTTP ${res.status})`);
  }
  const payload = await res.json();
  const normalized = sanitizeStoryOfTheBote(payload?.story);
  cacheStoryOfTheBote(normalized);
  return normalized;
}

export class StorySaveError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function saveStoryOfTheBote(
  data: StoryOfTheBoteData,
  auth: { adminPasscode?: string; adminEmail?: string }
): Promise<StoryOfTheBoteData> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  const passcode = auth.adminPasscode?.trim();
  const email = auth.adminEmail?.trim();
  if (passcode) headers['x-admin-passcode'] = passcode;
  if (email) headers['x-admin-email'] = email;

  const res = await fetch('/api/admin/story-of-the-bote', {
    method: 'POST',
    headers,
    body: JSON.stringify({ story: data })
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.success) {
    const message =
      payload?.error ||
      (res.status === 401 || res.status === 403
        ? 'Admin passcode required to save changes.'
        : `Failed to save Story of the Bote (HTTP ${res.status}).`);
    throw new StorySaveError(message, res.status);
  }

  const normalized = sanitizeStoryOfTheBote(payload.story);
  cacheStoryOfTheBote(normalized);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STORY_OF_THE_BOTE_UPDATED_EVENT, { detail: normalized }));
  }
  return normalized;
}
