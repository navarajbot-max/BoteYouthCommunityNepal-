/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  Printer,
  Download,
  FileDown,
  RotateCw,
  ShieldCheck,
  UserPlus,
  AlertCircle,
  IdCard
} from 'lucide-react';
import { RegisteredMember, TabType } from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';
import { communityRepository } from '../services/communityRepository';
import { DEFAULT_LOGO_URL } from '../data/communityData';
import QrCodeSvg from '../components/QrCodeSvg';
import {
  downloadElementAsId1Pdf,
  downloadElementAsPng,
  triggerIdCardPrint
} from '../utils/idCardExport';

interface DigitalIdViewProps {
  setCurrentTab: (tab: TabType) => void;
}

function formatIssueDate(iso?: string): string {
  if (!iso) return '2026-01-01';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toISOString().slice(0, 10);
}

function formatExpiryDate(iso?: string): string {
  const base = iso ? new Date(iso) : new Date();
  if (Number.isNaN(base.getTime())) return '2028-01-01';
  const exp = new Date(base);
  exp.setFullYear(exp.getFullYear() + 2);
  return exp.toISOString().slice(0, 10);
}

function CardFaceFront({
  member,
  logoSrc,
  cardRef
}: {
  member: RegisteredMember;
  logoSrc: string;
  cardRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const memberId = member.membershipId || member.id;
  const issueDate = formatIssueDate(member.registeredAt);
  const expiryDate = formatExpiryDate(member.registeredAt);
  const qrValue = `https://boteyouthcommunity.org.np/#digital-id?id=${encodeURIComponent(memberId)}`;
  const location = [member.municipality || 'Karmaiya', member.ward ? `Ward ${member.ward}` : '', member.district || 'Sarlahi']
    .filter(Boolean)
    .join(', ');

  return (
    <div
      ref={cardRef}
      className="id-card-print-face relative w-full max-w-[440px] aspect-[85.6/53.98] rounded-xl overflow-hidden bg-gradient-to-br from-[#0E3B6E] via-[#0B2D54] to-[#081F3A] text-white shadow-lg border border-white/15 flex flex-col justify-between p-4 sm:p-5 select-none"
    >
      {/* Subtle geometric accent */}
      <div className="pointer-events-none absolute -right-12 -top-12 w-40 h-40 rounded-full bg-sky-400/10" />
      <div className="pointer-events-none absolute -left-8 -bottom-12 w-36 h-36 rounded-full bg-[#B91C1C]/20" />

      {/* Top Brand Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-2 border-b border-white/15">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={logoSrc}
            alt="Bote Youth Community Logo"
            className="w-7 h-7 rounded bg-white p-0.5 object-contain shrink-0"
          />
          <div className="min-w-0 leading-tight">
            <p className="font-display font-bold text-[11px] sm:text-xs tracking-wide truncate">
              BOTE YOUTH COMMUNITY NEPAL
            </p>
            <p className="text-[8px] sm:text-[9px] text-sky-200/90 uppercase tracking-wider truncate">
              Official Digital Member ID
            </p>
          </div>
        </div>
        <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-emerald-300 shrink-0">
          {member.status === 'verified' ? 'Verified' : member.status === 'pending' ? 'Pending' : 'Active'}
        </span>
      </div>

      {/* Middle Identity Row */}
      <div className="relative z-10 flex items-center gap-3 sm:gap-3.5 my-2 flex-1 min-h-0">
        <img
          src={member.photoUrl || '/uploads/Leader_Profile_Photo_1789693773254_i4fzp.png'}
          alt={member.name}
          className="w-16 h-20 sm:w-[70px] sm:h-[86px] rounded-lg object-cover border-2 border-white/80 bg-slate-200 shrink-0"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/assets/leader_avatar_placeholder.svg';
          }}
        />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-display font-bold text-sm sm:text-base leading-tight truncate">
            {member.name}
          </p>
          <p className="text-[10px] sm:text-[11px] font-medium text-sky-200 truncate">
            {member.category || 'Youth Member'}
          </p>
          <p className="font-mono text-[10px] sm:text-[11px] font-bold tracking-wider text-amber-300 tabular-nums">
            ID: {memberId}
          </p>
          <p className="text-[9px] sm:text-[10px] text-slate-200/90 line-clamp-1">
            {location}
          </p>
        </div>
        <div className="shrink-0 bg-white p-1 rounded-md shadow">
          <QrCodeSvg value={qrValue} size={52} label={`QR verification code for ${member.name}`} />
        </div>
      </div>

      {/* Bottom Dates Row */}
      <div className="relative z-10 flex items-center justify-between text-[8px] sm:text-[9px] text-sky-100/85 pt-1.5 border-t border-white/15 font-mono tabular-nums">
        <span>ISSUED: {issueDate}</span>
        <span>VALID THRU: {expiryDate}</span>
      </div>
    </div>
  );
}

function CardFaceBack({
  member,
  logoSrc,
  officePhone,
  officeEmail
}: {
  member: RegisteredMember;
  logoSrc: string;
  officePhone: string;
  officeEmail: string;
}) {
  const memberId = member.membershipId || member.id;
  const qrValue = `BYCN|${memberId}|${member.name}|${member.status}`;

  return (
    <div className="id-card-print-face relative w-full max-w-[440px] aspect-[85.6/53.98] rounded-xl overflow-hidden bg-slate-50 text-slate-900 shadow-lg border border-slate-300 flex flex-col justify-between p-4 sm:p-5 select-none">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2">
          <img src={logoSrc} alt="Bote Youth Community Logo" className="w-6 h-6 object-contain" />
          <span className="font-display font-bold text-[10px] sm:text-[11px] tracking-wide text-[#0E3B6E]">
            VERIFICATION &amp; RETURN NOTICE
          </span>
        </div>
        <span className="font-mono text-[9px] text-slate-500">ISO ID-1</span>
      </div>

      <div className="flex items-center gap-3 my-2 flex-1">
        <div className="bg-white p-1.5 rounded-lg border border-slate-200 shrink-0">
          <QrCodeSvg value={qrValue} size={74} label={`Verification QR for ${memberId}`} />
        </div>
        <div className="text-[9px] sm:text-[10px] text-slate-700 leading-relaxed space-y-1">
          <p className="font-semibold text-slate-900">
            This digital credential certifies active registration with Bote Youth Community Nepal.
          </p>
          <p>
            If found, please return to Karmaiya Central Office, Ward 11, Bagmati Municipality, Sarlahi.
          </p>
          <p className="font-mono text-[9px] text-slate-600 tabular-nums">
            {officePhone} · {officeEmail}
          </p>
        </div>
      </div>

      <div className="flex items-end justify-between pt-1.5 border-t border-slate-200 text-[8px] sm:text-[9px] text-slate-500">
        <span className="font-mono">REF: {memberId}</span>
        <div className="text-right">
          <div className="w-24 border-b border-slate-400 mb-0.5 ml-auto" />
          <span>Authorized Signatory</span>
        </div>
      </div>
    </div>
  );
}

export default function DigitalIdView({ setCurrentTab }: DigitalIdViewProps) {
  const { registeredMembers, siteIdentity, centralOffice } = useCommunityData();
  const { isNepali } = useLanguage();

  const [lookupInput, setLookupInput] = useState('');
  const [selectedMember, setSelectedMember] = useState<RegisteredMember | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [exporting, setExporting] = useState<'png' | 'pdf' | null>(null);
  const [exportMsg, setExportMsg] = useState<string | null>(null);

  const frontExportRef = useRef<HTMLDivElement | null>(null);
  const logoSrc = (siteIdentity?.headerLogo && siteIdentity.headerLogo.trim()) || DEFAULT_LOGO_URL;
  const officePhone = centralOffice?.primaryPhone || siteIdentity?.contactPhone || '+977-9800000001';
  const officeEmail = centralOffice?.officialEmail || siteIdentity?.contactEmail || 'boteyouthcommunitynepal@gmail.com';

  const sampleMember = useMemo(() => registeredMembers[0] || null, [registeredMembers]);

  const handleLookup = (e?: React.FormEvent, directQuery?: string) => {
    if (e) e.preventDefault();
    setExportMsg(null);
    const q = (directQuery ?? lookupInput).trim();
    if (!q) {
      setErrorMsg(isNepali ? 'कृपया सदस्य ID, फोन वा इमेल लेख्नुहोस्।' : 'Enter a Member ID, phone number, or email address.');
      return;
    }
    const found = communityRepository.lookupMember(registeredMembers, q);
    if (!found) {
      setSelectedMember(null);
      setErrorMsg(
        isNepali
          ? 'यो विवरणसँग मिल्ने सदस्य फेला परेन।'
          : 'No registered member matched that ID, phone, or email.'
      );
      return;
    }
    setErrorMsg(null);
    setSelectedMember(found);
    setIsFlipped(false);
  };

  const handleDownloadPng = async () => {
    if (!frontExportRef.current || !selectedMember) return;
    setExporting('png');
    setExportMsg(null);
    try {
      const safeId = (selectedMember.membershipId || selectedMember.id).replace(/[^a-zA-Z0-9_-]/g, '_');
      await downloadElementAsPng(frontExportRef.current, `BYCN-ID-${safeId}.png`);
      setExportMsg(isNepali ? 'PNG परिचयपत्र डाउनलोड भयो।' : 'PNG card downloaded.');
    } catch {
      setExportMsg(isNepali ? 'PNG डाउनलोड असफल भयो।' : 'Could not export PNG. Try Print to PDF instead.');
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!frontExportRef.current || !selectedMember) return;
    setExporting('pdf');
    setExportMsg(null);
    try {
      const safeId = (selectedMember.membershipId || selectedMember.id).replace(/[^a-zA-Z0-9_-]/g, '_');
      await downloadElementAsId1Pdf(frontExportRef.current, `BYCN-ID-${safeId}.pdf`);
      setExportMsg(isNepali ? 'ISO ID-1 PDF डाउनलोड भयो।' : 'ISO ID-1 PDF downloaded (85.6mm × 53.98mm).');
    } catch {
      setExportMsg(isNepali ? 'PDF डाउनलोड असफल भयो।' : 'Could not export PDF. Use Print ID instead.');
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0E3B6E] dark:text-sky-400">
            {isNepali ? 'सदस्य प्रमाणीकरण पोर्टल' : 'ISO ID-1 Credential Portal'}
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-slate-100 mt-0.5">
            {isNepali ? 'डिजिटल सदस्य परिचयपत्र' : 'Digital ID Card Access & Print'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {isNepali
              ? 'सदस्य ID, फोन वा इमेल मार्फत आफ्नो डिजिटल परिचयपत्र हेर्नुहोस्, प्रिन्ट गर्नुहोस् वा PNG/PDF मा डाउनलोड गर्नुहोस्।'
              : 'Look up your verified member badge by Member ID, phone, or email, then print accurately to standard ID-1 dimensions.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCurrentTab('join')}
          className="min-h-[40px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5 text-[#0E3B6E] dark:text-sky-400" />
          <span>{isNepali ? 'नयाँ सदस्य दर्ता' : 'Register New Member'}</span>
        </button>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={handleLookup}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3"
      >
        <label htmlFor="member-lookup-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          {isNepali ? 'सदस्य ID, फोन नम्बर वा इमेल' : 'Member ID, Phone Number, or Email'}
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="member-lookup-input"
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder={sampleMember ? `e.g. ${sampleMember.membershipId || sampleMember.id}` : 'e.g. BYCN-2026-1001'}
              className="w-full h-11 pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0E3B6E]/30"
            />
          </div>
          <button
            type="submit"
            className="h-11 px-5 rounded-lg bg-[#0E3B6E] hover:bg-[#0B2D54] text-white text-sm font-semibold transition-colors shrink-0 cursor-pointer"
          >
            {isNepali ? 'परिचयपत्र खोज्नुहोस्' : 'Find My ID'}
          </button>
        </div>

        {sampleMember && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Quick preview:{' '}
            <button
              type="button"
              onClick={() => {
                const sampleId = sampleMember.membershipId || sampleMember.id;
                setLookupInput(sampleId);
                handleLookup(undefined, sampleId);
              }}
              className="font-mono font-semibold text-[#0E3B6E] dark:text-sky-400 hover:underline cursor-pointer"
            >
              {sampleMember.membershipId || sampleMember.id}
            </button>{' '}
            ({registeredMembers.length} total registered in database)
          </p>
        )}

        {errorMsg && (
          <p role="alert" className="text-xs text-[#B91C1C] dark:text-red-400 flex items-center gap-1.5 font-medium">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{errorMsg}</span>
          </p>
        )}
      </form>

      {/* Card Preview & Export Actions */}
      {selectedMember ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-6">
          <div className="flex flex-col items-center gap-4">
            <motion.div
              key={`${selectedMember.id}-${isFlipped ? 'back' : 'front'}`}
              initial={{ opacity: 0, rotateY: isFlipped ? -14 : 14 }}
              animate={{ opacity: 1, rotateY: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="w-full flex justify-center"
            >
              {isFlipped ? (
                <CardFaceBack
                  member={selectedMember}
                  logoSrc={logoSrc}
                  officePhone={officePhone}
                  officeEmail={officeEmail}
                />
              ) : (
                <CardFaceFront
                  member={selectedMember}
                  logoSrc={logoSrc}
                  cardRef={frontExportRef}
                />
              )}
            </motion.div>

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setIsFlipped((prev) => !prev)}
                className="min-h-[40px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{isFlipped ? 'Show Front' : 'Show Back'}</span>
              </button>

              <button
                type="button"
                onClick={triggerIdCardPrint}
                className="min-h-[40px] px-4 rounded-lg bg-[#0E3B6E] hover:bg-[#0B2D54] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print ID (Front &amp; Back)</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={exporting !== null || isFlipped}
                title={isFlipped ? 'Switch to front face to export PNG' : undefined}
                className="min-h-[40px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{exporting === 'png' ? 'Exporting...' : 'Download PNG'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={exporting !== null || isFlipped}
                title={isFlipped ? 'Switch to front face to export PDF' : undefined}
                className="min-h-[40px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>{exporting === 'pdf' ? 'Exporting...' : 'Download PDF'}</span>
              </button>
            </div>

            {exportMsg && (
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{exportMsg}</span>
              </p>
            )}
          </div>

          {/* Dedicated Hidden-On-Screen / Visible-In-Print Sheet (ISO ID-1 exact mm sizing) */}
          <div id="printable-id-sheet" className="hidden print:flex flex-col items-center gap-6">
            <CardFaceFront member={selectedMember} logoSrc={logoSrc} />
            <CardFaceBack
              member={selectedMember}
              logoSrc={logoSrc}
              officePhone={officePhone}
              officeEmail={officeEmail}
            />
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 p-10 text-center space-y-2">
          <IdCard className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {isNepali ? 'माथि आफ्नो सदस्य विवरण राखेर डिजिटल परिचयपत्र हेर्नुहोस्।' : 'Enter your Member ID, phone, or email above to load your Digital ID badge.'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            ISO/IEC 7810 ID-1 standard sizing (85.6mm × 53.98mm) for crisp printing on PVC cards or paper.
          </p>
        </div>
      )}
    </div>
  );
}
