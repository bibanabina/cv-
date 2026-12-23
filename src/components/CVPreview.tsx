import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  CVData,
  CVSettings,
  MARGIN_PRESETS,
  PAGE_DIMENSIONS_MM,
  SECTION_LABELS,
  TARGET_KEYWORDS,
} from '../types/cv';

interface CVPreviewProps {
  data: CVData;
  settings: CVSettings;
  zoom: number;
  onPageCountChange?: (count: number) => void;
}

const MM_TO_PX = 96 / 25.4;

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const KEYWORD_REGEX = new RegExp(
  `(?<![A-Za-z0-9])(${TARGET_KEYWORDS.map(escapeRegExp).join('|')})(?![A-Za-z0-9])`,
  'gi'
);

function renderHighlightedText(text: string, enabled: boolean): React.ReactNode {
  if (!enabled || !text) return text;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  KEYWORD_REGEX.lastIndex = 0;
  while ((match = KEYWORD_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    parts.push(
      <mark
        key={`${match.index}-${match[0]}`}
        className="cv-kw-mark bg-blue-100 text-blue-900 rounded-[2px] px-[2px]"
      >
        {match[0]}
      </mark>
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts.length > 0 ? parts : text;
}

interface CVBlock {
  id: string;
  keepWithNext?: boolean;
  isSectionStart?: boolean;
  node: React.ReactNode;
}

export const CVPreview: React.FC<CVPreviewProps> = ({
  data,
  settings,
  zoom,
  onPageCountChange,
}) => {
  const labels = SECTION_LABELS[settings.language];
  const pageDims = PAGE_DIMENSIONS_MM[settings.pageSize];
  const margins = MARGIN_PRESETS[settings.marginPreset];
  const fontClass = settings.font === 'arial' ? 'cv-font-arial' : 'cv-font-calibri';

  const bodyPt = settings.fontSize;
  const metaPt = Math.max(9, bodyPt - 0.5);
  const subHeadPt = bodyPt + 0.5;
  const secHeadPt = bodyPt + 0.5;
  const namePt = bodyPt + 6;

  const pageWidthPx = pageDims.width * MM_TO_PX;
  const pageHeightPx = pageDims.height * MM_TO_PX;
  const innerHeightPx = (pageDims.height - margins.top - margins.bottom) * MM_TO_PX;

  const hl = settings.highlightKeywords;

  const blocks = useMemo<CVBlock[]>(() => {
    const list: CVBlock[] = [];
    const emailTrim = data.contact.email.trim();
    const linkedinTrim = data.contact.linkedin.trim();
    const linkedinHref = linkedinTrim.startsWith('http') ? linkedinTrim : `https://${linkedinTrim}`;

    // 1. Contact Information (strict single column, no photo, no icons, no tables)
    list.push({
      id: 'contact',
      node: (
        <header style={{ paddingBottom: '6px' }}>
          <h1
            style={{
              fontSize: `${namePt}pt`,
              lineHeight: 1.15,
              fontWeight: 700,
              color: '#111827',
              margin: '0 0 3px 0',
              letterSpacing: '0.01em',
            }}
          >
            {data.contact.fullName}
          </h1>
          {data.contact.headline.trim() && (
            <p
              style={{
                fontSize: `${bodyPt}pt`,
                lineHeight: 1.25,
                fontWeight: 700,
                color: '#374151',
                margin: '0 0 5px 0',
              }}
            >
              {renderHighlightedText(data.contact.headline, hl)}
            </p>
          )}
          <p
            style={{
              fontSize: `${metaPt}pt`,
              lineHeight: 1.35,
              color: '#374151',
              margin: '0 0 1px 0',
            }}
          >
            <span>{data.contact.location}</span>
            <span>{'  |  '}</span>
            <span>
              {labels.phoneLabel}: {data.contact.phone}
            </span>
            <span>{'  |  '}</span>
            <span>
              {labels.emailLabel}:{' '}
              <a
                href={`mailto:${emailTrim}`}
                style={{ color: '#1d4ed8', textDecoration: 'underline' }}
              >
                {emailTrim}
              </a>
            </span>
          </p>
          <p
            style={{
              fontSize: `${metaPt}pt`,
              lineHeight: 1.35,
              color: '#374151',
              margin: 0,
            }}
          >
            {labels.linkedinLabel}:{' '}
            <a
              href={linkedinHref}
              target="_blank"
              rel="noreferrer"
              style={{ color: '#1d4ed8', textDecoration: 'underline' }}
            >
              {linkedinTrim}
            </a>
          </p>
        </header>
      ),
    });

    const sectionHeadingNode = (title: string, isFirst = false) => (
      <h2
        style={{
          fontSize: `${secHeadPt}pt`,
          lineHeight: 1.15,
          fontWeight: 700,
          color: '#111827',
          margin: `${isFirst ? 6 : 8}px 0 4px 0`,
          paddingBottom: '1.5px',
          borderBottom: '1px solid #1f2937',
          letterSpacing: '0.02em',
        }}
      >
        {title}
      </h2>
    );

    // 2. Professional Summary
    list.push({
      id: 'sec-summary',
      keepWithNext: true,
      isSectionStart: true,
      node: sectionHeadingNode(labels.summary, true),
    });
    data.summary.forEach((para, idx) => {
      if (!para.trim()) return;
      list.push({
        id: `summary-${idx}`,
        node: (
          <p
            style={{
              fontSize: `${bodyPt}pt`,
              lineHeight: 1.18,
              color: '#111827',
              margin: `0 0 ${idx === data.summary.length - 1 ? 1 : 3}px 0`,
            }}
          >
            {renderHighlightedText(para, hl)}
          </p>
        ),
      });
    });

    // 3. Education
    list.push({
      id: 'sec-education',
      keepWithNext: true,
      isSectionStart: true,
      node: sectionHeadingNode(labels.education),
    });
    data.education.forEach((edu, idx) => {
      list.push({
        id: `edu-${edu.id}`,
        node: (
          <div style={{ margin: `${idx === 0 ? 0 : 7}px 0 2px 0` }}>
            <div
              style={{
                fontSize: `${subHeadPt}pt`,
                lineHeight: 1.25,
                fontWeight: 700,
                color: '#111827',
              }}
            >
              {renderHighlightedText(edu.institution, hl)}
            </div>
            <div
              style={{
                fontSize: `${bodyPt}pt`,
                lineHeight: 1.28,
                color: '#111827',
              }}
            >
              {renderHighlightedText(edu.degree, hl)}
            </div>
            <div
              style={{
                fontSize: `${metaPt}pt`,
                lineHeight: 1.25,
                fontStyle: 'italic',
                color: '#374151',
              }}
            >
              {edu.dateRange} | {edu.location}
            </div>
          </div>
        ),
      });
    });

    // 4. Professional Experience
    list.push({
      id: 'sec-experience',
      keepWithNext: true,
      isSectionStart: true,
      node: sectionHeadingNode(labels.experience),
    });
    data.experience.forEach((exp, idx) => {
      list.push({
        id: `exp-head-${exp.id}`,
        keepWithNext: true,
        node: (
          <div style={{ margin: `${idx === 0 ? 0 : 9}px 0 2px 0` }}>
            <div
              style={{
                fontSize: `${subHeadPt}pt`,
                lineHeight: 1.25,
                fontWeight: 700,
                color: '#111827',
              }}
            >
              {renderHighlightedText(`${exp.role} – ${exp.company}`, hl)}
            </div>
            <div
              style={{
                fontSize: `${metaPt}pt`,
                lineHeight: 1.25,
                fontStyle: 'italic',
                color: '#374151',
                marginBottom: '2px',
              }}
            >
              {exp.dateRange} | {exp.location}
            </div>
            {exp.projectLabel && exp.projectLabel.trim() && (
              <div
                style={{
                  fontSize: `${bodyPt}pt`,
                  lineHeight: 1.28,
                  color: '#111827',
                  marginBottom: '2px',
                }}
              >
                <strong style={{ fontWeight: 700 }}>{labels.projectLabel}:</strong>{' '}
                <span style={{ fontStyle: 'italic' }}>
                  {renderHighlightedText(exp.projectLabel, hl)}
                </span>
              </div>
            )}
          </div>
        ),
      });

      exp.bullets.forEach((bullet, bIdx) => {
        if (!bullet.trim()) return;
        list.push({
          id: `exp-${exp.id}-b-${bIdx}`,
          node: (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '5px',
                paddingLeft: '4px',
                margin: '0 0 1.2px 0',
                fontSize: `${bodyPt}pt`,
                lineHeight: 1.17,
                color: '#111827',
              }}
            >
              <span aria-hidden="true" style={{ flexShrink: 0 }}>
                •
              </span>
              <span>{renderHighlightedText(bullet, hl)}</span>
            </div>
          ),
        });
      });

      if (exp.technologies.trim()) {
        list.push({
          id: `exp-${exp.id}-tech`,
          node: (
            <div
              style={{
                fontSize: `${metaPt}pt`,
                lineHeight: 1.28,
                color: '#374151',
                margin: '2px 0 2px 0',
              }}
            >
              <strong style={{ fontWeight: 700, color: '#111827' }}>
                {labels.technologiesLabel}:
              </strong>{' '}
              {renderHighlightedText(exp.technologies, hl)}
            </div>
          ),
        });
      }
    });

    // 5. Technical Projects
    list.push({
      id: 'sec-projects',
      keepWithNext: true,
      isSectionStart: true,
      node: sectionHeadingNode(labels.projects),
    });
    data.projects.forEach((proj, idx) => {
      const title = proj.subtitle.trim() ? `${proj.name} – ${proj.subtitle}` : proj.name;
      list.push({
        id: `proj-head-${proj.id}`,
        keepWithNext: true,
        node: (
          <div style={{ margin: `${idx === 0 ? 0 : 9}px 0 2px 0` }}>
            <div
              style={{
                fontSize: `${subHeadPt}pt`,
                lineHeight: 1.25,
                fontWeight: 700,
                color: '#111827',
              }}
            >
              {renderHighlightedText(title, hl)}
            </div>
            {proj.dateRange.trim() && (
              <div
                style={{
                  fontSize: `${metaPt}pt`,
                  lineHeight: 1.25,
                  fontStyle: 'italic',
                  color: '#374151',
                  marginBottom: '2px',
                }}
              >
                {proj.dateRange}
              </div>
            )}
          </div>
        ),
      });

      proj.bullets.forEach((bullet, bIdx) => {
        if (!bullet.trim()) return;
        list.push({
          id: `proj-${proj.id}-b-${bIdx}`,
          node: (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '5px',
                paddingLeft: '4px',
                margin: '0 0 1.2px 0',
                fontSize: `${bodyPt}pt`,
                lineHeight: 1.17,
                color: '#111827',
              }}
            >
              <span aria-hidden="true" style={{ flexShrink: 0 }}>
                •
              </span>
              <span>{renderHighlightedText(bullet, hl)}</span>
            </div>
          ),
        });
      });

      if (proj.technologies.trim()) {
        list.push({
          id: `proj-${proj.id}-tech`,
          node: (
            <div
              style={{
                fontSize: `${metaPt}pt`,
                lineHeight: 1.28,
                color: '#374151',
                margin: '2px 0 2px 0',
              }}
            >
              <strong style={{ fontWeight: 700, color: '#111827' }}>
                {labels.technologiesLabel}:
              </strong>{' '}
              {renderHighlightedText(proj.technologies, hl)}
            </div>
          ),
        });
      }
    });

    // 6. Technical Skills
    list.push({
      id: 'sec-skills',
      keepWithNext: true,
      isSectionStart: true,
      node: sectionHeadingNode(labels.skills),
    });
    data.skills.forEach((skill) => {
      list.push({
        id: `skill-${skill.id}`,
        node: (
          <p
            style={{
              fontSize: `${bodyPt}pt`,
              lineHeight: 1.18,
              color: '#111827',
              margin: '0 0 2px 0',
            }}
          >
            <strong style={{ fontWeight: 700 }}>
              {renderHighlightedText(skill.category, hl)}:
            </strong>{' '}
            {renderHighlightedText(skill.items, hl)}
          </p>
        ),
      });
    });

    // 7. Languages
    list.push({
      id: 'sec-languages',
      keepWithNext: true,
      isSectionStart: true,
      node: sectionHeadingNode(labels.languages),
    });
    data.languages.forEach((lang) => {
      list.push({
        id: `lang-${lang.id}`,
        node: (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '6px',
              paddingLeft: '6px',
              margin: '0 0 2.5px 0',
              fontSize: `${bodyPt}pt`,
              lineHeight: 1.3,
              color: '#111827',
            }}
          >
            <span aria-hidden="true" style={{ flexShrink: 0 }}>
              •
            </span>
            <span>
              <strong style={{ fontWeight: 700 }}>{lang.name}:</strong> {lang.level}
            </span>
          </div>
        ),
      });
    });

    return list;
  }, [data, labels, bodyPt, metaPt, subHeadPt, secHeadPt, namePt, hl]);

  const measureRef = useRef<HTMLDivElement>(null);
  const [pageGroups, setPageGroups] = useState<number[][]>([[]]);

  useLayoutEffect(() => {
    const container = measureRef.current;
    if (!container) return;

    const children = Array.from(container.children) as HTMLElement[];
    if (children.length !== blocks.length) return;

    // Measure true outer height of each block (including vertical margins via getBoundingClientRect + computed margins)
    const heights = children.map((el) => {
      const style = window.getComputedStyle(el);
      const mt = parseFloat(style.marginTop) || 0;
      const mb = parseFloat(style.marginBottom) || 0;
      return el.getBoundingClientRect().height + mt + mb;
    });

    const pages: number[][] = [];
    let current: number[] = [];
    let used = 0;

    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];
      const h = heights[i];
      const nextH = block.keepWithNext && i + 1 < blocks.length ? heights[i + 1] : 0;
      const extraSafety = block.isSectionStart && i + 2 < blocks.length ? heights[i + 2] * 0.5 : 0;
      const needed = h + nextH + extraSafety;

      if (current.length > 0 && used + needed > innerHeightPx) {
        pages.push(current);
        current = [i];
        used = h;
      } else {
        current.push(i);
        used += h;
      }
    }

    if (current.length > 0) {
      pages.push(current);
    }

    setPageGroups(pages.length > 0 ? pages : [[]]);
    onPageCountChange?.(pages.length || 1);
  }, [blocks, innerHeightPx, settings.font, settings.fontSize, settings.marginPreset, settings.pageSize, onPageCountChange]);

  return (
    <div className="relative w-full flex flex-col items-center">
      {/* Offscreen exact-width measuring flow so pagination matches rendered page metrics 1:1 */}
      <div
        aria-hidden="true"
        className={`no-print ${fontClass}`}
        style={{
          position: 'fixed',
          top: -99999,
          left: -99999,
          width: `${pageWidthPx}px`,
          paddingLeft: `${margins.left}mm`,
          paddingRight: `${margins.right}mm`,
          boxSizing: 'border-box',
          visibility: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <div ref={measureRef} style={{ display: 'flex', flexDirection: 'column' }}>
          {blocks.map((block) => (
            <div key={block.id}>{block.node}</div>
          ))}
        </div>
      </div>

      {/* Visible scaled paper pages */}
      <div
        className="print-pages-container flex flex-col items-center gap-7"
        style={{
          transform: zoom !== 1 ? `scale(${zoom})` : undefined,
          transformOrigin: 'top center',
          marginBottom: zoom !== 1 ? `${(zoom - 1) * pageGroups.length * (pageHeightPx + 28)}px` : undefined,
        }}
      >
        {pageGroups.map((indices, pageIndex) => (
          <div key={`page-wrap-${pageIndex}`} className="flex flex-col items-center">
            <div className="no-print w-full flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 mb-2 px-0.5">
              <span>
                Page {pageIndex + 1} of {pageGroups.length}
              </span>
              {pageIndex >= 2 ? (
                <span className="text-amber-700 font-medium">
                  Exceeds 2-page max — tighten spacing or font size
                </span>
              ) : (
                <span>
                  {settings.pageSize.toUpperCase()} · {settings.font === 'arial' ? 'Arial' : 'Calibri'} {settings.fontSize} pt
                </span>
              )}
            </div>

            <article
              className={`cv-page-sheet ${fontClass} bg-white text-slate-900 select-text`}
              style={{
                width: `${pageDims.width}mm`,
                minHeight: `${pageDims.height}mm`,
                height: `${pageDims.height}mm`,
                padding: `${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm`,
                boxSizing: 'border-box',
                boxShadow: '0 2px 12px rgba(15, 23, 42, 0.08), 0 0 0 1px rgba(15, 23, 42, 0.08)',
                overflow: 'hidden',
              }}
            >
              {indices.map((blockIdx) => {
                const block = blocks[blockIdx];
                if (!block) return null;
                return (
                  <React.Fragment key={block.id}>
                    {block.node}
                  </React.Fragment>
                );
              })}
            </article>
          </div>
        ))}
      </div>
    </div>
  );
};
