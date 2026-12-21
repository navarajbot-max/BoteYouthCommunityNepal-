/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MapPin, Phone, Mail, ShieldCheck, ArrowUpRight, Clock } from 'lucide-react';
import { TabType } from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';
import { DEFAULT_LOGO_URL } from '../data/communityData';
import SocialLinksBar from './SocialLinksBar';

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
            <div className="flex items-center gap-3.5">
              <img
                src={logoSrc}
                alt="Bote Youth Community official logo"
                className="w-14 h-14 sm:w-16 sm:h-16 md:w-[72px] md:h-[72px] rounded-xl object-contain bg-white border-2 border-white/85 shadow-md p-1 shrink-0"
                width={72}
                height={72}
                loading="lazy"
                decoding="async"
              />
              <div>
                <p className="font-display font-bold text-base text-white leading-tight">
                  {isNepali ? 'बोटे युवा समुदाय नेपाल' : 'Bote Youth Community Nepal'}
                </p>
                <p className="text-xs sm:text-sm text-blue-100 mt-0.5">
                  {isNepali ? 'कर्मैया, सर्लाही जिल्ला' : 'Karmaiya, Sarlahi District'}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-blue-100 max-w-[42ch]">
              {isNepali
                ? 'बागमती तथा नारायणी नदी तटीय बोटे आदिवासी सम्पदा, तराही भाषा संरक्षण र युवा नेतृत्व सशक्तीकरणको आधिकारिक द्विभाषिक पोर्टल।'
                : 'Official bilingual civic & cultural portal safeguarding Bagmati river heritage, revitalizing the Tarahi Bote dialect, and connecting members nationwide.'}
            </p>
            <div className="pt-1 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                {isNepali ? 'सामाजिक सञ्जाल' : 'Follow Us'}
              </p>
              <SocialLinksBar variant="on-dark" />
            </div>
          </div>

          {/* Portal Links */}
          <div>
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white mb-3">
              {isNepali ? 'मुख्य सेवा' : 'Portal'}
            </h3>
            <ul className="space-y-2.5 text-sm text-blue-100">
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
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white mb-3">
              {isNepali ? 'सम्पदा र समुदाय' : 'Community'}
            </h3>
            <ul className="space-y-2.5 text-sm text-blue-100">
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
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white mb-3">
              {isNepali ? 'केन्द्रीय कार्यालय' : 'Central Office'}
            </h3>
            <ul className="space-y-3 text-sm text-blue-100">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-amber-200" aria-hidden="true" />
                <span>
                  {centralOffice?.villageSettlement || 'Karmaiya'},{' '}
                  {centralOffice?.wardNo || 'Ward No. 11'},{' '}
                  {centralOffice?.municipality || 'Bagmati Municipality'},{' '}
                  {centralOffice?.district || 'Sarlahi'}{' '}
                  {centralOffice?.postalCode || '45800'}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0 text-amber-200" aria-hidden="true" />
                <a
                  href={`tel:${centralOffice?.primaryPhone || '+977-9806389212'}`}
                  className="hover:text-white tabular-nums"
                >
                  {centralOffice?.primaryPhone || '+977-9806389212'}
                </a>
                {centralOffice?.secondaryPhone &&
                  centralOffice.secondaryPhone !== centralOffice.primaryPhone &&
                  !centralOffice.secondaryPhone.includes('9800000001') && (
                    <>
                      <span aria-hidden="true" className="text-blue-200/60">·</span>
                      <a
                        href={`tel:${centralOffice.secondaryPhone}`}
                        className="hover:text-white tabular-nums"
                      >
                        {centralOffice.secondaryPhone}
                      </a>
                    </>
                  )}
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0 text-amber-200" aria-hidden="true" />
                <a
                  href={`mailto:${centralOffice?.officialEmail || siteIdentity?.contactEmail || 'boteyouthcommunitynepal@gmail.com'}`}
                  className="truncate hover:text-white"
                >
                  {centralOffice?.officialEmail || siteIdentity?.contactEmail || 'boteyouthcommunitynepal@gmail.com'}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 mt-0.5 shrink-0 text-amber-200" aria-hidden="true" />
                <span className="leading-snug">
                  {centralOffice?.officeHours ||
                    (isNepali ? 'आइतबार – शुक्रबार: बिहान १०:०० – बेलुका ५:००' : 'Sun – Fri: 10:00 AM – 5:00 PM')}
                </span>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => setCurrentTab('admin')}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md bg-[#DC143C] hover:bg-[#B81031] text-white text-sm font-semibold cursor-pointer transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isNepali ? 'व्यवस्थापक प्यानल' : 'Admin Panel'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm text-blue-100 text-center sm:text-left">
          <p>
            © {new Date().getFullYear()} Bote Youth Community Nepal ·{' '}
            {centralOffice?.daoRegistrationNo
              ? centralOffice.daoRegistrationNo.split('(')[0].trim()
              : 'DAO Reg. 142/080/081'}
            {' · '}
            {centralOffice?.swcAffiliationNo
              ? centralOffice.swcAffiliationNo.split('(')[0].trim()
              : 'SWC 56214'}
          </p>
          <p>{t('footer.rights', 'Honoring Indigenous Water Traditions.')}</p>
        </div>
      </div>
    </footer>
  );
}
