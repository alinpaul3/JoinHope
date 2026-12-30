/**
 * Pure TypeScript PDF 1.4 generator for Hope Foundation (UK) Volunteer Certificates.
 * Produces a valid, standards-compliant downloadable landscape A4 PDF (`application/pdf`)
 * with zero external native/binary dependencies.
 */

export interface CertificatePdfData {
  certificateCode: string;
  volunteerName: string;
  projectTitle: string;
  contributionSummary: string;
  projectCompletionDate: Date;
  issuedAt: Date;
  signatoryName: string;
  status: 'VALID' | 'REVOKED';
  revokeReason?: string | null;
}

function escapePdfText(raw: string): string {
  // Transliterate common non-ASCII dashes/quotes to Latin-1 safe equivalents for standard PDF Helvetica
  const normalized = raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[^\x20-\x7E]/g, ' ');
  return normalized
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLines(text: string, maxChars: number, maxLines = 4): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      if (lines.length >= maxLines - 1) {
        current = word;
        break;
      }
      current = word;
    }
  }

  if (current) {
    lines.push(
      current.length > maxChars ? `${current.slice(0, maxChars - 3)}...` : current
    );
  }
  return lines.slice(0, maxLines);
}

function formatUkDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function estimateCenteredX(text: string, fontSize: number, pageWidth: number): number {
  // Conservative Helvetica average glyph width (~0.48 * fontSize)
  const width = text.length * fontSize * 0.48;
  return Math.max(48, (pageWidth - width) / 2);
}

export function generateCertificatePdfBuffer(data: CertificatePdfData): Buffer {
  // Landscape A4 in PDF points (72 dpi)
  const pageWidth = 842;
  const pageHeight = 595;

  const commands: string[] = [];

  // Subtle cream background
  commands.push('0.985 0.985 0.975 rg');
  commands.push(`0 0 ${pageWidth} ${pageHeight} re f`);

  // Outer Hope Foundation teal border
  commands.push('0.059 0.463 0.431 RG');
  commands.push('6 w');
  commands.push(`24 24 ${pageWidth - 48} ${pageHeight - 48} re S`);

  // Inner warm amber accent border
  commands.push('0.851 0.467 0.024 RG');
  commands.push('1.5 w');
  commands.push(`38 38 ${pageWidth - 76} ${pageHeight - 76} re S`);

  // Top teal header band
  commands.push('0.059 0.463 0.431 rg');
  commands.push(`52 ${pageHeight - 115} ${pageWidth - 104} 58 re f`);

  const addText = (
    text: string,
    x: number,
    y: number,
    size: number,
    font: 'F1' | 'F2' = 'F1',
    rgb: [number, number, number] = [0.06, 0.09, 0.16]
  ) => {
    const [r, g, b] = rgb;
    commands.push(
      `BT /${font} ${size} Tf ${r} ${g} ${b} rg 1 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} Tm (${escapePdfText(text)}) Tj ET`
    );
  };

  const addCenteredText = (
    text: string,
    y: number,
    size: number,
    font: 'F1' | 'F2' = 'F1',
    rgb: [number, number, number] = [0.06, 0.09, 0.16]
  ) => {
    addText(text, estimateCenteredX(text, size, pageWidth), y, size, font, rgb);
  };

  // Header brand
  addCenteredText(
    'HOPE FOUNDATION (UK)  |  JOINHOPE',
    pageHeight - 92,
    18,
    'F2',
    [1, 1, 1]
  );

  // Title
  addCenteredText(
    'CERTIFICATE OF VOLUNTEER RECOGNITION',
    420,
    24,
    'F2',
    [0.059, 0.463, 0.431]
  );

  addCenteredText(
    'This certificate is proudly presented to',
    380,
    13,
    'F1',
    [0.35, 0.4, 0.46]
  );

  // Volunteer name
  addCenteredText(data.volunteerName, 332, 30, 'F2', [0.06, 0.09, 0.16]);

  // Decorative divider line under name
  commands.push('0.851 0.467 0.024 RG');
  commands.push('1.5 w');
  commands.push(`220 318 m ${pageWidth - 220} 318 l S`);

  addCenteredText(
    'in recognition of dedicated participation and valued contribution to',
    288,
    12,
    'F1',
    [0.35, 0.4, 0.46]
  );

  // Project title
  addCenteredText(data.projectTitle, 256, 19, 'F2', [0.059, 0.463, 0.431]);

  // Contribution summary (wrapped)
  const summaryLines = wrapLines(data.contributionSummary, 88, 3);
  summaryLines.forEach((line, idx) => {
    addCenteredText(line, 222 - idx * 17, 11.5, 'F1', [0.2, 0.25, 0.33]);
  });

  // Revoked watermark if revoked
  if (data.status === 'REVOKED') {
    commands.push('BT /F2 36 Tf 0.85 0.15 0.2 rg 1 0 0 1 300 155 Tm (REVOKED) Tj ET');
  }

  // Signature / metadata footer line
  commands.push('0.75 0.78 0.82 RG');
  commands.push('0.8 w');
  commands.push('100 112 m 320 112 l S');
  commands.push('522 112 m 742 112 l S');

  addText(data.signatoryName, 100, 120, 12, 'F2', [0.06, 0.09, 0.16]);
  addText('Authorized Signatory, Hope Foundation (UK)', 100, 96, 9.5, 'F1', [0.4, 0.45, 0.5]);

  addText(`Issued: ${formatUkDate(data.issuedAt)}`, 522, 120, 10.5, 'F1', [0.06, 0.09, 0.16]);
  addText(
    `Project Completed: ${formatUkDate(data.projectCompletionDate)}`,
    522,
    96,
    9.5,
    'F1',
    [0.4, 0.45, 0.5]
  );

  // Unique certificate ID
  addCenteredText(
    `Certificate ID: ${data.certificateCode}  |  Verify publicly on JoinHope`,
    58,
    10,
    'F2',
    [0.059, 0.463, 0.431]
  );

  const contentStream = commands.join('\n');
  const streamLength = Buffer.byteLength(contentStream, 'utf8');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj',
    `6 0 obj\n<< /Length ${streamLength} >>\nstream\n${contentStream}\nendstream\nendobj`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += `${obj}\n`;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf, 'utf8');
}
