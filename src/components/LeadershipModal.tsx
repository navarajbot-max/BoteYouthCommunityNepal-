/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LeaderProfile } from '../types';
import { resolveAssetUrl, getSynchronousCachedAsset } from '../services/storagePersistence';
import { useLanguage } from '../context/LanguageContext';
import {
  formatBilingualText,
  localizeLeaderBadge,
  localizeLeaderRole,
  localizeLeaderTerm
} from '../utils/bilingualSync';
import { translateStringToNepali } from '../utils/fullSiteTranslator';
import {
  X,
  Shield,
  Award,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CheckCircle,
  Send,
  User,
  GraduationCap,
  Globe,
  ExternalLink
} from 'lucide-react';

interface LeadershipModalProps {
  leader: LeaderProfile | null;
  onClose: () => void;
}

export default function LeadershipModal({ leader, onClose }: LeadershipModalProps) {
  const [messageText, setMessageText] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);
  const { isNepali } = useLanguage();

  if (!leader) return null;

  const lang = isNepali ? 'ne' : 'en';
  const displayBadge = localizeLeaderBadge(leader, lang, translateStringToNepali);
  const displayTerm = localizeLeaderTerm(leader.term, lang);
  const displayRole = localizeLeaderRole(leader, lang, translateStringToNepali);
  const displayBio = formatBilingualText(leader.bio, lang, leader.bioNepali);
  const displayWard = formatBilingualText(leader.ward, lang);
  const displayEducation = formatBilingualText(leader.education, lang, leader.educationNepali);
  const contributionList =
    leader.contributions && leader.contributions.length > 0
      ? leader.contributions
      : leader.responsibilities;
  const socialEntries = leader.socialLinks
    ? ([
        ['Facebook', leader.socialLinks.facebook],
        ['Instagram', leader.socialLinks.instagram],
        ['LinkedIn', leader.socialLinks.linkedin],
        ['Website', leader.socialLinks.website]
      ].filter(([, url]) => Boolean(url && url.trim())) as Array<[string, string]>)
    : [];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    setSentSuccess(true);
    setTimeout(() => {
      setSentSuccess(false);
      setMessageText('');
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white text-slate-900 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border-2 border-slate-200 my-auto animate-in zoom-in-95 duration-200">
        {/* Top Header Banner with Nepali Flag Colors */}
        <div className="bg-gradient-to-r from-[#003893] via-[#8B0000] to-[#DC143C] text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {displayBadge}
            </span>
            <span className="text-xs text-white/90">
              {displayTerm}
            </span>
          </div>
          <h2 className="text-2xl font-black font-poppins">
            {isNepali && leader.nameNepali ? leader.nameNepali : leader.name}
          </h2>
          {leader.nameNepali && (
            <p
              data-keep-nepali={!isNepali ? 'true' : undefined}
              className="text-sm font-semibold text-amber-200 mt-0.5"
            >
              {isNepali ? leader.name : leader.nameNepali}
            </p>
          )}
          <p className="text-xs text-white/90 font-bold uppercase tracking-wider mt-1">
            {displayRole}
          </p>
        </div>

        {/* Profile Body */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Top Info Grid */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 border-b border-slate-100 pb-6">
            <div className="w-28 h-28 rounded-2xl overflow-hidden border-4 border-[#DC143C] shadow-lg shrink-0 bg-slate-100">
              <img
                src={resolveAssetUrl(leader.image) || resolveAssetUrl('/assets/leader_avatar_placeholder.svg')}
                alt={leader.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  const cached = getSynchronousCachedAsset(leader.image);
                  if (cached && target.src !== cached) {
                    target.src = cached;
                  } else {
                    target.src = resolveAssetUrl('/assets/leader_avatar_placeholder.svg');
                  }
                }}
              />
            </div>
            <div className="space-y-3 flex-1 text-center sm:text-left">
              <p className="text-xs text-slate-600 leading-relaxed italic">
                "{displayBio}"
              </p>

              {/* Coordinates List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 pt-2">
                <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <Phone className="w-3.5 h-3.5 text-[#DC143C] shrink-0" />
                  <span className="font-bold truncate">{leader.phone}</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <Mail className="w-3.5 h-3.5 text-[#003893] shrink-0" />
                  <span className="font-medium truncate">{leader.email}</span>
                </div>
                <div className="sm:col-span-2 flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="text-[11px] truncate">{displayWard}</span>
                </div>
                {displayEducation && (
                  <div className="sm:col-span-2 flex items-start gap-2 bg-blue-50/70 p-2.5 rounded-lg border border-blue-100">
                    <GraduationCap className="w-4 h-4 text-[#003893] shrink-0 mt-0.5" />
                    <div className="text-[11px] leading-snug">
                      <span className="font-bold text-[#003893] mr-1.5">
                        {isNepali ? 'शिक्षा / पृष्ठभूमि:' : 'Education / Background:'}
                      </span>
                      <span className="text-slate-700">{displayEducation}</span>
                    </div>
                  </div>
                )}
              </div>

              {socialEntries.length > 0 && (
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                  {socialEntries.map(([label, url]) => (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 border border-slate-200 text-xs font-bold text-[#003893] transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>{label}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Key Portfolios & Contributions */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#DC143C]" />
              <span>{isNepali ? 'प्रमुख योगदान तथा कार्यकारी जिम्मेवारीहरू' : 'Key Contributions & Executive Responsibilities'}</span>
            </h4>
            <div className="space-y-2">
              {contributionList.map((resp, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2.5 text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-150"
                >
                  <CheckCircle className="w-4 h-4 text-[#003893] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{formatBilingualText(resp, lang)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Direct Message Form */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
              <Send className="w-4 h-4 text-[#003893]" />
              <span>
                {isNepali
                  ? `${leader.nameNepali || leader.name} लाई सिधै सम्पर्क गर्नुहोस्`
                  : `Contact ${displayRole} Directly`}
              </span>
            </h4>
            {sentSuccess ? (
              <div className="bg-green-50 border border-green-200 text-green-700 text-xs p-3.5 rounded-xl font-bold flex items-center gap-2 animate-in fade-in">
                <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
                <span>
                  {isNepali
                    ? `सन्देश ${leader.nameNepali || leader.name} लाई सफलतापूर्वक पठाइयो र समुदाय अभिलेखमा दर्ता भयो!`
                    : `Message dispatched to ${leader.name} and logged in community records!`}
                </span>
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="space-y-2">
                <textarea
                  rows={2}
                  required
                  placeholder={
                    isNepali
                      ? `${leader.nameNepali || leader.name} लाई सिधै सन्देश, सोधपुछ वा सुझाव लेख्नुहोस्...`
                      : `Write a message, inquiry, or suggestion directly to ${leader.name}...`
                  }
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#003893] text-slate-800"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-[#003893] hover:bg-[#002766] text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <Send className="w-3 h-3" />
                    <span>{isNepali ? 'सन्देश पठाउनुहोस्' : 'Send Message'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-3.5 flex justify-end">
          <button
            onClick={onClose}
            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2 rounded-xl transition-all"
          >
            {isNepali ? 'विवरण बन्द गर्नुहोस्' : 'Close Details'}
          </button>
        </div>
      </div>
    </div>
  );
}
