import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { CVData, CVLanguage } from '../types/cv';
import { buildExportFileBaseName, buildPlainTextCV, countWords } from '../utils/plainText';

interface PlainTextViewProps {
  data: CVData;
  language: CVLanguage;
}

export const PlainTextView: React.FC<PlainTextViewProps> = ({ data, language }) => {
  const [copied, setCopied] = useState(false);

  const plainText = useMemo(() => buildPlainTextCV(data, language), [data, language]);
  const words = useMemo(() => countWords(plainText), [plainText]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = plainText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([plainText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${buildExportFileBaseName(data, language)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="p-4 flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
        <div>
          <h3 className="text-[13px] font-semibold text-slate-900">Linear ATS Extraction</h3>
          <p className="text-[11.5px] text-slate-500 font-mono tabular-nums">
            {words} words · Single-column text order
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-[12px] font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-[12px] font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            .txt
          </button>
        </div>
      </div>

      <pre className="flex-1 overflow-auto workspace-scroll rounded-md border border-slate-200 bg-white p-3.5 font-mono text-[11.5px] leading-relaxed text-slate-800 whitespace-pre-wrap select-text">
        {plainText}
      </pre>
    </div>
  );
};
