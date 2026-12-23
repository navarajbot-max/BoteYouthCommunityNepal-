/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  HeartHandshake,
  GraduationCap,
  BookOpen,
  Landmark,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  ArrowRight,
  Users,
  Wallet,
  QrCode,
  Copy,
  Check,
  Loader2,
  AlertCircle
} from 'lucide-react';
import {
  DonationGatewaySettings,
  DonationPaymentMethod,
  DonationRecord,
  TabType
} from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';

interface DonationViewProps {
  setCurrentTab: (tab: TabType) => void;
}

interface SummaryData {
  verifiedTotalAmount: number;
  verifiedCount: number;
  pendingCount: number;
  currency: 'NPR' | 'USD';
}

function isSafeImageSrc(url: string): boolean {
  if (!url) return false;
  return (
    url.startsWith('https://') ||
    url.startsWith('http://') ||
    (url.startsWith('/') && !url.startsWith('//')) ||
    /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(url)
  );
}

export default function DonationView({ setCurrentTab }: DonationViewProps) {
  const { isNepali } = useLanguage();
  const { centralOffice, siteIdentity } = useCommunityData();

  const [loadingConfig, setLoadingConfig] = useState(true);
  const [settings, setSettings] = useState<DonationGatewaySettings | null>(null);
  const [summary, setSummary] = useState<SummaryData>({
    verifiedTotalAmount: 0,
    verifiedCount: 0,
    pendingCount: 0,
    currency: 'NPR'
  });

  const [selectedAmount, setSelectedAmount] = useState<number>(1500);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [selectedFund, setSelectedFund] = useState<string>('scholarship');
  const [selectedMethod, setSelectedMethod] = useState<DonationPaymentMethod>('pledge');
  const [donorName, setDonorName] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [transactionRef, setTransactionRef] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<DonationRecord | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [cfgRes, sumRes] = await Promise.all([
          fetch('/api/donation-settings'),
          fetch('/api/donations/summary')
        ]);
        const cfgData = await cfgRes.json().catch(() => ({}));
        const sumData = await sumRes.json().catch(() => ({}));
        if (!active) return;

        if (cfgRes.ok && cfgData?.settings) {
          const s: DonationGatewaySettings = cfgData.settings;
          setSettings(s);
          if (Array.isArray(s.presetAmounts) && s.presetAmounts.length > 0) {
            setSelectedAmount(s.presetAmounts[Math.min(1, s.presetAmounts.length - 1)]);
          }
          // Default to first configured active method
          if (s.esewa?.enabled && (s.esewa.merchantId || s.esewa.qrImageUrl)) {
            setSelectedMethod('esewa');
          } else if (s.khalti?.enabled && (s.khalti.merchantId || s.khalti.qrImageUrl)) {
            setSelectedMethod('khalti');
          } else if (s.fonepay?.enabled && (s.fonepay.qrImageUrl || s.fonepay.merchantLabel)) {
            setSelectedMethod('fonepay');
          } else if (s.bank?.enabled && (s.bank.accountNumber || s.bank.qrImageUrl)) {
            setSelectedMethod('bank');
          } else {
            setSelectedMethod('pledge');
          }
        }
        if (sumRes.ok && sumData?.success) {
          setSummary({
            verifiedTotalAmount: Number(sumData.verifiedTotalAmount) || 0,
            verifiedCount: Number(sumData.verifiedCount) || 0,
            pendingCount: Number(sumData.pendingCount) || 0,
            currency: sumData.currency === 'USD' ? 'USD' : 'NPR'
          });
        }
      } catch {
        // Leave fallback pledge mode active if API is momentarily unavailable
      } finally {
        if (active) setLoadingConfig(false);
      }
    }
    load();
    const handleRefresh = () => {
      load();
    };
    window.addEventListener('bycn_donations_updated', handleRefresh);
    window.addEventListener('focus', handleRefresh);
    return () => {
      active = false;
      window.removeEventListener('bycn_donations_updated', handleRefresh);
      window.removeEventListener('focus', handleRefresh);
    };
  }, []);

  const enabledMethods = useMemo(() => {
    const list: { id: DonationPaymentMethod; labelEn: string; labelNe: string }[] = [];
    if (settings?.esewa?.enabled && (settings.esewa.merchantId || settings.esewa.qrImageUrl)) {
      list.push({ id: 'esewa', labelEn: 'eSewa', labelNe: 'eSewa वालेट' });
    }
    if (settings?.khalti?.enabled && (settings.khalti.merchantId || settings.khalti.qrImageUrl)) {
      list.push({ id: 'khalti', labelEn: 'Khalti', labelNe: 'Khalti वालेट' });
    }
    if (settings?.fonepay?.enabled && (settings.fonepay.qrImageUrl || settings.fonepay.merchantLabel)) {
      list.push({ id: 'fonepay', labelEn: 'FonePay QR', labelNe: 'FonePay QR' });
    }
    if (settings?.bank?.enabled && (settings.bank.accountNumber || settings.bank.qrImageUrl)) {
      list.push({ id: 'bank', labelEn: 'Bank Transfer', labelNe: 'बैंक ट्रान्सफर' });
    }
    list.push({ id: 'pledge', labelEn: 'Pledge / Request Details', labelNe: 'विवरण अनुरोध गर्नुहोस्' });
    return list;
  }, [settings]);

  const funds = [
    {
      id: 'scholarship',
      labelEn: 'Youth Scholarship Fund',
      labelNe: 'युवा छात्रवृत्ति कोष',
      descEn: 'School supplies, exam fees, and college grants for Bote students.',
      descNe: 'बोटे विद्यार्थीका लागि शैक्षिक सामग्री, परीक्षा शुल्क र कलेज अनुदान।',
      icon: <GraduationCap className="w-5 h-5 text-[#DC143C]" />
    },
    {
      id: 'language',
      labelEn: 'Tarahi Bote Language Revival',
      labelNe: 'तराही बोटे भाषा संरक्षण',
      descEn: 'Dictionary publishing, audio archiving, and youth language workshops.',
      descNe: 'शब्दकोश प्रकाशन, अडियो अभिलेखीकरण र भाषा सिकाइ कक्षाहरू।',
      icon: <BookOpen className="w-5 h-5 text-[#003893] dark:text-sky-400" />
    },
    {
      id: 'heritage',
      labelEn: 'River Heritage & Canoe Craft',
      labelNe: 'नदी सम्पदा र डुङ्गा कला',
      descEn: 'Bagmati cleanup drives, Jal Puja support, and artisan apprenticeships.',
      descNe: 'बागमती सरसफाइ, जल पूजा सहयोग र परम्परागत डुङ्गा निर्माण प्रशिक्षण।',
      icon: <Landmark className="w-5 h-5 text-[#003893] dark:text-sky-400" />
    },
    {
      id: 'relief',
      labelEn: 'Community Emergency Relief',
      labelNe: 'समुदाय आपतकालीन राहत कोष',
      descEn: 'Monsoon flood readiness and urgent family assistance along riverbanks.',
      descNe: 'नदी तटीय क्षेत्रमा बाढी पूर्वतयारी तथा आपतकालीन पारिवारिक सहयोग।',
      icon: <ShieldCheck className="w-5 h-5 text-[#DC143C]" />
    }
  ];

  const currency = settings?.currency || 'NPR';
  const presetAmounts =
    settings?.presetAmounts && settings.presetAmounts.length > 0
      ? settings.presetAmounts
      : [500, 1500, 5000, 10000];
  const effectiveAmount = customAmount.trim() ? Number(customAmount) : selectedAmount;
  const officePhone = centralOffice?.primaryPhone || siteIdentity?.contactPhone || '+977-9800000001';
  const officeEmail = centralOffice?.officialEmail || siteIdentity?.contactEmail || 'boteyouthcommunitynepal@gmail.com';
  const officeLocation = `${centralOffice?.villageSettlement || 'Karmaiya'}, Ward ${centralOffice?.wardNo || '11'}, ${centralOffice?.district || 'Sarlahi'}`;
  const submissionsPaused = settings !== null && !settings.enabled;
  const requireTxn = Boolean(settings?.requireTransactionRef && selectedMethod !== 'pledge');

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submissionsPaused) {
      setErrorMsg(
        isNepali
          ? 'अहिले अनलाइन सहयोग फारम अस्थायी रूपमा रोकिएको छ।'
          : 'Online donation submissions are currently paused.'
      );
      return;
    }
    if (!donorName.trim()) {
      setErrorMsg(isNepali ? 'कृपया आफ्नो पूरा नाम लेख्नुहोस्।' : 'Please enter your full name.');
      return;
    }
    if (!contact.trim()) {
      setErrorMsg(
        isNepali
          ? 'कृपया फोन नम्बर वा इमेल ठेगाना लेख्नुहोस्।'
          : 'Please provide a phone number or email so our treasurer can share your receipt.'
      );
      return;
    }
    if (!Number.isFinite(effectiveAmount) || effectiveAmount <= 0) {
      setErrorMsg(isNepali ? 'कृपया सही रकम छान्नुहोस्।' : 'Please enter a valid contribution amount.');
      return;
    }
    if (requireTxn && !transactionRef.trim()) {
      setErrorMsg(
        isNepali
          ? 'कृपया ट्रान्जेक्सन कोड वा भौचर नम्बर उल्लेख गर्नुहोस्।'
          : 'Please enter your payment transaction reference or voucher ID.'
      );
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          donorName: donorName.trim(),
          contact: contact.trim(),
          amount: Math.round(effectiveAmount * 100) / 100,
          currency,
          fund: selectedFund,
          paymentMethod: selectedMethod,
          transactionRef: transactionRef.trim(),
          message: message.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Could not submit your contribution right now.');
      }

      setSubmittedRecord(data.donation);
      setSummary((prev) => ({ ...prev, pendingCount: prev.pendingCount + 1 }));
      setDonorName('');
      setContact('');
      setTransactionRef('');
      setMessage('');
      setCustomAmount('');
    } catch (err: any) {
      setErrorMsg(err?.message || (isNepali ? 'पठाउन सकिएन, पुन: प्रयास गर्नुहोस्।' : 'Submission failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-[#003893] text-white p-6 sm:p-8 border-b-4 border-[#DC143C] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-rose-300 inline-flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4" />
            <span>{isNepali ? 'समुदाय सहयोग तथा दान' : 'Support & Donation'}</span>
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-4xl tracking-tight leading-tight">
            {isNepali
              ? settings?.headlineNe || 'बोटे युवा शिक्षा र सम्पदा संरक्षणमा साथ दिनुहोस्'
              : settings?.headlineEn || 'Invest in Bote Youth Education & River Heritage'}
          </h1>
          <p className="text-sm sm:text-[15px] text-blue-50/90 leading-relaxed max-w-2xl">
            {isNepali
              ? settings?.instructionsNe ||
                'तपाईंको सहयोगले कर्मैया, सर्लाही तथा बागमती तटीय क्षेत्रका बोटे विद्यार्थीको छात्रवृत्ति, तराही भाषाको संरक्षण र नदी सरसफाइ अभियानलाई प्रत्यक्ष बल पुर्‍याउँछ।'
              : settings?.instructionsEn ||
                'Every verified contribution directly strengthens Bote student scholarships, Tarahi Bote language archiving, single-log canoe apprenticeships, and community relief funds.'}
          </p>
        </div>

        <div className="lg:col-span-4 rounded-xl bg-[#002B70] border border-white/15 p-4 space-y-2 text-xs">
          {summary.verifiedTotalAmount > 0 ? (
            <>
              <p className="font-bold text-amber-200 uppercase tracking-wider text-[11px]">
                {isNepali ? 'प्रमाणित संकलित सहयोग' : 'Verified Community Raised'}
              </p>
              <p className="font-display font-bold text-2xl text-white tabular-nums">
                {summary.currency} {summary.verifiedTotalAmount.toLocaleString()}
              </p>
              <p className="text-blue-100 leading-relaxed">
                {isNepali
                  ? `${summary.verifiedCount} प्रमाणित सहयोगी रसिदहरू।`
                  : `Across ${summary.verifiedCount} treasurer-verified receipt${summary.verifiedCount === 1 ? '' : 's'}.`}
              </p>
            </>
          ) : (
            <>
              <p className="font-bold text-amber-200 uppercase tracking-wider text-[11px]">
                {isNepali ? 'पारदर्शिता प्रतिबद्धता' : 'Transparency Notice'}
              </p>
              <p className="text-blue-100 leading-relaxed">
                {isNepali
                  ? 'सबै सहयोग कर्मैया केन्द्रीय कार्यालयको कोषाध्यक्षद्वारा प्रमाणित भएपछि मात्र आधिकारिक रसिद जारी गरिन्छ।'
                  : 'Every submitted transfer or pledge is recorded securely and reviewed by the Karmaiya Central Office treasurer before verification.'}
              </p>
            </>
          )}
        </div>
      </section>

      {/* Priority Funds */}
      <section className="space-y-3">
        <h2 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300">
          {isNepali ? 'तपाईंको सहयोग कहाँ खर्च हुन्छ?' : 'Where Your Support Goes'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {funds.map((fund) => {
            const active = selectedFund === fund.id;
            return (
              <button
                key={fund.id}
                type="button"
                onClick={() => setSelectedFund(fund.id)}
                className={`p-4 rounded-xl border text-left space-y-2 transition-all cursor-pointer ${
                  active
                    ? 'border-[#DC143C] bg-rose-50/40 dark:bg-rose-950/20 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#003893]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  {fund.icon}
                  {active && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#DC143C] dark:text-rose-400">
                      {isNepali ? 'छानिएको' : 'Selected'}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-bold text-sm text-slate-900 dark:text-slate-100">
                  {isNepali ? fund.labelNe : fund.labelEn}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isNepali ? fund.descNe : fund.descEn}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Donation Form & Official Gateway Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
          {loadingConfig ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{isNepali ? 'भुक्तानी माध्यम लोड हुँदैछ...' : 'Loading official payment methods...'}</span>
            </div>
          ) : submissionsPaused ? (
            <div className="py-10 text-center space-y-2">
              <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {isNepali ? 'अनलाइन दान अस्थायी रूपमा बन्द छ' : 'Donation Submissions Currently Paused'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                {isNepali
                  ? 'कृपया प्रत्यक्ष सहयोगका लागि तल दिइएको केन्द्रीय कार्यालयको फोन वा इमेलमा सम्पर्क गर्नुहोस्।'
                  : 'Please contact our Karmaiya Central Office desk using the verified details on the right.'}
              </p>
            </div>
          ) : submittedRecord ? (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <h2 className="font-display font-bold text-xl">
                  {isNepali ? 'धन्यवाद! तपाईंको सहयोग विवरण दर्ता भयो' : 'Thank You! Contribution Recorded'}
                </h2>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isNepali
                  ? 'तपाईंको विवरण सुरक्षित रूपमा कोषाध्यक्षको खातामा पुगेको छ। प्रमाणीकरणपछि आधिकारिक रसिद पठाइनेछ।'
                  : 'Your record has been saved to our treasurer ledger and is now pending verification. You will be contacted with an official receipt.'}
              </p>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 text-xs space-y-1.5 font-mono">
                <p><strong className="text-slate-900 dark:text-white">Reference ID:</strong> {submittedRecord.refId}</p>
                <p><strong className="text-slate-900 dark:text-white">Donor:</strong> {submittedRecord.donorName}</p>
                <p><strong className="text-slate-900 dark:text-white">Amount:</strong> {submittedRecord.currency} {submittedRecord.amount.toLocaleString()}</p>
                <p><strong className="text-slate-900 dark:text-white">Method:</strong> {submittedRecord.paymentMethod.toUpperCase()}</p>
                {submittedRecord.transactionRef && (
                  <p><strong className="text-slate-900 dark:text-white">Txn Ref:</strong> {submittedRecord.transactionRef}</p>
                )}
                <p><strong className="text-slate-900 dark:text-white">Status:</strong> Pending Treasurer Verification</p>
              </div>
              <button
                type="button"
                onClick={() => setSubmittedRecord(null)}
                className="min-h-[40px] px-4 rounded-lg bg-[#003893] hover:bg-[#002B70] text-white text-xs font-bold cursor-pointer"
              >
                {isNepali ? 'अर्को सहयोग गर्नुहोस्' : 'Submit Another Contribution'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h2 className="font-display font-bold text-lg text-[#003893] dark:text-sky-300">
                  {isNepali ? 'सहयोग रकम तथा भुक्तानी विवरण' : 'Submit Your Contribution'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isNepali
                    ? 'आधिकारिक माध्यम छान्नुहोस्, रकम पठाउनुहोस् र प्रमाणीकरणका लागि फारम पठाउनुहोस्।'
                    : 'Choose an official receiving method, complete your transfer, and register your details for receipt verification.'}
                </p>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isNepali ? 'भुक्तानी माध्यम छान्नुहोस्' : 'Select Payment Method'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {enabledMethods.map((m) => {
                    const active = selectedMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMethod(m.id)}
                        className={`min-h-[38px] px-3.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#003893] border-[#003893] text-white'
                            : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#003893]'
                        }`}
                      >
                        {isNepali ? m.labelNe : m.labelEn}
                      </button>
                    );
                  })}
                </div>

                {/* Live Gateway Details Card */}
                {selectedMethod === 'esewa' && settings?.esewa && (
                  <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 flex flex-col sm:flex-row gap-4 items-start">
                    <div className="flex-1 space-y-1.5 text-xs">
                      <p className="font-bold text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1.5">
                        <Wallet className="w-4 h-4" />
                        <span>eSewa {settings.esewa.mode === 'sandbox' ? '(Test Mode)' : ''}</span>
                      </p>
                      {settings.esewa.accountName && (
                        <p className="text-slate-700 dark:text-slate-300">
                          <strong>{isNepali ? 'नाम:' : 'Account Name:'}</strong> {settings.esewa.accountName}
                        </p>
                      )}
                      {settings.esewa.merchantId && (
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {settings.esewa.merchantId}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(settings.esewa.merchantId, 'esewa')}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                          >
                            {copiedKey === 'esewa' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedKey === 'esewa' ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                    {isSafeImageSrc(settings.esewa.qrImageUrl) && (
                      <img
                        src={settings.esewa.qrImageUrl}
                        alt="eSewa QR"
                        className="w-28 h-28 object-contain rounded-lg border border-slate-200 bg-white p-1 shrink-0"
                      />
                    )}
                  </div>
                )}

                {selectedMethod === 'khalti' && settings?.khalti && (
                  <div className="rounded-lg border border-purple-200 dark:border-purple-900 bg-purple-50/50 dark:bg-purple-950/20 p-4 flex flex-col sm:flex-row gap-4 items-start">
                    <div className="flex-1 space-y-1.5 text-xs">
                      <p className="font-bold text-purple-800 dark:text-purple-300 inline-flex items-center gap-1.5">
                        <Wallet className="w-4 h-4" />
                        <span>Khalti {settings.khalti.mode === 'sandbox' ? '(Test Mode)' : ''}</span>
                      </p>
                      {settings.khalti.accountName && (
                        <p className="text-slate-700 dark:text-slate-300">
                          <strong>{isNepali ? 'नाम:' : 'Account Name:'}</strong> {settings.khalti.accountName}
                        </p>
                      )}
                      {settings.khalti.merchantId && (
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {settings.khalti.merchantId}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(settings.khalti.merchantId, 'khalti')}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-700 dark:text-purple-400 hover:underline cursor-pointer"
                          >
                            {copiedKey === 'khalti' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedKey === 'khalti' ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                    {isSafeImageSrc(settings.khalti.qrImageUrl) && (
                      <img
                        src={settings.khalti.qrImageUrl}
                        alt="Khalti QR"
                        className="w-28 h-28 object-contain rounded-lg border border-slate-200 bg-white p-1 shrink-0"
                      />
                    )}
                  </div>
                )}

                {selectedMethod === 'fonepay' && settings?.fonepay && (
                  <div className="rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/20 p-4 flex flex-col sm:flex-row gap-4 items-start">
                    <div className="flex-1 space-y-1.5 text-xs">
                      <p className="font-bold text-[#DC143C] dark:text-rose-300 inline-flex items-center gap-1.5">
                        <QrCode className="w-4 h-4" />
                        <span>FonePay / Interbank QR</span>
                      </p>
                      <p className="text-slate-700 dark:text-slate-300">
                        {settings.fonepay.merchantLabel || (isNepali ? 'कुनै पनि मोबाइल बैंकिङ एपबाट स्क्यान गर्नुहोस्।' : 'Scan using any Nepal mobile banking app.')}
                      </p>
                    </div>
                    {isSafeImageSrc(settings.fonepay.qrImageUrl) && (
                      <img
                        src={settings.fonepay.qrImageUrl}
                        alt="FonePay QR"
                        className="w-32 h-32 object-contain rounded-lg border border-slate-200 bg-white p-1 shrink-0"
                      />
                    )}
                  </div>
                )}

                {selectedMethod === 'bank' && settings?.bank && (
                  <div className="rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20 p-4 flex flex-col sm:flex-row gap-4 items-start">
                    <div className="flex-1 space-y-1.5 text-xs">
                      <p className="font-bold text-[#003893] dark:text-sky-300 inline-flex items-center gap-1.5">
                        <Landmark className="w-4 h-4" />
                        <span>{settings.bank.bankName || 'Official Bank Account'}</span>
                      </p>
                      {settings.bank.accountName && (
                        <p className="text-slate-700 dark:text-slate-300">
                          <strong>{isNepali ? 'खातावालाको नाम:' : 'Account Name:'}</strong> {settings.bank.accountName}
                        </p>
                      )}
                      {settings.bank.accountNumber && (
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="text-slate-700 dark:text-slate-300">
                            {isNepali ? 'खाता नम्बर:' : 'Account No:'}
                          </strong>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {settings.bank.accountNumber}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(settings.bank.accountNumber, 'bank')}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#003893] dark:text-sky-400 hover:underline cursor-pointer"
                          >
                            {copiedKey === 'bank' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedKey === 'bank' ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      )}
                      {settings.bank.branch && (
                        <p className="text-slate-700 dark:text-slate-300">
                          <strong>{isNepali ? 'शाखा:' : 'Branch:'}</strong> {settings.bank.branch}
                        </p>
                      )}
                      {settings.bank.swiftCode && (
                        <p className="text-slate-700 dark:text-slate-300 font-mono">
                          <strong>SWIFT:</strong> {settings.bank.swiftCode}
                        </p>
                      )}
                    </div>
                    {isSafeImageSrc(settings.bank.qrImageUrl || '') && (
                      <img
                        src={settings.bank.qrImageUrl}
                        alt={isNepali ? 'बैंक सहयोग QR कोड' : 'Bank Donation QR Code'}
                        className="w-32 h-32 object-contain rounded-lg border border-slate-200 bg-white p-1.5 shrink-0 shadow-xs"
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Amount */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isNepali ? `रकम छान्नुहोस् (${currency})` : `Select Amount (${currency})`}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {presetAmounts.map((amt) => {
                    const active = !customAmount.trim() && selectedAmount === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setSelectedAmount(amt);
                          setCustomAmount('');
                        }}
                        className={`h-10 rounded-lg border text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#DC143C] border-[#DC143C] text-white'
                            : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#003893]'
                        }`}
                      >
                        {currency} {amt.toLocaleString()}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="number"
                  min={1}
                  step="any"
                  placeholder={isNepali ? `वा आफूले चाहेको रकम लेख्नुहोस् (${currency})` : `Or enter custom amount (${currency})`}
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isNepali ? 'पूरा नाम' : 'Full Name'} *
                  </label>
                  <input
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder={isNepali ? 'तपाईंको नाम' : 'Your full name'}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isNepali ? 'फोन वा इमेल' : 'Phone or Email'} *
                  </label>
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="+977-98XXXXXXXX / email"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              {selectedMethod !== 'pledge' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isNepali ? 'ट्रान्जेक्सन कोड / भौचर नम्बर' : 'Transaction Reference / Voucher ID'}
                    {requireTxn ? ' *' : isNepali ? ' (ऐच्छिक)' : ' (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder={isNepali ? 'रकम पठाएपछि प्राप्त कोड' : 'e.g. eSewa / Khalti / Bank ref code'}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isNepali ? 'सन्देश / उद्देश्य (ऐच्छिक)' : 'Message or Dedication (Optional)'}
                </label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={isNepali ? 'शुभकामना वा विशेष टिप्पणी...' : 'Any note for the community committee...'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-[#DC143C] dark:text-rose-400">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] px-6 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <HeartHandshake className="w-4 h-4" />}
                <span>
                  {submitting
                    ? isNepali
                      ? 'दर्ता हुँदैछ...'
                      : 'Submitting...'
                    : selectedMethod === 'pledge'
                    ? isNepali
                      ? `${currency} ${Number.isFinite(effectiveAmount) && effectiveAmount > 0 ? effectiveAmount.toLocaleString() : '0'} सहयोग अनुरोध पठाउनुहोस्`
                      : `Request Payment Details (${currency} ${Number.isFinite(effectiveAmount) && effectiveAmount > 0 ? effectiveAmount.toLocaleString() : '0'})`
                    : isNepali
                    ? `${currency} ${Number.isFinite(effectiveAmount) && effectiveAmount > 0 ? effectiveAmount.toLocaleString() : '0'} सहयोग दर्ता गर्नुहोस्`
                    : `Confirm Contribution (${currency} ${Number.isFinite(effectiveAmount) && effectiveAmount > 0 ? effectiveAmount.toLocaleString() : '0'})`}
                </span>
              </button>
            </form>
          )}
        </div>

        {/* Direct Official Office Info & Active Bank / QR Card */}
        <aside className="lg:col-span-5 space-y-4">
          {settings?.bank?.enabled &&
            (settings.bank.bankName ||
              settings.bank.accountName ||
              settings.bank.accountNumber ||
              isSafeImageSrc(settings.bank.qrImageUrl || '')) && (
              <div className="rounded-xl border-2 border-[#003893]/20 dark:border-sky-800/60 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-xs">
                <h2 className="font-display font-bold text-base text-[#003893] dark:text-sky-300 flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-[#DC143C] shrink-0" />
                  <span>{isNepali ? 'बैंक ट्रान्सफर र QR कोड' : 'Official Bank Transfer & QR'}</span>
                </h2>
                <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {settings.bank.bankName && (
                    <p>
                      <strong>{isNepali ? 'बैंकको नाम:' : 'Bank Name:'}</strong> {settings.bank.bankName}
                    </p>
                  )}
                  {settings.bank.accountName && (
                    <p>
                      <strong>{isNepali ? 'खाताको नाम:' : 'Account Name:'}</strong> {settings.bank.accountName}
                    </p>
                  )}
                  {settings.bank.accountNumber && (
                    <div className="flex flex-wrap items-center gap-2">
                      <strong>{isNepali ? 'खाता नम्बर:' : 'Account No:'}</strong>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {settings.bank.accountNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(settings.bank.accountNumber, 'sidebar-bank')}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#003893] dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        {copiedKey === 'sidebar-bank' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedKey === 'sidebar-bank' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  )}
                  {settings.bank.branch && (
                    <p>
                      <strong>{isNepali ? 'शाखा:' : 'Branch:'}</strong> {settings.bank.branch}
                    </p>
                  )}
                  {settings.bank.swiftCode && (
                    <p className="font-mono">
                      <strong>SWIFT:</strong> {settings.bank.swiftCode}
                    </p>
                  )}
                </div>
                {isSafeImageSrc(settings.bank.qrImageUrl || '') && (
                  <div className="pt-2 flex flex-col items-center">
                    <img
                      src={settings.bank.qrImageUrl}
                      alt={isNepali ? 'दान QR कोड' : 'Donation QR Code'}
                      className="w-44 h-44 object-contain rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-2 shadow-xs"
                    />
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                      {isNepali ? 'स्क्यान गरी सहयोग पठाउनुहोस्' : 'Scan to donate directly'}
                    </span>
                  </div>
                )}
              </div>
            )}

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-[#003893] dark:text-sky-300">
              {isNepali ? 'आधिकारिक कार्यालय सम्पर्क' : 'Verified Central Office Desk'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isNepali
                ? 'रकम पठाउनुअघि आधिकारिक बैंक वा डिजिटल वालेट खाता पुष्टि गर्न तलको नम्बर वा इमेलमा सम्पर्क गर्नुहोस्।'
                : 'Contact our central office directly to confirm official bank or digital wallet details before transferring funds.'}
            </p>
            <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 pt-1">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#DC143C] shrink-0 mt-0.5" />
                <span>{officeLocation}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#003893] dark:text-sky-400 shrink-0" />
                <a href={`tel:${officePhone}`} className="font-semibold tabular-nums hover:underline">
                  {officePhone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#003893] dark:text-sky-400 shrink-0" />
                <a href={`mailto:${officeEmail}`} className="font-semibold truncate hover:underline">
                  {officeEmail}
                </a>
              </li>
              {centralOffice?.treasurer && (
                <li className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#DC143C] shrink-0" />
                  <span>
                    {isNepali ? 'कोषाध्यक्ष:' : 'Treasurer:'} <strong>{centralOffice.treasurer}</strong>
                  </span>
                </li>
              )}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5 space-y-2.5">
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-slate-100">
              {isNepali ? 'अन्य सहभागिताका तरिका' : 'Other Ways to Contribute'}
            </h3>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setCurrentTab('join')}
                className="text-xs font-semibold text-[#003893] dark:text-sky-400 inline-flex items-center gap-1.5 hover:underline cursor-pointer"
              >
                <span>{isNepali ? 'सक्रिय सदस्य वा स्वयंसेवक बन्नुहोस्' : 'Join as a Member or Volunteer'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentTab('scholarships')}
                className="text-xs font-semibold text-[#DC143C] dark:text-rose-400 inline-flex items-center gap-1.5 hover:underline cursor-pointer"
              >
                <span>{isNepali ? 'छात्रवृत्ति कार्यक्रमहरू हेर्नुहोस्' : 'Explore Scholarship Programs'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
