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
import { formatBilingualText, latinDigitsToDevanagari } from '../utils/bilingualSync';
import SocialLinksBar from './SocialLinksBar';
import InteractiveWaveDivider from './InteractiveWaveDivider';
import { RhododendronMotif } from './NepaliHeritageMotifs';

interface FooterProps {
  setCurrentTab: (tab: TabType) => void;
  openCustomizer?: () => void;
}

export default function Footer({ setCurrentTab }: FooterProps) {
  const { siteIdentity, centralOffice } = useCommunityData();
  const { isNepali, t } = useLanguage();
  const lang = isNepali ? 'ne' : 'en';
  const logoSrc =
    (siteIdentity?.footerLogo && siteIdentity.footerLogo.trim()) ||
    siteIdentity?.headerLogo ||
    DEFAULT_LOGO_URL;
  const currentYear = new Date().getFullYear();
  const dynamicYearEnabled = siteIdentity?.copyrightDynamicYear !== false;
  const customYearRaw = (siteIdentity?.copyrightCustomYear || '').trim();
  const startYearRaw = (siteIdentity?.copyrightStartYear || '').trim();
  const yearRangeEn = dynamicYearEnabled
    ? /^\d{4}$/.test(startYearRaw) && Number(startYearRaw) >= 1900 && Number(startYearRaw) < currentYear
      ? `${startYearRaw}–${currentYear}`
      : String(currentYear)
    : customYearRaw || String(currentYear);
  const yearRangeLabel = isNepali ? latinDigitsToDevanagari(yearRangeEn) : yearRangeEn;

  const copyrightHolder = isNepali
    ? (siteIdentity?.copyrightHolderNe && siteIdentity.copyrightHolderNe.trim()) || 'बोटे युवा समुदाय नेपाल'
    : (siteIdentity?.copyrightHolder && siteIdentity.copyrightHolder.trim()) || 'Bote Youth Community Nepal';

  const customCopyrightTemplate = isNepali
    ? (siteIdentity?.copyrightCustomTextNe || siteIdentity?.copyrightCustomText || '').trim()
    : (siteIdentity?.copyrightCustomText || '').trim();
  const copyrightStatement = customCopyrightTemplate
    ? customCopyrightTemplate.replace(/\{year\}/gi, yearRangeLabel)
    : `© ${yearRangeLabel} ${copyrightHolder}`;

  const allRightsText = isNepali
    ? (siteIdentity?.copyrightAllRightsTextNe !== undefined
        ? siteIdentity.copyrightAllRightsTextNe
        : 'सर्वाधिकार सुरक्षित।').trim()
    : (siteIdentity?.copyrightAllRightsText !== undefined
        ? siteIdentity.copyrightAllRightsText
        : 'All Rights Reserved.').trim();

  const rightsText = isNepali
    ? (siteIdentity?.copyrightRightsTextNe && siteIdentity.copyrightRightsTextNe.trim()) ||
      t('footer.rights', 'आदिवासी जल परम्पराको सम्मान।')
    : (siteIdentity?.copyrightRightsText && siteIdentity.copyrightRightsText.trim()) ||
      t('footer.rights', 'Honoring Indigenous Water Traditions.');

  const showRegistrationDetails = siteIdentity?.showRegistrationDetails !== false;
  const showSocialLinksInFooter = siteIdentity?.showSocialLinksInFooter !== false;
  const showAdminShortcutInFooter = siteIdentity?.showAdminShortcutInFooter !== false;

  const footerDescription = isNepali
    ? (siteIdentity?.footerDescriptionNe && siteIdentity.footerDescriptionNe.trim()) ||
      'बागमती तथा नारायणी नदी तटीय बोटे आदिवासी सम्पदा, तराही भाषा संरक्षण र युवा नेतृत्व सशक्तीकरणको आधिकारिक द्विभाषिक पोर्टल।'
    : (siteIdentity?.footerDescription && siteIdentity.footerDescription.trim()) ||
      'Official bilingual civic & cultural portal safeguarding Bagmati river heritage, revitalizing the Tarahi Bote dialect, and connecting members nationwide.';

  const showDeveloperCredit = siteIdentity?.showDeveloperCredit !== false;
  const developerCredit =
    (siteIdentity?.developerCredit && siteIdentity.developerCredit.trim()) ||
    'Developed by Navaraj Bot';
  const rawCreditUrl = (siteIdentity?.developerCreditUrl || '').trim();
  const safeCreditUrl = (() => {
    if (!rawCreditUrl) return '';
    try {
      const parsed = new URL(rawCreditUrl);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
    } catch {
      return '';
    }
  })();
  const rawRegDate = (siteIdentity?.organizationRegistrationDate || '').trim();
  const formattedRegDate = React.useMemo(() => {
    if (!rawRegDate) return '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawRegDate)) {
      return isNepali ? latinDigitsToDevanagari(rawRegDate) : rawRegDate;
    }
    if (isNepali) {
      return latinDigitsToDevanagari(rawRegDate);
    }
    const [year, month, day] = rawRegDate.split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    if (Number.isNaN(parsed.getTime())) return rawRegDate;
    return parsed.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    });
  }, [rawRegDate, isNepali]);

  return (
    <div className="w-full mt-auto">
      <InteractiveWaveDivider variant="to-footer" />
      <footer className="relative overflow-hidden w-full bg-[#003893] dark:bg-[#001F52] text-white pb-16 md:pb-0">
        {/* Subtle animated waving silk sheen inside footer */}
        <div
          aria-hidden="true"
          className="bycn-hero-silk-sweep pointer-events-none absolute -inset-y-10 -inset-x-24 opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute bottom-4 right-5 opacity-20"
        >
          <RhododendronMotif size={72} variant="white" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr] gap-8 lg:gap-12 items-start">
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
            <p className="text-sm leading-relaxed text-blue-100 max-w-[46ch]">
              {footerDescription}
            </p>
            {showSocialLinksInFooter && (
              <div className="pt-1 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                  {isNepali ? 'सामाजिक सञ्जाल' : 'Follow Us'}
                </p>
                <SocialLinksBar variant="on-dark" />
              </div>
            )}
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
                  {formatBilingualText(centralOffice?.villageSettlement || 'Karmaiya', lang)},{' '}
                  {formatBilingualText(centralOffice?.wardNo || 'Ward No. 11', lang)},{' '}
                  {formatBilingualText(centralOffice?.municipality || 'Bagmati Municipality', lang)},{' '}
                  {formatBilingualText(centralOffice?.district || 'Sarlahi', lang)}{' '}
                  {formatBilingualText(centralOffice?.postalCode || '45800', lang)}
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
                  {formatBilingualText(
                    centralOffice?.officeHours || 'Sun – Fri: 10:00 AM – 5:00 PM',
                    lang,
                    isNepali ? 'आइतबार – शुक्रबार: बिहान १०:०० – बेलुका ५:००' : undefined
                  )}
                </span>
              </li>
              {showAdminShortcutInFooter && (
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
              )}
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-white/15 space-y-2 text-xs sm:text-sm text-blue-100 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>
              {copyrightStatement}
              {allRightsText ? ` ${allRightsText}` : ''}
              {showRegistrationDetails && formattedRegDate && (
                <>
                  {' · '}
                  <span className="whitespace-nowrap">
                    {isNepali ? `दर्ता मिति: ${formattedRegDate}` : `Reg. Date: ${formattedRegDate}`}
                  </span>
                </>
              )}
            </p>
            <p>{rightsText}</p>
          </div>
          {showDeveloperCredit && (
            <p
              data-keep-nepali="true"
              className="text-[11px] sm:text-xs text-blue-200/75 text-center sm:text-right tracking-wide"
            >
              {safeCreditUrl ? (
                <a
                  href={safeCreditUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline underline-offset-2 transition-colors"
                >
                  {developerCredit}
                </a>
              ) : (
                developerCredit
              )}
            </p>
          )}
        </div>
        </div>
      </footer>
    </div>
  );
}
