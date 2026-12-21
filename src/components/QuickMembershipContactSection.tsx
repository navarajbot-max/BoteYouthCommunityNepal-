/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  UserPlus,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  Loader2,
  Send,
  IdCard,
  ArrowRight,
  MessageCircle,
  AlertCircle,
  Clock
} from 'lucide-react';
import { TabType } from '../types';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';
import SocialLinksBar from './SocialLinksBar';

interface QuickMembershipContactSectionProps {
  setCurrentTab: (tab: TabType) => void;
}

export default function QuickMembershipContactSection({
  setCurrentTab
}: QuickMembershipContactSectionProps) {
  const { centralOffice, siteIdentity, submitMemberRegistration } = useCommunityData();
  const { isNepali } = useLanguage();

  const [mode, setMode] = useState<'membership' | 'contact'>('membership');

  // Quick membership fields
  const [memberName, setMemberName] = useState('');
  const [memberPhone, setMemberPhone] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberDistrict, setMemberDistrict] = useState('Sarlahi');
  const [memberCategory, setMemberCategory] = useState<
    'Youth Member' | 'Student Member' | 'General Community' | 'Cultural Advisor'
  >('Youth Member');
  const [memberSubmitting, setMemberSubmitting] = useState(false);
  const [memberFeedback, setMemberFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
    membershipId?: string;
  } | null>(null);

  // Contact inquiry fields
  const [contactName, setContactName] = useState('');
  const [contactEmailOrPhone, setContactEmailOrPhone] = useState('');
  const [contactSubject, setContactSubject] = useState('General Inquiry');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSent, setContactSent] = useState(false);

  const officeEmail =
    centralOffice?.officialEmail || siteIdentity?.contactEmail || 'boteyouthcommunitynepal@gmail.com';
  const officePhone = centralOffice?.primaryPhone || '+977-9806389212';
  const whatsappDigits = officePhone.replace(/\D/g, '') || '9779806389212';
  const waNumber = whatsappDigits.startsWith('977')
    ? whatsappDigits
    : `977${whatsappDigits.replace(/^0+/, '')}`;

  const handleMembershipSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim() || !memberPhone.trim()) {
      setMemberFeedback({
        type: 'error',
        text: isNepali
          ? 'कृपया पूरा नाम र मोबाइल नम्बर भर्नुहोस्।'
          : 'Please enter your full name and phone number.'
      });
      return;
    }

    setMemberSubmitting(true);
    setMemberFeedback(null);

    try {
      const result = await submitMemberRegistration({
        name: memberName.trim(),
        phone: memberPhone.trim(),
        email: memberEmail.trim(),
        district: memberDistrict,
        municipality: 'Bagmati Municipality',
        ward: '11',
        age: '22',
        category: memberCategory,
        interest: 'Community Participation & Heritage'
      });

      const assignedId = result.membershipId || `BYCN-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      setMemberFeedback({
        type: 'success',
        membershipId: assignedId,
        text: isNepali
          ? `तपाईंको सदस्यता दर्ता सुरक्षित भयो। सदस्यता नम्बर: ${assignedId}`
          : `Registration submitted successfully. Your Member ID reference is ${assignedId}.`
      });

      try {
        localStorage.setItem(
          'bycn_my_membership_card',
          JSON.stringify({
            id: result.memberId || `mem-${Date.now()}`,
            fullName: memberName.trim(),
            name: memberName.trim(),
            phone: memberPhone.trim(),
            email: memberEmail.trim(),
            district: memberDistrict,
            municipality: 'Bagmati Municipality',
            ward: '11',
            age: '22',
            category: memberCategory,
            interestAreas: ['Community Participation & Heritage'],
            membershipId: assignedId,
            savedAt: new Date().toISOString()
          })
        );
      } catch {
        // Ignore storage quota issues
      }

      setMemberName('');
      setMemberPhone('');
      setMemberEmail('');
    } catch {
      setMemberFeedback({
        type: 'error',
        text: isNepali
          ? 'दर्ता पठाउँदा समस्या भयो। कृपया फेरि प्रयास गर्नुहोस्।'
          : 'Could not submit right now. Please try again or use the full registration page.'
      });
    } finally {
      setMemberSubmitting(false);
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmailOrPhone.trim() || !contactMessage.trim()) {
      setContactError(
        isNepali
          ? 'कृपया नाम, सम्पर्क (इमेल वा फोन) र सन्देश भर्नुहोस्।'
          : 'Please complete your name, email or phone, and message.'
      );
      return;
    }
    setContactError(null);
    setContactSent(true);
  };

  const mailtoHref = `mailto:${officeEmail}?subject=${encodeURIComponent(
    `[BYCN] ${contactSubject} - ${contactName}`
  )}&body=${encodeURIComponent(
    `Name: ${contactName}\nContact: ${contactEmailOrPhone}\nTopic: ${contactSubject}\n\n${contactMessage}`
  )}`;

  const whatsappHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `Namaste Bote Youth Community Nepal,\nName: ${contactName}\nContact: ${contactEmailOrPhone}\nTopic: ${contactSubject}\n\n${contactMessage}`
  )}`;

  return (
    <section
      id="contact-join-section"
      aria-label={isNepali ? 'सदस्यता र सम्पर्क' : 'Membership and Contact'}
      className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-sm grid grid-cols-1 lg:grid-cols-12"
    >
      {/* Left Info Column */}
      <div className="lg:col-span-5 bg-[#003893] dark:bg-[#00225C] text-white p-6 sm:p-8 flex flex-col justify-between gap-6 border-b-4 lg:border-b-0 lg:border-r-4 border-[#DC143C]">
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-200">
            {isNepali ? 'सम्पर्क र सहभागिता' : 'Membership & Contact'}
          </p>
          <h2 className="font-display font-bold text-2xl sm:text-[28px] leading-tight text-white">
            {isNepali
              ? 'बोटे युवा समुदायमा आबद्ध हुनुहोस् वा सम्पर्क गर्नुहोस्'
              : 'Join Our Community or Get in Touch'}
          </h2>
          <p className="text-sm sm:text-base text-blue-100 leading-relaxed max-w-[46ch]">
            {isNepali
              ? 'नयाँ सदस्य दर्ता, छात्रवृत्ति जानकारी, स्वयंसेवा वा सांस्कृतिक सहकार्यका लागि सिधै फारम भर्नुहोस्।'
              : 'Register quickly as a community member or send a message to our central committee for scholarships, volunteering, or cultural collaboration.'}
          </p>

          <ul className="space-y-3 text-sm text-blue-100 pt-2">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 mt-1 text-amber-200 shrink-0" aria-hidden="true" />
              <span>
                {centralOffice?.villageSettlement || 'Karmaiya'},{' '}
                {centralOffice?.wardNo || 'Ward No. 11'},{' '}
                {centralOffice?.municipality || 'Bagmati Municipality'},{' '}
                {centralOffice?.district || 'Sarlahi'}{' '}
                {centralOffice?.postalCode || '45800'}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-amber-200 shrink-0" aria-hidden="true" />
              <a href={`tel:${officePhone}`} className="tabular-nums hover:text-white hover:underline">
                {officePhone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-amber-200 shrink-0" aria-hidden="true" />
              <a href={`mailto:${officeEmail}`} className="hover:text-white hover:underline break-all">
                {officeEmail}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 mt-1 text-amber-200 shrink-0" aria-hidden="true" />
              <span className="leading-snug">
                {centralOffice?.officeHours ||
                  (isNepali
                    ? 'आइतबार – शुक्रबार: बिहान १०:०० – बेलुका ५:००'
                    : 'Sunday – Friday: 10:00 AM – 5:00 PM')}
              </span>
            </li>
          </ul>
        </div>

        <div className="space-y-3 pt-4 border-t border-white/15">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
            {isNepali ? 'सामाजिक सञ्जालमा जोडिनुहोस्' : 'Connect on Social Media'}
          </p>
          <SocialLinksBar variant="on-dark" />
          <div className="pt-1 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCurrentTab('join')}
              className="text-sm font-semibold text-amber-200 hover:text-white inline-flex items-center gap-1.5 underline underline-offset-4 cursor-pointer"
            >
              <IdCard className="w-4 h-4" aria-hidden="true" />
              <span>{isNepali ? 'पूर्ण परिचयपत्र फारम खोल्नुहोस्' : 'Full ID Card Registration'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Interactive Form Column */}
      <div className="lg:col-span-7 p-6 sm:p-8 space-y-5">
        <div
          role="tablist"
          aria-label={isNepali ? 'फारम छनोट गर्नुहोस्' : 'Choose form type'}
          className="inline-flex w-full sm:w-auto rounded-lg bg-slate-100 dark:bg-slate-800 p-1 gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'membership'}
            onClick={() => {
              setMode('membership');
              setContactError(null);
            }}
            className={`flex-1 sm:flex-none min-h-[42px] px-4 rounded-md text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              mode === 'membership'
                ? 'bg-[#003893] text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>{isNepali ? 'सदस्य बन्नुहोस्' : 'Become a Member'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'contact'}
            onClick={() => {
              setMode('contact');
              setMemberFeedback(null);
            }}
            className={`flex-1 sm:flex-none min-h-[42px] px-4 rounded-md text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              mode === 'contact'
                ? 'bg-[#DC143C] text-white shadow-xs'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>{isNepali ? 'सम्पर्क सन्देश' : 'Contact Us'}</span>
          </button>
        </div>

        {mode === 'membership' ? (
          <form onSubmit={handleMembershipSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="quick-member-name" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {isNepali ? 'पूरा नाम *' : 'Full Name *'}
                </label>
                <input
                  id="quick-member-name"
                  type="text"
                  required
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder={isNepali ? 'तपाईंको पूरा नाम' : 'Enter your full name'}
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#003893]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="quick-member-phone" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {isNepali ? 'मोबाइल / ह्वाट्सएप नम्बर *' : 'Phone / WhatsApp *'}
                </label>
                <input
                  id="quick-member-phone"
                  type="tel"
                  required
                  value={memberPhone}
                  onChange={(e) => setMemberPhone(e.target.value)}
                  placeholder="+977-98XXXXXXXX"
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#003893]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="quick-member-email" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {isNepali ? 'इमेल (ऐच्छिक)' : 'Email (optional)'}
                </label>
                <input
                  id="quick-member-email"
                  type="email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="your.email@gmail.com"
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#003893]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="quick-member-district" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {isNepali ? 'जिल्ला' : 'District'}
                </label>
                <select
                  id="quick-member-district"
                  value={memberDistrict}
                  onChange={(e) => setMemberDistrict(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#003893]"
                >
                  <option value="Sarlahi">{isNepali ? 'सर्लाही' : 'Sarlahi'}</option>
                  <option value="Chitwan">{isNepali ? 'चितवन' : 'Chitwan'}</option>
                  <option value="Nawalpur">{isNepali ? 'नवलपुर / नवलपरासी' : 'Nawalpur / Nawalparasi'}</option>
                  <option value="Tanahun">{isNepali ? 'तनहुँ' : 'Tanahun'}</option>
                  <option value="Makwanpur">{isNepali ? 'मकवानपुर' : 'Makwanpur'}</option>
                  <option value="Kathmandu">{isNepali ? 'काठमाडौँ' : 'Kathmandu'}</option>
                  <option value="Other">{isNepali ? 'अन्य' : 'Other'}</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="quick-member-category" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                {isNepali ? 'सदस्यता श्रेणी' : 'Membership Type'}
              </label>
              <select
                id="quick-member-category"
                value={memberCategory}
                onChange={(e) =>
                  setMemberCategory(
                    e.target.value as
                      | 'Youth Member'
                      | 'Student Member'
                      | 'General Community'
                      | 'Cultural Advisor'
                  )
                }
                className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#003893]"
              >
                <option value="Youth Member">{isNepali ? 'युवा सदस्य (१५-३५ वर्ष)' : 'Youth Member (Age 15–35)'}</option>
                <option value="Student Member">{isNepali ? 'विद्यार्थी / छात्रवृत्ति आवेदक' : 'Student Member / Scholarship Applicant'}</option>
                <option value="General Community">{isNepali ? 'साधारण समुदाय सदस्य' : 'General Community Member'}</option>
                <option value="Cultural Advisor">{isNepali ? 'सांस्कृतिक सल्लाहकार / ज्येष्ठ नागरिक' : 'Elder / Cultural Advisor'}</option>
              </select>
            </div>

            {memberFeedback && (
              <div
                role="status"
                className={`p-3.5 rounded-lg border text-sm flex items-start gap-2.5 ${
                  memberFeedback.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                }`}
              >
                {memberFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="font-medium leading-relaxed">{memberFeedback.text}</p>
                  {memberFeedback.type === 'success' && (
                    <button
                      type="button"
                      onClick={() => setCurrentTab('join')}
                      className="text-sm font-bold text-[#003893] dark:text-sky-300 underline underline-offset-2 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{isNepali ? 'मेरो डिजिटल परिचयपत्र हेर्नुहोस्' : 'View / download Digital ID Card'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={memberSubmitting}
                className="min-h-[44px] px-6 rounded-lg bg-[#DC143C] hover:bg-[#B81031] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                {memberSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{isNepali ? 'दर्ता हुँदैछ...' : 'Submitting...'}</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>{isNepali ? 'सदस्य दर्ता गर्नुहोस्' : 'Submit Membership'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCurrentTab('follow')}
                className="min-h-[44px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold cursor-pointer"
              >
                {isNepali ? 'अपडेट फलो गर्नुहोस्' : 'Follow Updates'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleContactSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {isNepali ? 'तपाईंको नाम *' : 'Your Name *'}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => {
                    setContactName(e.target.value);
                    if (contactSent) setContactSent(false);
                  }}
                  placeholder={isNepali ? 'पूरा नाम' : 'Full name'}
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#003893]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-info" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {isNepali ? 'इमेल वा फोन *' : 'Email or Phone *'}
                </label>
                <input
                  id="contact-info"
                  type="text"
                  required
                  value={contactEmailOrPhone}
                  onChange={(e) => {
                    setContactEmailOrPhone(e.target.value);
                    if (contactSent) setContactSent(false);
                  }}
                  placeholder={isNepali ? 'इमेल वा +977-98...' : 'your.email@gmail.com or +977-98...'}
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#003893]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-subject" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                {isNepali ? 'विषय' : 'Topic'}
              </label>
              <select
                id="contact-subject"
                value={contactSubject}
                onChange={(e) => {
                  setContactSubject(e.target.value);
                  if (contactSent) setContactSent(false);
                }}
                className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#003893]"
              >
                <option value="General Inquiry">{isNepali ? 'सामान्य जिज्ञासा' : 'General Inquiry'}</option>
                <option value="Scholarship Question">{isNepali ? 'छात्रवृत्ति जानकारी' : 'Scholarship Question'}</option>
                <option value="Volunteer & Events">{isNepali ? 'स्वयंसेवा तथा कार्यक्रम' : 'Volunteer & Events'}</option>
                <option value="Cultural Heritage & Media">{isNepali ? 'संस्कृति तथा मिडिया सहकार्य' : 'Cultural Heritage & Media'}</option>
                <option value="Donation Support">{isNepali ? 'दान / सहयोग जानकारी' : 'Donation Support'}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-message" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                {isNepali ? 'सन्देश *' : 'Message *'}
              </label>
              <textarea
                id="contact-message"
                rows={3}
                required
                value={contactMessage}
                onChange={(e) => {
                  setContactMessage(e.target.value);
                  if (contactSent) setContactSent(false);
                }}
                placeholder={isNepali ? 'तपाईंको सन्देश यहाँ लेख्नुहोस्...' : 'Write your message for our committee...'}
                className="w-full p-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#003893] resize-y"
              />
            </div>

            {contactError && (
              <p role="alert" className="text-sm font-medium text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{contactError}</span>
              </p>
            )}

            {contactSent ? (
              <div
                role="status"
                className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-3"
              >
                <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    {isNepali
                      ? 'तपाईंको सन्देश तयार भयो! इमेल वा ह्वाट्सएपबाट तुरुन्त पठाउनुहोस्:'
                      : 'Your message is ready! Send it directly via Email or WhatsApp:'}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={mailtoHref}
                    className="min-h-[42px] px-4 rounded-lg bg-[#003893] hover:bg-[#002B70] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{isNepali ? 'इमेलबाट पठाउनुहोस्' : 'Send via Email'}</span>
                  </a>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-4 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{isNepali ? 'ह्वाट्सएपमा पठाउनुहोस्' : 'Send via WhatsApp'}</span>
                  </a>
                </div>
              </div>
            ) : (
              <button
                type="submit"
                className="min-h-[44px] px-6 rounded-lg bg-[#003893] hover:bg-[#002B70] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{isNepali ? 'सन्देश तयार गर्नुहोस्' : 'Prepare & Send Message'}</span>
              </button>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
