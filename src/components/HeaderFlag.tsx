/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useCommunityData } from '../context/CommunityDataContext';
import { resolveHeaderFlagUrl } from '../utils/headerFlag';
import NepalFlagAnimated from './NepalFlagAnimated';

interface HeaderFlagProps {
  /** Height in pixels for the rendered flag (default 42px). */
  height?: number;
  /** Optional explicit flag URL override (used for Admin Panel live previews). */
  srcOverride?: string | null;
  /** Optional explicit version hash for cache busting previews. */
  versionOverride?: string | null;
  /** Optional className applied to the outer container/img. */
  className?: string;
}

const HEIGHT_CLASS_MAP: Record<number, string> = {
  28: 'h-7 max-w-[60px]',
  32: 'h-8 max-w-[68px]',
  34: 'h-[34px] max-w-[72px]',
  36: 'h-9 max-w-[76px]',
  40: 'h-10 max-w-[84px]',
  42: 'h-[42px] max-w-[88px]',
  44: 'h-11 max-w-[92px]',
  48: 'h-12 max-w-[100px]',
  56: 'h-14 max-w-[120px]'
};

/**
 * Renders the persisted custom header flag (including animated GIFs with zero frame stripping)
 * directly via `<img src="..." alt="Header Flag" />` with `object-contain` to preserve original
 * aspect ratio without distortion. Falls back to the official animated Schedule 1 Nepal SVG flag
 * only when no custom flag is configured or after an explicit reset.
 */
export default function HeaderFlag({
  height = 42,
  srcOverride,
  versionOverride,
  className = ''
}: HeaderFlagProps) {
  const { siteIdentity } = useCommunityData();
  const [hasError, setHasError] = useState(false);

  const rawUrl =
    srcOverride !== undefined
      ? srcOverride
      : (siteIdentity?.headerFlagUrl || siteIdentity?.header_flag_url || '');
  const version =
    versionOverride !== undefined
      ? versionOverride
      : (siteIdentity?.headerFlagVersion || '');

  const resolvedSrc = resolveHeaderFlagUrl(rawUrl, version);

  useEffect(() => {
    setHasError(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || hasError) {
    return <NepalFlagAnimated height={height} className={className} />;
  }

  const sizeClasses = HEIGHT_CLASS_MAP[height] || 'h-11 max-w-[92px]';

  return (
    <img
      src={resolvedSrc}
      alt="Header Flag"
      className={`${sizeClasses} w-auto object-contain bg-transparent shrink-0 select-none ${className}`}
      decoding="async"
      onError={() => setHasError(true)}
    />
  );
}
