/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CommunityPost, TabType } from '../types';
import { isPostExpired } from '../services/communityRepository';

const SITE_BASE_URL = 'https://boteyouthcommunity.org.np';
const SCHEMA_SCRIPT_ID = 'bycn-dynamic-schema';

interface PageSeoMeta {
  title: string;
  description: string;
  path: string;
}

const PAGE_META_MAP: Record<TabType, PageSeoMeta> = {
  home: {
    title: 'Bote Youth Community Nepal — Heritage, Notices & Digital ID',
    description:
      'Official portal of Bote Youth Community Nepal (Karmaiya, Sarlahi). Live public notices, interactive heritage timeline, dynamic community metrics, and printable Digital ID cards.',
    path: '/'
  },
  notices: {
    title: 'Public Notices & Announcements | Bote Youth Community Nepal',
    description:
      'Searchable official public notices, urgent alerts, meetings, opportunities, and upcoming community events from Bote Youth Community Nepal.',
    path: '/#notices'
  },
  timeline: {
    title: 'Interactive Heritage Timeline | Bote Youth Community Nepal',
    description:
      'Explore key milestones, river heritage initiatives, single-log canoe traditions, and youth council achievements in an interactive timeline.',
    path: '/#timeline'
  },
  community: {
    title: 'Community Hub, Leadership & Heritage | Bote Youth Community Nepal',
    description:
      'Meet Bote community leaders, explore local chapters, river rituals, the Tarahi Bote dictionary, traditional dress, and youth scholarship programs.',
    path: '/#community'
  },
  'digital-id': {
    title: 'Digital ID Card Portal & Verification | Bote Youth Community Nepal',
    description:
      'Look up, verify, download (PNG/PDF), or print official ISO ID-1 Digital Member ID cards with scannable verification QR codes.',
    path: '/#digital-id'
  },
  about: {
    title: 'About & Central Office | Bote Youth Community Nepal',
    description:
      'Learn about the mission, Karmaiya Central Office details, and governance of Bote Youth Community Nepal.',
    path: '/#about'
  },
  history: {
    title: 'Bote History & River Origins | Bote Youth Community Nepal',
    description:
      'Documenting the history and ancestral river traditions of the indigenous Bote community along the Bagmati and Narayani basins.',
    path: '/#history'
  },
  cultures: {
    title: 'River Culture & Rituals | Bote Youth Community Nepal',
    description:
      'Sacred Jal Puja, Sansari Devi Puja, Maghe Sankranti traditions, and indigenous water rituals of the Bote people.',
    path: '/#cultures'
  },
  language: {
    title: 'Tarahi Bote Language Dictionary | Bote Youth Community Nepal',
    description:
      'Preserve and learn the endangered Tarahi Bote dialect with a searchable English, Nepali, and phonetic lexicon.',
    path: '/#language'
  },
  dress: {
    title: 'Traditional Dress & Silver Ornaments | Bote Youth Community Nepal',
    description:
      'Explore authentic Bote Gunya, Cholo, Hansuli, Bulaki, Kalli, and ceremonial attire.',
    path: '/#dress'
  },
  leaders: {
    title: 'Executive Council & Leaders | Bote Youth Community Nepal',
    description:
      'Directory of Bote Youth Community Nepal executive leadership, committee representatives, and elders.',
    path: '/#leaders'
  },
  empower: {
    title: 'Youth Programs & Empowerment | Bote Youth Community Nepal',
    description:
      'Education, leadership training, conservation, and livelihood empowerment programs for Bote youth.',
    path: '/#empower'
  },
  scholarships: {
    title: 'Scholarships & Grants | Bote Youth Community Nepal',
    description:
      'Active scholarship programs, eligibility criteria, and academic grants for Bote students across Nepal.',
    path: '/#scholarships'
  },
  join: {
    title: 'Register as a Member | Bote Youth Community Nepal',
    description:
      'Join Bote Youth Community Nepal to receive your verified membership record and Digital ID card.',
    path: '/#join'
  },
  follow: {
    title: 'Follow Community Updates | Bote Youth Community Nepal',
    description:
      'Stay updated with announcements, community polls, and heritage initiatives from Bote Youth Community Nepal.',
    path: '/#follow'
  },
  'themes-studio': {
    title: 'Theme Studio | Bote Youth Community Nepal',
    description: 'Customize visual heritage palettes for the Bote Youth Community portal.',
    path: '/#themes-studio'
  },
  admin: {
    title: 'Built-In CMS Admin Dashboard | Bote Youth Community Nepal',
    description:
      'Protected CMS dashboard for managing public notices, timeline milestones, members, events, hero content, and live metrics.',
    path: '/#admin'
  },
  donation: {
    title: 'Donate & Support | Bote Youth Community Nepal',
    description:
      'Support Bote student scholarships, Tarahi Bote language revival, river heritage conservation, and emergency relief in Nepal.',
    path: '/#donation'
  },
  gallery: {
    title: 'Photo & Media Gallery | Bote Youth Community Nepal',
    description:
      'Explore photos of Bagmati river heritage, canoe craftsmanship, sacred rituals, and Bote youth leadership.',
    path: '/#gallery'
  }
};

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string): void {
  if (typeof document === 'undefined') return;
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function updatePageSeo(params: {
  tab: TabType;
  language?: 'en' | 'ne';
  posts?: CommunityPost[];
  siteName?: string;
  contactPhone?: string;
  contactEmail?: string;
  logoUrl?: string;
  activeNotice?: CommunityPost | null;
}): void {
  if (typeof document === 'undefined') return;
  const meta = PAGE_META_MAP[params.tab] || PAGE_META_MAP.home;
  const isNe = params.language === 'ne';

  let seoOverride: {
    metaTitleEn?: string;
    metaTitleNe?: string;
    metaDescriptionEn?: string;
    metaDescriptionNe?: string;
    keywords?: string;
    canonicalUrl?: string;
    ogImage?: string;
    indexingEnabled?: boolean;
  } = {};
  try {
    const raw = localStorage.getItem('bycn_cms_seo_settings_v1');
    if (raw) seoOverride = JSON.parse(raw) || {};
  } catch {}

  const baseUrl = (seoOverride.canonicalUrl || SITE_BASE_URL).replace(/\/+$/, '');
  const canonicalUrl = `${baseUrl}${meta.path}`;
  const isHome = params.tab === 'home';

  const title = params.activeNotice
    ? `${params.activeNotice.title} | Bote Youth Community Nepal`
    : isHome && isNe && seoOverride.metaTitleNe
    ? seoOverride.metaTitleNe
    : isHome && seoOverride.metaTitleEn
    ? seoOverride.metaTitleEn
    : meta.title;

  const description =
    params.activeNotice?.summary ||
    params.activeNotice?.content?.slice(0, 155) ||
    (isHome && isNe && seoOverride.metaDescriptionNe
      ? seoOverride.metaDescriptionNe
      : isHome && seoOverride.metaDescriptionEn
      ? seoOverride.metaDescriptionEn
      : meta.description);

  document.title = title;
  upsertMetaTag('name', 'description', description);
  if (seoOverride.keywords) {
    upsertMetaTag('name', 'keywords', seoOverride.keywords);
  }
  upsertMetaTag(
    'name',
    'robots',
    seoOverride.indexingEnabled === false ? 'noindex, nofollow' : 'index, follow'
  );
  upsertMetaTag('property', 'og:title', title);
  upsertMetaTag('property', 'og:description', description);
  upsertMetaTag('property', 'og:url', canonicalUrl);
  upsertMetaTag('property', 'og:type', params.activeNotice ? 'article' : 'website');
  if (seoOverride.ogImage) {
    const ogAbs = seoOverride.ogImage.startsWith('http')
      ? seoOverride.ogImage
      : `${baseUrl}${seoOverride.ogImage.startsWith('/') ? '' : '/'}${seoOverride.ogImage}`;
    upsertMetaTag('property', 'og:image', ogAbs);
    upsertMetaTag('property', 'og:image:secure_url', ogAbs);
    upsertMetaTag('name', 'twitter:image', ogAbs);
  }
  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', title);
  upsertMetaTag('name', 'twitter:description', description);
  upsertCanonical(canonicalUrl);

  const logoAbs =
    params.logoUrl && params.logoUrl.startsWith('http')
      ? params.logoUrl
      : `${SITE_BASE_URL}${params.logoUrl || '/uploads/header_logo_1789693984575_mmutt.png'}`;

  const orgSchema = {
    '@type': 'Organization',
    name: params.siteName || 'Bote Youth Community Nepal',
    url: SITE_BASE_URL,
    logo: logoAbs,
    email: params.contactEmail || 'boteyouthcommunitynepal@gmail.com',
    telephone: params.contactPhone || '+977-9800000001',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Karmaiya, Ward 11, Bagmati Municipality',
      addressLocality: 'Sarlahi',
      addressRegion: 'Madhesh Province',
      addressCountry: 'NP'
    }
  };

  const publishedPosts = (params.posts || []).filter((p) => p.isPublished && !isPostExpired(p));
  const eventNodes = publishedPosts
    .filter((p) => p.type === 'event')
    .slice(0, 6)
    .map((ev) => ({
      '@type': 'Event',
      name: ev.title,
      description: ev.summary || ev.content?.slice(0, 180) || ev.title,
      startDate: ev.eventStartDate || ev.eventDate || ev.publishedDate || ev.createdAt,
      endDate: ev.eventEndDate || ev.validUntil || ev.eventStartDate || ev.createdAt,
      eventStatus: 'https://schema.org/EventScheduled',
      location: {
        '@type': 'Place',
        name: ev.eventVenue || 'Karmaiya, Sarlahi, Nepal',
        address: 'Karmaiya, Sarlahi, Nepal'
      },
      organizer: {
        '@type': 'Organization',
        name: ev.eventOrganizer || 'Bote Youth Community Nepal',
        url: SITE_BASE_URL
      }
    }));

  const articleNodes = publishedPosts
    .filter((p) => p.type !== 'event')
    .slice(0, 8)
    .map((notice) => ({
      '@type': 'NewsArticle',
      headline: notice.title,
      description: notice.summary || notice.content?.slice(0, 180) || notice.title,
      datePublished: notice.publishedDate || notice.date || notice.createdAt,
      dateModified: notice.updatedAt || notice.createdAt,
      author: {
        '@type': 'Organization',
        name: notice.authorName || notice.author || 'Bote Youth Community Nepal'
      },
      publisher: orgSchema
    }));

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [orgSchema, ...eventNodes, ...articleNodes]
  };

  let scriptEl = document.getElementById(SCHEMA_SCRIPT_ID) as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = SCHEMA_SCRIPT_ID;
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(graph);
}
