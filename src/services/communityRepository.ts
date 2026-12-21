/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ChapterRecord,
  CmsDraftPayload,
  CommunityPost,
  CommunityRoleAssignment,
  CustomMetricCounter,
  HeroContentConfig,
  LiveTickerAlert,
  MetricsVisibilityConfig,
  NoticeCategory,
  RegisteredMember,
  SeoSettingsConfig,
  SmsBroadcastRecord,
  TimelineEvent,
  UserRoleType
} from '../types';
import { saveSiteSettingsToFirebase } from './firebase';

const STORAGE_KEYS = {
  heroConfig: 'bycn_cms_hero_config_v1',
  metricsConfig: 'bycn_cms_metrics_config_v1',
  chapters: 'bycn_cms_chapters_v1',
  timelineOrder: 'bycn_cms_timeline_order_v1',
  seoSettings: 'bycn_cms_seo_settings_v1',
  smsHistory: 'bycn_cms_sms_history_v1',
  liveAlerts: 'bycn_cms_live_alerts_v1',
  roleAssignments: 'bycn_cms_role_assignments_v1',
  cmsDraft: 'bycn_cms_draft_payload_v1'
} as const;

export const DEFAULT_HERO_CONFIG: HeroContentConfig = {
  title: 'Bote Youth Community Nepal',
  titleNepali: 'नेपाल बोटे युवा समुदाय',
  slogan: 'Preserving Heritage • Empowering the Future',
  sloganNepali: 'हाम्रो पहिचान, हाम्रो अभियान; संस्कृति बचाउने बोटे युवाको योगदान। परम्परा जगेर्ना, युवाको काँध; बोटे संस्कृति, रीतिरिवाज जोगाउने हाम्रो अभियान।',
  subtitle:
    'Uniting indigenous Bote youth across Nepal to protect Bagmati & Narayani river heritage, revitalize the Tarahi Bote language, and deliver verified scholarships, notices, and digital identity.',
  subtitleNepali:
    'बागमती तथा नारायणी नदी तटीय प्राचीन सम्पदाको संरक्षण, लोपोन्मुख तराही बोटे भाषाको पुनरुत्थान, तथा प्रत्यक्ष सूचना, छात्रवृत्ति र डिजिटल परिचयपत्र मार्फत युवा सशक्तीकरण।',
  ctaPrimaryLabel: 'Join Community',
  ctaSecondaryLabel: 'Public Notices',
  heroImage: '/images/hero_bagmati_river.jpg'
};

export const DEFAULT_CHAPTERS: ChapterRecord[] = [
  {
    id: 'ch-karmaiya',
    name: 'Karmaiya Central Chapter',
    district: 'Sarlahi',
    coordinator: 'Ward 11 Youth Committee',
    memberEstimate: 145
  },
  {
    id: 'ch-bagmati',
    name: 'Bagmati Riverbank Unit',
    district: 'Rautahat',
    coordinator: 'Local Cultural Desk',
    memberEstimate: 78
  },
  {
    id: 'ch-chitwan',
    name: 'Narayani & Madi Chapter',
    district: 'Chitwan',
    coordinator: 'River Heritage Guild',
    memberEstimate: 112
  },
  {
    id: 'ch-nawalpur',
    name: 'Devchuli & Kawasoti Unit',
    district: 'Nawalpur',
    coordinator: 'Youth Scholarship Circle',
    memberEstimate: 64
  }
];

export const DEFAULT_METRICS_CONFIG: MetricsVisibilityConfig = {
  showMembers: true,
  showEvents: true,
  showNotices: true,
  showChapters: true,
  customCounters: [
    {
      id: 'cnt-volunteers',
      label: 'Active Volunteers',
      labelNepali: 'सक्रिय स्वयंसेवक',
      value: 86,
      suffix: '+',
      visible: true
    },
    {
      id: 'cnt-districts',
      label: 'Districts Reached',
      labelNepali: 'पुगेको जिल्लाहरू',
      value: 9,
      suffix: '',
      visible: true
    },
    {
      id: 'cnt-resources',
      label: 'Resources Distributed',
      labelNepali: 'वितरण गरिएका सामग्री',
      value: 420,
      suffix: '+',
      visible: true
    }
  ]
};

export const DEFAULT_SEO_SETTINGS: SeoSettingsConfig = {
  metaTitleEn: 'Bote Youth Community Nepal — Heritage, Empowerment & Notices',
  metaTitleNe: 'नेपाल बोटे युवा समुदाय — सम्पदा, सशक्तीकरण र सूचना',
  metaDescriptionEn:
    'Official bilingual portal of Bote Youth Community Nepal (Karmaiya, Sarlahi). River heritage, Tarahi Bote language, scholarships, notices, interactive timeline, and Digital ID cards.',
  metaDescriptionNe:
    'सर्लाही जिल्लाको कर्मैयास्थित बोटे युवा समुदायको आधिकारिक द्विभाषिक पोर्टल। जल सम्पदा, तराही बोटे भाषा, छात्रवृत्ति, सूचना, समयरेखा र डिजिटल परिचयपत्र।',
  keywords:
    'Bote Youth Community Nepal, Karmaiya Sarlahi, Tarahi Bote language, indigenous youth Nepal, Bagmati river heritage',
  canonicalUrl: 'https://boteyouthcommunity.org.np',
  ogImage: '/og-image.png',
  indexingEnabled: true,
  sitemapEnabled: true
};

export const DEFAULT_LIVE_ALERTS: LiveTickerAlert[] = [
  {
    id: 'alert-welcome',
    textEn: 'Welcome to the redesigned Bote Youth Community Nepal portal — toggle EN / ने anytime for instant bilingual access.',
    textNe: 'नेपाल बोटे युवा समुदायको नयाँ पोर्टलमा स्वागत छ — तत्काल नेपाली र अंग्रेजीमा हेर्न EN / ने टगल प्रयोग गर्नुहोस्।',
    priority: 'event',
    pinned: true,
    active: true,
    dismissible: true,
    targetTab: 'notices',
    createdAt: '2026-12-20T00:00:00.000Z'
  },
  {
    id: 'alert-scholarships',
    textEn: 'Annual Bote Youth Scholarship applications & Digital ID verification are open at Karmaiya Central Office.',
    textNe: 'वार्षिक बोटे युवा छात्रवृत्ति आवेदन तथा डिजिटल परिचयपत्र प्रमाणीकरण कर्मैया केन्द्रीय कार्यालयमा खुला छ।',
    priority: 'urgent',
    pinned: true,
    active: true,
    dismissible: true,
    targetTab: 'scholarships',
    createdAt: '2026-12-20T00:05:00.000Z'
  }
];

export interface RepositoryResult<T> {
  data: T;
  source: 'remote' | 'local' | 'default';
  error?: string;
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function dispatchSyncEvent(name: string, detail?: unknown): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  }
}

function parseTimestamp(value?: string): number | null {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function isPostExpired(post: CommunityPost, nowMs: number = Date.now()): boolean {
  const expiryRaw = post.validUntil || post.eventEndDate;
  if (!expiryRaw) return false;
  const expiryMs = parseTimestamp(expiryRaw);
  if (expiryMs === null) return false;
  if (/^\d{4}-\d{2}-\d{2}$/.test(expiryRaw.trim())) {
    return expiryMs + 86399999 < nowMs;
  }
  return expiryMs < nowMs;
}

export function getNoticeCategory(post: CommunityPost): NoticeCategory {
  if (post.priority === 'urgent') return 'Urgent';
  if (post.type === 'event') return 'Event';
  if (post.type === 'meeting') return 'Meeting';
  const tagsLower = (post.tags || []).map((t) => t.toLowerCase()).join(' ');
  const textLower = `${post.title} ${post.summary || ''}`.toLowerCase();
  if (
    tagsLower.includes('opportunity') ||
    tagsLower.includes('scholarship') ||
    tagsLower.includes('grant') ||
    textLower.includes('scholarship') ||
    textLower.includes('vacancy') ||
    textLower.includes('fellowship')
  ) {
    return 'Opportunity';
  }
  return 'General';
}

export interface LiveCommunityMetrics {
  registeredMembers: number;
  activeEvents: number;
  publishedNotices: number;
  localChapters: number;
  customCounters: CustomMetricCounter[];
}

export function computeLiveMetrics(params: {
  members: RegisteredMember[];
  posts: CommunityPost[];
  chapters: ChapterRecord[];
  customCounters: CustomMetricCounter[];
}): LiveCommunityMetrics {
  const now = Date.now();
  const activeEvents = params.posts.filter(
    (p) => p.isPublished && p.type === 'event' && !isPostExpired(p, now)
  ).length;
  const publishedNotices = params.posts.filter(
    (p) => p.isPublished && !isPostExpired(p, now)
  ).length;

  return {
    registeredMembers: params.members.length,
    activeEvents,
    publishedNotices,
    localChapters: params.chapters.length,
    customCounters: params.customCounters.filter((c) => c.visible)
  };
}

export function orderTimelineEvents(events: TimelineEvent[]): TimelineEvent[] {
  const savedOrder = safeReadJson<string[]>(STORAGE_KEYS.timelineOrder, []);
  if (!Array.isArray(savedOrder) || savedOrder.length === 0) return events;
  const indexMap = new Map(savedOrder.map((id, idx) => [id, idx]));
  return [...events].sort((a, b) => {
    const ai = indexMap.has(a.id) ? (indexMap.get(a.id) as number) : Number.MAX_SAFE_INTEGER;
    const bi = indexMap.has(b.id) ? (indexMap.get(b.id) as number) : Number.MAX_SAFE_INTEGER;
    return ai - bi;
  });
}

export const communityRepository = {
  getHeroConfig(): RepositoryResult<HeroContentConfig> {
    const stored = safeReadJson<Partial<HeroContentConfig> | null>(STORAGE_KEYS.heroConfig, null);
    if (stored) {
      return { data: { ...DEFAULT_HERO_CONFIG, ...stored }, source: 'local' };
    }
    return { data: DEFAULT_HERO_CONFIG, source: 'default' };
  },

  async saveHeroConfig(config: HeroContentConfig): Promise<RepositoryResult<HeroContentConfig>> {
    safeWriteJson(STORAGE_KEYS.heroConfig, config);
    dispatchSyncEvent('bycn_hero_config_updated', config);
    try {
      await saveSiteSettingsToFirebase({ cmsHeroConfig: config } as Record<string, unknown>);
      return { data: config, source: 'remote' };
    } catch (err) {
      return {
        data: config,
        source: 'local',
        error: err instanceof Error ? err.message : 'Saved locally; cloud sync pending.'
      };
    }
  },

  getMetricsConfig(): RepositoryResult<MetricsVisibilityConfig> {
    const stored = safeReadJson<Partial<MetricsVisibilityConfig> | null>(
      STORAGE_KEYS.metricsConfig,
      null
    );
    if (stored) {
      return {
        data: {
          ...DEFAULT_METRICS_CONFIG,
          ...stored,
          customCounters: Array.isArray(stored.customCounters)
            ? stored.customCounters
            : DEFAULT_METRICS_CONFIG.customCounters
        },
        source: 'local'
      };
    }
    return { data: DEFAULT_METRICS_CONFIG, source: 'default' };
  },

  async saveMetricsConfig(
    config: MetricsVisibilityConfig
  ): Promise<RepositoryResult<MetricsVisibilityConfig>> {
    safeWriteJson(STORAGE_KEYS.metricsConfig, config);
    dispatchSyncEvent('bycn_metrics_config_updated', config);
    try {
      await saveSiteSettingsToFirebase({ cmsMetricsConfig: config } as Record<string, unknown>);
      return { data: config, source: 'remote' };
    } catch (err) {
      return {
        data: config,
        source: 'local',
        error: err instanceof Error ? err.message : 'Saved locally; cloud sync pending.'
      };
    }
  },

  getChapters(): RepositoryResult<ChapterRecord[]> {
    const stored = safeReadJson<ChapterRecord[] | null>(STORAGE_KEYS.chapters, null);
    if (Array.isArray(stored) && stored.length > 0) {
      return { data: stored, source: 'local' };
    }
    return { data: DEFAULT_CHAPTERS, source: 'default' };
  },

  async saveChapters(chapters: ChapterRecord[]): Promise<RepositoryResult<ChapterRecord[]>> {
    safeWriteJson(STORAGE_KEYS.chapters, chapters);
    dispatchSyncEvent('bycn_chapters_updated', chapters);
    try {
      await saveSiteSettingsToFirebase({ cmsChapters: chapters } as Record<string, unknown>);
      return { data: chapters, source: 'remote' };
    } catch (err) {
      return {
        data: chapters,
        source: 'local',
        error: err instanceof Error ? err.message : 'Saved locally; cloud sync pending.'
      };
    }
  },

  saveTimelineOrder(orderedIds: string[]): void {
    safeWriteJson(STORAGE_KEYS.timelineOrder, orderedIds);
    dispatchSyncEvent('bycn_timeline_order_updated', orderedIds);
  },

  // Draft -> Publish Changes workflow
  getCmsDraft(): CmsDraftPayload | null {
    return safeReadJson<CmsDraftPayload | null>(STORAGE_KEYS.cmsDraft, null);
  },

  saveCmsDraft(draft: Omit<CmsDraftPayload, 'updatedAt'>): CmsDraftPayload {
    const saved: CmsDraftPayload = {
      ...draft,
      updatedAt: new Date().toISOString()
    };
    safeWriteJson(STORAGE_KEYS.cmsDraft, saved);
    dispatchSyncEvent('bycn_cms_draft_updated', saved);
    return saved;
  },

  async publishCmsDraft(payload: {
    hero: HeroContentConfig;
    metricsConfig: MetricsVisibilityConfig;
    chapters: ChapterRecord[];
  }): Promise<{ success: boolean; publishedAt: string; error?: string }> {
    const publishedAt = new Date().toISOString();
    safeWriteJson(STORAGE_KEYS.heroConfig, payload.hero);
    safeWriteJson(STORAGE_KEYS.metricsConfig, payload.metricsConfig);
    safeWriteJson(STORAGE_KEYS.chapters, payload.chapters);
    safeWriteJson(STORAGE_KEYS.cmsDraft, { ...payload, updatedAt: publishedAt, publishedAt });
    dispatchSyncEvent('bycn_hero_config_updated', payload.hero);
    dispatchSyncEvent('bycn_metrics_config_updated', payload.metricsConfig);
    dispatchSyncEvent('bycn_chapters_updated', payload.chapters);
    dispatchSyncEvent('bycn_cms_published', { publishedAt });

    try {
      await saveSiteSettingsToFirebase({
        cmsHeroConfig: payload.hero,
        cmsMetricsConfig: payload.metricsConfig,
        cmsChapters: payload.chapters,
        cmsPublishedAt: publishedAt
      } as Record<string, unknown>);
      return { success: true, publishedAt };
    } catch (err) {
      return {
        success: true,
        publishedAt,
        error: err instanceof Error ? err.message : 'Published locally; cloud sync pending.'
      };
    }
  },

  // Bilingual SEO Settings
  getSeoSettings(): RepositoryResult<SeoSettingsConfig> {
    const stored = safeReadJson<Partial<SeoSettingsConfig> | null>(STORAGE_KEYS.seoSettings, null);
    if (stored) {
      return { data: { ...DEFAULT_SEO_SETTINGS, ...stored }, source: 'local' };
    }
    return { data: DEFAULT_SEO_SETTINGS, source: 'default' };
  },

  async saveSeoSettings(config: SeoSettingsConfig): Promise<RepositoryResult<SeoSettingsConfig>> {
    const stamped = { ...config, updatedAt: new Date().toISOString() };
    safeWriteJson(STORAGE_KEYS.seoSettings, stamped);
    dispatchSyncEvent('bycn_seo_updated', stamped);
    try {
      await saveSiteSettingsToFirebase({ cmsSeoSettings: stamped } as Record<string, unknown>);
      return { data: stamped, source: 'remote' };
    } catch (err) {
      return {
        data: stamped,
        source: 'local',
        error: err instanceof Error ? err.message : 'Saved locally; cloud sync pending.'
      };
    }
  },

  // SMS Broadcast Log (queued/simulated until external SMS gateway is configured)
  getSmsHistory(): SmsBroadcastRecord[] {
    const stored = safeReadJson<SmsBroadcastRecord[] | null>(STORAGE_KEYS.smsHistory, null);
    return Array.isArray(stored) ? stored : [];
  },

  addSmsRecord(record: Omit<SmsBroadcastRecord, 'id' | 'sentAt'>): SmsBroadcastRecord {
    const existing = this.getSmsHistory();
    const created: SmsBroadcastRecord = {
      ...record,
      id: `sms-${Date.now()}`,
      sentAt: new Date().toISOString()
    };
    safeWriteJson(STORAGE_KEYS.smsHistory, [created, ...existing].slice(0, 50));
    dispatchSyncEvent('bycn_sms_history_updated', created);
    return created;
  },

  // Live Ticker Alerts
  getLiveTickerAlerts(): LiveTickerAlert[] {
    const stored = safeReadJson<LiveTickerAlert[] | null>(STORAGE_KEYS.liveAlerts, null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    return DEFAULT_LIVE_ALERTS;
  },

  async saveLiveTickerAlerts(alerts: LiveTickerAlert[]): Promise<void> {
    safeWriteJson(STORAGE_KEYS.liveAlerts, alerts);
    dispatchSyncEvent('bycn_live_alerts_updated', alerts);
    try {
      await saveSiteSettingsToFirebase({ cmsLiveAlerts: alerts } as Record<string, unknown>);
    } catch {}
  },

  // Role-Based User Assignments
  getRoleAssignments(): CommunityRoleAssignment[] {
    const stored = safeReadJson<CommunityRoleAssignment[] | null>(
      STORAGE_KEYS.roleAssignments,
      null
    );
    return Array.isArray(stored) ? stored : [];
  },

  setMemberRole(memberId: string, role: UserRoleType): CommunityRoleAssignment[] {
    const existing = this.getRoleAssignments().filter((r) => r.memberId !== memberId);
    const next: CommunityRoleAssignment[] = [
      { memberId, role, updatedAt: new Date().toISOString() },
      ...existing
    ];
    safeWriteJson(STORAGE_KEYS.roleAssignments, next);
    dispatchSyncEvent('bycn_roles_updated', next);
    return next;
  },

  getRoleForMember(memberId: string): UserRoleType {
    const found = this.getRoleAssignments().find((r) => r.memberId === memberId);
    return found?.role || 'member';
  },

  lookupMember(members: RegisteredMember[], query: string): RegisteredMember | null {
    const clean = query.trim().toLowerCase();
    if (!clean) return null;
    const digitsOnly = clean.replace(/\D/g, '');
    return (
      members.find((m) => {
        const memId = (m.membershipId || m.id || '').toLowerCase();
        const phone = (m.phone || '').toLowerCase();
        const phoneDigits = phone.replace(/\D/g, '');
        const email = (m.email || '').toLowerCase();
        if (memId === clean || m.id.toLowerCase() === clean) return true;
        if (email && email === clean) return true;
        if (digitsOnly.length >= 7 && phoneDigits.endsWith(digitsOnly.slice(-7))) return true;
        return false;
      }) || null
    );
  }
};
