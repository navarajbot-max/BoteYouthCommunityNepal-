/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MapPin, Phone, Mail, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { TabType } from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';
import { DEFAULT_LOGO_URL } from '../data/communityData';

interface FooterProps {
  setCurrentTab: (tab: TabType) => void;
  openCustomizer?: () => void;
}

export default function Footer({ setCurrentTab }: FooterProps) {
  const { siteIdentity, centralOffice } = useCommunityData();
  const { isNepali, t } = useLanguage();
  const logoSrc =
    (siteIdentity?.footerLogo && siteIdentity.footerLogo.trim()) ||
    siteIdentity?.headerLogo ||
    DEFAULT_LOGO_URL;

  return (
    <footer className="w-full border-t-4 border-[#DC143C] bg-[#003893] dark:bg-[#001F52] text-white mt-auto pb-16 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src={logoSrc}
                alt="Bote Youth Community official logo"
                className="w-10 h-10 rounded-lg object-contain bg-white border border-white/80 p-0.5 shrink-0"
                width={40}
                height={40}
                loading="lazy"
              />
              <div>
                <p className="font-display font-bold text-sm text-white leading-tight">
                  {isNepali ? 'बोटे युवा समुदाय नेपाल' : 'Bote Youth Community Nepal'}
                </p>
                <p className="text-[11px] text-blue-100">
                  {isNepali ? 'कर्मैया, सर्लाही जिल्ला' : 'Karmaiya, Sarlahi District'}
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-blue-100/90">
              {isNepali
                ? 'बागमती तथा नारायणी नदी तटीय बोटे आदिवासी सम्पदा, तराही भाषा संरक्षण र युवा नेतृत्व सशक्तीकरणको आधिकारिक द्विभाषिक पोर्टल।'
                : 'Official bilingual civic & cultural portal safeguarding Bagmati river heritage, revitalizing the Tarahi Bote dialect, and connecting members nationwide.'}
            </p>
          </div>

          {/* Portal Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              {isNepali ? 'मुख्य सेवा' : 'Portal'}
            </h3>
            <ul className="space-y-2 text-xs text-blue-100">
              {(
                [
                  ['home', t('nav.home', 'Home')],
                  ['notices', t('nav.notices', 'Public Notices')],
                  ['donation', t('nav.donation', 'Donation')],
                  ['digital-id', t('nav.digital_id', 'Digital ID Portal')],
                  ['join', t('nav.join', 'Join Us')]
                ] as Array<[TabType, string]>
              ).map(([tab, label]) => (
                <li key={tab}>
                  <button
                    type="button"
                    onClick={() => setCurrentTab(tab)}
                    className="hover:text-white hover:underline underline-offset-2 transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Community & Heritage */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              {isNepali ? 'सम्पदा र समुदाय' : 'Community'}
            </h3>
            <ul className="space-y-2 text-xs text-blue-100">
              {(
                [
                  ['history', t('nav.bote_story', 'Bote Story')],
                  ['dress', t('nav.culture_dress', 'Culture & Dress')],
                  ['community', t('nav.community', 'Community Hub')],
                  ['leaders', t('nav.leaders', 'Executive Leaders')],
                  ['scholarships', t('nav.scholarships', 'Scholarships & Grants')]
                ] as Array<[TabType, string]>
              ).map(([tab, label]) => (
                <li key={tab}>
                  <button
                    type="button"
                    onClick={() => setCurrentTab(tab)}
                    className="hover:text-white hover:underline underline-offset-2 transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Central Office */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              {isNepali ? 'केन्द्रीय कार्यालय' : 'Central Office'}
            </h3>
            <ul className="space-y-2.5 text-xs text-blue-100">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-rose-300" />
                <span>
                  {centralOffice?.villageSettlement || 'Karmaiya'}, Ward {centralOffice?.wardNo || '11'},{' '}
                  {centralOffice?.district || 'Sarlahi'}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 shrink-0 text-rose-300" />
                <a
                  href={`tel:${centralOffice?.primaryPhone || siteIdentity?.contactPhone || '+977-9800000001'}`}
                  className="hover:text-white tabular-nums"
                >
                  {centralOffice?.primaryPhone || siteIdentity?.contactPhone || '+977-9800000001'}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 shrink-0 text-rose-300" />
                <a
                  href={`mailto:${centralOffice?.officialEmail || siteIdentity?.contactEmail || 'boteyouthcommunitynepal@gmail.com'}`}
                  className="truncate hover:text-white"
                >
                  {centralOffice?.officialEmail || siteIdentity?.contactEmail || 'boteyouthcommunitynepal@gmail.com'}
                </a>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => setCurrentTab('admin')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#DC143C] hover:bg-[#B81031] text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{isNepali ? 'व्यवस्थापक प्यानल' : 'Admin Panel'}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-blue-100">
          <p>© {new Date().getFullYear()} Bote Youth Community Nepal. All rights reserved.</p>
          <p>{t('footer.rights', 'Honoring Indigenous Water Traditions.')}</p>
        </div>
      </div>
    </footer>
  );
}
