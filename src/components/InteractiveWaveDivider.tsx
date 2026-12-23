/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { motion, useSpring } from 'motion/react';
import { DanpheMotif, RhododendronMotif } from './NepaliHeritageMotifs';

export type WaveDividerVariant =
  | 'hero-to-page'
  | 'royal'
  | 'crimson'
  | 'rhododendron'
  | 'danphe'
  | 'to-footer';

interface InteractiveWaveDividerProps {
  variant?: WaveDividerVariant;
  className?: string;
}

interface ParticleSpec {
  left: string;
  top: string;
  size: number;
  delay: string;
  color: string;
  isPetal?: boolean;
}

const WAVE_PARTICLES: ParticleSpec[] = [
  { left: '8%', top: '52%', size: 5.5, delay: '0s', color: '#DC143C', isPetal: true },
  { left: '19%', top: '38%', size: 4, delay: '1.1s', color: '#FFFFFF' },
  { left: '31%', top: '60%', size: 5, delay: '2.2s', color: '#003893' },
  { left: '44%', top: '34%', size: 5.5, delay: '0.6s', color: '#DC143C', isPetal: true },
  { left: '58%', top: '56%', size: 4, delay: '1.7s', color: '#FDE68A' },
  { left: '72%', top: '40%', size: 5, delay: '2.8s', color: '#003893' },
  { left: '84%', top: '58%', size: 5.5, delay: '0.9s', color: '#DC143C', isPetal: true },
  { left: '93%', top: '36%', size: 4, delay: '2.0s', color: '#FFFFFF' }
];

const WAVE_PATH_A =
  'M0,36 C120,10 240,62 360,36 C480,10 600,62 720,36 C840,10 960,62 1080,36 C1200,10 1320,62 1440,36 L1440,80 L0,80 Z';
const WAVE_PATH_B =
  'M0,44 C140,68 260,18 360,42 C480,68 620,18 720,44 C840,68 980,18 1080,42 C1200,68 1340,18 1440,44 L1440,80 L0,80 Z';
const WAVE_PATH_C =
  'M0,52 C180,28 360,72 540,48 C720,26 900,72 1080,48 C1260,26 1350,62 1440,52 L1440,80 L0,80 Z';

/**
 * Multi-layered interactive wave separator inspired by the Nepali flag.
 * Combines crimson red, royal blue, crisp white crests, pointer parallax,
 * drifting shimmer/petal particles, hover speed-up, and optional heritage motifs.
 */
export default function InteractiveWaveDivider({
  variant = 'royal',
  className = ''
}: InteractiveWaveDividerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Smooth spring-damped parallax driven by cursor position
  const rawX = useSpring(0, { stiffness: 110, damping: 22, mass: 0.6 });
  const rawY = useSpring(0, { stiffness: 110, damping: 22, mass: 0.6 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * 28);
    rawY.set(ny * 10);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    rawX.set(0);
    rawY.set(0);
  };

  // Dedicated seamless transition: Royal Blue Hero -> Crisp White / Dark Canvas
  if (variant === 'hero-to-page') {
    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        onPointerEnter={() => setIsHovered(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`bycn-wave-interactive relative w-full h-16 sm:h-24 lg:h-28 -mt-12 sm:-mt-16 lg:-mt-20 overflow-hidden select-none z-20 ${className}`}
      >
        {/* Layer 1: Royal blue translucent wave */}
        <motion.div
          style={{ x: rawX }}
          className="absolute inset-0 flex w-[200%] h-full bycn-wave-track-slow opacity-80"
        >
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
            <path d={WAVE_PATH_A} fill="#003893" />
          </svg>
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
            <path d={WAVE_PATH_A} fill="#003893" />
          </svg>
        </motion.div>

        {/* Layer 2: Crimson red waving silk ribbon */}
        <motion.div
          style={{ x: rawX, y: rawY }}
          className="absolute inset-0 flex w-[200%] h-full bycn-wave-track-mid opacity-90"
        >
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
            <path d={WAVE_PATH_B} fill="#DC143C" />
          </svg>
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
            <path d={WAVE_PATH_B} fill="#DC143C" />
          </svg>
        </motion.div>

        {/* Layer 3: Crisp white / midnight canvas foreground crest */}
        <div className="absolute inset-0 flex w-[200%] h-full bycn-wave-track-fast">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
            <path d={WAVE_PATH_C} className="fill-white dark:fill-[#090D16]" />
          </svg>
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
            <path d={WAVE_PATH_C} className="fill-white dark:fill-[#090D16]" />
          </svg>
        </div>

        {/* Floating luminous particles & crimson petals */}
        {WAVE_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="bycn-wave-particle pointer-events-none absolute"
            style={{
              left: p.left,
              top: p.top,
              width: p.isPetal ? p.size * 1.45 : p.size,
              height: p.size,
              backgroundColor: p.color,
              borderRadius: p.isPetal ? '65% 35% 65% 35%' : '9999px',
              animationDelay: p.delay,
              opacity: isHovered ? 1 : 0.78,
              boxShadow: isHovered ? `0 0 12px ${p.color}` : '0 0 4px rgba(255,255,255,0.35)'
            }}
          />
        ))}
      </div>
    );
  }

  // Dedicated seamless transition: Page Canvas -> Royal Blue Footer
  if (variant === 'to-footer') {
    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        onPointerEnter={() => setIsHovered(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`bycn-wave-interactive relative w-full h-16 sm:h-24 overflow-hidden bg-white dark:bg-[#090D16] select-none -mb-px ${className}`}
      >
        {/* Subtle floating particles */}
        {WAVE_PARTICLES.slice(0, 6).map((p, idx) => (
          <span
            key={idx}
            className="bycn-wave-particle pointer-events-none absolute"
            style={{
              left: p.left,
              top: '36%',
              width: p.isPetal ? p.size * 1.35 : p.size,
              height: p.size,
              backgroundColor: p.color === '#FFFFFF' ? '#FDE68A' : p.color,
              borderRadius: p.isPetal ? '65% 35% 65% 35%' : '9999px',
              animationDelay: p.delay,
              opacity: isHovered ? 0.98 : 0.72
            }}
          />
        ))}

        {/* Layer 1: Crisp white / ice blue crest haze */}
        <motion.div
          style={{ x: rawX }}
          className="absolute inset-0 flex w-[200%] h-full bycn-wave-track-slow opacity-55"
        >
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
            <path d={WAVE_PATH_A} className="fill-[#003893]/45 dark:fill-sky-500/35" />
          </svg>
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
            <path d={WAVE_PATH_A} className="fill-[#003893]/45 dark:fill-sky-500/35" />
          </svg>
        </motion.div>

        {/* Layer 2: Crimson red silk crest */}
        <motion.div
          style={{ x: rawX, y: rawY }}
          className="absolute inset-0 flex w-[200%] h-full bycn-wave-track-mid opacity-95"
        >
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
            <path d={WAVE_PATH_B} fill="#DC143C" />
          </svg>
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
            <path d={WAVE_PATH_B} fill="#DC143C" />
          </svg>
        </motion.div>

        {/* Layer 3: Solid Royal Blue Footer Base */}
        <div className="absolute inset-0 flex w-[200%] h-full bycn-wave-track-fast">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
            <path d={WAVE_PATH_C} className="fill-[#003893] dark:fill-[#001F52]" />
          </svg>
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
            <path d={WAVE_PATH_C} className="fill-[#003893] dark:fill-[#001F52]" />
          </svg>
        </div>

        {/* Centered Danphe Crest soaring over the footer wave */}
        <div className="pointer-events-none absolute inset-x-0 top-1 flex justify-center">
          <div
            className="transition-transform duration-300"
            style={{ transform: isHovered ? 'scale(1.12) translateY(-2px)' : 'scale(1)' }}
          >
            <DanpheMotif size={46} variant="iridescent" />
          </div>
        </div>
      </div>
    );
  }

  // Interior section dividers (royal, crimson, rhododendron, danphe)
  const isCrimsonLead = variant === 'crimson' || variant === 'rhododendron';
  const showRhododendron = variant === 'rhododendron';
  const showDanphe = variant === 'danphe';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      onPointerEnter={() => setIsHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`bycn-wave-interactive relative w-full h-14 sm:h-16 overflow-hidden select-none my-1 ${className}`}
    >
      {/* Layer 1: Soft atmospheric rear ribbon */}
      <motion.div
        style={{ x: rawX }}
        className="absolute inset-0 flex w-[200%] h-full bycn-wave-track-slow"
      >
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
          <path
            d={WAVE_PATH_A}
            fill="none"
            stroke={isCrimsonLead ? '#DC143C' : '#003893'}
            strokeOpacity={isHovered ? 0.5 : 0.28}
            strokeWidth="2.8"
          />
        </svg>
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
          <path
            d={WAVE_PATH_A}
            fill="none"
            stroke={isCrimsonLead ? '#DC143C' : '#003893'}
            strokeOpacity={isHovered ? 0.5 : 0.28}
            strokeWidth="2.8"
          />
        </svg>
      </motion.div>

      {/* Layer 2: Counter-drifting crimson / royal silk strand */}
      <motion.div
        style={{ x: rawX, y: rawY }}
        className="absolute inset-0 flex w-[200%] h-full bycn-wave-track-mid"
      >
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
          <path
            d={WAVE_PATH_B}
            fill="none"
            stroke={isCrimsonLead ? '#003893' : '#DC143C'}
            strokeOpacity={isHovered ? 0.58 : 0.34}
            strokeWidth="2.2"
          />
        </svg>
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
          <path
            d={WAVE_PATH_B}
            fill="none"
            stroke={isCrimsonLead ? '#003893' : '#DC143C'}
            strokeOpacity={isHovered ? 0.58 : 0.34}
            strokeWidth="2.2"
          />
        </svg>
      </motion.div>

      {/* Layer 3: Subtle shimmer fill ripple */}
      <div className="absolute inset-x-0 bottom-0 h-6 flex w-[200%] bycn-wave-track-fast opacity-70">
        <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
          <path
            d="M0,22 Q180,6 360,22 T720,22 T1080,22 T1440,22 L1440,40 L0,40 Z"
            fill={isCrimsonLead ? 'rgba(220,20,60,0.09)' : 'rgba(0,56,147,0.09)'}
          />
        </svg>
        <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className="w-1/2 h-full shrink-0 block">
          <path
            d="M0,22 Q180,6 360,22 T720,22 T1080,22 T1440,22 L1440,40 L0,40 Z"
            fill={isCrimsonLead ? 'rgba(220,20,60,0.09)' : 'rgba(0,56,147,0.09)'}
          />
        </svg>
      </div>

      {/* Drifting shimmer / Rhododendron petal particles */}
      {WAVE_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="bycn-wave-particle pointer-events-none absolute"
          style={{
            left: p.left,
            top: p.top,
            width: p.isPetal ? p.size * 1.45 : p.size * 0.9,
            height: p.isPetal ? p.size * 0.95 : p.size * 0.9,
            backgroundColor: p.color === '#FFFFFF' ? '#60A5FA' : p.color,
            borderRadius: p.isPetal ? '70% 30% 70% 30%' : '9999px',
            animationDelay: p.delay,
            opacity: isHovered ? 0.98 : 0.72
          }}
        />
      ))}

      {/* Optional centered heritage motif medallion resting on the wave crest */}
      {(showRhododendron || showDanphe) && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className="px-3 py-1 rounded-full bg-white/95 dark:bg-[#090D16]/95 border border-slate-200/70 dark:border-slate-800 shadow-xs transition-transform duration-300"
            style={{ transform: isHovered ? 'scale(1.12)' : 'scale(1)' }}
          >
            {showRhododendron ? (
              <RhododendronMotif size={26} variant="crimson" />
            ) : (
              <DanpheMotif size={36} variant="iridescent" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
