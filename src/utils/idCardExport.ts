/**
 * Digital ID Card Export Utilities
 * Supports high-resolution PNG download, real ISO ID-1 (85.6mm x 53.98mm) PDF download,
 * and dedicated @media print printing.
 */

import { toPng, toJpeg } from 'html-to-image';

/**
 * Wraps a single JPEG data URL in a standards-compliant 1-page PDF sized to
 * ISO/IEC 7810 ID-1 dimensions (85.6mm x 53.98mm = 242.65pt x 153.01pt).
 */
function buildSingleImagePdf(jpegDataUrl: string, pixelWidth: number, pixelHeight: number): Blob {
  const base64 = jpegDataUrl.split(',')[1];
  const binaryStr = atob(base64);
  const imgBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    imgBytes[i] = binaryStr.charCodeAt(i);
  }

  // ISO ID-1 in PDF points (1 mm = 2.83464567 pt)
  const pageW = 242.65;
  const pageH = 153.01;

  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let cursor = 0;

  const pushStr = (s: string) => {
    const b = enc.encode(s);
    chunks.push(b);
    cursor += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    cursor += b.length;
  };
  const beginObj = (id: number) => {
    offsets[id] = cursor;
    pushStr(`${id} 0 obj\n`);
  };

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  beginObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  beginObj(2);
  pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  beginObj(3);
  pushStr(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] ` +
      `/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  beginObj(4);
  pushStr(
    `<< /Type /XObject /Subtype /Image /Width ${pixelWidth} /Height ${pixelHeight} ` +
      `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
  );
  pushBytes(imgBytes);
  pushStr('\nendstream\nendobj\n');

  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  beginObj(5);
  pushStr(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

  const xrefOffset = cursor;
  pushStr('xref\n0 6\n');
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i <= 5; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  return new Blob(chunks as BlobPart[], { type: 'application/pdf' });
}

export async function downloadElementAsPng(element: HTMLElement, filename: string): Promise<void> {
  const dataUrl = await toPng(element, {
    quality: 0.98,
    pixelRatio: 3,
    cacheBust: true,
    backgroundColor: '#0E3B6E',
  });
  const link = document.createElement('a');
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  link.href = dataUrl;
  link.click();
}

export async function downloadElementAsId1Pdf(element: HTMLElement, filename: string): Promise<void> {
  const rect = element.getBoundingClientRect();
  const pixelRatio = 3;
  const pixelW = Math.max(1, Math.round(rect.width * pixelRatio));
  const pixelH = Math.max(1, Math.round(rect.height * pixelRatio));

  const jpegDataUrl = await toJpeg(element, {
    quality: 0.95,
    pixelRatio,
    cacheBust: true,
    backgroundColor: '#0E3B6E',
  });

  const pdfBlob = buildSingleImagePdf(jpegDataUrl, pixelW, pixelH);
  const url = URL.createObjectURL(pdfBlob);
  const link = document.createElement('a');
  link.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function triggerIdCardPrint(): void {
  document.body.classList.add('printing-id-card');
  const cleanup = () => {
    document.body.classList.remove('printing-id-card');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  setTimeout(() => {
    window.print();
    setTimeout(cleanup, 1200);
  }, 60);
}
