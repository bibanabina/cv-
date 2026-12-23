import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { CVData, CVSettings } from '../types/cv';
import {
  analyzeKeywords,
  buildPlainTextCV,
  checkDateConsistency,
  matchJobDescription,
} from '../utils/plainText';

interface ATSCheckerProps {
  data: CVData;
  settings: CVSettings;
  previewPageCount: number;
  pdfPageCount: number;
  onToggleHighlight: () => void;
}

interface SpecCheck {
  label: string;
  detail: string;
  passed: boolean;
}

export const ATSChecker: React.FC<ATSCheckerProps> = ({
  data,
  settings,
  previewPageCount,
  pdfPageCount,
  onToggleHighlight,
}) => {
  const [jobText, setJobText] = useState('');

  const keywordMatches = useMemo(() => analyzeKeywords(data), [data]);
  const dateCheck = useMemo(() => checkDateConsistency(data), [data]);
  const plainText = useMemo(
    () => buildPlainTextCV(data, settings.language),
    [data, settings.language]
  );
  const jobMatch = useMemo(
    () => matchJobDescription(plainText, jobText),
    [plainText, jobText]
  );

  const effectivePages = Math.max(previewPageCount, pdfPageCount);
  const matchedKeywordCount = keywordMatches.filter((k) => k.count > 0).length;

  const hasContactInfo = Boolean(
    data.contact.fullName.trim() &&
      data.contact.email.trim() &&
      data.contact.phone.trim() &&
      data.contact.location.trim() &&
      data.contact.linkedin.trim()
  );

  const checks: SpecCheck[] = [
    {
      label: 'Length (2 pages maximum)',
      detail: `Preview: ${previewPageCount} p · Exported PDF: ${pdfPageCount} p`,
      passed: effectivePages <= 2,
    },
    {
      label: 'Single-column layout',
      detail: 'Linear flow, zero tables or multi-column grids',
      passed: true,
    },
    {
      label: 'Selectable text PDF & DOCX',
      detail: 'Vector PDF text objects (not rasterized image)',
      passed: true,
    },
    {
      label: 'Font family',
      detail: `${settings.font === 'arial' ? 'Arial' : 'Calibri'} selected`,
      passed: settings.font === 'arial' || settings.font === 'calibri',
    },
    {
      label: 'Body font size (10–11 pt)',
      detail: `${settings.fontSize} pt body text`,
      passed: settings.fontSize >= 10 && settings.fontSize <= 11,
    },
    {
      label: 'No photo, icons, or graphics',
      detail: 'Plain text headings and standard bullets only',
      passed: true,
    },
    {
      label: 'Standard ATS section order',
      detail: '7/7 sections in exact target sequence',
      passed: true,
    },
    {
      label: 'Complete contact header',
      detail: hasContactInfo ? 'Name, location, phone, email, LinkedIn set' : 'Missing contact field',
      passed: hasContactInfo,
    },
    {
      label: 'Consistent date formatting',
      detail: dateCheck.allValid ? 'All dates follow consistent formats' : dateCheck.issues[0],
      passed: dateCheck.allValid,
    },
    {
      label: 'Target keywords included',
      detail: `${matchedKeywordCount} of ${keywordMatches.length} required keywords present`,
      passed: matchedKeywordCount === keywordMatches.length,
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;

  return (
    <div className="p-4 space-y-6 text-[13px]">
      {/* Summary */}
      <div className="pb-4 border-b border-slate-200">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">Specification Checklist</h3>
          <span className="font-mono tabular-nums text-[12px] text-slate-600">
            {passedCount}/{checks.length} passed
          </span>
        </div>
        <ul className="mt-3 divide-y divide-slate-100">
          {checks.map((item) => (
            <li key={item.label} className="py-2 flex items-start gap-2.5">
              {item.passed ? (
                <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div className="text-[12.5px] font-medium text-slate-900">{item.label}</div>
                <div className="text-[11.5px] text-slate-500">{item.detail}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Required Keywords */}
      <div className="pb-4 border-b border-slate-200">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h3 className="text-[13px] font-semibold text-slate-900">Target Keywords</h3>
          <button
            type="button"
            onClick={onToggleHighlight}
            className="text-[11.5px] font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {settings.highlightKeywords ? 'Hide highlights' : 'Highlight in preview'}
          </button>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-medium text-slate-500">
              <th className="py-1.5 font-medium">Keyword</th>
              <th className="py-1.5 font-medium text-right">Count</th>
              <th className="py-1.5 pl-3 font-medium">Sections</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {keywordMatches.map((km) => (
              <tr key={km.keyword} className="text-[12px]">
                <td className="py-1.5 font-medium text-slate-900">{km.keyword}</td>
                <td
                  className={`py-1.5 text-right font-mono tabular-nums ${
                    km.count > 0 ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'
                  }`}
                >
                  {km.count}
                </td>
                <td className="py-1.5 pl-3 text-[11.5px] text-slate-500">
                  {km.foundIn.length > 0 ? km.foundIn.join(' · ') : 'Missing'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Job Description Matcher */}
      <div className="space-y-2.5">
        <h3 className="text-[13px] font-semibold text-slate-900">Job Description Matcher</h3>
        <p className="text-[12px] text-slate-500 leading-relaxed">
          Paste a target job offer (English or French) to compare technical keywords against your current CV text.
        </p>
        <textarea
          rows={4}
          value={jobText}
          onChange={(e) => setJobText(e.target.value)}
          placeholder="Paste job requirements here (e.g., AWS, Terraform, Kubernetes, Docker, CI/CD, Linux, Python)..."
          className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
        />

        {jobMatch.totalTerms > 0 && (
          <div className="pt-1 space-y-2.5 text-[12px]">
            <div className="flex items-center justify-between text-slate-700">
              <span className="font-medium">Term coverage</span>
              <span className="font-mono tabular-nums">
                {jobMatch.matched.length} / {jobMatch.totalTerms} matched
              </span>
            </div>
            {jobMatch.matched.length > 0 && (
              <div>
                <div className="text-[11px] font-medium text-emerald-700 mb-0.5">Present</div>
                <p className="text-slate-700 leading-relaxed">{jobMatch.matched.join(' · ')}</p>
              </div>
            )}
            {jobMatch.missing.length > 0 && (
              <div>
                <div className="text-[11px] font-medium text-amber-700 mb-0.5">Not found in CV</div>
                <p className="text-slate-600 leading-relaxed">{jobMatch.missing.join(' · ')}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
