/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { generateQrMatrix, generateQrSvgPath } from '../utils/qrCode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  label?: string;
  className?: string;
}

export default function QrCodeSvg({
  value,
  size = 96,
  label = 'Verification QR Code',
  className = ''
}: QrCodeSvgProps) {
  const { viewBoxSize, path } = useMemo(() => {
    const matrix = generateQrMatrix(value);
    const dim = matrix.length;
    return {
      viewBoxSize: dim,
      path: generateQrSvgPath(matrix)
    };
  }, [value]);

  const quiet = 2;
  const vb = viewBoxSize + quiet * 2;

  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox={`-${quiet} -${quiet} ${vb} ${vb}`}
      shapeRendering="crispEdges"
      className={`bg-white block ${className}`}
    >
      <rect x={-quiet} y={-quiet} width={vb} height={vb} fill="#FFFFFF" />
      <path d={path} fill="#0F172A" />
    </svg>
  );
}
