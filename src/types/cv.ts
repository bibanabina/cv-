export type CVLanguage = 'en' | 'fr';
export type CVFont = 'calibri' | 'arial';
export type CVFontSize = 10 | 10.5 | 11;
export type CVPageSize = 'a4' | 'letter';
export type CVMarginPreset = 'compact' | 'standard' | 'relaxed';

export interface CVContact {
  fullName: string;
  headline: string;
  location: string;
  phone: string;
  email: string;
  linkedin: string;
}

export interface CVEducationItem {
  id: string;
  institution: string;
  degree: string;
  dateRange: string;
  location: string;
}

export interface CVExperienceItem {
  id: string;
  role: string;
  company: string;
  dateRange: string;
  location: string;
  projectLabel?: string;
  bullets: string[];
  technologies: string;
}

export interface CVProjectItem {
  id: string;
  name: string;
  subtitle: string;
  dateRange: string;
  bullets: string[];
  technologies: string;
}

export interface CVSkillCategory {
  id: string;
  category: string;
  items: string;
}

export interface CVLanguageItem {
  id: string;
  name: string;
  level: string;
}

export interface CVData {
  contact: CVContact;
  summary: string[];
  education: CVEducationItem[];
  experience: CVExperienceItem[];
  projects: CVProjectItem[];
  skills: CVSkillCategory[];
  languages: CVLanguageItem[];
}

export interface CVSettings {
  language: CVLanguage;
  font: CVFont;
  fontSize: CVFontSize;
  pageSize: CVPageSize;
  marginPreset: CVMarginPreset;
  highlightKeywords: boolean;
}

export interface MarginValuesMm {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export const MARGIN_PRESETS: Record<CVMarginPreset, MarginValuesMm> = {
  compact: { top: 10, right: 12, bottom: 10, left: 12 },
  standard: { top: 12.7, right: 14, bottom: 12.7, left: 14 },
  relaxed: { top: 15, right: 16.5, bottom: 15, left: 16.5 },
};

export const PAGE_DIMENSIONS_MM: Record<CVPageSize, { width: number; height: number; label: string }> = {
  a4: { width: 210, height: 297, label: 'A4 (210 × 297 mm)' },
  letter: { width: 215.9, height: 279.4, label: 'US Letter (8.5 × 11 in)' },
};

export const TARGET_KEYWORDS = [
  'Cloud',
  'AWS',
  'DevOps',
  'Terraform',
  'Docker',
  'Kubernetes',
  'CI/CD',
] as const;

export const SECTION_LABELS: Record<
  CVLanguage,
  {
    summary: string;
    education: string;
    experience: string;
    projects: string;
    skills: string;
    languages: string;
    technologiesLabel: string;
    projectLabel: string;
    phoneLabel: string;
    emailLabel: string;
    linkedinLabel: string;
  }
> = {
  en: {
    summary: 'PROFESSIONAL SUMMARY',
    education: 'EDUCATION',
    experience: 'PROFESSIONAL EXPERIENCE',
    projects: 'TECHNICAL PROJECTS',
    skills: 'TECHNICAL SKILLS',
    languages: 'LANGUAGES',
    technologiesLabel: 'Technologies',
    projectLabel: 'Project',
    phoneLabel: 'Phone',
    emailLabel: 'Email',
    linkedinLabel: 'LinkedIn',
  },
  fr: {
    summary: 'PROFIL PROFESSIONNEL',
    education: 'FORMATION',
    experience: 'EXPÉRIENCE PROFESSIONNELLE',
    projects: 'PROJETS TECHNIQUES',
    skills: 'COMPÉTENCES TECHNIQUES',
    languages: 'LANGUES',
    technologiesLabel: 'Technologies',
    projectLabel: 'Projet',
    phoneLabel: 'Tél.',
    emailLabel: 'E-mail',
    linkedinLabel: 'LinkedIn',
  },
};
