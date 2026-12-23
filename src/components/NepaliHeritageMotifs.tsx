/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface MotifProps {
  className?: string;
  size?: number;
  variant?: 'crimson' | 'royal' | 'white' | 'iridescent';
  animated?: boolean;
}

/**
 * Artisanal Nepali Rhododendron (Lali Gurans) blossom SVG motif.
 * Multi-layered crimson, royal blue, or crisp white petals with golden stamen.
 */
export function RhododendronMotif({
  className = '',
  size = 44,
  variant = 'crimson',
  animated = true
}: MotifProps) {
  const outerPetal =
    variant === 'white'
      ? '#FFFFFF'
      : variant === 'royal'
        ? '#003893'
        : '#DC143C';
  const innerPetal =
    variant === 'white'
      ? '#FEE2E2'
      : variant === 'royal'
        ? '#2563EB'
        : '#F43F5E';
  const leafColor =
    variant === 'white' ? 'rgba(255,255,255,0.48)' : variant === 'royal' ? '#0F766E' : '#14532D';
  const centerCore = variant === 'white' ? '#FDE68A' : '#FCD34D';
  const veinStroke = variant === 'white' ? 'rgba(220,20,60,0.28)' : 'rgba(255,255,255,0.38)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${animated ? 'bycn-motif-sway' : ''} ${className}`}
    >
      {/* Subtle botanical leaves */}
      <path
        d="M32 54 C20 50, 12 41, 10 30 C20 32, 28 40, 32 54 Z"
        fill={leafColor}
        opacity="0.72"
      />
      <path
        d="M32 54 C44 50, 52 41, 54 30 C44 32, 36 40, 32 54 Z"
        fill={leafColor}
        opacity="0.64"
      />
      <path
        d="M32 56 C30 46, 31 38, 32 34"
        stroke={leafColor}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Outer Lali Gurans petal crown (5 ruffled bell petals) */}
      <g transform="translate(32 28)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path
              d="M0 0 C-7 -6, -11 -16, -4 -22 C-1 -24, 1 -24, 4 -22 C11 -16, 7 -6, 0 0 Z"
              fill={outerPetal}
            />
            <path
              d="M0 -2 C-4 -8, -5 -14, 0 -19 C5 -14, 4 -8, 0 -2 Z"
              fill={innerPetal}
              opacity="0.78"
            />
            <path
              d="M0 -3 L0 -15"
              stroke={veinStroke}
              strokeWidth="0.8"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Golden stamen cluster */}
        <circle cx="0" cy="0" r="4.2" fill={outerPetal} stroke="#FFFFFF" strokeWidth="1" />
        {[0, 60, 120, 180, 240, 300].map((a) => {
          const rad = (a * Math.PI) / 180;
          const x = Math.cos(rad) * 6.5;
          const y = Math.sin(rad) * 6.5;
          return (
            <g key={a}>
              <line x1="0" y1="0" x2={x} y2={y} stroke="#FFFFFF" strokeWidth="0.9" opacity="0.85" />
              <circle cx={x} cy={y} r="1.35" fill={centerCore} />
            </g>
          );
        })}
        <circle cx="0" cy="0" r="1.8" fill={centerCore} />
      </g>
    </svg>
  );
}

/**
 * Stylized Himalayan Monal (Danphe) — National Bird of Nepal — in graceful flight.
 * Echoes iridescent royal blue, crimson red, crisp white, and gold crown plume.
 */
export function DanpheMotif({
  className = '',
  size = 56,
  variant = 'iridescent',
  animated = true
}: MotifProps) {
  const isWhite = variant === 'white';
  const bodyPrimary = isWhite ? '#FFFFFF' : '#003893';
  const wingAccent = isWhite ? '#FDE68A' : '#DC143C';
  const crestColor = isWhite ? '#FFFFFF' : '#F59E0B';
  const tailColor = isWhite ? 'rgba(255,255,255,0.82)' : '#C81035';
  const chestShimmer = isWhite ? 'rgba(255,255,255,0.68)' : '#0284C7';

  return (
    <svg
      width={size}
      height={Math.round(size * 0.72)}
      viewBox="0 0 96 68"
      fill="none"
      aria-hidden="true"
      className={`${animated ? 'bycn-danphe-glide' : ''} ${className}`}
    >
      {/* Sweeping royal wings */}
      <path
        d="M44 34 C34 18, 18 10, 6 12 C14 22, 22 30, 38 38 Z"
        fill={bodyPrimary}
        opacity={isWhite ? 0.92 : 0.95}
      />
      <path
        d="M41 35 C31 23, 21 17, 11 17 C18 25, 27 32, 39 38 Z"
        fill={chestShimmer}
        opacity={0.78}
      />
      <path
        d="M48 33 C52 17, 62 7, 74 5 C68 18, 60 28, 50 37 Z"
        fill={wingAccent}
        opacity={isWhite ? 0.85 : 0.92}
      />

      {/* Graceful cinnamon-crimson tail fan */}
      <path
        d="M36 42 C24 46, 12 52, 4 60 C16 58, 28 53, 40 46 Z"
        fill={tailColor}
      />
      <path
        d="M38 44 C28 50, 18 57, 12 63 C22 60, 33 54, 42 47 Z"
        fill={bodyPrimary}
        opacity="0.72"
      />

      {/* Body silhouette */}
      <path
        d="M36 42 C42 35, 55 31, 67 27 C72 25, 76 26, 79 29 C74 32, 68 38, 60 44 C52 48, 42 47, 36 42 Z"
        fill={bodyPrimary}
      />
      {/* Crisp white Himalayan back band */}
      <path
        d="M46 37 C53 33, 62 30, 69 29 C63 34, 55 38, 46 39 Z"
        fill="#FFFFFF"
        opacity={isWhite ? 0.95 : 0.88}
      />

      {/* Head & iconic curved beak */}
      <circle cx="71" cy="24" r="5" fill={bodyPrimary} />
      <path d="M75 23 L84 25.5 L75 27 Z" fill={crestColor} />
      <circle cx="72.4" cy="23.2" r="0.95" fill={isWhite ? '#003893' : '#FFFFFF'} />

      {/* Crown plumes (signature Danphe spatulate crest) */}
      <g stroke={crestColor} strokeWidth="1.2" strokeLinecap="round">
        <line x1="69" y1="20" x2="64" y2="12" />
        <line x1="70.5" y1="19.5" x2="67" y2="10" />
        <line x1="72" y1="20" x2="70.5" y2="11" />
      </g>
      <circle cx="63.6" cy="11.5" r="1.4" fill={crestColor} />
      <circle cx="66.8" cy="9.5" r="1.5" fill={crestColor} />
      <circle cx="70.6" cy="10.4" r="1.35" fill={crestColor} />
    </svg>
  );
}

/**
 * Twin-triangle pennant mark subtly echoing the silhouette of Nepal's national flag.
 */
export function NepaliPennantAccent({ className = '', size = 24 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.15)}
      viewBox="0 0 28 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3 2 L24 14 L12 14 L25 28 L3 28 Z"
        fill="#DC143C"
        stroke="#003893"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M3 2 L24 14 L12 14 L25 28 L3 28 Z"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      {/* Crescent moon hint (upper triangle) */}
      <circle cx="9.2" cy="10.2" r="2.2" fill="#FFFFFF" />
      <circle cx="9.2" cy="9.3" r="1.75" fill="#DC143C" />
      {/* Sun hint (lower triangle) */}
      <circle cx="9.5" cy="22" r="2.4" fill="#FFFFFF" />
    </svg>
  );
}
