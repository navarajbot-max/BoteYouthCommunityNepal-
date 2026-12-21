/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Facebook, Youtube, Instagram, MessageCircle, Mail } from 'lucide-react';
import { useCommunityData } from '../context/CommunityDataContext';
import { useLanguage } from '../context/LanguageContext';

interface SocialLinksBarProps {
  variant?: 'on-dark' | 'on-light';
  showLabels?: boolean;
  className?: string;
}

function normalizeWhatsAppDigits(rawPhone?: string): string {
  const digits = (rawPhone || '+9779806389212').replace(/\D/g, '');
  if (!digits) return '9779806389212';
  return digits.startsWith('977') ? digits : `977${digits.replace(/^0+/, '')}`;
}

export default function SocialLinksBar({
  variant = 'on-dark',
  showLabels = false,
  className = ''
}: SocialLinksBarProps) {
  const { centralOffice, siteIdentity } = useCommunityData();
  const { isNepali } = useLanguage();

  const whatsappDigits = normalizeWhatsAppDigits(centralOffice?.primaryPhone);
  const contactEmail =
    centralOffice?.officialEmail || siteIdentity?.contactEmail || 'boteyouthcommunitynepal@gmail.com';

  const links = [
    {
      id: 'facebook',
      label: isNepali ? 'फेसबुक' : 'Facebook',
      ariaLabel: isNepali ? 'फेसबुक पेज खोल्नुहोस्' : 'Visit Bote Youth Community on Facebook',
      href: 'https://facebook.com',
      external: true,
      icon: <Facebook className="w-4 h-4" aria-hidden="true" />,
      hoverClass:
        variant === 'on-dark'
          ? 'hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white'
          : 'hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white'
    },
    {
      id: 'youtube',
      label: isNepali ? 'युट्युब' : 'YouTube',
      ariaLabel: isNepali ? 'युट्युब च्यानल खोल्नुहोस्' : 'Watch Bote Youth Community on YouTube',
      href: 'https://youtube.com',
      external: true,
      icon: <Youtube className="w-4 h-4" aria-hidden="true" />,
      hoverClass: 'hover:bg-[#DC143C] hover:border-[#DC143C] hover:text-white'
    },
    {
      id: 'instagram',
      label: isNepali ? 'इन्स्टाग्राम' : 'Instagram',
      ariaLabel: isNepali ? 'इन्स्टाग्राम खोल्नुहोस्' : 'Follow Bote Youth Community on Instagram',
      href: 'https://instagram.com',
      external: true,
      icon: <Instagram className="w-4 h-4" aria-hidden="true" />,
      hoverClass: 'hover:bg-[#C13584] hover:border-[#C13584] hover:text-white'
    },
    {
      id: 'whatsapp',
      label: isNepali ? 'ह्वाट्सएप' : 'WhatsApp',
      ariaLabel: isNepali ? 'ह्वाट्सएपमा सन्देश पठाउनुहोस्' : 'Chat on WhatsApp',
      href: `https://wa.me/${whatsappDigits}`,
      external: true,
      icon: <MessageCircle className="w-4 h-4" aria-hidden="true" />,
      hoverClass: 'hover:bg-[#16A34A] hover:border-[#16A34A] hover:text-white'
    },
    {
      id: 'email',
      label: isNepali ? 'इमेल' : 'Email',
      ariaLabel: isNepali ? 'आधिकारिक इमेल पठाउनुहोस्' : `Email ${contactEmail}`,
      href: `mailto:${contactEmail}`,
      external: false,
      icon: <Mail className="w-4 h-4" aria-hidden="true" />,
      hoverClass: 'hover:bg-[#003893] hover:border-[#003893] hover:text-white'
    }
  ];

  const baseItemClass =
    variant === 'on-dark'
      ? 'bg-white/10 border border-white/25 text-white'
      : 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100';

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${className}`}
      role="group"
      aria-label={isNepali ? 'सामाजिक सञ्जाल लिङ्कहरू' : 'Social media links'}
    >
      {links.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target={item.external ? '_blank' : undefined}
          rel={item.external ? 'noopener noreferrer' : undefined}
          aria-label={item.ariaLabel}
          title={item.label}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
            showLabels ? 'min-h-[40px] px-3 text-sm font-medium' : 'w-10 h-10'
          } ${baseItemClass} ${item.hoverClass}`}
        >
          {item.icon}
          {showLabels && <span>{item.label}</span>}
        </a>
      ))}
    </div>
  );
}
