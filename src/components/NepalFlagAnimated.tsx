/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useId } from 'react';

interface NepalFlagAnimatedProps {
  /** Height in pixels (default 42px; recommended 36–46px for navbar). */
  height?: number;
  className?: string;
}

/**
 * Self-contained, mathematically accurate animated SVG of the National Flag of Nepal
 * (Constitution of Nepal, Schedule 1):
 * - Double-pennant non-rectangular silhouette
 * - Inner crimson red field (#DC143C), exact 3:4 hoist-to-base ratio
 * - Uniform deep blue border (#003893), exact outer height-to-width ratio 1.21901:1
 * - Shared vertical axis (x = 20.06, 1/4 of base AB from left crimson edge)
 * - Upper triangle: white upturned crescent moon with 8-rayed half-sun
 * - Lower triangle: white 12-rayed sun
 * - Static vertical metallic flagpole with brass finial & grommets on the left edge
 * - GPU-accelerated left-anchored harmonic wave + dual traveling silk sheen folds
 *   (automatically paused under prefers-reduced-motion)
 */
export default function NepalFlagAnimated({
  height = 42,
  className = ''
}: NepalFlagAnimatedProps) {
  const uid = useId().replace(/:/g, '');
  const clipId = `nepal-flag-clip-${uid}`;
  const sheenId = `nepal-flag-sheen-${uid}`;
  const poleId = `nepal-flag-pole-${uid}`;
  const finialId = `nepal-flag-finial-${uid}`;

  // Proportional dimensions: pole + cloth (exact 77.27 x 94.20 outer ratio)
  const poleWidth = Math.max(6, Math.round(height * 0.16));
  const clothHeight = Math.round(height * 0.9);
  const clothWidth = Math.round((clothHeight * 77.27) / 94.2);

  return (
    <span
      role="img"
      aria-label="Animated national flag of Nepal"
      style={{ height: `${height}px` }}
      className={`nepal-flag-stage inline-flex items-start shrink-0 select-none ${className}`}
    >
      {/* Static vertical metallic flagpole with brass finial */}
      <svg
        aria-hidden="true"
        width={poleWidth}
        height={height}
        viewBox="0 0 10 108"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 relative z-10"
      >
        <defs>
          <linearGradient id={poleId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="35%" stopColor="#F8FAFC" />
            <stop offset="70%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <radialGradient id={finialId} cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
        </defs>
        <rect x="3.1" y="7" width="3.8" height="100" rx="1.9" fill={`url(#${poleId})`} />
        <rect x="2.2" y="10.5" width="5.6" height="1.8" rx="0.9" fill="#E2E8F0" opacity="0.9" />
        <circle cx="5" cy="4.8" r="3.4" fill={`url(#${finialId})`} stroke="#00225C" strokeWidth="0.7" />
        {/* Mounting grommet rings attaching cloth to flagpole */}
        <circle cx="6.7" cy="14.5" r="1.2" fill="#E2E8F0" stroke="#475569" strokeWidth="0.5" />
        <circle cx="6.7" cy="54" r="1.2" fill="#E2E8F0" stroke="#475569" strokeWidth="0.5" />
        <circle cx="6.7" cy="95" r="1.2" fill="#E2E8F0" stroke="#475569" strokeWidth="0.5" />
      </svg>

      {/* Waving flag cloth strictly anchored on its left flagpole edge */}
      <span
        aria-hidden="true"
        style={{ marginTop: `${Math.max(2, Math.round(height * 0.06))}px` }}
        className="nepal-flag-cloth inline-flex shrink-0 -ml-[1.5px]"
      >
        <svg
          width={clothWidth}
          height={clothHeight}
          viewBox="-1.5 -1.5 80.5 97.4"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible drop-shadow-[0_2px_5px_rgba(0,10,36,0.5)]"
        >
          <defs>
            <clipPath id={clipId}>
              <polygon points="0,0 66.51,41.65 24.73,41.65 77.27,94.2 0,94.2" />
            </clipPath>

            {/* Dual-crest traveling silk fold highlight & trough shading */}
            <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="0.14">
              <stop offset="0%" stopColor="#001233" stopOpacity="0" />
              <stop offset="16%" stopColor="#001233" stopOpacity="0.22" />
              <stop offset="32%" stopColor="#FFFFFF" stopOpacity="0.26" />
              <stop offset="48%" stopColor="#001233" stopOpacity="0.14" />
              <stop offset="64%" stopColor="#FFFFFF" stopOpacity="0.2" />
              <stop offset="82%" stopColor="#001233" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#001233" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Outer Official Deep Blue Border (#003893) with crisp contrast hairline on navy header */}
          <polygon
            points="0,0 66.51,41.65 24.73,41.65 77.27,94.2 0,94.2"
            fill="#003893"
            stroke="rgba(255,255,255,0.82)"
            strokeWidth="1.25"
            strokeLinejoin="miter"
          />

          {/* Inner Official Crimson Red Double-Pennant Field (#DC143C) — exact 3:4 ratio */}
          <polygon
            points="5.06,9.14 65.06,46.71 22.63,46.71 65.06,89.14 5.06,89.14"
            fill="#DC143C"
          />

          {/* Upper Triangle: White Upturned Crescent Moon + 8-Rayed Half-Sun (axis x = 20.06) */}
          <g fill="#FFFFFF">
            <path d="M 11.77,27.16 A 9.6,9.6 0 1,0 28.35,27.16 A 8.4,8.4 0 0,1 11.77,27.16 Z" />
            <path d="M 15.46,33.40 L 12.12,31.82 L 15.81,31.64 L 13.33,28.90 L 16.81,30.15 L 15.56,26.67 L 18.30,29.15 L 18.48,25.46 L 20.06,28.80 L 21.64,25.46 L 21.82,29.15 L 24.56,26.67 L 23.31,30.15 L 26.79,28.90 L 24.31,31.64 L 28.00,31.82 L 24.66,33.40 A 4.6,4.6 0 0,1 15.46,33.40 Z" />
          </g>

          {/* Lower Triangle: White 12-Rayed Sun (centered on exact Schedule 1 axis x = 20.06, y = 67.92) */}
          <path
            d="M 20.06,55.77 L 21.99,60.72 L 26.14,57.40 L 25.33,62.65 L 30.58,61.84 L 27.26,65.99 L 32.21,67.92 L 27.26,69.85 L 30.58,74.00 L 25.33,73.19 L 26.14,78.44 L 21.99,75.12 L 20.06,80.07 L 18.13,75.12 L 13.99,78.44 L 14.79,73.19 L 9.54,74.00 L 12.86,69.85 L 7.91,67.92 L 12.86,65.99 L 9.54,61.84 L 14.79,62.65 L 13.98,57.40 L 18.13,60.72 Z"
            fill="#FFFFFF"
          />

          {/* Continuous traveling cloth folds clipped to the authentic double-pennant silhouette */}
          <g clipPath={`url(#${clipId})`} pointerEvents="none">
            <rect
              className="nepal-flag-sheen"
              x="-40"
              y="-6"
              width="120"
              height="108"
              fill={`url(#${sheenId})`}
            />
          </g>
        </svg>
      </span>
    </span>
  );
}
