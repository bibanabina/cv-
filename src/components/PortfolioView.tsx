import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, Copy, FileDown, Mail, Phone } from 'lucide-react';
import { CVData, CVLanguage, CVProjectItem, CVSettings } from '../types/cv';
import { INFRA_NODES, InfraNodeId } from '../data/infraNodes';
import { CloudScene3D } from './CloudScene3D';
import { ProjectModal } from './ProjectModal';

interface PortfolioViewProps {
  data: CVData;
  settings: CVSettings;
  onChangeLanguage: (lang: CVLanguage) => void;
  onOpenCVStudio: () => void;
  onDownloadPdf: (lang: CVLanguage) => void;
  isExportingPdf: boolean;
}

type ProjectFilter = 'all' | 'cloud' | 'web';

const COPY: Record<
  CVLanguage,
  {
    nav: {
      overview: string;
      experience: string;
      projects: string;
      skills: string;
      education: string;
      cvStudio: string;
    };
    heroLead: string;
    exploreProjects: string;
    downloadPdf: string;
    highlights: { value: string; label: string; sub: string }[];
    aboutHeading: string;
    languagesHeading: string;
    experienceHeading: string;
    projectLabel: string;
    projectsHeading: string;
    projectsLead: string;
    filters: { all: string; cloud: string; web: string };
    inspectProject: string;
    skillsHeading: string;
    skillsLead: string;
    focusIn3D: string;
    educationHeading: string;
    contactHeading: string;
    contactLead: string;
    copyEmail: string;
    copied: string;
    openStudio: string;
    seekingLabel: string;
  }
> = {
  en: {
    nav: {
      overview: 'Overview',
      experience: 'Experience',
      projects: 'Projects',
      skills: 'Skills',
      education: 'Education',
      cvStudio: 'CV Studio',
    },
    heroLead:
      'Final-year Computer Engineering student specializing in Cloud Computing and Networks. Seeking a Final-Year Graduation Internship (PFE) in Cloud Engineering, AWS Infrastructure, DevOps, and Cloud Automation.',
    exploreProjects: 'Explore Projects',
    downloadPdf: 'Download PDF',
    highlights: [
      { value: '3', label: 'Engineering Internships', sub: 'AI · Full-Stack · UI' },
      { value: '4', label: 'Technical Projects', sub: 'Cloud · SaaS · Medical · E-Commerce' },
      { value: '599', label: 'Automated Tests', sub: '559 backend · 40 Flutter in LiveFlow' },
      { value: '7', label: 'Core Cloud Domains', sub: 'AWS · Docker · Terraform · K8s · CI/CD' },
    ],
    aboutHeading: 'Profile',
    languagesHeading: 'Languages',
    experienceHeading: 'Professional Experience',
    projectLabel: 'Project',
    projectsHeading: 'Technical Projects',
    projectsLead: 'Select any project to review its system architecture layers and technical deliverables.',
    filters: { all: 'All Projects', cloud: 'Cloud & SaaS', web: 'Web & Mobile' },
    inspectProject: 'View Architecture',
    skillsHeading: 'Technical Skills',
    skillsLead: 'Organized directly from the engineering CV. Click a highlighted category to focus it in the 3D scene.',
    focusIn3D: 'Inspect in 3D',
    educationHeading: 'Education',
    contactHeading: 'Contact & CV Downloads',
    contactLead:
      'Available for Final-Year Graduation Internship (PFE) opportunities in Cloud Engineering, AWS Infrastructure, and DevOps.',
    copyEmail: 'Copy email',
    copied: 'Copied',
    openStudio: 'Open ATS CV Studio',
    seekingLabel: 'Seeking PFE Internship',
  },
  fr: {
    nav: {
      overview: 'Aperçu',
      experience: 'Expérience',
      projects: 'Projets',
      skills: 'Compétences',
      education: 'Formation',
      cvStudio: 'CV Studio',
    },
    heroLead:
      "Étudiante en dernière année de cycle ingénieur en informatique, spécialité Cloud Computing et Réseaux. À la recherche d'un stage de fin d'études (PFE) en Cloud Engineering, AWS, DevOps et automatisation Cloud.",
    exploreProjects: 'Voir les Projets',
    downloadPdf: 'Télécharger PDF',
    highlights: [
      { value: '3', label: 'Stages Ingénierie', sub: 'IA · Full-Stack · UI' },
      { value: '4', label: 'Projets Techniques', sub: 'Cloud · SaaS · Médical · E-Commerce' },
      { value: '599', label: 'Tests Automatisés', sub: '559 backend · 40 Flutter sur LiveFlow' },
      { value: '7', label: 'Domaines Cloud Clés', sub: 'AWS · Docker · Terraform · K8s · CI/CD' },
    ],
    aboutHeading: 'Profil',
    languagesHeading: 'Langues',
    experienceHeading: 'Expérience Professionnelle',
    projectLabel: 'Projet',
    projectsHeading: 'Projets Techniques',
    projectsLead: 'Sélectionnez un projet pour explorer les couches d’architecture et les réalisations techniques.',
    filters: { all: 'Tous les projets', cloud: 'Cloud & SaaS', web: 'Web & Mobile' },
    inspectProject: 'Voir l’architecture',
    skillsHeading: 'Compétences Techniques',
    skillsLead: 'Alignées sur le CV d’ingénierie. Cliquez sur une catégorie associée pour la cibler dans la scène 3D.',
    focusIn3D: 'Voir en 3D',
    educationHeading: 'Formation',
    contactHeading: 'Contact & Exports CV',
    contactLead:
      "Disponible pour un stage de fin d'études (PFE) en Cloud Engineering, Infrastructure AWS et DevOps.",
    copyEmail: "Copier l'e-mail",
    copied: 'Copié',
    openStudio: 'Ouvrir ATS CV Studio',
    seekingLabel: 'Recherche Stage PFE',
  },
};

function isCloudProject(proj: CVProjectItem): boolean {
  const txt = `${proj.name} ${proj.subtitle} ${proj.technologies}`.toLowerCase();
  return txt.includes('aws') || txt.includes('docker') || txt.includes('saas') || txt.includes('terraform');
}

function skillCategoryToNode(skillId: string): InfraNodeId | null {
  if (skillId === 'sk-cloud') return 'aws';
  if (skillId === 'sk-devops') return 'docker';
  if (skillId === 'sk-os' || skillId === 'sk-net') return 'linux';
  return null;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  data,
  settings,
  onChangeLanguage,
  onOpenCVStudio,
  onDownloadPdf,
  isExportingPdf,
}) => {
  const lang = settings.language;
  const copy = COPY[lang];

  const [selectedNodeId, setSelectedNodeId] = useState<InfraNodeId>('core');
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('all');
  const [activeProject, setActiveProject] = useState<CVProjectItem | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);
  const [openPdfMenu, setOpenPdfMenu] = useState<'hero' | 'footer' | null>(null);
  const heroPdfMenuRef = useRef<HTMLDivElement>(null);
  const footerPdfMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openPdfMenu) return;
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        openPdfMenu === 'hero' &&
        heroPdfMenuRef.current &&
        !heroPdfMenuRef.current.contains(target)
      ) {
        setOpenPdfMenu(null);
      }
      if (
        openPdfMenu === 'footer' &&
        footerPdfMenuRef.current &&
        !footerPdfMenuRef.current.contains(target)
      ) {
        setOpenPdfMenu(null);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenPdfMenu(null);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [openPdfMenu]);

  const handleSelectPdfLang = (targetLang: CVLanguage) => {
    setOpenPdfMenu(null);
    onDownloadPdf(targetLang);
  };

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'cloud') return data.projects.filter(isCloudProject);
    if (projectFilter === 'web') return data.projects.filter((p) => !isCloudProject(p));
    return data.projects;
  }, [data.projects, projectFilter]);

  const activeNodeInfo = INFRA_NODES.find((n) => n.id === selectedNodeId);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.contact.email.trim());
    } catch {
      const ta = document.createElement('textarea');
      ta.value = data.contact.email.trim();
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 1800);
  };

  const handleFocusSkillIn3D = (nodeId: InfraNodeId) => {
    setSelectedNodeId(nodeId);
    const el = document.getElementById('overview');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const displayName = data.contact.fullName
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

  const linkedinHref = data.contact.linkedin.trim().startsWith('http')
    ? data.contact.linkedin.trim()
    : `https://${data.contact.linkedin.trim()}`;

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100">
      {/* Top Bar (strict 3-zone contract, solid opaque surface over WebGL canvas) */}
      <header
        className="sticky top-0 z-40 h-16 border-b border-slate-800/90 px-5 lg:px-10"
        style={{ backgroundColor: 'rgba(7, 11, 20, 0.96)' }}
      >
        <div className="max-w-[1320px] mx-auto h-full flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#overview"
            className="text-[16px] font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            {displayName}
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-slate-400">
            <a href="#overview" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              {copy.nav.overview}
            </a>
            <a href="#experience" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              {copy.nav.experience}
            </a>
            <a href="#projects" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              {copy.nav.projects}
            </a>
            <a href="#skills" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              {copy.nav.skills}
            </a>
            <a href="#education" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              {copy.nav.education}
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={onOpenCVStudio}
            className="px-4 py-2 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.nav.cvStudio}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1320px] mx-auto px-5 lg:px-10">
        {/* Hero Split Section */}
        <section
          id="overview"
          className="scroll-mt-20 pt-10 pb-10 lg:pt-14 lg:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch"
        >
          {/* Left Typographic Anchor */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <p className="text-[12.5px] font-mono text-slate-400">
                  {data.contact.location} · {copy.seekingLabel}
                </p>
                <div className="flex items-center gap-1 p-0.5 rounded-md border border-slate-800 bg-[#0d1320] shrink-0">
                  {(['en', 'fr'] as CVLanguage[]).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => onChangeLanguage(l)}
                      className={`px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        lang === l
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {l.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <h1
                className="text-[40px] sm:text-[50px] lg:text-[54px] font-bold tracking-tight leading-[1.06] text-white"
                style={{ textWrap: 'balance' }}
              >
                Cloud Engineering &amp; DevOps
              </h1>

              <p className="mt-5 text-[16px] leading-[1.65] text-slate-300 max-w-[50ch]">
                {copy.heroLead}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-blue-600 text-white text-[13.5px] font-medium hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
                >
                  {copy.exploreProjects}
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <div className="relative" ref={heroPdfMenuRef}>
                  <button
                    type="button"
                    onClick={() => setOpenPdfMenu((m) => (m === 'hero' ? null : 'hero'))}
                    disabled={isExportingPdf}
                    aria-expanded={openPdfMenu === 'hero'}
                    aria-haspopup="menu"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-slate-700 bg-[#0d1320] text-slate-100 text-[13.5px] font-medium hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    <FileDown className="w-4 h-4 text-slate-300" />
                    {copy.downloadPdf}
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  {openPdfMenu === 'hero' && (
                    <div
                      role="menu"
                      className="absolute left-0 top-full mt-1.5 w-44 rounded-md border border-slate-700 bg-[#0d1320] shadow-xl py-1 z-30"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleSelectPdfLang('en')}
                        className="w-full px-3.5 py-2 text-left text-[13px] font-medium text-slate-200 hover:bg-slate-800 hover:text-white flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span>English</span>
                        <span className="font-mono text-[11px] text-slate-400">EN</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleSelectPdfLang('fr')}
                        className="w-full px-3.5 py-2 text-left text-[13px] font-medium text-slate-200 hover:bg-slate-800 hover:text-white flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span>Français</span>
                        <span className="font-mono text-[11px] text-slate-400">FR</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-10 pt-5 border-t border-slate-800/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-slate-400">
              <a
                href={`mailto:${data.contact.email.trim()}`}
                className="hover:text-white transition-colors"
              >
                {data.contact.email.trim()}
              </a>
              <span aria-hidden="true" className="text-slate-700">·</span>
              <a
                href={`tel:${data.contact.phone.replace(/\s+/g, '')}`}
                className="font-mono tabular-nums hover:text-white transition-colors"
              >
                {data.contact.phone}
              </a>
              <span aria-hidden="true" className="text-slate-700">·</span>
              <a
                href={linkedinHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                LinkedIn
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Right Interactive 3D Infrastructure Topology */}
          <div className="lg:col-span-7 flex flex-col">
            <CloudScene3D
              language={lang}
              selectedNodeId={selectedNodeId}
              onSelectNode={setSelectedNodeId}
            />
          </div>
        </section>

        {/* Full-Width 4-Column Highlights Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-800/90 py-8 gap-y-6">
          {copy.highlights.map((item, idx) => (
            <div
              key={item.label}
              className={`${idx > 0 ? 'lg:border-l lg:border-slate-800/80 lg:pl-8' : ''} pr-4`}
            >
              <div className="text-[32px] font-bold font-mono tabular-nums text-white leading-none">
                {item.value}
              </div>
              <div className="mt-2 text-[13.5px] font-semibold text-slate-200">
                {item.label}
              </div>
              <div className="mt-1 text-[12px] text-slate-400">
                {item.sub}
              </div>
            </div>
          ))}
        </section>

        {/* Profile & Languages */}
        <section className="py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 border-b border-slate-800/80">
          <div className="lg:col-span-8 space-y-5">
            <h2 className="text-[26px] font-bold tracking-tight text-white">
              {copy.aboutHeading}
            </h2>
            <div className="space-y-4 text-[15.5px] leading-[1.7] text-slate-300 max-w-[68ch]">
              {data.summary.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 lg:border-l lg:border-slate-800/80 lg:pl-10">
            <h3 className="text-[18px] font-semibold tracking-tight text-white mb-4">
              {copy.languagesHeading}
            </h3>
            <dl className="divide-y divide-slate-800/80">
              {data.languages.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between text-[14px]">
                  <dt className="font-medium text-slate-200">{item.name}</dt>
                  <dd className="text-slate-400 font-mono text-[12.5px]">{item.level}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Professional Experience */}
        <section id="experience" className="scroll-mt-20 py-16 lg:py-20 border-b border-slate-800/80">
          <h2 className="text-[26px] font-bold tracking-tight text-white mb-10">
            {copy.experienceHeading}
          </h2>
          <div className="divide-y divide-slate-800/80">
            {data.experience.map((exp) => (
              <article
                key={exp.id}
                className="py-8 first:pt-0 last:pb-0 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10"
              >
                <div className="lg:col-span-4 space-y-1">
                  <div className="text-[12.5px] font-mono tabular-nums text-blue-400">
                    {exp.dateRange}
                  </div>
                  <div className="text-[19px] font-semibold tracking-tight text-white">
                    {exp.company}
                  </div>
                  <div className="text-[14px] text-slate-300">{exp.role}</div>
                  <div className="text-[12.5px] text-slate-500">{exp.location}</div>
                </div>

                <div className="lg:col-span-8 space-y-4">
                  {exp.projectLabel && (
                    <p className="text-[14.5px] font-medium text-slate-200">
                      <span className="text-slate-400">{copy.projectLabel}: </span>
                      {exp.projectLabel}
                    </p>
                  )}
                  <ul className="space-y-2 text-[14.5px] leading-[1.65] text-slate-300">
                    {exp.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="text-blue-400 mt-0.5 shrink-0" aria-hidden="true">
                          •
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                  {exp.technologies && (
                    <p className="pt-2 text-[12.5px] font-mono text-slate-400 leading-relaxed">
                      {exp.technologies.split(',').map((t) => t.trim()).join(' · ')}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Technical Projects */}
        <section id="projects" className="scroll-mt-20 py-16 lg:py-20 border-b border-slate-800/80">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-[26px] font-bold tracking-tight text-white">
                {copy.projectsHeading}
              </h2>
              <p className="mt-2 text-[14.5px] text-slate-400 max-w-[55ch]">
                {copy.projectsLead}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg border border-slate-800 bg-[#0d1320] self-start">
              {(['all', 'cloud', 'web'] as ProjectFilter[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setProjectFilter(key)}
                  className={`px-3 py-1.5 rounded-md text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    projectFilter === key
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {copy.filters[key]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProjects.map((proj) => {
              const techItems = proj.technologies
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean);
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setActiveProject(proj)}
                  className="group text-left rounded-xl border border-slate-800 bg-[#0d1320] p-6 flex flex-col justify-between gap-5 hover:border-blue-500/60 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <span className="text-[12px] font-mono tabular-nums text-blue-400">
                        {proj.dateRange}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-400 group-hover:text-white transition-colors">
                        {copy.inspectProject}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <h3 className="text-[20px] font-bold tracking-tight text-white">
                      {proj.name}
                    </h3>
                    {proj.subtitle && (
                      <p className="mt-0.5 text-[13.5px] text-slate-400">{proj.subtitle}</p>
                    )}

                    <ul className="mt-4 space-y-1.5 text-[13.5px] leading-relaxed text-slate-300">
                      {proj.bullets.slice(0, 3).map((b, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-slate-500 shrink-0" aria-hidden="true">
                            •
                          </span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="pt-4 border-t border-slate-800/80 text-[12px] font-mono text-slate-400 leading-relaxed">
                    {techItems.slice(0, 8).join(' · ')}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Technical Skills Matrix */}
        <section id="skills" className="scroll-mt-20 py-16 lg:py-20 border-b border-slate-800/80">
          <div className="mb-10">
            <h2 className="text-[26px] font-bold tracking-tight text-white">
              {copy.skillsHeading}
            </h2>
            <p className="mt-2 text-[14.5px] text-slate-400 max-w-[60ch]">
              {copy.skillsLead}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-slate-800/80">
            {data.skills.map((skill, idx) => {
              const linkedNode = skillCategoryToNode(skill.id);
              const isHighlighted =
                linkedNode !== null && activeNodeInfo?.skillCategoryId === skill.id;
              return (
                <div
                  key={skill.id}
                  className={`py-5 border-b border-slate-800/80 ${
                    idx % 2 === 1 ? 'md:pl-8 md:border-l md:border-slate-800/80' : 'md:pr-8'
                  } ${isHighlighted ? 'bg-blue-950/20' : ''}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-[14.5px] font-semibold text-white">
                      {skill.category}
                    </h3>
                    {linkedNode && (
                      <button
                        type="button"
                        onClick={() => handleFocusSkillIn3D(linkedNode)}
                        className="text-[11.5px] font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copy.focusIn3D}
                      </button>
                    )}
                  </div>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-slate-300">
                    {skill.items
                      .split(',')
                      .map((s) => s.trim())
                      .join(' · ')}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Education */}
        <section id="education" className="scroll-mt-20 py-16 lg:py-20 border-b border-slate-800/80">
          <h2 className="text-[26px] font-bold tracking-tight text-white mb-10">
            {copy.educationHeading}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {data.education.map((edu) => (
              <article
                key={edu.id}
                className="rounded-xl border border-slate-800 bg-[#0d1320] p-6 space-y-2"
              >
                <div className="text-[12.5px] font-mono tabular-nums text-blue-400">
                  {edu.dateRange} · {edu.location}
                </div>
                <h3 className="text-[18px] font-semibold tracking-tight text-white">
                  {edu.institution}
                </h3>
                <p className="text-[14px] leading-relaxed text-slate-300">
                  {edu.degree}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Contact & Footer */}
        <footer className="py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="text-[28px] font-bold tracking-tight text-white">
                {copy.contactHeading}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-400">
                {copy.contactLead}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4 text-[13.5px]">
                <a
                  href={`mailto:${data.contact.email.trim()}`}
                  className="inline-flex items-center gap-2 text-slate-200 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 text-blue-400" />
                  {data.contact.email.trim()}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-700 text-[12px] text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {emailCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {emailCopied ? copy.copied : copy.copyEmail}
                </button>
                <a
                  href={`tel:${data.contact.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 font-mono tabular-nums text-slate-300 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 text-slate-500" />
                  {data.contact.phone}
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative" ref={footerPdfMenuRef}>
                <button
                  type="button"
                  onClick={() => setOpenPdfMenu((m) => (m === 'footer' ? null : 'footer'))}
                  disabled={isExportingPdf}
                  aria-expanded={openPdfMenu === 'footer'}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-blue-600 text-white text-[13.5px] font-medium hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <FileDown className="w-4 h-4" />
                  {copy.downloadPdf}
                  <ChevronDown className="w-3.5 h-3.5 text-blue-100" />
                </button>
                {openPdfMenu === 'footer' && (
                  <div
                    role="menu"
                    className="absolute left-0 bottom-full mb-1.5 w-44 rounded-md border border-slate-700 bg-[#0d1320] shadow-xl py-1 z-30"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelectPdfLang('en')}
                      className="w-full px-3.5 py-2 text-left text-[13px] font-medium text-slate-200 hover:bg-slate-800 hover:text-white flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>English</span>
                      <span className="font-mono text-[11px] text-slate-400">EN</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelectPdfLang('fr')}
                      className="w-full px-3.5 py-2 text-left text-[13px] font-medium text-slate-200 hover:bg-slate-800 hover:text-white flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>Français</span>
                      <span className="font-mono text-[11px] text-slate-400">FR</span>
                    </button>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={onOpenCVStudio}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-slate-800 text-slate-300 text-[13.5px] font-medium hover:text-white hover:border-slate-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copy.openStudio}
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-slate-500">
            <span>{displayName} · {data.contact.location}</span>
            <a
              href={linkedinHref}
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-300 transition-colors"
            >
              {data.contact.linkedin.trim()}
            </a>
          </div>
        </footer>
      </main>

      <ProjectModal
        project={activeProject}
        language={lang}
        onClose={() => setActiveProject(null)}
      />
    </div>
  );
};
