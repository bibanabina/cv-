import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  TextRun,
  convertMillimetersToTwip,
} from 'docx';
import {
  CVData,
  CVSettings,
  MARGIN_PRESETS,
  PAGE_DIMENSIONS_MM,
  SECTION_LABELS,
} from '../types/cv';
import { buildExportFileBaseName } from './plainText';

function ptToHalfPoints(pt: number): number {
  return Math.round(pt * 2);
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportToDocx(data: CVData, settings: CVSettings): Promise<string> {
  const labels = SECTION_LABELS[settings.language];
  const fontName = settings.font === 'arial' ? 'Arial' : 'Calibri';
  const bodySize = ptToHalfPoints(settings.fontSize);
  const metaSize = ptToHalfPoints(Math.max(9, settings.fontSize - 0.5));
  const subHeadingSize = ptToHalfPoints(settings.fontSize + 0.5);
  const sectionHeadingSize = ptToHalfPoints(settings.fontSize + 0.5);
  const headlineSize = ptToHalfPoints(Math.max(9, settings.fontSize - 0.5));
  const nameSize = ptToHalfPoints(settings.fontSize + 6);
  const lineSpacing = Math.round(240 * 1.06);

  const margins = MARGIN_PRESETS[settings.marginPreset];
  const pageSizeMm = PAGE_DIMENSIONS_MM[settings.pageSize];

  const ink = '111827';
  const muted = '374151';
  const linkColor = '1D4ED8';
  const ruleColor = '1F2937';

  const makeSectionHeading = (title: string) =>
    new Paragraph({
      spacing: { before: 120, after: 45 },
      keepNext: true,
      border: {
        bottom: {
          color: ruleColor,
          space: 1,
          style: BorderStyle.SINGLE,
          size: 6,
        },
      },
      children: [
        new TextRun({
          text: title,
          font: fontName,
          size: sectionHeadingSize,
          bold: true,
          color: ink,
        }),
      ],
    });

  const makeBullet = (text: string) =>
    new Paragraph({
      spacing: { before: 0, after: 14, line: lineSpacing },
      indent: { left: convertMillimetersToTwip(4.2), hanging: convertMillimetersToTwip(2.6) },
      children: [
        new TextRun({
          text: '•\t',
          font: fontName,
          size: bodySize,
          color: ink,
        }),
        new TextRun({
          text: text.trim(),
          font: fontName,
          size: bodySize,
          color: ink,
        }),
      ],
    });

  const children: Paragraph[] = [];

  // 1. Contact Information (pure single column, no tables, no icons, no photo)
  children.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { before: 0, after: 30 },
      children: [
        new TextRun({
          text: data.contact.fullName.trim(),
          font: fontName,
          size: nameSize,
          bold: true,
          color: ink,
        }),
      ],
    })
  );

  if (data.contact.headline.trim()) {
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 50 },
        children: [
          new TextRun({
            text: data.contact.headline.trim(),
            font: fontName,
            size: headlineSize,
            bold: true,
            color: muted,
          }),
        ],
      })
    );
  }

  // Contact lines cleanly stacked (no tables/columns, fully selectable)
  const emailRaw = data.contact.email.trim();
  const linkedinRaw = data.contact.linkedin.trim();
  const linkedinHref = linkedinRaw.startsWith('http') ? linkedinRaw : `https://${linkedinRaw}`;

  children.push(
    new Paragraph({
      spacing: { before: 0, after: 18 },
      children: [
        new TextRun({
          text: `${data.contact.location.trim()}  |  ${labels.phoneLabel}: ${data.contact.phone.trim()}  |  ${labels.emailLabel}: `,
          font: fontName,
          size: metaSize,
          color: muted,
        }),
        new ExternalHyperlink({
          link: `mailto:${emailRaw}`,
          children: [
            new TextRun({
              text: emailRaw,
              font: fontName,
              size: metaSize,
              color: linkColor,
              underline: {},
            }),
          ],
        }),
      ],
    })
  );

  children.push(
    new Paragraph({
      spacing: { before: 0, after: 40 },
      children: [
        new TextRun({
          text: `${labels.linkedinLabel}: `,
          font: fontName,
          size: metaSize,
          color: muted,
        }),
        new ExternalHyperlink({
          link: linkedinHref,
          children: [
            new TextRun({
              text: linkedinRaw,
              font: fontName,
              size: metaSize,
              color: linkColor,
              underline: {},
            }),
          ],
        }),
      ],
    })
  );

  // 2. Professional Summary
  children.push(makeSectionHeading(labels.summary));
  data.summary.forEach((para, idx) => {
    if (!para.trim()) return;
    children.push(
      new Paragraph({
        spacing: { before: 0, after: idx === data.summary.length - 1 ? 40 : 60, line: lineSpacing },
        children: [
          new TextRun({
            text: para.trim(),
            font: fontName,
            size: bodySize,
            color: ink,
          }),
        ],
      })
    );
  });

  // 3. Education
  children.push(makeSectionHeading(labels.education));
  data.education.forEach((edu, idx) => {
    children.push(
      new Paragraph({
        spacing: { before: idx === 0 ? 0 : 75, after: 15 },
        keepNext: true,
        children: [
          new TextRun({
            text: edu.institution.trim(),
            font: fontName,
            size: subHeadingSize,
            bold: true,
            color: ink,
          }),
        ],
      })
    );
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 15, line: lineSpacing },
        keepNext: true,
        children: [
          new TextRun({
            text: edu.degree.trim(),
            font: fontName,
            size: bodySize,
            color: ink,
          }),
        ],
      })
    );
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 35 },
        children: [
          new TextRun({
            text: `${edu.dateRange.trim()} | ${edu.location.trim()}`,
            font: fontName,
            size: metaSize,
            italics: true,
            color: muted,
          }),
        ],
      })
    );
  });

  // 4. Professional Experience
  children.push(makeSectionHeading(labels.experience));
  data.experience.forEach((exp, idx) => {
    children.push(
      new Paragraph({
        spacing: { before: idx === 0 ? 0 : 100, after: 15 },
        keepNext: true,
        children: [
          new TextRun({
            text: `${exp.role.trim()} – ${exp.company.trim()}`,
            font: fontName,
            size: subHeadingSize,
            bold: true,
            color: ink,
          }),
        ],
      })
    );
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 28 },
        keepNext: true,
        children: [
          new TextRun({
            text: `${exp.dateRange.trim()} | ${exp.location.trim()}`,
            font: fontName,
            size: metaSize,
            italics: true,
            color: muted,
          }),
        ],
      })
    );
    if (exp.projectLabel && exp.projectLabel.trim()) {
      children.push(
        new Paragraph({
          spacing: { before: 0, after: 30, line: lineSpacing },
          keepNext: true,
          children: [
            new TextRun({
              text: `${labels.projectLabel}: `,
              font: fontName,
              size: bodySize,
              bold: true,
              color: ink,
            }),
            new TextRun({
              text: exp.projectLabel.trim(),
              font: fontName,
              size: bodySize,
              italics: true,
              color: ink,
            }),
          ],
        })
      );
    }
    exp.bullets.forEach((bullet) => {
      if (bullet.trim()) children.push(makeBullet(bullet));
    });
    if (exp.technologies.trim()) {
      children.push(
        new Paragraph({
          spacing: { before: 20, after: 35, line: lineSpacing },
          children: [
            new TextRun({
              text: `${labels.technologiesLabel}: `,
              font: fontName,
              size: metaSize,
              bold: true,
              color: ink,
            }),
            new TextRun({
              text: exp.technologies.trim(),
              font: fontName,
              size: metaSize,
              color: muted,
            }),
          ],
        })
      );
    }
  });

  // 5. Technical Projects
  children.push(makeSectionHeading(labels.projects));
  data.projects.forEach((proj, idx) => {
    const titleText = proj.subtitle.trim()
      ? `${proj.name.trim()} – ${proj.subtitle.trim()}`
      : proj.name.trim();
    children.push(
      new Paragraph({
        spacing: { before: idx === 0 ? 0 : 95, after: 15 },
        keepNext: true,
        children: [
          new TextRun({
            text: titleText,
            font: fontName,
            size: subHeadingSize,
            bold: true,
            color: ink,
          }),
        ],
      })
    );
    if (proj.dateRange.trim()) {
      children.push(
        new Paragraph({
          spacing: { before: 0, after: 28 },
          keepNext: true,
          children: [
            new TextRun({
              text: proj.dateRange.trim(),
              font: fontName,
              size: metaSize,
              italics: true,
              color: muted,
            }),
          ],
        })
      );
    }
    proj.bullets.forEach((bullet) => {
      if (bullet.trim()) children.push(makeBullet(bullet));
    });
    if (proj.technologies.trim()) {
      children.push(
        new Paragraph({
          spacing: { before: 20, after: 35, line: lineSpacing },
          children: [
            new TextRun({
              text: `${labels.technologiesLabel}: `,
              font: fontName,
              size: metaSize,
              bold: true,
              color: ink,
            }),
            new TextRun({
              text: proj.technologies.trim(),
              font: fontName,
              size: metaSize,
              color: muted,
            }),
          ],
        })
      );
    }
  });

  // 6. Technical Skills
  children.push(makeSectionHeading(labels.skills));
  data.skills.forEach((skill) => {
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 32, line: lineSpacing },
        children: [
          new TextRun({
            text: `${skill.category.trim()}: `,
            font: fontName,
            size: bodySize,
            bold: true,
            color: ink,
          }),
          new TextRun({
            text: skill.items.trim(),
            font: fontName,
            size: bodySize,
            color: ink,
          }),
        ],
      })
    );
  });

  // 7. Languages
  children.push(makeSectionHeading(labels.languages));
  data.languages.forEach((lang) => {
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 24, line: lineSpacing },
        indent: { left: convertMillimetersToTwip(5), hanging: convertMillimetersToTwip(3) },
        children: [
          new TextRun({
            text: '•\t',
            font: fontName,
            size: bodySize,
            color: ink,
          }),
          new TextRun({
            text: `${lang.name.trim()}: `,
            font: fontName,
            size: bodySize,
            bold: true,
            color: ink,
          }),
          new TextRun({
            text: lang.level.trim(),
            font: fontName,
            size: bodySize,
            color: ink,
          }),
        ],
      })
    );
  });

  const doc = new Document({
    creator: data.contact.fullName.trim(),
    title: `${data.contact.fullName.trim()} - CV`,
    description: 'ATS-compliant single-column CV',
    sections: [
      {
        properties: {
          page: {
            size: {
              width: convertMillimetersToTwip(pageSizeMm.width),
              height: convertMillimetersToTwip(pageSizeMm.height),
            },
            margin: {
              top: convertMillimetersToTwip(margins.top),
              right: convertMillimetersToTwip(margins.right),
              bottom: convertMillimetersToTwip(margins.bottom),
              left: convertMillimetersToTwip(margins.left),
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const filename = `${buildExportFileBaseName(data, settings.language)}.docx`;
  downloadBlob(blob, filename);
  return filename;
}
