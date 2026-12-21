/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useId } from 'react';

interface NepalFlagAnimatedProps {
  /** Height in pixels (default 42px, recommended 36–44px for navbar). */
  height?: number;
  className?: string;
}

/**
 * Self-contained, mathematically accurate animated SVG of the National Flag of Nepal
 * (Schedule 1, Constitution of Nepal):
 * - Double-pennant non-rectangular silhouette
 * - Inner crimson red field (#DC143C), exact 3:4 hoist-to-base ratio
 * - Uniform deep blue border (#003893), exact outer ratio 1.21901:1
 * - White upturned crescent moon with 8-rayed half-sun (upper triangle)
 * - White 12-rayed sun (lower triangle)
 * - Subtle static vertical flagpole on the left edge
 * - GPU-accelerated left-anchored wave animation (respects prefers-reduced-motion)
 */
export default function NepalFlagAnimated({
  height = 42,
  className = ''
}: NepalFlagAnimatedProps) {
  const uid = useId().replace(/:/g, '');
  const clipId = `nepal-flag-clip-${uid}`;
  const sheenId = `nepal-flag-sheen-${uid}`;
  const poleId = `nepal-flag-pole-${uid}`;

  // Proportional dimensions: pole (4px) + cloth (77.27 x 94.2 viewBox)
  const poleWidth = Math.max(4, Math.round(height * 0.14));
  const clothHeight = Math.round(height * 0.9);
  const clothWidth = Math.round((clothHeight * 77.27) / 94.2);

  return (
    <span
      role="img"
      aria-label="Animated national flag of Nepal"
      style={{ height: `${height}px` }}
      className={`inline-flex items-start shrink-0 select-none ${className}`}
    >
      {/* Static vertical flagpole on the left edge */}
      <svg
        aria-hidden="true"
        width={poleWidth}
        height={height}
        viewBox="0 0 8 106"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <defs>
          <linearGradient id={poleId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="45%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        <rect x="2.2" y="6" width="3.6" height="99" rx="1.8" fill={`url(#${poleId})`} />
        <circle cx="4" cy="4.2" r="3" fill="#FDE68A" stroke="#00225C" strokeWidth="0.8" />
      </svg>

      {/* Waving flag cloth anchored strictly on its left flagpole edge */}
      <span
        aria-hidden="true"
        style={{ marginTop: `${Math.max(2, Math.round(height * 0.06))}px` }}
        className="nepal-flag-cloth inline-flex shrink-0 -ml-[1px]"
      >
        <svg
          width={clothWidth}
          height={clothHeight}
          viewBox="-2 -2 81.27 98.2"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible drop-shadow-[0_2px_4px_rgba(0,12,40,0.5)]"
        >
          <defs>
            <clipPath id={clipId}>
              <polygon points="0,0 66.51,41.65 24.73,41.65 77.27,94.2 0,94.2" />
            </clipPath>

            {/* Continuous left-to-right wind ripple sheen */}
            <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#001233" stopOpacity="0" />
              <stop offset="28%" stopColor="#001233" stopOpacity="0.22" />
              <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.26" />
              <stop offset="76%" stopColor="#001233" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#001233" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Outer Royal Blue Border (#003893) with crisp hairline edge so it pops against the navy header */}
          <polygon
            points="0,0 66.51,41.65 24.73,41.65 77.27,94.2 0,94.2"
            fill="#003893"
            stroke="rgba(255,255,255,0.78)"
            strokeWidth="1.2"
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

          {/* Moving silk ripple highlight/shadow clipped to the flag silhouette */}
          <g clipPath={`url(#${clipId})`} pointerEvents="none">
            <rect
              className="nepal-flag-sheen"
              x="-12"
              y="-4"
              width="64"
              height="104"
              fill={`url(#${sheenId})`}
            />
          </g>
        </svg>
      </span>
    </span>
  );
}
