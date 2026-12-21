/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useId } from 'react';

interface NepalFlagAnimatedProps {
  /** Height in pixels (default 40px, recommended 36–44px for navbar). */
  height?: number;
  className?: string;
}

/**
 * Mathematically accurate SVG of the National Flag of Nepal
 * (Schedule 1, Constitution of Nepal — inner crimson field 3:4,
 * uniform blue border yielding outer aspect ratio 1.21901:1,
 * white upturned crescent moon with 8-rayed half-sun in the upper
 * triangle, and white 12-rayed sun in the lower triangle).
 */
export default function NepalFlagAnimated({
  height = 40,
  className = ''
}: NepalFlagAnimatedProps) {
  const uid = useId().replace(/:/g, '');
  const clipId = `nepal-flag-clip-${uid}`;
  const sheenId = `nepal-flag-sheen-${uid}`;
  const poleId = `nepal-flag-pole-${uid}`;

  // Proportional width for viewBox="0 0 88 106"
  const width = Math.round((height * 88) / 106);

  return (
    <svg
      role="img"
      aria-label="Animated national flag of Nepal"
      width={width}
      height={height}
      viewBox="0 0 88 106"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none overflow-visible ${className}`}
    >
      <defs>
        {/* Flag cloth offset: translate(7, 7) places hoist cleanly against flagpole */}
        <clipPath id={clipId}>
          <polygon points="0,0 66.51,41.65 24.73,41.65 77.27,94.2 0,94.2" />
        </clipPath>

        {/* Subtle silk highlight/shadow sheen moving left-to-right */}
        <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#001233" stopOpacity="0" />
          <stop offset="28%" stopColor="#001233" stopOpacity="0.2" />
          <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="76%" stopColor="#001233" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#001233" stopOpacity="0" />
        </linearGradient>

        {/* Metallic subtle flagpole blended cleanly against navy header */}
        <linearGradient id={poleId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="45%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      {/* Waving Flag Group anchored strictly on the left flagpole edge */}
      <g transform="translate(6.6, 6.8)">
        <g className="nepal-flag-cloth">
          {/* Outer Royal Blue Border (#003893) with hairline outer edge for navy contrast */}
          <polygon
            points="0,0 66.51,41.65 24.73,41.65 77.27,94.2 0,94.2"
            fill="#003893"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.9"
            strokeLinejoin="miter"
          />

          {/* Official Crimson Red Double-Pennant Field (#DC143C) */}
          <polygon
            points="5.06,9.14 65.06,46.71 22.63,46.71 65.06,89.14 5.06,89.14"
            fill="#DC143C"
          />

          {/* Upper Triangle: White Crescent Moon + 8-Rayed Half-Sun */}
          <g fill="#FFFFFF">
            <path d="M12.87,28.48 A9.4,9.4 0 1,0 29.13,28.48 A8.4,8.4 0 0,1 12.87,28.48Z" />
            <path d="M16.75,36.4L14.43,35.09L17.07,34.77L15.43,32.68L17.99,33.39L17.28,30.83L19.37,32.47L19.69,29.83L21,32.15L22.31,29.83L22.63,32.47L24.72,30.83L24.01,33.39L26.57,32.68L24.93,34.77L27.57,35.09L25.25,36.4 A4.25,4.25 0 0,1 16.75,36.4Z" />
          </g>

          {/* Lower Triangle: White 12-Rayed Sun */}
          <path
            d="M22.8,58L24.65,62.49L28.5,59.53L27.86,64.34L32.67,63.7L29.71,67.55L34.2,69.4L29.71,71.25L32.67,75.1L27.86,74.46L28.5,79.27L24.65,76.31L22.8,80.8L20.95,76.31L17.1,79.27L17.74,74.46L12.93,75.1L15.89,71.25L11.4,69.4L15.89,67.55L12.93,63.7L17.74,64.34L17.1,59.53L20.95,62.49Z"
            fill="#FFFFFF"
          />

          {/* Continuous Left-to-Right Moving Wind Ripple Sheen */}
          <g clipPath={`url(#${clipId})`} pointerEvents="none">
            <rect
              className="nepal-flag-sheen"
              x="-10"
              y="-4"
              width="66"
              height="104"
              fill={`url(#${sheenId})`}
            />
          </g>
        </g>
      </g>

      {/* Subtle Vertical Flagpole & Finial on the Left Edge */}
      <rect x="4" y="5.5" width="3" height="99" rx="1.5" fill={`url(#${poleId})`} />
      <circle cx="5.5" cy="4.2" r="2.7" fill="#FDE68A" stroke="#00225C" strokeWidth="0.6" />
    </svg>
  );
}
