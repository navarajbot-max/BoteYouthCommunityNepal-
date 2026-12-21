/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TabType, LeaderProfile, TimelineEvent, CultureTradition, DictionaryWord, TraditionalDressItem, ThemeType } from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import CmsQuickManagers from '../components/CmsQuickManagers';
import AdminSeoSettingsManager from '../components/admin/AdminSeoSettingsManager';
import AdminSmsToolsManager from '../components/admin/AdminSmsToolsManager';
import AdminLiveAlertsManager from '../components/admin/AdminLiveAlertsManager';
import AdminUserRolesManager from '../components/admin/AdminUserRolesManager';
import AdminDonationsManager from '../components/admin/AdminDonationsManager';
import AdminNavigationMenuManager from '../components/admin/AdminNavigationMenuManager';
import { useTheme } from '../context/ThemeContext';
import { DEFAULT_LOGO_URL } from '../data/communityData';
import { resolveAssetUrl } from '../services/storagePersistence';
import DirectImageUploader from '../components/DirectImageUploader';
import AdminCostumesManager from '../components/admin/AdminCostumesManager';
import AdminMembersManager from '../components/admin/AdminMembersManager';
import MemberDirectoryView from '../components/admin/MemberDirectoryView';
import AdminDomainsManager from '../components/admin/AdminDomainsManager';
import AdminSiteIdentityForm from '../components/admin/AdminSiteIdentityForm';
import AdminHeaderFlagManager from '../components/admin/AdminHeaderFlagManager';
import AdminOgImageSettings from '../components/admin/AdminOgImageSettings';
import HeaderFlag from '../components/HeaderFlag';
import AdminGmailAccessManager from '../components/admin/AdminGmailAccessManager';
import AdminGoogleDriveManager from '../components/admin/AdminGoogleDriveManager';
import AdminSettingsMetricsAndMembers from '../components/admin/AdminSettingsMetricsAndMembers';
import AdminMasterOneTimeSetup from '../components/admin/AdminMasterOneTimeSetup';
import AdminDirectPublicAndRepublicOptions from '../components/admin/AdminDirectPublicAndRepublicOptions';
import AdminNoticesManager from '../components/admin/AdminNoticesManager';
import AdminNotificationsView from '../components/admin/AdminNotificationsView';
import { AdminCentralOfficeEditor } from '../components/admin/AdminCentralOfficeEditor';
import AdminAnalyticsAndFaviconSettings from '../components/admin/AdminAnalyticsAndFaviconSettings';
import AdminLivePollManager from '../components/admin/AdminLivePollManager';
import {
  Bell,
  Vote,
  Shield,
  Building2,
  Lock,
  Unlock,
  Users,
  Clock,
  Sparkles,
  Megaphone,
  BookOpen,
  Award,
  Shirt,
  LayoutGrid,
  Columns,
  Key,
  Plus,
  Trash2,
  Edit3,
  Check,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  LogOut,
  RotateCcw,
  Search,
  ArrowRight,
  ExternalLink,
  Phone,
  Mail,
  MapPin,
  Save,
  Globe,
  Image as ImageIcon,
  Palette,
  Settings,
  Upload,
  RefreshCw,
  Loader2,
  HardDrive,
  ShieldCheck,
  BarChart3,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  HeartHandshake
} from 'lucide-react';

interface AdminPanelViewProps {
  setCurrentTab: (tab: TabType) => void;
}

type AdminSubTab =
  | 'cms-hub'
  | 'domains'
  | 'seo'
  | 'sms'
  | 'live-alerts'
  | 'donations'
  | 'navigation-menu'
  | 'user-roles'
  | 'notifications'
  | 'master-setup'
  | 'notices'
  | 'poll'
  | 'leaders'
  | 'history'
  | 'culture'
  | 'language'
  | 'dress'
  | 'costumes'
  | 'members'
  | 'gdrive'
  | 'bento'
  | 'pillars'
  | 'central-office'
  | 'analytics-favicon'
  | 'settings'
  | 'security';

export default function AdminPanelView({ setCurrentTab }: AdminPanelViewProps) {
  const {
    leaders,
    timelineEvents,
    culturalTraditions,
    dictionaryWords,
    dressItems,
    costumes,
    registeredMembers,
    posts,
    communityPoll,
    notifications,
    unreadNotificationsCount,
    syncStatus,
    syncError,
    lastSyncedTime,
    isInternetConnected,
    manualCloudSync,
    bentoConfig,
    pillarsConfig,
    siteIdentity,
    isAdminAuthenticated,
    adminLogin,
    adminLogout,
    changeAdminPasscode,
    addLeader,
    updateLeader,
    deleteLeader,
    addTimelineEvent,
    updateTimelineEvent,
    deleteTimelineEvent,
    addCulturalTradition,
    updateCulturalTradition,
    deleteCulturalTradition,
    addDictionaryWord,
    updateDictionaryWord,
    deleteDictionaryWord,
    addDressItem,
    updateDressItem,
    deleteDressItem,
    updateBentoConfig,
    updatePillarsConfig,
    updateSiteIdentity,
    saveSiteIdentity,
    saveHeaderLogo,
    saveFooterLogo,
    saveUnifiedLogo,
    masterBroadcastEverything,
    resetAllToDefaults
  } = useCommunityData();

  const {
    theme,
    setTheme,
    headerLogo,
    setHeaderLogo,
    footerLogo,
    setFooterLogo,
    resetLogos,
    colors
  } = useTheme();

  // Login form state
  const [passcodeInput, setPasscodeInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Admin Active Sub-Tab
  const [activeTab, setActiveTab] = useState<AdminSubTab>('cms-hub');
  const [notification, setNotification] = useState<string | null>(null);

  // Logo save loading states & unified logo control
  const [isSavingHeaderLogo, setIsSavingHeaderLogo] = useState(false);
  const [isSavingFooterLogo, setIsSavingFooterLogo] = useState(false);
  const [isSavingUnifiedLogo, setIsSavingUnifiedLogo] = useState(false);
  const [unifiedLogoDraft, setUnifiedLogoDraft] = useState<string>(headerLogo || DEFAULT_LOGO_URL);
  const [showAdvancedLogoOverrides, setShowAdvancedLogoOverrides] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Search filter inside admin
  const [searchQuery, setSearchQuery] = useState('');

  // Modal / Form state for Leader
  const [editingLeader, setEditingLeader] = useState<LeaderProfile | null>(null);
  const [isAddingLeader, setIsAddingLeader] = useState(false);

  // Modal / Form state for History Event
  const [editingEvent, setEditingEvent] = useState<TimelineEvent | null>(null);
  const [isAddingEvent, setIsAddingEvent] = useState(false);

  // Modal / Form state for Culture Tradition
  const [editingTradition, setEditingTradition] = useState<CultureTradition | null>(null);
  const [isAddingTradition, setIsAddingTradition] = useState(false);

  // Modal / Form state for Dictionary Word
  const [editingWord, setEditingWord] = useState<DictionaryWord | null>(null);
  const [isAddingWord, setIsAddingWord] = useState(false);

  // Modal / Form state for Dress Item
  const [editingDress, setEditingDress] = useState<TraditionalDressItem | null>(null);
  const [isAddingDress, setIsAddingDress] = useState(false);

  // Passcode change state
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMessage, setPassMessage] = useState<{ text: string; success: boolean } | null>(null);

  const showNotificationMsg = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const success = adminLogin(passcodeInput);
    if (success) {
      setPasscodeInput('');
      showNotificationMsg('Welcome Admin! Full control granted.');
    } else {
      setLoginError('Invalid Administrator Passcode. Access restricted.');
    }
  };

  // -------------------------------------------------------------
  // VIEW 1: RESTRICTED LOGIN GATE (If not authenticated)
  // -------------------------------------------------------------
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-200 text-center space-y-6">
          <div className="w-16 h-16 bg-red-50 border-2 border-red-200 text-[#DC143C] rounded-2xl mx-auto flex items-center justify-center shadow-inner">
            <Shield className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#DC143C] bg-red-50 border border-red-200 px-3 py-1 rounded-full">
              RESTRICTED ACCESS
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-poppins pt-2">
              Bote Admin Full Control
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              This management portal is strictly restricted to authorized administrators of Bote Youth Community Nepal.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Admin Passcode or Authorized Gmail
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passcodeInput}
                  onChange={(e) => {
                    setPasscodeInput(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  placeholder="Enter admin passcode or authorized Gmail..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#003893] focus:bg-white text-slate-900 pr-12 font-mono"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[#003893] hover:bg-blue-900 text-white font-bold py-3.5 rounded-xl text-sm transition shadow flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4 text-amber-400" />
              <span>Verify &amp; Enter Admin Panel</span>
            </button>
          </form>

          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-left space-y-2">
            <div className="flex items-center gap-2 text-slate-700 font-bold text-xs">
              <ShieldCheck className="w-4 h-4 text-[#003893]" />
              <span>Protected Administrator Authentication</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Authorized committee members and administrators may sign in using their private access credentials. Passcodes and tokens are strictly confidential.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => setCurrentTab('home')}
              className="text-xs text-slate-500 hover:text-slate-800 font-semibold transition"
            >
              &larr; Return to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 2: AUTHENTICATED ADMIN PANEL FULL CONTROL
  // -------------------------------------------------------------
  const adminNavGroups: {
    label: string;
    items: {
      id: AdminSubTab;
      label: string;
      icon: React.ReactNode;
      count?: number;
      badge?: string;
    }[];
  }[] = [
    {
      label: 'Site Control & Publishing',
      items: [
        { id: 'cms-hub', label: 'Community Data & Publish', icon: <LayoutGrid className="w-4 h-4 shrink-0" /> },
        { id: 'navigation-menu', label: 'Navigation Menu', icon: <Menu className="w-4 h-4 shrink-0" /> },
        { id: 'settings', label: 'Branding & Site Identity', icon: <Settings className="w-4 h-4 shrink-0" /> },
        { id: 'domains', label: 'Domain Management', icon: <Globe className="w-4 h-4 shrink-0" /> },
        { id: 'seo', label: 'SEO Settings (EN / ने)', icon: <Search className="w-4 h-4 shrink-0" /> },
        { id: 'sms', label: 'SMS Tools', icon: <Phone className="w-4 h-4 shrink-0" /> },
        { id: 'live-alerts', label: 'Live Notifications', icon: <Megaphone className="w-4 h-4 shrink-0" /> },
        { id: 'donations', label: 'Donations & Gateways', icon: <HeartHandshake className="w-4 h-4 shrink-0" /> }
      ]
    },
    {
      label: 'User & Content Management',
      items: [
        { id: 'user-roles', label: 'Users & Roles (RBAC)', icon: <ShieldCheck className="w-4 h-4 shrink-0" />, count: registeredMembers.length },
        { id: 'notices', label: 'Notices & Events', icon: <Bell className="w-4 h-4 shrink-0" />, count: posts.length },
        { id: 'history', label: 'Timeline Milestones', icon: <Clock className="w-4 h-4 shrink-0" />, count: timelineEvents.length },
        { id: 'leaders', label: 'Leaders', icon: <Users className="w-4 h-4 shrink-0" />, count: leaders.length },
        { id: 'culture', label: 'Culture & Rituals', icon: <Sparkles className="w-4 h-4 shrink-0" />, count: culturalTraditions.length },
        { id: 'language', label: 'Bote Language', icon: <BookOpen className="w-4 h-4 shrink-0" />, count: dictionaryWords.length },
        { id: 'dress', label: 'Dress & Jewelry', icon: <Award className="w-4 h-4 shrink-0" />, count: dressItems.length },
        { id: 'costumes', label: 'Costumes & Regalia', icon: <Shirt className="w-4 h-4 shrink-0" />, count: costumes.length }
      ]
    },
    {
      label: 'Operations & Archive',
      items: [
        { id: 'members', label: 'Registered Members', icon: <Users className="w-4 h-4 shrink-0" />, count: registeredMembers.length },
        {
          id: 'notifications',
          label: 'Inbox & Follows',
          icon: <Bell className="w-4 h-4 shrink-0" />,
          count: notifications.length,
          badge: unreadNotificationsCount > 0 ? `${unreadNotificationsCount}` : undefined
        },
        { id: 'poll', label: 'Community Poll', icon: <Vote className="w-4 h-4 shrink-0" />, count: communityPoll?.totalVotes || 0 },
        { id: 'central-office', label: 'Karmaiya Office', icon: <Building2 className="w-4 h-4 shrink-0" /> },
        { id: 'analytics-favicon', label: 'Analytics & Favicon', icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
        { id: 'gdrive', label: 'Google Drive Cloud', icon: <HardDrive className="w-4 h-4 shrink-0" /> },
        { id: 'master-setup', label: 'One-Time Setup', icon: <Sparkles className="w-4 h-4 shrink-0" /> },
        { id: 'bento', label: 'Bento Grid', icon: <LayoutGrid className="w-4 h-4 shrink-0" /> },
        { id: 'pillars', label: 'Core Pillars', icon: <Columns className="w-4 h-4 shrink-0" /> }
      ]
    }
  ];

  const activeNavMeta =
    adminNavGroups.flatMap((g) => g.items).find((item) => item.id === activeTab) ||
    (activeTab === 'security'
      ? { id: 'settings' as AdminSubTab, label: 'Logo, Identity & Domains', icon: <Settings className="w-4 h-4" /> }
      : adminNavGroups[1].items[0]);

  const handleSelectAdminTab = (tabId: AdminSubTab) => {
    setActiveTab(tabId);
    setSearchQuery('');
    setMobileNavOpen(false);
    if (tabId === 'settings') {
      setUnifiedLogoDraft(headerLogo || DEFAULT_LOGO_URL);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Admin Header Bar */}
      <div className="bg-[#003893] dark:bg-[#00225C] text-white rounded-2xl p-5 sm:p-6 border border-[#00225C] border-b-4 border-b-[#DC143C] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden bg-transparent border-0 p-0 shrink-0 flex items-center justify-center">
            <img
              src={resolveAssetUrl(headerLogo || DEFAULT_LOGO_URL)}
              alt="Bote Youth Community official logo"
              className={`w-full h-full object-contain bg-transparent ${
                (headerLogo || DEFAULT_LOGO_URL).includes('header_logo_1789693984575_mmutt') ? 'scale-[1.15]' : ''
              }`}
              width={56}
              height={56}
              decoding="async"
            />
          </span>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-200">
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Workspace</span>
              </span>
              <span className="text-white/35">/</span>
              <span
                className={`inline-flex items-center gap-1.5 font-medium ${
                  syncStatus === 'error'
                    ? 'text-rose-200'
                    : syncStatus === 'syncing'
                    ? 'text-amber-200'
                    : 'text-emerald-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    syncStatus === 'error'
                      ? 'bg-rose-400'
                      : syncStatus === 'syncing'
                      ? 'bg-amber-300'
                      : 'bg-emerald-400'
                  }`}
                />
                <span>
                  {syncStatus === 'error'
                    ? 'Sync failed'
                    : syncStatus === 'syncing'
                    ? 'Saving to cloud...'
                    : lastSyncedTime
                    ? `Synced ${lastSyncedTime}`
                    : 'Cloud ready'}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl sm:text-2xl font-black text-white font-poppins tracking-tight truncate">
                {activeNavMeta.label}
              </h1>
              <div className="pl-2.5 border-l border-white/20 flex items-center bg-transparent shrink-0">
                <HeaderFlag height={40} className="bg-transparent" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              manualCloudSync();
              showNotificationMsg('Syncing latest updates with cloud database...');
            }}
            disabled={syncStatus === 'syncing'}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60 ${
              syncStatus === 'error'
                ? 'bg-red-600 hover:bg-red-700 border-red-400 text-white'
                : 'bg-white/12 hover:bg-white/20 border-white/25 text-white'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            <span>{syncStatus === 'syncing' ? 'Syncing...' : syncStatus === 'error' ? 'Retry Sync' : 'Sync Now'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCurrentTab('home')}
            className="px-3.5 py-2 rounded-xl border border-white/25 bg-white/12 hover:bg-white/20 text-xs font-bold text-white transition flex items-center gap-1.5 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-amber-200" />
            <span>Public Site</span>
          </button>
          <button
            type="button"
            onClick={() => {
              adminLogout();
              showNotificationMsg('Logged out of Admin Panel.');
            }}
            className="px-3.5 py-2 rounded-xl bg-[#DC143C] hover:bg-[#B81031] border border-[#DC143C] text-xs font-bold text-white transition flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Sync Error Alert Banner */}
      {syncStatus === 'error' && (
        <div
          role="alert"
          className="p-4 bg-red-50 border border-red-200 text-red-900 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Latest admin update did not finish syncing</p>
              <p className="text-red-700 mt-0.5">
                {syncError || 'Check your connection or admin passcode session, then retry.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => manualCloudSync()}
            className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold shrink-0 cursor-pointer"
          >
            Retry Now
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {notification && (
        <div className="p-3.5 bg-emerald-600 text-white rounded-xl shadow-sm flex items-center justify-between font-semibold text-xs">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{notification}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-emerald-100 hover:text-white font-black text-base leading-none px-1 cursor-pointer">
            &times;
          </button>
        </div>
      )}

      {/* Mobile Section Selector */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          className="w-full flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-900 shadow-xs cursor-pointer"
        >
          <span className="flex items-center gap-2">
            {mobileNavOpen ? <X className="w-4 h-4 text-slate-500" /> : <Menu className="w-4 h-4 text-slate-500" />}
            <span>Section: {activeNavMeta.label}</span>
          </span>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${mobileNavOpen ? 'rotate-180' : ''}`} />
        </button>

        {mobileNavOpen && (
          <div className="mt-2 bg-white border border-slate-200 rounded-2xl p-3 shadow-sm space-y-4">
            {adminNavGroups.map((group) => (
              <div key={group.label} className="space-y-1">
                <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {group.label}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {group.items.map((item) => {
                    const isActive =
                      activeTab === item.id || (item.id === 'settings' && activeTab === 'security');
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectAdminTab(item.id)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-left transition cursor-pointer ${
                          isActive
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          {item.icon}
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge ? (
                          <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-red-600 text-white">
                            {item.badge}
                          </span>
                        ) : item.count !== undefined ? (
                          <span className={`text-[11px] tabular-nums ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                            {item.count}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main 4-Group Sidebar + Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[248px_1fr] gap-6 items-start">
        <aside className="hidden lg:block bg-white border border-slate-200 rounded-2xl p-3 space-y-5 shadow-xs">
          {adminNavGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>
              <nav className="space-y-0.5" aria-label={group.label}>
                {group.items.map((item) => {
                  const isActive =
                    activeTab === item.id || (item.id === 'settings' && activeTab === 'security');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectAdminTab(item.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-left transition cursor-pointer ${
                        isActive
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <span className={isActive ? 'text-amber-300' : 'text-slate-400'}>
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge ? (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-red-600 text-white shrink-0">
                          {item.badge}
                        </span>
                      ) : item.count !== undefined ? (
                        <span className={`text-[11px] tabular-nums shrink-0 ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                          {item.count}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </aside>

        <div className="min-w-0 space-y-6">

      {/* ============================================================ */}
      {/* GOOGLE ANALYTICS MEASUREMENT ID & WEBSITE FAVICON (LIVE INTERNET & GOOGLE SEARCH) */}
      {/* ============================================================ */}
      {activeTab === 'cms-hub' && (
        <CmsQuickManagers
          onNotify={showNotificationMsg}
          setCurrentTab={setCurrentTab}
          onJumpToAdminTab={(tab) => setActiveTab(tab)}
        />
      )}

      {activeTab === 'domains' && <AdminDomainsManager />}

      {activeTab === 'seo' && <AdminSeoSettingsManager onNotify={showNotificationMsg} />}

      {activeTab === 'sms' && <AdminSmsToolsManager onNotify={showNotificationMsg} />}

      {activeTab === 'live-alerts' && <AdminLiveAlertsManager onNotify={showNotificationMsg} />}

      {activeTab === 'donations' && (
        <AdminDonationsManager onNotify={showNotificationMsg} setCurrentTab={setCurrentTab} />
      )}

      {activeTab === 'navigation-menu' && (
        <AdminNavigationMenuManager onNotify={showNotificationMsg} />
      )}

      {activeTab === 'user-roles' && <AdminUserRolesManager onNotify={showNotificationMsg} />}

      {activeTab === 'analytics-favicon' && (
        <div className="space-y-6">
          <AdminAnalyticsAndFaviconSettings
            showNotification={showNotificationMsg}
          />
        </div>
      )}

      {/* ============================================================ */}
      {/* 9B. KARMAIYA CENTRAL OFFICE FULL DETAILS (OPTION 5) */}
      {/* ============================================================ */}
      {activeTab === 'central-office' && (
        <AdminCentralOfficeEditor
          onNavigateToPublic={() => setCurrentTab('home')}
          showNotification={showNotificationMsg}
        />
      )}
      {activeTab === 'master-setup' && (
        <AdminMasterOneTimeSetup onNavigateToPublic={() => setCurrentTab('home')} />
      )}

      {/* ============================================================ */}
      {/* 0A. NOTIFICATIONS, FOLLOWERS & MEMBER JOIN UPDATES */}
      {/* ============================================================ */}
      {activeTab === 'notifications' && (
        <AdminNotificationsView onNavigateSubTab={(tab) => setActiveTab(tab as AdminSubTab)} />
      )}

      {/* ============================================================ */}
      {/* 0B. POSTS & NOTICES MANAGEMENT (NOTICES, MEETINGS, FILES, PHOTOS, EVENTS, NEW MEMBERS) */}
      {/* ============================================================ */}
      {activeTab === 'notices' && <AdminNoticesManager />}

      {/* ============================================================ */}
      {/* 0C. LIVE COMMUNITY VOICE & HERITAGE INITIATIVES POLL */}
      {/* ============================================================ */}
      {activeTab === 'poll' && (
        <AdminLivePollManager
          onNavigateToPublic={() => setCurrentTab('home')}
          showNotification={showNotificationMsg}
        />
      )}

      {/* ============================================================ */}
      {/* 1. YOUTH LEADER DETAILS MANAGEMENT */}
      {/* ============================================================ */}
      {activeTab === 'leaders' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-poppins">
                Youth &amp; Community Leadership Roster
              </h2>
              <p className="text-xs text-slate-500">
                Manage executive committee members, youth leaders, contact numbers, and bios.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingLeader({
                  id: '',
                  name: '',
                  nameNepali: '',
                  role: '',
                  category: 'youth',
                  image: '/assets/leader_avatar_placeholder.svg',
                  bio: '',
                  bioNepali: '',
                  responsibilities: ['Youth Empowerment', 'Cultural Preservation'],
                  phone: '+977-9800000000',
                  email: 'leader@boteyouth.org.np',
                  ward: 'Ward 11, Karmaiya',
                  term: '2024-2027',
                  badge: 'Youth Executive'
                });
                setIsAddingLeader(true);
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Youth Leader</span>
            </button>
          </div>

          {/* Leaders List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {leaders.map((lead) => (
              <div
                key={lead.id}
                className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition space-y-4"
              >
                <div className="flex items-start gap-4">
                  {lead.image && lead.image.trim() ? (
                    <img
                      src={lead.image.trim()}
                      alt={lead.name}
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center text-slate-500 font-bold text-xs">
                      {lead.name.slice(0, 2).toUpperCase() || 'BY'}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                      {lead.category === 'youth' ? 'Youth Leader' : 'Community Leader'}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm truncate mt-1">{lead.name}</h3>
                    <p className="text-xs text-slate-500 font-nepali truncate">{lead.nameNepali}</p>
                    <p className="text-xs text-[#003893] font-semibold truncate mt-0.5">{lead.role}</p>
                  </div>
                </div>

                <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-1.5 text-slate-500 truncate">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{lead.ward}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500 truncate">
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>{lead.phone}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500 truncate">
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span>{lead.email}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setEditingLeader(lead);
                      setIsAddingLeader(false);
                    }}
                    className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </button>
                  <button
                    onClick={() => {
                      deleteLeader(lead.id);
                      showNotificationMsg(`Removed leader ${lead.name}`);
                    }}
                    className="text-xs font-bold text-red-600 hover:text-red-800 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-red-50 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Edit / Add Leader Modal */}
          {editingLeader && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h3 className="text-lg font-black text-slate-900 font-poppins">
                    {isAddingLeader ? 'Add New Youth Leader' : `Edit Leader: ${editingLeader.name}`}
                  </h3>
                  <button
                    onClick={() => setEditingLeader(null)}
                    className="text-slate-400 hover:text-slate-700 text-xl font-bold"
                  >
                    &times;
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Name (English)</label>
                    <input
                      type="text"
                      value={editingLeader.name}
                      onChange={(e) => setEditingLeader({ ...editingLeader, name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Name (Nepali - देवनागरी)</label>
                    <input
                      type="text"
                      value={editingLeader.nameNepali}
                      onChange={(e) => setEditingLeader({ ...editingLeader, nameNepali: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Leadership Role / Designation</label>
                    <input
                      type="text"
                      value={editingLeader.role}
                      onChange={(e) => setEditingLeader({ ...editingLeader, role: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={editingLeader.category}
                      onChange={(e) => setEditingLeader({ ...editingLeader, category: e.target.value as any })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    >
                      <option value="youth">Youth Leader</option>
                      <option value="community">Community Elder / Leader</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={editingLeader.phone}
                      onChange={(e) => setEditingLeader({ ...editingLeader, phone: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={editingLeader.email}
                      onChange={(e) => setEditingLeader({ ...editingLeader, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Ward / Location</label>
                    <input
                      type="text"
                      value={editingLeader.ward}
                      onChange={(e) => setEditingLeader({ ...editingLeader, ward: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Term</label>
                    <input
                      type="text"
                      value={editingLeader.term}
                      onChange={(e) => setEditingLeader({ ...editingLeader, term: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <DirectImageUploader
                      id="leader-direct-photo-upload"
                      label="Leader Profile Photo"
                      value={editingLeader.image}
                      onChange={(img) => setEditingLeader({ ...editingLeader, image: img })}
                      aspectRatio="portrait"
                      hint="Upload portrait photo directly from your device. Supports JPG, PNG, WEBP, or SVG."
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Biography</label>
                    <textarea
                      rows={3}
                      value={editingLeader.bio}
                      onChange={(e) => setEditingLeader({ ...editingLeader, bio: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => setEditingLeader(null)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (!editingLeader.name.trim()) {
                        showNotificationMsg('Please enter leader name');
                        return;
                      }
                      if (isAddingLeader) {
                        const { id, ...rest } = editingLeader;
                        addLeader(rest);
                        showNotificationMsg(`Added new leader ${editingLeader.name}`);
                      } else {
                        updateLeader(editingLeader.id, editingLeader);
                        showNotificationMsg(`Updated leader ${editingLeader.name}`);
                      }
                      setEditingLeader(null);
                    }}
                    className="bg-[#003893] hover:bg-blue-900 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Leader Details</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 2. BOTE HISTORY & ORIGINS MANAGEMENT */}
      {/* ============================================================ */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-poppins">
                बोटे जातिको इतिहास
              </h2>
              <p className="text-xs text-slate-500">
                Edit ancient origin legends, river ferry eras, craftsmanship milestones, and modern youth empowerment epochs.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingEvent({
                  id: '',
                  year: '2026+',
                  periodLabel: 'Modern Era',
                  title: '',
                  titleNepali: '',
                  category: 'youth',
                  categoryLabel: 'Youth Empowerment',
                  summary: '',
                  culturalImpact: '',
                  riverLocation: 'Bagmati River Basin, Karmaiya',
                  tag: 'HERITAGE',
                  image: '/favicon.svg',
                  artifacts: ['Dugout Canoe', 'River Net']
                });
                setIsAddingEvent(true);
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Add History Milestone</span>
            </button>
          </div>

          {/* Timeline Milestones Cards */}
          <div className="space-y-4">
            {timelineEvents.map((event, idx) => (
              <div
                key={event.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row items-start gap-6 hover:shadow-md transition"
              >
                {event.image && event.image.trim() ? (
                  <img
                    src={event.image.trim()}
                    alt={event.title}
                    className="w-full md:w-44 h-32 rounded-2xl object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-full md:w-44 h-32 rounded-2xl bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center text-slate-400">
                    <ImageIcon className="w-8 h-8 opacity-40" />
                  </div>
                )}
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-black uppercase text-white bg-[#003893] px-2.5 py-0.5 rounded-full">
                      {event.year} • {event.periodLabel}
                    </span>
                    <span className="text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                      {event.categoryLabel}
                    </span>
                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {event.riverLocation}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">{event.title}</h3>
                  <p className="text-xs text-slate-500 font-nepali">{event.titleNepali}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{event.summary}</p>
                  <p className="text-[11px] text-[#003893] bg-blue-50 p-2.5 rounded-xl border border-blue-100">
                    <strong>Cultural Impact:</strong> {event.culturalImpact}
                  </p>
                </div>

                <div className="flex md:flex-col items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      setEditingEvent(event);
                      setIsAddingEvent(false);
                    }}
                    className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition border border-blue-200"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      deleteTimelineEvent(event.id);
                      showNotificationMsg(`Deleted milestone ${event.title}`);
                    }}
                    className="text-xs font-bold text-red-600 hover:text-red-800 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-red-50 transition border border-red-200"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Edit Event Modal */}
          {editingEvent && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h3 className="text-lg font-black text-slate-900 font-poppins">
                    {isAddingEvent ? 'Add Historical Milestone' : `Edit Milestone: ${editingEvent.title}`}
                  </h3>
                  <button onClick={() => setEditingEvent(null)} className="text-slate-400 hover:text-slate-700 text-xl font-bold">
                    &times;
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Year / Epoch (e.g. 14th Century, 2026)</label>
                    <input
                      type="text"
                      value={editingEvent.year}
                      onChange={(e) => setEditingEvent({ ...editingEvent, year: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Period Label (e.g. Ancient Roots, Royal Decree)</label>
                    <input
                      type="text"
                      value={editingEvent.periodLabel}
                      onChange={(e) => setEditingEvent({ ...editingEvent, periodLabel: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Milestone Title (English)</label>
                    <input
                      type="text"
                      value={editingEvent.title}
                      onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Title (Nepali देवनागरी)</label>
                    <input
                      type="text"
                      value={editingEvent.titleNepali}
                      onChange={(e) => setEditingEvent({ ...editingEvent, titleNepali: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={editingEvent.category}
                      onChange={(e) => setEditingEvent({ ...editingEvent, category: e.target.value as any })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    >
                      <option value="ancient">Ancient Roots</option>
                      <option value="governance">Royal &amp; Ferry Rights</option>
                      <option value="craft">Water Craft &amp; Dugout Canoe</option>
                      <option value="modern">Modern Transition</option>
                      <option value="youth">Youth Leadership</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">River Location</label>
                    <input
                      type="text"
                      value={editingEvent.riverLocation}
                      onChange={(e) => setEditingEvent({ ...editingEvent, riverLocation: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <DirectImageUploader
                      id="event-direct-photo-upload"
                      label="Milestone Heritage Photo"
                      value={editingEvent.image}
                      onChange={(img) => setEditingEvent({ ...editingEvent, image: img })}
                      aspectRatio="video"
                      hint="Upload timeline photo directly from your device. Supports JPG, PNG, WEBP, or SVG."
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Summary Narrative</label>
                    <textarea
                      rows={3}
                      value={editingEvent.summary}
                      onChange={(e) => setEditingEvent({ ...editingEvent, summary: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Cultural &amp; Historical Impact</label>
                    <textarea
                      rows={2}
                      value={editingEvent.culturalImpact}
                      onChange={(e) => setEditingEvent({ ...editingEvent, culturalImpact: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button onClick={() => setEditingEvent(null)} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl">
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (!editingEvent.title.trim()) {
                        showNotificationMsg('Please enter milestone title');
                        return;
                      }
                      if (isAddingEvent) {
                        const { id, ...rest } = editingEvent;
                        addTimelineEvent(rest);
                        showNotificationMsg(`Added milestone ${editingEvent.title}`);
                      } else {
                        updateTimelineEvent(editingEvent.id, editingEvent);
                        showNotificationMsg(`Updated milestone ${editingEvent.title}`);
                      }
                      setEditingEvent(null);
                    }}
                    className="bg-[#003893] hover:bg-blue-900 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Milestone</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 3. CULTURE & RIVER RITUALS MANAGEMENT */}
      {/* ============================================================ */}
      {activeTab === 'culture' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-poppins">
                Culture, Rituals &amp; River Worship
              </h2>
              <p className="text-xs text-slate-500">
                Manage sacred ceremonies like Sansari Devi Puja, Jal Puja, seasonal boat festivals, and cultural rituals.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingTradition({
                  id: '',
                  title: '',
                  titleNepali: '',
                  season: 'Spring / Chaitra',
                  category: 'Sacred Water Ritual',
                  description: '',
                  significance: '',
                  image: DEFAULT_LOGO_URL,
                  rituals: ['Sanctification of water', 'River bank prayers']
                });
                setIsAddingTradition(true);
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Add River Ritual</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {culturalTraditions.map((trad) => (
              <div
                key={trad.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition space-y-4"
              >
                <div className="space-y-3">
                  <div className="w-full h-44 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
                    {trad.image && trad.image.trim() ? (
                      <img src={trad.image.trim()} alt={trad.title} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-10 h-10 text-slate-400 opacity-40" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200">
                      {trad.category}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{trad.season}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg">{trad.title}</h3>
                  <p className="text-xs text-slate-500 font-nepali">{trad.titleNepali}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{trad.description}</p>
                  <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-900">
                    <strong>Significance:</strong> {trad.significance}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setEditingTradition(trad);
                      setIsAddingTradition(false);
                    }}
                    className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Ritual</span>
                  </button>
                  <button
                    onClick={() => {
                      deleteCulturalTradition(trad.id);
                      showNotificationMsg(`Deleted ritual ${trad.title}`);
                    }}
                    className="text-xs font-bold text-red-600 hover:text-red-800 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-red-50 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Edit Tradition Modal */}
          {editingTradition && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h3 className="text-lg font-black text-slate-900 font-poppins">
                    {isAddingTradition ? 'Add Cultural Ritual' : `Edit Ritual: ${editingTradition.title}`}
                  </h3>
                  <button onClick={() => setEditingTradition(null)} className="text-slate-400 hover:text-slate-700 text-xl font-bold">
                    &times;
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Ritual Title (English)</label>
                    <input
                      type="text"
                      value={editingTradition.title}
                      onChange={(e) => setEditingTradition({ ...editingTradition, title: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Ritual Title (Nepali देवनागरी)</label>
                    <input
                      type="text"
                      value={editingTradition.titleNepali}
                      onChange={(e) => setEditingTradition({ ...editingTradition, titleNepali: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Season / Timing</label>
                    <input
                      type="text"
                      value={editingTradition.season}
                      onChange={(e) => setEditingTradition({ ...editingTradition, season: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                    <input
                      type="text"
                      value={editingTradition.category}
                      onChange={(e) => setEditingTradition({ ...editingTradition, category: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <DirectImageUploader
                      id="ritual-direct-photo-upload"
                      label="Ritual & Festival Photo"
                      value={editingTradition.image}
                      onChange={(img) => setEditingTradition({ ...editingTradition, image: img })}
                      aspectRatio="video"
                      hint="Upload ceremony photo directly from your device. Supports JPG, PNG, WEBP, or SVG."
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={editingTradition.description}
                      onChange={(e) => setEditingTradition({ ...editingTradition, description: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Spiritual Significance</label>
                    <textarea
                      rows={2}
                      value={editingTradition.significance}
                      onChange={(e) => setEditingTradition({ ...editingTradition, significance: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button onClick={() => setEditingTradition(null)} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl">
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (!editingTradition.title.trim()) {
                        showNotificationMsg('Please enter ritual title');
                        return;
                      }
                      if (isAddingTradition) {
                        const { id, ...rest } = editingTradition;
                        addCulturalTradition(rest);
                        showNotificationMsg(`Added ritual ${editingTradition.title}`);
                      } else {
                        updateCulturalTradition(editingTradition.id, editingTradition);
                        showNotificationMsg(`Updated ritual ${editingTradition.title}`);
                      }
                      setEditingTradition(null);
                    }}
                    className="bg-[#003893] hover:bg-blue-900 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Ritual Details</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 4. BOTE LANGUAGE (TARAHI) MANAGEMENT */}
      {/* ============================================================ */}
      {activeTab === 'language' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-poppins">
                Tarahi Bote Lexicon &amp; Dictionary
              </h2>
              <p className="text-xs text-slate-500">
                Preserve and expand the endangered Tarahi oral language vocabulary, phonetics, and Nepali/English translations.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingWord({
                  id: '',
                  tarahi: '',
                  devnagari: '',
                  nepali: '',
                  english: '',
                  phonetic: '',
                  category: 'River & Boating',
                  exampleSentence: ''
                });
                setIsAddingWord(true);
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Word</span>
            </button>
          </div>

          {/* Search bar inside language management */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter words by Tarahi, Nepali, or English..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#003893] text-slate-900"
            />
          </div>

          {/* Words Table */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-5 py-3.5">Tarahi Word</th>
                    <th className="px-5 py-3.5">Nepali (देवनागरी)</th>
                    <th className="px-5 py-3.5">English</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Phonetic</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {dictionaryWords
                    .filter((w) => {
                      const q = searchQuery.toLowerCase().trim();
                      if (!q) return true;
                      return (
                        w.tarahi.toLowerCase().includes(q) ||
                        w.devnagari.toLowerCase().includes(q) ||
                        w.nepali.toLowerCase().includes(q) ||
                        w.english.toLowerCase().includes(q)
                      );
                    })
                    .map((word) => (
                      <tr key={word.id} className="hover:bg-slate-50 transition">
                        <td className="px-5 py-3 font-bold text-slate-900">
                          <span>{word.tarahi}</span>
                          <span className="block text-[11px] text-red-600 font-nepali">{word.devnagari}</span>
                        </td>
                        <td className="px-5 py-3 font-nepali">{word.nepali}</td>
                        <td className="px-5 py-3 font-medium text-slate-800">{word.english}</td>
                        <td className="px-5 py-3">
                          <span className="text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200 px-2 py-0.5 rounded-full">
                            {word.category}
                          </span>
                        </td>
                        <td className="px-5 py-3 font-mono text-slate-500 text-[11px]">/{word.phonetic}/</td>
                        <td className="px-5 py-3 text-right space-x-2">
                          <button
                            onClick={() => {
                              setEditingWord(word);
                              setIsAddingWord(false);
                            }}
                            className="text-blue-700 hover:text-blue-900 font-bold hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              deleteDictionaryWord(word.id);
                              showNotificationMsg(`Deleted word ${word.tarahi}`);
                            }}
                            className="text-red-600 hover:text-red-800 font-bold hover:underline"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Edit Word Modal */}
          {editingWord && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h3 className="text-lg font-black text-slate-900 font-poppins">
                    {isAddingWord ? 'Add Tarahi Lexicon Word' : `Edit Word: ${editingWord.tarahi}`}
                  </h3>
                  <button onClick={() => setEditingWord(null)} className="text-slate-400 hover:text-slate-700 text-xl font-bold">
                    &times;
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tarahi Word (Romanized)</label>
                    <input
                      type="text"
                      value={editingWord.tarahi}
                      onChange={(e) => setEditingWord({ ...editingWord, tarahi: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tarahi in Devanagari (देवनागरी)</label>
                    <input
                      type="text"
                      value={editingWord.devnagari}
                      onChange={(e) => setEditingWord({ ...editingWord, devnagari: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Standard Nepali Meaning</label>
                    <input
                      type="text"
                      value={editingWord.nepali}
                      onChange={(e) => setEditingWord({ ...editingWord, nepali: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">English Translation</label>
                    <input
                      type="text"
                      value={editingWord.english}
                      onChange={(e) => setEditingWord({ ...editingWord, english: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phonetic Pronunciation</label>
                    <input
                      type="text"
                      value={editingWord.phonetic}
                      onChange={(e) => setEditingWord({ ...editingWord, phonetic: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={editingWord.category}
                      onChange={(e) => setEditingWord({ ...editingWord, category: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    >
                      <option value="River & Boating">River &amp; Boating</option>
                      <option value="Nature & Sacred">Nature &amp; Sacred</option>
                      <option value="Tools & Craft">Tools &amp; Craft</option>
                      <option value="Family & People">Family &amp; People</option>
                      <option value="Daily Life">Daily Life</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Example Usage Sentence</label>
                    <input
                      type="text"
                      value={editingWord.exampleSentence || ''}
                      onChange={(e) => setEditingWord({ ...editingWord, exampleSentence: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button onClick={() => setEditingWord(null)} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl">
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (!editingWord.tarahi.trim()) {
                        showNotificationMsg('Please enter Tarahi word');
                        return;
                      }
                      if (isAddingWord) {
                        const { id, ...rest } = editingWord;
                        addDictionaryWord(rest);
                        showNotificationMsg(`Added word ${editingWord.tarahi}`);
                      } else {
                        updateDictionaryWord(editingWord.id, editingWord);
                        showNotificationMsg(`Updated word ${editingWord.tarahi}`);
                      }
                      setEditingWord(null);
                    }}
                    className="bg-[#003893] hover:bg-blue-900 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Word</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 5. CULTURE DRESS & JEWELRY MANAGEMENT */}
      {/* ============================================================ */}
      {activeTab === 'dress' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-poppins">
                Traditional Culture Dress &amp; Silver Jewelry
              </h2>
              <p className="text-xs text-slate-500">
                Update traditional Gunya-Cholo, Hansuli necklaces, silver ornaments, and cultural craftsmanship details.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingDress({
                  id: '',
                  name: '',
                  nameNepali: '',
                  gender: 'women',
                  materials: 'Cotton, Silver Coin',
                  description: '',
                  significance: '',
                  image: DEFAULT_LOGO_URL,
                  features: ['Hand-woven', 'Ancestral Design']
                });
                setIsAddingDress(true);
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Add Dress / Jewelry Item</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {dressItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition space-y-4"
              >
                <div className="space-y-3">
                  <div className="w-full h-44 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
                    {item.image && item.image.trim() ? (
                      <img src={item.image.trim()} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-10 h-10 text-slate-400 opacity-40" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                      {item.gender === 'women' ? 'Women Attire' : item.gender === 'men' ? 'Men Attire' : 'Unisex Heritage'}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{item.materials}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg">{item.name}</h3>
                  <p className="text-xs text-slate-500 font-nepali">{item.nameNepali}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                  <div className="bg-red-50 p-3 rounded-xl border border-red-200 text-xs text-red-900">
                    <strong>Cultural Significance:</strong> {item.significance}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setEditingDress(item);
                      setIsAddingDress(false);
                    }}
                    className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Attire</span>
                  </button>
                  <button
                    onClick={() => {
                      deleteDressItem(item.id);
                      showNotificationMsg(`Deleted item ${item.name}`);
                    }}
                    className="text-xs font-bold text-red-600 hover:text-red-800 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-red-50 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Edit Dress Modal */}
          {editingDress && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h3 className="text-lg font-black text-slate-900 font-poppins">
                    {isAddingDress ? 'Add Dress / Jewelry Item' : `Edit Item: ${editingDress.name}`}
                  </h3>
                  <button onClick={() => setEditingDress(null)} className="text-slate-400 hover:text-slate-700 text-xl font-bold">
                    &times;
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Attire Name (English)</label>
                    <input
                      type="text"
                      value={editingDress.name}
                      onChange={(e) => setEditingDress({ ...editingDress, name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Name (Nepali देवनागरी)</label>
                    <input
                      type="text"
                      value={editingDress.nameNepali}
                      onChange={(e) => setEditingDress({ ...editingDress, nameNepali: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Gender Wearing</label>
                    <select
                      value={editingDress.gender}
                      onChange={(e) => setEditingDress({ ...editingDress, gender: e.target.value as any })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    >
                      <option value="women">Women Traditional Wear</option>
                      <option value="men">Men Traditional Wear</option>
                      <option value="both">Both / Universal Cultural Wear</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Materials / Craft Composition</label>
                    <input
                      type="text"
                      value={editingDress.materials}
                      onChange={(e) => setEditingDress({ ...editingDress, materials: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <DirectImageUploader
                      id="dress-direct-photo-upload"
                      label="Traditional Attire & Jewelry Photo"
                      value={editingDress.image}
                      onChange={(img) => setEditingDress({ ...editingDress, image: img })}
                      aspectRatio="video"
                      hint="Upload cultural attire photo directly from your device. Supports JPG, PNG, WEBP, or SVG."
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={editingDress.description}
                      onChange={(e) => setEditingDress({ ...editingDress, description: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Cultural Significance</label>
                    <textarea
                      rows={2}
                      value={editingDress.significance}
                      onChange={(e) => setEditingDress({ ...editingDress, significance: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button onClick={() => setEditingDress(null)} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl">
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (!editingDress.name.trim()) {
                        showNotificationMsg('Please enter attire name');
                        return;
                      }
                      if (isAddingDress) {
                        const { id, ...rest } = editingDress;
                        addDressItem(rest);
                        showNotificationMsg(`Added attire item ${editingDress.name}`);
                      } else {
                        updateDressItem(editingDress.id, editingDress);
                        showNotificationMsg(`Updated attire item ${editingDress.name}`);
                      }
                      setEditingDress(null);
                    }}
                    className="bg-[#003893] hover:bg-blue-900 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Attire Item</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 5B. BOTE TRADITIONAL COSTUMES & REGALIA */}
      {/* ============================================================ */}
      {activeTab === 'costumes' && <AdminCostumesManager />}

      {/* ============================================================ */}
      {/* 5C. REGISTERED COMMUNITY MEMBERS DIRECTORY */}
      {/* ============================================================ */}
      {activeTab === 'members' && <AdminMembersManager />}

      {/* ============================================================ */}
      {/* 5D. GOOGLE DRIVE COMMUNITY CLOUD STORAGE */}
      {/* ============================================================ */}
      {activeTab === 'gdrive' && <AdminGoogleDriveManager />}

      {/* ============================================================ */}
      {/* 6. BENTO GRID MATRIX CONFIGURATION */}
      {/* ============================================================ */}
      {activeTab === 'bento' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-black text-slate-900 font-poppins">
              Bento Grid Matrix Configuration
            </h2>
            <p className="text-xs text-slate-500">
              Customize the titles, badges, and headline messages in the homepage Bento Grid layout.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Header Pill Text</label>
              <input
                type="text"
                value={bentoConfig.pillText}
                onChange={(e) => updateBentoConfig({ pillText: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Main Bento Title</label>
              <input
                type="text"
                value={bentoConfig.title}
                onChange={(e) => updateBentoConfig({ title: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Bento Subtitle</label>
              <textarea
                rows={2}
                value={bentoConfig.subtitle}
                onChange={(e) => updateBentoConfig({ subtitle: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Hero Heritage Tag</label>
              <input
                type="text"
                value={bentoConfig.heritageTag}
                onChange={(e) => updateBentoConfig({ heritageTag: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Hero Heritage Title</label>
              <input
                type="text"
                value={bentoConfig.heritageTitle}
                onChange={(e) => updateBentoConfig({ heritageTitle: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Hero Heritage Description</label>
              <textarea
                rows={2}
                value={bentoConfig.heritageDesc}
                onChange={(e) => updateBentoConfig({ heritageDesc: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => showNotificationMsg('Bento Grid settings updated.')}
              className="bg-[#003893] hover:bg-blue-900 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow flex items-center gap-1.5"
            >
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Save Bento Changes</span>
            </button>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 7. CORE PILLARS CONFIGURATION */}
      {/* ============================================================ */}
      {activeTab === 'pillars' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-black text-slate-900 font-poppins">
              Core Pillars of Bote Community
            </h2>
            <p className="text-xs text-slate-500">
              Configure the 4 core pillar narratives that appear on the homepage.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Section Tag</label>
              <input
                type="text"
                value={pillarsConfig.tag}
                onChange={(e) => updatePillarsConfig({ tag: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Main Title</label>
              <input
                type="text"
                value={pillarsConfig.title}
                onChange={(e) => updatePillarsConfig({ title: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Pillars Overview Description</label>
              <textarea
                rows={2}
                value={pillarsConfig.desc}
                onChange={(e) => updatePillarsConfig({ desc: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
              />
            </div>

            {/* Pillar 1 */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold text-red-600 uppercase">Pillar 1: History &amp; Origins</span>
              <input
                type="text"
                value={pillarsConfig.p1Title}
                onChange={(e) => updatePillarsConfig({ p1Title: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900"
              />
              <textarea
                rows={2}
                value={pillarsConfig.p1Desc}
                onChange={(e) => updatePillarsConfig({ p1Desc: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900"
              />
            </div>

            {/* Pillar 2 */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold text-red-600 uppercase">Pillar 2: Culture &amp; River Rituals</span>
              <input
                type="text"
                value={pillarsConfig.p2Title}
                onChange={(e) => updatePillarsConfig({ p2Title: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900"
              />
              <textarea
                rows={2}
                value={pillarsConfig.p2Desc}
                onChange={(e) => updatePillarsConfig({ p2Desc: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900"
              />
            </div>

            {/* Pillar 3 */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold text-red-600 uppercase">Pillar 3: Bote Language (Tarahi)</span>
              <input
                type="text"
                value={pillarsConfig.p3Title}
                onChange={(e) => updatePillarsConfig({ p3Title: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900"
              />
              <textarea
                rows={2}
                value={pillarsConfig.p3Desc}
                onChange={(e) => updatePillarsConfig({ p3Desc: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900"
              />
            </div>

            {/* Pillar 4 */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold text-red-600 uppercase">Pillar 4: Culture Dress &amp; Jewelry</span>
              <input
                type="text"
                value={pillarsConfig.p4Title}
                onChange={(e) => updatePillarsConfig({ p4Title: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900"
              />
              <textarea
                rows={2}
                value={pillarsConfig.p4Desc}
                onChange={(e) => updatePillarsConfig({ p4Desc: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => showNotificationMsg('Core Pillars updated successfully.')}
              className="bg-[#003893] hover:bg-blue-900 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow flex items-center gap-1.5"
            >
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Save Core Pillars</span>
            </button>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 8. SETTINGS: THEMES, LOGOS, PASSCODE & SITE IDENTITY */}
      {/* ============================================================ */}
      {(activeTab === 'settings' || activeTab === 'security') && (
        <div className="space-y-8">
          {/* Admin Notice Banner */}
          <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-red-900 text-white p-5 rounded-3xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h2 className="text-base font-extrabold font-poppins">
                  Admin Exclusive Settings &amp; Customization
                </h2>
                <p className="text-xs text-white/80">
                  Manage live census statistics (Bote population, council wards, scholarship fund, Indigenous pride), membership registry reviews, automate reload engine, and branding themes.
                </p>
              </div>
            </div>
            <span className="text-[11px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 rounded-full font-bold">
              Admin Authenticated
            </span>
          </div>

          {/* ============================================================ */}
          {/* MASTER ONE-TIME SETUP & REAL-TIME BROADCAST WIDGET */}
          {/* ============================================================ */}
          <AdminMasterOneTimeSetup onNavigateToPublic={() => setCurrentTab('home')} />

          {/* ============================================================ */}
          {/* COMMUNITY KEY METRICS & AUTOMATE RELOAD & MEMBER DETAILS */}
          {/* ============================================================ */}
          <AdminSettingsMetricsAndMembers />

          {/* ============================================================ */}
          {/* UNIFIED OFFICIAL LOGO (HEADER, FOOTER, ID CARD & FAVICON)    */}
          {/* ============================================================ */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 font-poppins flex items-center gap-2">
                  <Upload className="w-5 h-5 text-[#003893]" />
                  <span>Official Logo</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  One official emblem synced across the Header, Footer, Membership ID Cards, and browser favicon.
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  setUnifiedLogoDraft(DEFAULT_LOGO_URL);
                  resetLogos();
                  await saveUnifiedLogo(DEFAULT_LOGO_URL);
                  showNotificationMsg('Official logo reset across header, footer, ID cards, and favicon.');
                }}
                className="text-xs font-semibold text-slate-600 hover:text-red-700 bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-200 px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Official Default</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <div className="space-y-4">
                <DirectImageUploader
                  id="admin-unified-official-logo-uploader"
                  label="Upload Official Logo (PNG, WebP, SVG)"
                  value={unifiedLogoDraft}
                  onChange={(newVal) => setUnifiedLogoDraft(newVal)}
                  aspectRatio="square"
                  maxDimension={512}
                  hint="Auto-compressed to crisp WebP (max 512px) for fast page loads."
                />
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600">Or paste image URL</label>
                  <input
                    type="url"
                    value={unifiedLogoDraft}
                    onChange={(e) => setUnifiedLogoDraft(e.target.value)}
                    placeholder="https://... or /uploads/..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#003893] bg-white font-mono"
                  />
                </div>
                <button
                  type="button"
                  disabled={isSavingUnifiedLogo}
                  onClick={async () => {
                    try {
                      setIsSavingUnifiedLogo(true);
                      const safe = unifiedLogoDraft && unifiedLogoDraft.trim() ? unifiedLogoDraft.trim() : DEFAULT_LOGO_URL;
                      const ok = await saveUnifiedLogo(safe);
                      if (ok) {
                        setHeaderLogo(safe);
                        setFooterLogo(safe);
                        showNotificationMsg('Official logo saved and applied everywhere.');
                      } else {
                        showNotificationMsg('Logo save failed. Check the sync error banner above and retry.');
                      }
                    } finally {
                      setIsSavingUnifiedLogo(false);
                    }
                  }}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#003893] hover:bg-blue-900 transition flex items-center justify-center gap-2 shadow-xs disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingUnifiedLogo ? 'Saving Official Logo...' : 'Save Official Logo Everywhere'}</span>
                </button>
              </div>

              {/* Live Unified Preview */}
              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Live Preview</p>
                <div className="bg-white rounded-xl p-4 border border-slate-200 flex items-center gap-3 border-b-2 border-b-[#DC143C]">
                  <img
                    src={resolveAssetUrl(unifiedLogoDraft || DEFAULT_LOGO_URL)}
                    alt="Header preview"
                    className="w-11 h-11 rounded-full object-cover border-2 border-[#DC143C] bg-white shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">Bote Youth Community Nepal</div>
                    <div className="text-[11px] text-slate-500">Top Navigation Header</div>
                  </div>
                </div>
                <div className="bg-[#0b1329] rounded-xl p-4 border border-slate-800 flex items-center gap-3">
                  <img
                    src={resolveAssetUrl(unifiedLogoDraft || DEFAULT_LOGO_URL)}
                    alt="Footer preview"
                    className="w-11 h-11 rounded-full object-cover border-2 border-amber-400 bg-white shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">Bote Youth Community Nepal</div>
                    <div className="text-[11px] text-slate-400">Footer, Membership ID Card &amp; Favicon</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Collapsible Advanced Override */}
            <div className="pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAdvancedLogoOverrides((prev) => !prev)}
                className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                {showAdvancedLogoOverrides ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                <span>Advanced: Set separate header &amp; footer logos</span>
              </button>

              {showAdvancedLogoOverrides && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                    <label className="block text-xs font-bold text-slate-800">Header Logo URL</label>
                    <input
                      type="url"
                      value={headerLogo}
                      onChange={(e) => setHeaderLogo(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white font-mono"
                    />
                    <button
                      type="button"
                      disabled={isSavingHeaderLogo}
                      onClick={async () => {
                        setIsSavingHeaderLogo(true);
                        try {
                          await saveHeaderLogo(headerLogo);
                          showNotificationMsg('Header logo updated.');
                        } finally {
                          setIsSavingHeaderLogo(false);
                        }
                      }}
                      className="px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 disabled:opacity-50 cursor-pointer"
                    >
                      {isSavingHeaderLogo ? 'Saving...' : 'Save Header Only'}
                    </button>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                    <label className="block text-xs font-bold text-slate-800">Footer Logo URL</label>
                    <input
                      type="url"
                      value={footerLogo}
                      onChange={(e) => setFooterLogo(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white font-mono"
                    />
                    <button
                      type="button"
                      disabled={isSavingFooterLogo}
                      onClick={async () => {
                        setIsSavingFooterLogo(true);
                        try {
                          await saveFooterLogo(footerLogo);
                          showNotificationMsg('Footer logo updated.');
                        } finally {
                          setIsSavingFooterLogo(false);
                        }
                      }}
                      className="px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 disabled:opacity-50 cursor-pointer"
                    >
                      {isSavingFooterLogo ? 'Saving...' : 'Save Footer Only'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Header Flag (Animated GIF Supported - Raw Frame Preservation) */}
          <AdminHeaderFlagManager showNotification={showNotificationMsg} />

          {/* Site Logo & Open Graph (og:image) Settings */}
          <AdminOgImageSettings showNotification={showNotificationMsg} />

          {/* Option 3 & Option 4: Direct Public Live Update & Republic Options */}
          <AdminDirectPublicAndRepublicOptions
            onNavigateHome={() => setCurrentTab('home')}
            showNotification={showNotificationMsg}
          />

          {/* Option 5: Editable Table & Card Form - Karmaiya Central Office Full Details */}
          <AdminCentralOfficeEditor
            onNavigateToPublic={() => setCurrentTab('home')}
            showNotification={showNotificationMsg}
          />

          {/* Option 6 & Option 7: Website Favicon & Google Analytics Measurement ID */}
          <AdminAnalyticsAndFaviconSettings
            showNotification={showNotificationMsg}
          />

          {/* Change Passcode */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl font-black text-slate-900 font-poppins flex items-center gap-2">
                <Key className="w-5 h-5 text-amber-500" />
                <span>Change Administrator Passcode</span>
              </h2>
              <p className="text-xs text-slate-500">
                Update the master administrative passcode to ensure only you and authorized leaders can access this management panel.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Current Passcode</label>
                <input
                  type="password"
                  value={oldPass}
                  onChange={(e) => setOldPass(e.target.value)}
                  placeholder="Enter current passcode..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New Passcode (min 4 characters)</label>
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Enter new passcode..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 font-mono"
                />
              </div>
            </div>

            {passMessage && (
              <div
                className={`p-3 rounded-xl text-xs font-medium max-w-xl ${
                  passMessage.success
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {passMessage.text}
              </div>
            )}

            <div>
              <button
                onClick={() => {
                  const res = changeAdminPasscode(oldPass, newPass);
                  setPassMessage({ text: res.message, success: res.success });
                  if (res.success) {
                    setOldPass('');
                    setNewPass('');
                    showNotificationMsg('Master Admin Passcode updated!');
                  }
                }}
                className="bg-[#003893] hover:bg-blue-900 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow flex items-center gap-1.5"
              >
                <Lock className="w-4 h-4 text-amber-300" />
                <span>Update Admin Passcode</span>
              </button>
            </div>
          </div>

          {/* Site Identity & Contacts - Real-Time Broadcast */}
          <AdminSiteIdentityForm />

          {/* Website Domains & DNS Management (.org, .com, .org.np) */}
          <AdminDomainsManager />

          {/* Authorized Google Accounts & Gmail Access */}
          <AdminGmailAccessManager />

          {/* Factory Reset */}
          <div className="bg-red-50 rounded-3xl p-6 border border-red-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-red-900">Reset Content to Factory Defaults</h3>
              <p className="text-xs text-red-700">
                Restore initial seed data for all leaders, traditions, dress items, and Tarahi dictionary.
              </p>
            </div>
            <button
              onClick={() => {
                resetAllToDefaults();
                showNotificationMsg('All content reset to original defaults.');
              }}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All to Defaults</span>
            </button>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
}
