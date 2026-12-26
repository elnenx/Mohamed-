import { EDUCATION_ITEMS, PROFILE, SKILL_BLOCKS, WORK_PROJECTS } from '../data/portfolioData';

function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

/**
 * Builds a clean, valid single-page PDF binary for Mohamed Ali's CV
 * so "Download CV" downloads a genuine PDF document with zero external dependencies.
 */
export function buildMohamedAliCvPdf(): Blob {
  const lines: { text: string; size: number; bold?: boolean; gap?: number }[] = [
    { text: `${PROFILE.fullName} — ${PROFILE.role}`, size: 18, bold: true, gap: 22 },
    { text: `${PROFILE.locationFull}  |  ${PROFILE.email}  |  github.com/mohamedali-dev`, size: 10, gap: 18 },
    { text: 'SUMMARY', size: 12, bold: true, gap: 15 },
    { text: PROFILE.aboutStatement, size: 10, gap: 18 },
    { text: 'TECHNICAL SKILLS', size: 12, bold: true, gap: 15 },
    ...SKILL_BLOCKS.map((block) => ({
      text: `${block.title}: ${block.chips.map((c) => c.label).join(', ')}`,
      size: 10,
      gap: 14,
    })),
    { text: 'SELECTED PROJECTS', size: 12, bold: true, gap: 18 },
    ...WORK_PROJECTS.flatMap((p) => [
      { text: `${p.name} (${p.type}) — ${p.tech}`, size: 10.5, bold: true, gap: 13 },
      { text: p.description, size: 9.5, gap: 15 },
    ]),
    { text: 'EDUCATION', size: 12, bold: true, gap: 18 },
    ...EDUCATION_ITEMS.map((ed) => ({
      text: `${ed.title} — ${ed.institution} (${ed.period})`,
      size: 10,
      gap: 14,
    })),
  ];

  // Wrap long lines neatly at ~86 characters
  const streamOps: string[] = ['BT'];
  let y = 760;

  for (const line of lines) {
    const words = line.text.split(' ');
    const wrapped: string[] = [];
    let current = '';
    for (const w of words) {
      if ((current + ' ' + w).trim().length > 86) {
        wrapped.push(current.trim());
        current = w;
      } else {
        current = (current + ' ' + w).trim();
      }
    }
    if (current) wrapped.push(current);

    const fontName = line.bold ? '/F2' : '/F1';
    for (let i = 0; i < wrapped.length; i++) {
      streamOps.push(`${fontName} ${line.size} Tf`);
      streamOps.push(`1 0 0 1 48 ${y} Tm`);
      streamOps.push(`(${escapePdfText(wrapped[i])}) Tj`);
      y -= i === wrapped.length - 1 ? line.gap ?? 14 : 13;
    }
  }
  streamOps.push('ET');
  const streamContent = streamOps.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function triggerCvDownload(): void {
  const blob = buildMohamedAliCvPdf();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'Mohamed-ELNENY-CV.pdf';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
