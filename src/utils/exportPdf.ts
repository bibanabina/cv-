import { jsPDF } from 'jspdf';
import {
  CVData,
  CVSettings,
  MARGIN_PRESETS,
  PAGE_DIMENSIONS_MM,
  SECTION_LABELS,
} from '../types/cv';
import { buildExportFileBaseName } from './plainText';

const PT_TO_MM = 0.352778;

function pdfSafeText(input: string): string {
  return input
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'OE')
    .replace(/\u202f|\u00a0/g, ' ');
}

function buildPdfDocument(data: CVData, settings: CVSettings): { doc: jsPDF; pageCount: number } {
  const labels = SECTION_LABELS[settings.language];
  const pageDims = PAGE_DIMENSIONS_MM[settings.pageSize];
  const margins = MARGIN_PRESETS[settings.marginPreset];

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: settings.pageSize === 'a4' ? 'a4' : 'letter',
    compress: true,
  });

  // Document PDF metadata for ATS & searchability
  doc.setProperties({
    title: `${data.contact.fullName.trim()} - CV`,
    subject: data.contact.headline.trim(),
    author: data.contact.fullName.trim(),
    keywords: 'Cloud, AWS, DevOps, Terraform, Docker, Kubernetes, CI/CD',
    creator: 'ATS CV Studio',
  });

  // Built-in standard PDF Helvetica provides crisp selectable/searchable text matching Arial metrics
  const fontFamily = 'helvetica';
  const contentWidth = pageDims.width - margins.left - margins.right;
  const maxY = pageDims.height - margins.bottom;

  const bodyPt = settings.fontSize;
  const metaPt = Math.max(9, bodyPt - 0.5);
  const subHeadPt = bodyPt + 0.5;
  const secHeadPt = bodyPt + 0.5;
  const namePt = bodyPt + 6;

  const lineH = (pt: number, factor = 1.15) => pt * PT_TO_MM * factor;
  let y = margins.top;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > maxY) {
      doc.addPage();
      y = margins.top;
    }
  };

  const setColor = (hex: string) => {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    doc.setTextColor(r, g, b);
  };

  const drawSectionHeading = (title: string, extraBefore = 2.6) => {
    const lh = lineH(secHeadPt, 1.12);
    // Keep heading attached to at least 2 lines of content below
    ensureSpace(extraBefore + lh + 8);
    y += extraBefore;
    doc.setFont(fontFamily, 'bold');
    doc.setFontSize(secHeadPt);
    setColor('111827');
    doc.text(pdfSafeText(title), margins.left, y + secHeadPt * PT_TO_MM * 0.85);
    const ruleY = y + secHeadPt * PT_TO_MM + 0.7;
    doc.setDrawColor(31, 41, 55);
    doc.setLineWidth(0.28);
    doc.line(margins.left, ruleY, pageDims.width - margins.right, ruleY);
    y = ruleY + 1.8;
  };

  const drawWrappedText = (
    text: string,
    pt: number,
    style: 'normal' | 'bold' | 'italic',
    colorHex: string,
    x = margins.left,
    width = contentWidth,
    afterMm = 0.6,
    factor = 1.14
  ) => {
    doc.setFont(fontFamily, style);
    doc.setFontSize(pt);
    setColor(colorHex);
    const lines = doc.splitTextToSize(pdfSafeText(text), width) as string[];
    const step = lineH(pt, factor);
    for (const line of lines) {
      ensureSpace(step);
      doc.text(line, x, y + pt * PT_TO_MM * 0.82);
      y += step;
    }
    y += afterMm;
  };

  const drawLabeledLine = (
    label: string,
    value: string,
    pt: number,
    afterMm = 0.5,
    indentLeft = 0,
    withBullet = false,
    valueStyle: 'normal' | 'italic' = 'normal',
    valueColor = '111827'
  ) => {
    const startX = margins.left + indentLeft;
    const availWidth = contentWidth - indentLeft;
    const step = lineH(pt, 1.14);
    const fullLabel = pdfSafeText(label);
    const fullValue = pdfSafeText(value);

    doc.setFont(fontFamily, 'bold');
    doc.setFontSize(pt);
    const labelWidth = doc.getTextWidth(fullLabel);

    // Split text accounting for first-line label width
    const firstLineWidth = Math.max(20, availWidth - labelWidth);
    doc.setFont(fontFamily, valueStyle);
    const words = fullValue.split(/\s+/).filter(Boolean);
    const firstLineWords: string[] = [];
    let restStartIdx = words.length;

    for (let i = 0; i < words.length; i++) {
      const candidate = [...firstLineWords, words[i]].join(' ');
      if (doc.getTextWidth(candidate) <= firstLineWidth) {
        firstLineWords.push(words[i]);
      } else {
        restStartIdx = i;
        break;
      }
    }

    ensureSpace(step);
    const baseline = y + pt * PT_TO_MM * 0.82;

    if (withBullet) {
      doc.setFont(fontFamily, 'normal');
      setColor('111827');
      doc.text('\u2022', margins.left + 1.0, baseline);
    }

    doc.setFont(fontFamily, 'bold');
    setColor('111827');
    doc.text(fullLabel, startX, baseline);

    if (firstLineWords.length > 0) {
      doc.setFont(fontFamily, valueStyle);
      setColor(valueColor);
      doc.text(firstLineWords.join(' '), startX + labelWidth, baseline);
    }
    y += step;

    if (restStartIdx < words.length) {
      const remaining = words.slice(restStartIdx).join(' ');
      doc.setFont(fontFamily, valueStyle);
      setColor(valueColor);
      const wrapLines = doc.splitTextToSize(remaining, availWidth) as string[];
      for (const line of wrapLines) {
        ensureSpace(step);
        doc.text(line, startX, y + pt * PT_TO_MM * 0.82);
        y += step;
      }
    }
    y += afterMm;
  };

  const drawBullet = (text: string, pt: number) => {
    const bulletIndent = 3.6;
    const step = lineH(pt, 1.13);
    doc.setFont(fontFamily, 'normal');
    doc.setFontSize(pt);
    const lines = doc.splitTextToSize(pdfSafeText(text.trim()), contentWidth - bulletIndent) as string[];
    lines.forEach((line, idx) => {
      ensureSpace(step);
      const baseline = y + pt * PT_TO_MM * 0.82;
      setColor('111827');
      if (idx === 0) {
        doc.text('\u2022', margins.left + 0.8, baseline);
      }
      doc.text(line, margins.left + bulletIndent, baseline);
      y += step;
    });
    y += 0.35;
  };

  // 1. Contact Information
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(namePt);
  setColor('111827');
  doc.text(pdfSafeText(data.contact.fullName.trim()), margins.left, y + namePt * PT_TO_MM * 0.82);
  y += lineH(namePt, 1.08);

  if (data.contact.headline.trim()) {
    drawWrappedText(data.contact.headline.trim(), metaPt, 'bold', '374151', margins.left, contentWidth, 0.7, 1.12);
  }

  // Location | Phone | Email (clickable)
  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(metaPt);
  const contactPrefix = pdfSafeText(
    `${data.contact.location.trim()}  |  ${labels.phoneLabel}: ${data.contact.phone.trim()}  |  ${labels.emailLabel}: `
  );
  const emailText = pdfSafeText(data.contact.email.trim());
  const baseline1 = y + metaPt * PT_TO_MM * 0.82;
  setColor('374151');
  doc.text(contactPrefix, margins.left, baseline1);
  const emailX = margins.left + doc.getTextWidth(contactPrefix);
  setColor('1D4ED8');
  doc.textWithLink(emailText, emailX, baseline1, { url: `mailto:${data.contact.email.trim()}` });
  y += lineH(metaPt, 1.14);

  // LinkedIn (clickable)
  const liPrefix = pdfSafeText(`${labels.linkedinLabel}: `);
  const liRaw = data.contact.linkedin.trim();
  const liHref = liRaw.startsWith('http') ? liRaw : `https://${liRaw}`;
  const baseline2 = y + metaPt * PT_TO_MM * 0.82;
  setColor('374151');
  doc.text(liPrefix, margins.left, baseline2);
  const liX = margins.left + doc.getTextWidth(liPrefix);
  setColor('1D4ED8');
  doc.textWithLink(pdfSafeText(liRaw), liX, baseline2, { url: liHref });
  y += lineH(metaPt, 1.12);

  // 2. Professional Summary
  drawSectionHeading(labels.summary, 2.2);
  data.summary.forEach((para, idx) => {
    if (!para.trim()) return;
    drawWrappedText(
      para.trim(),
      bodyPt,
      'normal',
      '111827',
      margins.left,
      contentWidth,
      idx === data.summary.length - 1 ? 0.3 : 1.0,
      1.14
    );
  });

  // 3. Education
  drawSectionHeading(labels.education, 2.4);
  data.education.forEach((edu, idx) => {
    if (idx > 0) y += 1.3;
    ensureSpace(11);
    drawWrappedText(edu.institution.trim(), subHeadPt, 'bold', '111827', margins.left, contentWidth, 0.15, 1.12);
    drawWrappedText(edu.degree.trim(), bodyPt, 'normal', '111827', margins.left, contentWidth, 0.15, 1.12);
    drawWrappedText(
      `${edu.dateRange.trim()} | ${edu.location.trim()}`,
      metaPt,
      'italic',
      '374151',
      margins.left,
      contentWidth,
      0.3,
      1.1
    );
  });

  // 4. Professional Experience
  drawSectionHeading(labels.experience, 2.4);
  data.experience.forEach((exp, idx) => {
    if (idx > 0) y += 1.9;
    ensureSpace(12);
    drawWrappedText(
      `${exp.role.trim()} – ${exp.company.trim()}`,
      subHeadPt,
      'bold',
      '111827',
      margins.left,
      contentWidth,
      0.15,
      1.12
    );
    drawWrappedText(
      `${exp.dateRange.trim()} | ${exp.location.trim()}`,
      metaPt,
      'italic',
      '374151',
      margins.left,
      contentWidth,
      0.45,
      1.1
    );
    if (exp.projectLabel && exp.projectLabel.trim()) {
      drawLabeledLine(
        `${labels.projectLabel}: `,
        exp.projectLabel.trim(),
        bodyPt,
        0.5,
        0,
        false,
        'italic',
        '111827'
      );
    }
    exp.bullets.forEach((bullet) => {
      if (bullet.trim()) drawBullet(bullet, bodyPt);
    });
    if (exp.technologies.trim()) {
      y += 0.2;
      drawLabeledLine(
        `${labels.technologiesLabel}: `,
        exp.technologies.trim(),
        metaPt,
        0.35,
        0,
        false,
        'normal',
        '374151'
      );
    }
  });

  // 5. Technical Projects
  drawSectionHeading(labels.projects, 2.4);
  data.projects.forEach((proj, idx) => {
    if (idx > 0) y += 1.7;
    ensureSpace(11);
    const titleText = proj.subtitle.trim()
      ? `${proj.name.trim()} – ${proj.subtitle.trim()}`
      : proj.name.trim();
    drawWrappedText(titleText, subHeadPt, 'bold', '111827', margins.left, contentWidth, 0.15, 1.12);
    if (proj.dateRange.trim()) {
      drawWrappedText(proj.dateRange.trim(), metaPt, 'italic', '374151', margins.left, contentWidth, 0.45, 1.1);
    }
    proj.bullets.forEach((bullet) => {
      if (bullet.trim()) drawBullet(bullet, bodyPt);
    });
    if (proj.technologies.trim()) {
      y += 0.2;
      drawLabeledLine(
        `${labels.technologiesLabel}: `,
        proj.technologies.trim(),
        metaPt,
        0.35,
        0,
        false,
        'normal',
        '374151'
      );
    }
  });

  // 6. Technical Skills
  drawSectionHeading(labels.skills, 2.4);
  data.skills.forEach((skill) => {
    drawLabeledLine(
      `${skill.category.trim()}: `,
      skill.items.trim(),
      bodyPt,
      0.5,
      0,
      false,
      'normal',
      '111827'
    );
  });

  // 7. Languages
  drawSectionHeading(labels.languages, 2.4);
  data.languages.forEach((lang) => {
    drawLabeledLine(
      `${lang.name.trim()}: `,
      lang.level.trim(),
      bodyPt,
      0.4,
      3.6,
      true,
      'normal',
      '111827'
    );
  });

  return { doc, pageCount: doc.getNumberOfPages() };
}

export function exportToPdf(data: CVData, settings: CVSettings): { filename: string; pageCount: number } {
  const { doc, pageCount } = buildPdfDocument(data, settings);
  const filename = `${buildExportFileBaseName(data, settings.language)}.pdf`;
  doc.save(filename);
  return { filename, pageCount };
}

export function measurePdfPageCount(data: CVData, settings: CVSettings): number {
  const { pageCount } = buildPdfDocument(data, settings);
  return pageCount;
}
