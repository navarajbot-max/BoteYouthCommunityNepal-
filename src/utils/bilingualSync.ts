/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LeaderProfile, NavigationMenuItem } from '../types';

const DEVANAGARI_RE = /[\u0900-\u097F]/;

/**
 * Curated Nepali -> English dictionary for UI labels, executive designations,
 * committees, locations, notices, heritage terms, and common admin updates.
 * Ordered longest-first at runtime so compound titles match before single words.
 */
export const NE_TO_EN_PHRASES: [string, string][] = [
  // Official Brand, Committees & Locations
  ['नेपाल बोटे युवा समुदाय', 'Bote Youth Community Nepal'],
  ['बोटे युवा समुदाय नेपाल', 'Bote Youth Community Nepal'],
  ['बोटे युवा समुदाय', 'Bote Youth Community'],
  ['कर्मैया, सर्लाही जिल्ला, नेपाल', 'Karmaiya, Sarlahi District, Nepal'],
  ['कर्मैया, सर्लाही जिल्ला', 'Karmaiya, Sarlahi District'],
  ['कर्मैया, सर्लाही', 'Karmaiya, Sarlahi'],
  ['बागमती नगरपालिका', 'Bagmati Municipality'],
  ['मधेश प्रदेश', 'Madhesh Province'],
  ['सर्लाही जिल्ला', 'Sarlahi District'],
  ['सर्लाही', 'Sarlahi'],
  ['कर्मैया', 'Karmaiya'],
  ['बागमती नदी', 'Bagmati River'],
  ['नारायणी नदी', 'Narayani River'],
  ['बागमती', 'Bagmati'],
  ['नारायणी', 'Narayani'],
  ['तराही बोटे', 'Tarahi Bote'],
  ['बोटे समुदाय', 'Bote Community'],
  ['बोटे जाति', 'Bote Community'],
  ['बोटे युवाहरू', 'Bote Youth'],
  ['बोटे युवा', 'Bote Youth'],
  ['नेपाल', 'Nepal'],
  ['वडा नं.', 'Ward No.'],
  ['वडा नम्बर', 'Ward No.'],
  ['वडा', 'Ward'],

  // Designations, Roles & Committee Titles
  ['युवा नेतृत्व अध्यक्ष', 'Youth Leader Chairman'],
  ['युवा नेतृत्व मण्डल', 'Youth Leadership Council'],
  ['युवा नेतृत्व समिति', 'Youth Leadership Committee'],
  ['युवा नेतृत्व', 'Youth Leadership'],
  ['समुदाय नेतृत्व मण्डल', 'Community Leadership Council'],
  ['समुदाय नेतृत्व', 'Community Leadership'],
  ['केन्द्रीय कार्य समिति', 'Central Committee'],
  ['केन्द्रीय समुदाय परिषद्', 'Central Community Council'],
  ['केन्द्रीय समिति', 'Central Committee'],
  ['सल्लाहकार समिति', 'Advisory Board'],
  ['केन्द्रीय कोषाध्यक्ष तथा महिला सहकारी संयोजक', 'Central Treasurer & Women Cooperative Liaison'],
  ['केन्द्रीय कोषाध्यक्ष', 'Central Treasurer'],
  ['महासचिव तथा तराही भाषा अभिलेखीकरण अधिकृत', 'General Secretary & Tarahi Documentation Officer'],
  ['तराही भाषा अभिलेखीकरण अधिकृत', 'Tarahi Documentation Officer'],
  ['अभिलेखीकरण अधिकृत', 'Documentation Officer'],
  ['युवा उपाध्यक्ष तथा नदी गस्ती प्रमुख', 'Youth Vice President & River Patrol Chief'],
  ['नदी गस्ती प्रमुख', 'River Patrol Chief'],
  ['महिला सहकारी संयोजक', 'Women Cooperative Liaison'],
  ['महिला परिचालन संयोजक', 'Women Mobilizer'],
  ['वरिष्ठ डुङ्गा विज्ञ जेष्ठ सदस्य', 'Senior Canoe Elder'],
  ['सांस्कृतिक सल्लाहकार', 'Cultural Advisor'],
  ['समुदाय सह-सचिव', 'Community Undersecretary'],
  ['समुदाय उपाध्यक्ष', 'Community Vice President'],
  ['समुदाय अध्यक्ष', 'Community Chairman'],
  ['समुदाय सचिव', 'Community Secretary'],
  ['समुदाय कोषाध्यक्ष', 'Community Treasurer'],
  ['समुदाय सदस्य', 'Community Member'],
  ['युवा उपाध्यक्ष', 'Youth Vice President'],
  ['युवा अध्यक्ष', 'Youth Leader Chairman'],
  ['युवा महासचिव', 'Youth General Secretary'],
  ['युवा सचिव', 'Youth Secretary'],
  ['युवा सह-सचिव', 'Youth Undersecretary'],
  ['युवा कोषाध्यक्ष', 'Youth Treasurer'],
  ['युवा सदस्य', 'Youth Member'],
  ['कार्यकारी सदस्य', 'Executive Member'],
  ['शिक्षा संयोजक', 'Education Coordinator'],
  ['संस्कृति संयोजक', 'Culture Coordinator'],
  ['सह-सचिव', 'Undersecretary'],
  ['महासचिव', 'General Secretary'],
  ['उपाध्यक्ष', 'Vice President'],
  ['कोषाध्यक्ष', 'Treasurer'],
  ['अध्यक्ष', 'Chairman'],
  ['उद्घोषक', 'Spokesperson'],
  ['प्रवक्ता', 'Spokesperson'],
  ['सल्लाहकार', 'Advisor'],
  ['संयोजक', 'Coordinator'],
  ['सचिव', 'Secretary'],
  ['सदस्य', 'Member'],

  // Leader Bio Common Phrases
  ['बोटे युवा समुदाय नेपालका अध्यक्ष।', 'Chairman of Bote Youth Community Nepal.'],
  ['सर्लाहीको कर्मैयामा भाषा संरक्षण र नदी अधिकार अभियानको नेतृत्व।', 'Leading language preservation and river rights campaigns in Karmaiya, Sarlahi.'],
  ['खेलकुद, परम्परागत डुङ्गा दौड प्रतियोगिता तथा क्षमता विकास संयोजन।', 'Coordinating youth sports, traditional canoe racing tournaments, and capacity building.'],
  ['बागमती नदी संरक्षण, परम्परागत डुङ्गा दौड प्रतियोगिता तथा युवा क्षमता विकास संयोजन।', 'Coordinating Bagmati River conservation, traditional canoe racing tournaments, and youth capacity building.'],
  ['संस्थागत अभिलेख, तराही भाषा संरक्षण र छात्रवृत्ति आवेदन व्यवस्थापन।', 'Managing executive documentation, Tarahi language preservation, and scholarship applications.'],
  ['संस्थागत अभिलेखीकरण र छात्रवृत्ति आवेदन व्यवस्थापन।', 'Managing official executive documentation and scholarship applications.'],
  ['केन्द्रीय कोष व्यवस्थापन, महिला बचत परिचालन, छात्रवृत्ति वितरण तथा सहकारी समन्वय।', 'Managing the central treasury, women savings mobilization, scholarship disbursements, and cooperative coordination.'],
  ['शनिवार सरसफाई तथा बागमती नदी जैविक अनुगमन प्रमुख।', 'Leading Saturday cleanup drives and Bagmati River ecological monitoring.'],
  ['परम्परागत प्रथागत कानुन, एक-ढुङ्गे डुङ्गा निर्माण शिल्पी एवं संस्कार संरक्षक।', 'Custodian of customary laws, traditional single-log canoe carving, and river rites.'],
  ['महिला सशक्तिकरण, चोया हस्तकला तथा महिला बचत समूहको नेतृत्व।', 'Leading women empowerment, grass-weaving handicrafts, and women savings groups.'],
  ['भूमिसम्बन्धी अधिकार, सरकारी पत्राचार तथा प्रशासनिक समन्वय।', 'Managing land entitlement advocacy, government correspondence, and administrative coordination.'],
  ['स्वास्थ्य, बालविकास तथा विद्यालय भर्ना अभियान सहजीकरण।', 'Facilitating healthcare access, early childhood welfare, and school enrollment drives.'],
  ['आर्थिक पारदर्शिता, छात्रवृत्ति कोष तथा लेखा व्यवस्थापन।', 'Maintaining financial transparency, scholarship funds, and accounting ledgers.'],
  ['वरिष्ठ माझी एवं परम्परागत जाल बुनाई तथा जल सुरक्षा प्रशिक्षक।', 'Senior fisherman and instructor in traditional net weaving and river water safety.'],
  ['समुदाय', 'Community'],
  ['परम्परागत', 'Traditional'],
  ['एक-ढुङ्गे डुङ्गा', 'Single-log canoe'],
  ['एक-ढुङ्गे नाउ', 'Single-log canoe'],
  ['डुङ्गा दौड', 'Boat Racing'],
  ['डुङ्गा', 'Canoe'],
  ['भाषा संरक्षण', 'Language preservation'],
  ['नदी अधिकार', 'River rights'],
  ['नदी संरक्षण', 'River conservation'],
  ['छात्रवृत्ति कोष', 'Scholarship Fund'],
  ['छात्रवृत्ति', 'Scholarships'],
  ['महिला सशक्तिकरण', 'Women empowerment'],
  ['युवा सशक्तीकरण', 'Youth empowerment'],
  ['जल पूजा', 'Jal Puja'],
  ['संसारी देवी पूजा', 'Sansari Devi Puja'],
  ['माघे सङ्क्रान्ति', 'Maghe Sankranti'],
  ['वर्ष कार्यकाल', 'Year Term'],
  ['वर्षे कार्यकाल', 'Year Term'],
  ['कार्यकाल', 'Term'],
  ['पदावधि', 'Term'],

  // Navigation, UI Labels & Actions
  ['गृहपृष्ठ', 'Home'],
  ['बोटे कथा', 'Bote Story'],
  ['संस्कृति र पोशाक', 'Culture & Dress'],
  ['सांस्कृतिक पोशाक र गहना', 'Culture Dress & Silver Ornaments'],
  ['सांस्कृतिक पोशाक', 'Culture Dress'],
  ['संस्कृति तथा जल पूजा', 'Cultures & River Rituals'],
  ['संस्कृति तथा परम्परा', 'Cultures & Traditions'],
  ['संस्कृति', 'Cultures'],
  ['सूचना तथा कागजात', 'Notices & Files'],
  ['सार्वजनिक सूचनाहरू', 'Public Notices'],
  ['सार्वजनिक सूचना', 'Public Notice'],
  ['आधिकारिक सूचना', 'Official Notice'],
  ['सूचनाहरू', 'Notices'],
  ['सूचना', 'Notice'],
  ['सहयोग / दान', 'Donation'],
  ['सहयोग', 'Support'],
  ['दान', 'Donation'],
  ['डिजिटल परिचयपत्र', 'Digital ID'],
  ['डिजिटल कार्ड', 'Digital ID'],
  ['परिचयपत्र वितरण', 'ID Issuance'],
  ['परिचयपत्र', 'ID Card'],
  ['सदस्यता दर्ता', 'Membership Registration'],
  ['सदस्यता फारम', 'Joining Form'],
  ['सदस्य बन्नुहोस्', 'Join Us'],
  ['सदस्यता', 'Membership'],
  ['फलो गर्नुहोस्', 'Follow Us'],
  ['व्यवस्थापक प्यानल', 'Admin Panel'],
  ['व्यवस्थापक', 'Admin'],
  ['प्रशासन प्यानल', 'Admin Panel'],
  ['प्रशासन', 'Admin'],
  ['समयरेखा', 'Timeline'],
  ['इतिहास', 'History'],
  ['नेतृत्व', 'Leaders'],
  ['कार्यक्रमहरू', 'Programs'],
  ['कार्यक्रम', 'Program'],
  ['सशक्तीकरण', 'Empowerment'],
  ['हाम्रो बारेमा', 'About Us'],
  ['तराही बोटे भाषा', 'Bote Language (Tarahi)'],
  ['भाषा', 'Language'],
  ['परम्परा', 'Traditions'],
  ['सम्पदा', 'Heritage'],
  ['थिम स्टुडियो', 'Theme Studio'],
  ['केन्द्रीय कार्यालय सार्वजनिक सूचना (सदस्यता दर्ता तथा छात्रवृत्ति)', 'Central Office Public Notice (Membership Registration & Scholarships)'],
  ['केन्द्रीय कार्यालय सार्वजनिक सूचना', 'Central Office Public Notice'],
  ['केन्द्रीय कार्यालय', 'Central Office'],
  ['सार्वजनिक सूचना पाटी', 'Public Notice Board'],
  ['दर्ता नं.', 'Reg. No.'],
  ['आवद्धता नं.', 'Affiliation No.'],
  ['आइतबार – शुक्रबार: बिहान १०:०० – बेलुका ५:००', 'Sun – Fri: 10:00 AM – 5:00 PM'],
  ['आइतबार', 'Sunday'],
  ['शुक्रबार', 'Friday'],
  ['शनिबार', 'Saturday'],
  ['बिहान', 'AM'],
  ['बेलुका', 'PM'],
  ['सक्रिय', 'Active'],
  ['म्याद सकिएको', 'Expired'],
  ['पहिले नै', 'Already'],
  ['आवेदन फाराम उपलब्ध छ', 'application forms are available'],
  ['सबै युवा सदस्यहरू कार्यालय समयमा सम्पर्क गर्न सक्नुहुनेछ।', 'All youth members may contact during office hours.'],
  ['केन्द्रीय कार्यालय कर्मैयामा नयाँ सदस्यता दर्ता, परिचयपत्र वितरण तथा छात्रवृत्ति आवेदन फाराम उपलब्ध छ।', 'New membership registration, ID card issuance, and scholarship application forms are available at the Karmaiya Central Office.'],
  ['बोटे युवा समुदाय नेपालमा नयाँ आबद्ध सदस्यहरूको नामावली तथा स्वागत', 'New Member Roster & Welcome — Bote Youth Community Nepal'],
  ['प्रमुख विशेषताहरू', 'Key Highlights'],
  ['मुख्य सेवा', 'Portal'],
  ['सम्पदा र समुदाय', 'Community'],
  ['सामाजिक सञ्जाल', 'Follow Us'],
  ['दर्ता भएका सदस्य', 'Registered Members'],
  ['कार्यसमिति नेतृत्व', 'Executive Leaders'],
  ['स्थानीय शाखाहरू', 'Active Chapters'],
  ['बोटे जनसंख्या', 'Bote Population'],
  ['परिषद वडाहरू', 'Council Wards'],
  ['आदिवासी पहिचान', 'Indigenous Pride'],
  ['छात्रवृत्ति आवेदन', 'Scholarship Application'],
  ['सूचना: ', 'Notice: '],
  ['तथा', 'and'],
  ['र', 'and'],
  ['एवं', 'and'],
  ['मा', 'in'],
  ['को', 'of'],
  ['का', 'of'],
  ['की', 'of']
];

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9'
};

const ENGLISH_DIGITS: Record<string, string> = {
  '0': '०',
  '1': '१',
  '2': '२',
  '3': '३',
  '4': '४',
  '5': '५',
  '6': '६',
  '7': '७',
  '8': '८',
  '9': '९'
};

// Pre-sorted longest-first cache
const SORTED_NE_TO_EN = [...NE_TO_EN_PHRASES].sort((a, b) => b[0].length - a[0].length);

// Designation lookup for extracting updated Nepali titles from nameNepali or bioNepali
const DESIGNATION_EXTRACTION_RULES: { ne: string; en: string }[] = [
  { ne: 'युवा नेतृत्व अध्यक्ष', en: 'Youth Leader Chairman' },
  { ne: 'युवा उपाध्यक्ष', en: 'Youth Vice President' },
  { ne: 'युवा महासचिव', en: 'Youth General Secretary' },
  { ne: 'युवा सह-सचिव', en: 'Youth Undersecretary' },
  { ne: 'युवा सचिव', en: 'Youth Secretary' },
  { ne: 'युवा कोषाध्यक्ष', en: 'Youth Treasurer' },
  { ne: 'युवा सदस्य', en: 'Youth Member' },
  { ne: 'समुदाय अध्यक्ष', en: 'Community Chairman' },
  { ne: 'समुदाय उपाध्यक्ष', en: 'Community Vice President' },
  { ne: 'समुदाय सह-सचिव', en: 'Community Undersecretary' },
  { ne: 'समुदाय सचिव', en: 'Community Secretary' },
  { ne: 'समुदाय कोषाध्यक्ष', en: 'Community Treasurer' },
  { ne: 'समुदाय सदस्य', en: 'Community Member' },
  { ne: 'महासचिव', en: 'General Secretary' },
  { ne: 'सह-सचिव', en: 'Undersecretary' },
  { ne: 'उपाध्यक्ष', en: 'Vice President' },
  { ne: 'कोषाध्यक्ष', en: 'Treasurer' },
  { ne: 'अध्यक्ष', en: 'Chairman' },
  { ne: 'सचिव', en: 'Secretary' },
  { ne: 'संयोजक', en: 'Coordinator' },
  { ne: 'सल्लाहकार', en: 'Advisor' },
  { ne: 'प्रवक्ता', en: 'Spokesperson' },
  { ne: 'कार्यकारी सदस्य', en: 'Executive Member' },
  { ne: 'सदस्य', en: 'Member' }
];

export function containsDevanagari(text?: string | null): boolean {
  return typeof text === 'string' && DEVANAGARI_RE.test(text);
}

export function devanagariDigitsToLatin(text: string): string {
  return text.replace(/[०-९]/g, (d) => DEVANAGARI_DIGITS[d] || d);
}

export function latinDigitsToDevanagari(text: string): string {
  return text.replace(/[0-9]/g, (d) => ENGLISH_DIGITS[d] || d);
}

/**
 * Strips parenthetical Nepali annotations from mixed strings like
 * "Bagmati Municipality (बागमती नगरपालिका)" -> "Bagmati Municipality"
 */
export function stripParentheticalNepali(text: string): string {
  return text
    .replace(/\s*\([^)]*[\u0900-\u097F][^)]*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Extracts parenthetical Nepali annotations when rendering Nepali mode,
 * e.g. "Bagmati Municipality (बागमती नगरपालिका)" -> "बागमती नगरपालिका"
 */
export function extractParentheticalNepali(text: string): string | null {
  const match = text.match(/\(([^)]*[\u0900-\u097F][^)]*)\)/);
  return match ? match[1].trim() : null;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Translates Nepali phrases, UI labels, designations, descriptions, and digits into clean English.
 * Leaves already-English proper nouns, emails, phones, and URLs untouched.
 */
export function translateNepaliToEnglish(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (!containsDevanagari(trimmed)) return trimmed;

  // If mixed string like "Karmaiya (कर्मैया)", cleanly drop the Nepali parenthetical first
  const stripped = stripParentheticalNepali(trimmed);
  if (stripped && !containsDevanagari(stripped)) {
    return stripped;
  }

  let text = trimmed;

  // Exact match fast path
  const exact = SORTED_NE_TO_EN.find(([ne]) => ne === trimmed);
  if (exact) return exact[1];

  // Replace longest Nepali phrases first; protect single-char/short postpositions
  // so they only replace standalone whitespace-bounded tokens.
  for (const [ne, en] of SORTED_NE_TO_EN) {
    if (!text.includes(ne)) continue;
    if (ne.length <= 2) {
      const re = new RegExp(`(^|[\\s,.;:()—–-])${escapeRegExp(ne)}($|[\\s,.;:()—–-])`, 'g');
      text = text.replace(re, `$1${en}$2`);
    } else {
      text = text.split(ne).join(en);
    }
  }

  // Convert remaining Devanagari digits and danda punctuation
  text = devanagariDigitsToLatin(text)
    .replace(/।/g, '.')
    .replace(/\s+\./g, '.')
    .replace(/\s{2,}/g, ' ')
    .replace(/\(\s*\)/g, '')
    .trim();

  return text;
}

/**
 * Resolves the cleanest bilingual display text for the active language.
 * - In English mode: strips mixed Nepali parentheticals and translates any Nepali-only text
 *   so updated Nepali labels/designations/descriptions always reflect cleanly in English.
 * - In Nepali mode: prefers explicit Nepali text (or extracts parenthetical Nepali).
 */
export function formatBilingualText(
  enText: string | undefined | null,
  lang: 'en' | 'ne',
  neText?: string | undefined | null
): string {
  const enClean = (enText || '').trim();
  const neClean = (neText || '').trim();

  if (lang === 'ne') {
    if (neClean) return neClean;
    const paren = extractParentheticalNepali(enClean);
    if (paren) return paren;
    return enClean;
  }

  // English mode
  if (enClean && !containsDevanagari(enClean)) {
    return enClean;
  }
  if (enClean && containsDevanagari(enClean)) {
    return translateNepaliToEnglish(enClean);
  }
  if (neClean) {
    return translateNepaliToEnglish(neClean);
  }
  return '';
}

/**
 * Extracts an explicit Nepali designation from leader.roleNepali, leader.nameNepali (e.g. "(उपाध्यक्ष)"),
 * or the opening clause of leader.bioNepali (e.g. "महासचिव: पूजा बोटे — ...").
 */
export function extractNepaliDesignation(leader: Partial<LeaderProfile>): string | null {
  if (leader.roleNepali && leader.roleNepali.trim()) {
    return leader.roleNepali.trim();
  }

  if (leader.nameNepali) {
    const parenMatch = leader.nameNepali.match(/\(([^)]*[\u0900-\u097F][^)]*)\)/);
    if (parenMatch && parenMatch[1].trim()) {
      const candidate = parenMatch[1].trim();
      if (DESIGNATION_EXTRACTION_RULES.some((r) => candidate.includes(r.ne))) {
        return candidate;
      }
    }
  }

  if (leader.bioNepali) {
    const colonHead = leader.bioNepali.split(':')[0]?.trim();
    if (colonHead && colonHead.length <= 45) {
      if (DESIGNATION_EXTRACTION_RULES.some((r) => colonHead.includes(r.ne))) {
        return colonHead;
      }
    }
    const sentenceHead = leader.bioNepali.split(/[।.]/)[0]?.trim();
    if (sentenceHead && sentenceHead.length <= 45) {
      if (DESIGNATION_EXTRACTION_RULES.some((r) => sentenceHead === r.ne || sentenceHead.endsWith(r.ne))) {
        return sentenceHead;
      }
    }
  }

  return null;
}

/**
 * Localizes a leader's designation/role and ensures English reflects any Nepali designation update.
 */
export function localizeLeaderRole(
  leader: Pick<LeaderProfile, 'role' | 'roleNepali' | 'nameNepali' | 'bioNepali' | 'category'>,
  lang: 'en' | 'ne',
  enTranslator?: (s: string) => string
): string {
  const extractedNe = extractNepaliDesignation(leader);

  if (lang === 'ne') {
    if (leader.roleNepali && leader.roleNepali.trim()) return leader.roleNepali.trim();
    if (extractedNe) return extractedNe;
    if (enTranslator && leader.role) return enTranslator(leader.role);
    return leader.category === 'youth' ? 'युवा नेतृत्व' : 'समुदाय नेतृत्व';
  }

  // English mode: if the role field itself was saved in Nepali, translate it immediately
  const rawRole = (leader.role || '').trim();
  if (rawRole && containsDevanagari(rawRole)) {
    return translateNepaliToEnglish(rawRole);
  }

  // If Nepali designation explicitly indicates a higher/updated title like General Secretary (महासचिव)
  // while English role still says Youth Secretary, reflect the Nepali designation automatically.
  if (extractedNe) {
    const translatedNeRole = translateNepaliToEnglish(extractedNe);
    if (
      extractedNe.includes('महासचिव') &&
      rawRole &&
      !/general\s+sec/i.test(rawRole)
    ) {
      return translatedNeRole || (leader.category === 'youth' ? 'Youth General Secretary' : 'General Secretary');
    }
    if (!rawRole) return translatedNeRole;
  }

  return rawRole || (leader.category === 'youth' ? 'Youth Leader' : 'Community Leader');
}

export function localizeLeaderBadge(
  leader: Pick<LeaderProfile, 'badge' | 'badgeNepali' | 'category'>,
  lang: 'en' | 'ne',
  enTranslator?: (s: string) => string
): string {
  if (lang === 'ne') {
    if (leader.badgeNepali && leader.badgeNepali.trim()) return leader.badgeNepali.trim();
    if (leader.badge && enTranslator) return enTranslator(leader.badge);
    return leader.category === 'youth' ? 'युवा नेतृत्व' : 'केन्द्रीय कार्य समिति';
  }
  const raw = (leader.badge || '').trim();
  if (raw && containsDevanagari(raw)) return translateNepaliToEnglish(raw);
  if (!raw && leader.badgeNepali) return translateNepaliToEnglish(leader.badgeNepali);
  return raw || (leader.category === 'youth' ? 'Youth Leadership' : 'Central Committee');
}

export function localizeLeaderTerm(
  term: string | undefined,
  lang: 'en' | 'ne'
): string {
  const raw = (term || '').trim();
  if (!raw) return '';
  if (lang === 'en') {
    return containsDevanagari(raw) ? translateNepaliToEnglish(raw) : raw;
  }
  return latinDigitsToDevanagari(
    raw
      .replace(/3-Year Term/gi, '३ वर्षे कार्यकाल')
      .replace(/Standing Term/gi, 'स्थायी कार्यकाल')
      .replace(/Elected Elder Council/gi, 'निर्वाचित जेष्ठ परिषद्')
      .replace(/Term/gi, 'कार्यकाल')
  );
}

/**
 * Ensures a LeaderProfile stays bilingually consistent when saved or updated.
 * If Nepali role/badge/bio/name is edited without updating English, English is auto-updated.
 */
export function syncLeaderBilingual<T extends Partial<LeaderProfile>>(
  leader: T,
  changedSource: 'en' | 'ne' | 'auto' = 'auto',
  enTranslator?: (s: string) => string
): T {
  const next: any = { ...leader };

  // Role sync
  if (changedSource === 'ne' && typeof next.roleNepali === 'string' && next.roleNepali.trim()) {
    next.role = translateNepaliToEnglish(next.roleNepali);
  } else if (changedSource === 'en' && typeof next.role === 'string' && next.role.trim() && enTranslator) {
    next.roleNepali = enTranslator(next.role);
  } else if (typeof next.role === 'string' && containsDevanagari(next.role)) {
    if (!next.roleNepali) next.roleNepali = next.role.trim();
    next.role = translateNepaliToEnglish(next.role);
  } else if (next.roleNepali && (!next.role || !String(next.role).trim())) {
    next.role = translateNepaliToEnglish(next.roleNepali);
  } else if (typeof next.bioNepali === 'string' && next.bioNepali.includes('महासचिव') && next.role && !/general\s+sec/i.test(next.role)) {
    next.role = next.category === 'youth'
      ? 'Youth General Secretary'
      : 'General Secretary';
  }

  // Badge sync
  if (changedSource === 'ne' && typeof next.badgeNepali === 'string' && next.badgeNepali.trim()) {
    next.badge = translateNepaliToEnglish(next.badgeNepali);
  } else if (typeof next.badge === 'string' && containsDevanagari(next.badge)) {
    if (!next.badgeNepali) next.badgeNepali = next.badge.trim();
    next.badge = translateNepaliToEnglish(next.badge);
  }

  // Bio sync
  if (changedSource === 'ne' && typeof next.bioNepali === 'string' && next.bioNepali.trim()) {
    const translated = translateNepaliToEnglish(next.bioNepali);
    if (translated && !containsDevanagari(translated)) {
      next.bio = translated;
    } else if (!next.bio || !String(next.bio).trim()) {
      next.bio = translated;
    }
  } else if (typeof next.bio === 'string' && containsDevanagari(next.bio)) {
    if (!next.bioNepali) next.bioNepali = next.bio.trim();
    next.bio = translateNepaliToEnglish(next.bio);
  } else if (next.bioNepali && (!next.bio || !String(next.bio).trim())) {
    next.bio = translateNepaliToEnglish(next.bioNepali);
  }

  // Name sync (keep clean English if English is blank or Devanagari)
  if (typeof next.name === 'string' && containsDevanagari(next.name)) {
    if (!next.nameNepali) next.nameNepali = next.name.trim();
    next.name = translateNepaliToEnglish(next.name);
  }

  return next as T;
}

/**
 * Ensures NavigationMenuItem updates in Nepali reflect in English cleanly.
 */
export function syncNavMenuItemBilingual(
  item: NavigationMenuItem,
  changedField?: 'labelEn' | 'labelNe',
  enTranslator?: (s: string) => string
): NavigationMenuItem {
  const next = { ...item };
  if (changedField === 'labelNe' && next.labelNe.trim()) {
    const translated = translateNepaliToEnglish(next.labelNe);
    if (translated && !containsDevanagari(translated)) {
      next.labelEn = translated.slice(0, 40);
    }
  } else if (changedField === 'labelEn' && next.labelEn.trim() && enTranslator) {
    const translatedNe = enTranslator(next.labelEn);
    if (translatedNe && translatedNe !== next.labelEn) {
      next.labelNe = translatedNe.slice(0, 50);
    }
  } else if (containsDevanagari(next.labelEn)) {
    next.labelEn = translateNepaliToEnglish(next.labelEn).slice(0, 40);
  }
  return next;
}
