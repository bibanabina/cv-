import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Download,
  FileDown,
  FileText,
  Printer,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CVData,
  CVFont,
  CVFontSize,
  CVLanguage,
  CVMarginPreset,
  CVPageSize,
  CVSettings,
  MARGIN_PRESETS,
  PAGE_DIMENSIONS_MM,
} from './types/cv';
import { DEFAULT_SETTINGS, getDefaultCV } from './data/defaultCV';
import { CVPreview } from './components/CVPreview';
import { CVEditor } from './components/CVEditor';
import { ATSChecker } from './components/ATSChecker';
import { PlainTextView } from './components/PlainTextView';
import { PortfolioView } from './components/PortfolioView';
import { exportToDocx } from './utils/exportDocx';
import { exportToPdf, measurePdfPageCount } from './utils/exportPdf';
import { analyzeKeywords, buildPlainTextCV, countWords } from './utils/plainText';

type SidebarTab = 'format' | 'edit' | 'ats' | 'text';
type ViewMode = 'portfolio' | 'studio';

const STORAGE_KEY = 'ats_cv_studio_hadil_v1';

interface PersistedState {
  en: CVData;
  fr: CVData;
  settings: CVSettings;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.en && parsed.fr && parsed.settings) {
        return {
          en: parsed.en,
          fr: parsed.fr,
          settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
        };
      }
    }
  } catch {
    // Ignore invalid storage entries and fall back to defaults
  }
  return {
    en: getDefaultCV('en'),
    fr: getDefaultCV('fr'),
    settings: DEFAULT_SETTINGS,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);
  const [cvByLang, setCvByLang] = useState<Record<CVLanguage, CVData>>({
    en: initial.en,
    fr: initial.fr,
  });
  const [settings, setSettings] = useState<CVSettings>(initial.settings);
  const [viewMode, setViewMode] = useState<ViewMode>('portfolio');
  const [activeTab, setActiveTab] = useState<SidebarTab>('format');
  const [zoom, setZoom] = useState<number>(0.9);
  const [previewPageCount, setPreviewPageCount] = useState<number>(2);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [mobilePane, setMobilePane] = useState<'controls' | 'preview'>('preview');
  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const activeData = cvByLang[settings.language];

  useEffect(() => {
    try {
      const payload: PersistedState = {
        en: cvByLang.en,
        fr: cvByLang.fr,
        settings,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage quota exceeded or unavailable
    }
  }, [cvByLang, settings]);

  // Fit preview cleanly when studio opens or page size changes
  useEffect(() => {
    if (viewMode !== 'studio') return;
    const computeFitZoom = () => {
      const desk = deskRef.current;
      if (!desk) return;
      const availableWidth = desk.clientWidth - 48;
      const pageWidthPx = (PAGE_DIMENSIONS_MM[settings.pageSize].width * 96) / 25.4;
      if (availableWidth > 0 && pageWidthPx > 0) {
        const fitted = Math.min(1.05, Math.max(0.45, Math.floor((availableWidth / pageWidthPx) * 20) / 20));
        setZoom(fitted);
      }
    };
    computeFitZoom();
  }, [viewMode, settings.pageSize, activeTab]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (message: string, isError = false) => {
    setToast({ message, isError });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3600);
  };

  const pdfPageCount = useMemo(
    () => measurePdfPageCount(activeData, settings),
    [activeData, settings]
  );

  const wordCount = useMemo(
    () => countWords(buildPlainTextCV(activeData, settings.language)),
    [activeData, settings.language]
  );

  const keywordStats = useMemo(() => analyzeKeywords(activeData), [activeData]);
  const matchedKeywords = keywordStats.filter((k) => k.count > 0).length;

  const updateActiveData = (next: CVData) => {
    setCvByLang((prev) => ({ ...prev, [settings.language]: next }));
  };

  const handleExportPdf = (targetLang?: CVLanguage) => {
    const langToExport = targetLang ?? settings.language;
    const dataToExport = cvByLang[langToExport];
    const settingsToExport: CVSettings = { ...settings, language: langToExport };
    setIsExportingPdf(true);
    try {
      const { filename, pageCount } = exportToPdf(dataToExport, settingsToExport);
      showToast(
        `Exported ${filename} (${pageCount} ${pageCount === 1 ? 'page' : 'pages'}, selectable text)`
      );
    } catch (err) {
      console.error(err);
      showToast('PDF export failed. Please retry or use Print / Save as PDF.', true);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportDocx = async () => {
    setIsExportingDocx(true);
    try {
      const filename = await exportToDocx(activeData, settings);
      showToast(`Exported ${filename}`);
    } catch (err) {
      console.error(err);
      showToast('DOCX export failed. Please try again.', true);
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    setCvByLang((prev) => ({
      ...prev,
      [settings.language]: getDefaultCV(settings.language),
    }));
    setSettings((prev) => ({
      ...DEFAULT_SETTINGS,
      language: prev.language,
    }));
    setConfirmReset(false);
    showToast(
      settings.language === 'fr'
        ? 'CV français réinitialisé.'
        : 'English CV restored to original content.'
    );
  };

  const handleFitZoom = () => {
    const desk = deskRef.current;
    if (!desk) return;
    const availableWidth = desk.clientWidth - 48;
    const pageWidthPx = (PAGE_DIMENSIONS_MM[settings.pageSize].width * 96) / 25.4;
    if (availableWidth > 0 && pageWidthPx > 0) {
      setZoom(Math.min(1.2, Math.max(0.45, Math.floor((availableWidth / pageWidthPx) * 20) / 20)));
    }
  };

  const effectiveMaxPages = Math.max(previewPageCount, pdfPageCount);
  const sidebarWidthClass = activeTab === 'format' ? 'lg:w-[340px]' : 'lg:w-[430px]';

  const navItems: { id: SidebarTab; label: string }[] = [
    { id: 'format', label: 'Format' },
    { id: 'edit', label: 'Edit Content' },
    { id: 'ats', label: 'ATS Check' },
    { id: 'text', label: 'Plain Text' },
  ];

  const segmentedBtn = (active: boolean) =>
    `flex-1 px-2.5 py-1.5 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
      active
        ? 'bg-white text-slate-900 shadow-sm'
        : 'text-slate-600 hover:text-slate-900'
    }`;

  if (viewMode === 'portfolio') {
    return (
      <>
        <PortfolioView
          data={activeData}
          settings={settings}
          onChangeLanguage={(lang) => setSettings((s) => ({ ...s, language: lang }))}
          onOpenCVStudio={() => {
            setViewMode('studio');
            window.scrollTo({ top: 0 });
          }}
          onDownloadPdf={(lang) => handleExportPdf(lang)}
          isExportingPdf={isExportingPdf}
        />
        {toast && (
          <div
            role="status"
            className={`no-print fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md shadow-lg text-[12.5px] font-medium border ${
              toast.isError
                ? 'bg-red-950 border-red-800 text-red-100'
                : 'bg-slate-900 border-slate-700 text-white'
            }`}
          >
            {toast.message}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#f4f5f7] text-slate-900 print-reset">
      {/* Top Bar (3-zone contract) */}
      <header className="no-print h-14 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-4 lg:gap-8 shrink-0 z-20">
        {/* Zone 1: Return to Portfolio wordmark */}
        <button
          type="button"
          onClick={() => {
            setViewMode('portfolio');
            window.scrollTo({ top: 0 });
          }}
          className="inline-flex items-center gap-2 text-[15px] font-bold tracking-tight text-slate-900 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Portfolio
        </button>

        {/* Zone 2: 4 concise single-line text navigation tabs */}
        <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobilePane('controls');
                }}
                className={`relative py-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-blue-700 font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-blue-700" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => handleExportPdf()}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-blue-700 text-white text-[13px] font-medium hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            {isExportingPdf ? 'Exporting…' : 'Download PDF'}
          </button>
        </div>
      </header>

      {/* Mobile pane & tab bar */}
      <div className="no-print lg:hidden bg-white border-b border-slate-200 px-3 py-2 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobilePane('controls');
              }}
              className={`px-2.5 py-1.5 rounded-md text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.id && mobilePane === 'controls'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setMobilePane((p) => (p === 'preview' ? 'controls' : 'preview'))}
          className="px-2.5 py-1.5 rounded-md border border-slate-200 text-[12px] font-medium text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {mobilePane === 'preview' ? 'Controls' : 'Preview'}
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 print-reset">
        {/* Left Sidebar */}
        <aside
          className={`no-print ${sidebarWidthClass} w-full shrink-0 bg-white border-r border-slate-200 overflow-y-auto workspace-scroll transition-[width] duration-150 ${
            mobilePane === 'controls' ? 'block' : 'hidden lg:block'
          }`}
        >
          {activeTab === 'format' && (
            <div className="p-4 lg:p-5 space-y-5">
              {/* Language */}
              <div className="space-y-2">
                <label className="block text-[12px] font-semibold text-slate-900">
                  CV Language
                </label>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['en', 'fr'] as CVLanguage[]).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, language: lang }))}
                      className={segmentedBtn(settings.language === lang)}
                    >
                      {lang === 'en' ? 'English' : 'Français'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Family */}
              <div className="space-y-2 pt-4 border-t border-slate-200">
                <label className="block text-[12px] font-semibold text-slate-900">
                  Font Family
                </label>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['calibri', 'arial'] as CVFont[]).map((font) => (
                    <button
                      key={font}
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, font }))}
                      className={segmentedBtn(settings.font === font)}
                    >
                      {font === 'calibri' ? 'Calibri' : 'Arial'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size */}
              <div className="space-y-2">
                <label className="block text-[12px] font-semibold text-slate-900">
                  Body Font Size
                </label>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {([10, 10.5, 11] as CVFontSize[]).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, fontSize: size }))}
                      className={`${segmentedBtn(settings.fontSize === size)} font-mono tabular-nums`}
                    >
                      {size} pt
                    </button>
                  ))}
                </div>
              </div>

              {/* Page Size */}
              <div className="space-y-2">
                <label className="block text-[12px] font-semibold text-slate-900">
                  Page Size
                </label>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['a4', 'letter'] as CVPageSize[]).map((ps) => (
                    <button
                      key={ps}
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, pageSize: ps }))}
                      className={segmentedBtn(settings.pageSize === ps)}
                    >
                      {ps === 'a4' ? 'A4' : 'US Letter'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Margins */}
              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <label className="block text-[12px] font-semibold text-slate-900">
                    Page Margins
                  </label>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500">
                    {MARGIN_PRESETS[settings.marginPreset].top} / {MARGIN_PRESETS[settings.marginPreset].left} mm
                  </span>
                </div>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['compact', 'standard', 'relaxed'] as CVMarginPreset[]).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, marginPreset: preset }))}
                      className={segmentedBtn(settings.marginPreset === preset)}
                    >
                      {preset.charAt(0).toUpperCase() + preset.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Export Actions */}
              <div className="space-y-2 pt-4 border-t border-slate-200">
                <div className="text-[12px] font-semibold text-slate-900 mb-2">
                  Export Files
                </div>
                <button
                  type="button"
                  onClick={handleExportDocx}
                  disabled={isExportingDocx}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-slate-300 bg-white text-[13px] font-medium text-slate-900 hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-slate-600" />
                  {isExportingDocx ? 'Generating DOCX…' : 'Download DOCX (.docx)'}
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-slate-200 bg-slate-50 text-[13px] font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-slate-500" />
                  Print / Browser Save PDF
                </button>
                <p className="text-[11.5px] text-slate-500 leading-relaxed pt-1">
                  Both PDF exports write real selectable text (not images) with clickable email and LinkedIn links.
                </p>
              </div>

              {/* Live Specifications */}
              <div className="pt-4 border-t border-slate-200 space-y-2">
                <div className="text-[12px] font-semibold text-slate-900">Document Summary</div>
                {effectiveMaxPages > 2 && (
                  <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-2.5 text-[11.5px] text-amber-800">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <span>
                      Current layout uses <strong>{effectiveMaxPages} pages</strong>. Switch to 10 pt or Compact margins to fit the 2-page maximum.
                    </span>
                  </div>
                )}
                <dl className="divide-y divide-slate-100 text-[12px]">
                  <div className="py-1.5 flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Length (PDF)</dt>
                    <dd
                      className={`font-mono tabular-nums font-medium ${
                        pdfPageCount <= 2 ? 'text-slate-900' : 'text-amber-700'
                      }`}
                    >
                      {pdfPageCount} / 2 pages max
                    </dd>
                  </div>
                  <div className="py-1.5 flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Layout</dt>
                    <dd className="text-slate-900 font-medium">Single column</dd>
                  </div>
                  <div className="py-1.5 flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Word count</dt>
                    <dd className="font-mono tabular-nums text-slate-900">{wordCount}</dd>
                  </div>
                  <div className="py-1.5 flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Target keywords</dt>
                    <dd className="font-mono tabular-nums text-slate-900">
                      {matchedKeywords} / {keywordStats.length}
                    </dd>
                  </div>
                  <div className="py-1.5 flex items-center justify-between gap-2">
                    <dt className="text-slate-500">ATS section order</dt>
                    <dd className="font-mono tabular-nums text-slate-900">7 / 7 standard</dd>
                  </div>
                </dl>
              </div>

              {/* Reset */}
              <div className="pt-3 border-t border-slate-200">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore original {settings.language === 'fr' ? 'FR' : 'EN'} content
                  </button>
                ) : (
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="text-slate-700 font-medium">Reset edits?</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="px-2.5 py-1 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="px-2.5 py-1 rounded bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
                      >
                        Confirm
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'edit' && (
            <CVEditor
              data={activeData}
              language={settings.language}
              onChange={updateActiveData}
            />
          )}

          {activeTab === 'ats' && (
            <ATSChecker
              data={activeData}
              settings={settings}
              previewPageCount={previewPageCount}
              pdfPageCount={pdfPageCount}
              onToggleHighlight={() =>
                setSettings((s) => ({ ...s, highlightKeywords: !s.highlightKeywords }))
              }
            />
          )}

          {activeTab === 'text' && (
            <PlainTextView data={activeData} language={settings.language} />
          )}
        </aside>

        {/* Right Live Document Canvas */}
        <main
          className={`flex-1 min-w-0 flex flex-col bg-[#eef0f3] print-reset ${
            mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Secondary Workspace Toolbar */}
          <div className="no-print h-11 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-2 text-[12px] text-slate-500 min-w-0 truncate">
              <span className="font-medium text-slate-800 truncate">
                {activeData.contact.fullName}
              </span>
              <span aria-hidden="true">·</span>
              <span>{settings.language.toUpperCase()}</span>
              <span aria-hidden="true">·</span>
              <span>{settings.font === 'arial' ? 'Arial' : 'Calibri'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{settings.fontSize} pt</span>
              <span aria-hidden="true">·</span>
              <span className={`font-mono tabular-nums ${previewPageCount > 2 ? 'text-amber-700 font-medium' : ''}`}>
                {previewPageCount} {previewPageCount === 1 ? 'page' : 'pages'}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setSettings((s) => ({ ...s, highlightKeywords: !s.highlightKeywords }))
                }
                className={`hidden sm:inline-flex items-center px-2.5 py-1 rounded-md border text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  settings.highlightKeywords
                    ? 'border-blue-200 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                }`}
              >
                {settings.highlightKeywords ? 'Highlights On' : 'Highlight Keywords'}
              </button>

              <div className="flex items-center border border-slate-200 rounded-md bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.45, Math.round((z - 0.1) * 100) / 100))}
                  aria-label="Zoom out"
                  className="p-1.5 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-[11.5px] font-mono tabular-nums text-slate-700 border-x border-slate-200 min-w-[46px] text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.4, Math.round((z + 0.1) * 100) / 100))}
                  aria-label="Zoom in"
                  className="p-1.5 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleFitZoom}
                className="hidden sm:inline-flex px-2 py-1 rounded-md border border-slate-200 bg-white text-[12px] font-medium text-slate-600 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Fit
              </button>

              <button
                type="button"
                onClick={handleExportDocx}
                disabled={isExportingDocx}
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-300 bg-white text-[12px] font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                DOCX
              </button>
            </div>
          </div>

          {/* Paper Desk */}
          <div
            ref={deskRef}
            className="flex-1 overflow-auto workspace-scroll py-6 px-4 lg:py-8 lg:px-6 print-reset"
          >
            <CVPreview
              data={activeData}
              settings={settings}
              zoom={zoom}
              onPageCountChange={setPreviewPageCount}
            />
          </div>
        </main>
      </div>

      {/* Non-blocking export feedback toast */}
      {toast && (
        <div
          role="status"
          className={`no-print fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md shadow-lg text-[12.5px] font-medium border ${
            toast.isError
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-slate-900 border-slate-800 text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
