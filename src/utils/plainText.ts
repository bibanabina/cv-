import {
  CVData,
  CVSettings,
  SECTION_LABELS,
  TARGET_KEYWORDS,
} from '../types/cv';

export function buildPlainTextCV(data: CVData, language: CVSettings['language']): string {
  const labels = SECTION_LABELS[language];
  const lines: string[] = [];

  // 1. Contact Information
  lines.push(data.contact.fullName.trim());
  if (data.contact.headline.trim()) {
    lines.push(data.contact.headline.trim());
  }
  lines.push(data.contact.location.trim());
  lines.push(`${labels.phoneLabel}: ${data.contact.phone.trim()}`);
  lines.push(`${labels.emailLabel}: ${data.contact.email.trim()}`);
  lines.push(`${labels.linkedinLabel}: ${data.contact.linkedin.trim()}`);
  lines.push('');

  // 2. Professional Summary
  lines.push(labels.summary);
  lines.push('-'.repeat(labels.summary.length));
  for (const para of data.summary) {
    if (para.trim()) {
      lines.push(para.trim());
      lines.push('');
    }
  }

  // 3. Education
  lines.push(labels.education);
  lines.push('-'.repeat(labels.education.length));
  for (const edu of data.education) {
    lines.push(edu.institution.trim());
    lines.push(edu.degree.trim());
    lines.push(`${edu.dateRange.trim()} | ${edu.location.trim()}`);
    lines.push('');
  }

  // 4. Professional Experience
  lines.push(labels.experience);
  lines.push('-'.repeat(labels.experience.length));
  for (const exp of data.experience) {
    lines.push(`${exp.role.trim()} – ${exp.company.trim()}`);
    lines.push(`${exp.dateRange.trim()} | ${exp.location.trim()}`);
    if (exp.projectLabel && exp.projectLabel.trim()) {
      lines.push(`${labels.projectLabel}: ${exp.projectLabel.trim()}`);
    }
    for (const bullet of exp.bullets) {
      if (bullet.trim()) {
        lines.push(`- ${bullet.trim()}`);
      }
    }
    if (exp.technologies.trim()) {
      lines.push(`${labels.technologiesLabel}: ${exp.technologies.trim()}`);
    }
    lines.push('');
  }

  // 5. Technical Projects
  lines.push(labels.projects);
  lines.push('-'.repeat(labels.projects.length));
  for (const proj of data.projects) {
    const title = proj.subtitle.trim()
      ? `${proj.name.trim()} – ${proj.subtitle.trim()}`
      : proj.name.trim();
    lines.push(title);
    if (proj.dateRange.trim()) {
      lines.push(proj.dateRange.trim());
    }
    for (const bullet of proj.bullets) {
      if (bullet.trim()) {
        lines.push(`- ${bullet.trim()}`);
      }
    }
    if (proj.technologies.trim()) {
      lines.push(`${labels.technologiesLabel}: ${proj.technologies.trim()}`);
    }
    lines.push('');
  }

  // 6. Technical Skills
  lines.push(labels.skills);
  lines.push('-'.repeat(labels.skills.length));
  for (const skill of data.skills) {
    lines.push(`${skill.category.trim()}: ${skill.items.trim()}`);
  }
  lines.push('');

  // 7. Languages
  lines.push(labels.languages);
  lines.push('-'.repeat(labels.languages.length));
  for (const lang of data.languages) {
    lines.push(`- ${lang.name.trim()}: ${lang.level.trim()}`);
  }

  return lines.join('\n').trim();
}

export function countWords(text: string): number {
  const words = text
    .replace(/[-–|•:.,;()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return words.length;
}

export interface KeywordMatch {
  keyword: string;
  count: number;
  foundIn: string[];
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function analyzeKeywords(data: CVData): KeywordMatch[] {
  const sections: { label: string; text: string }[] = [
    {
      label: 'Header',
      text: `${data.contact.headline}`,
    },
    {
      label: 'Summary',
      text: data.summary.join(' '),
    },
    {
      label: 'Education',
      text: data.education.map((e) => `${e.institution} ${e.degree}`).join(' '),
    },
    {
      label: 'Experience',
      text: data.experience
        .map((e) => `${e.role} ${e.company} ${e.projectLabel ?? ''} ${e.bullets.join(' ')} ${e.technologies}`)
        .join(' '),
    },
    {
      label: 'Projects',
      text: data.projects
        .map((p) => `${p.name} ${p.subtitle} ${p.bullets.join(' ')} ${p.technologies}`)
        .join(' '),
    },
    {
      label: 'Skills',
      text: data.skills.map((s) => `${s.category} ${s.items}`).join(' '),
    },
  ];

  return TARGET_KEYWORDS.map((keyword) => {
    const pattern = new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(keyword)}(?![A-Za-z0-9])`, 'gi');
    let total = 0;
    const foundIn: string[] = [];

    for (const sec of sections) {
      const matches = sec.text.match(pattern);
      if (matches && matches.length > 0) {
        total += matches.length;
        foundIn.push(sec.label);
      }
    }

    return {
      keyword,
      count: total,
      foundIn,
    };
  });
}

export interface DateConsistencyResult {
  allValid: boolean;
  issues: string[];
}

export function checkDateConsistency(data: CVData): DateConsistencyResult {
  const issues: string[] = [];

  const monthRangePattern =
    /^(January|February|March|April|May|June|July|August|September|October|November|December|Janvier|Février|Mars|Avril|Mai|Juin|Juillet|Août|Septembre|Octobre|Novembre|Décembre)\s+\d{4}\s*[–-]\s*((January|February|March|April|May|June|July|August|September|October|November|December|Janvier|Février|Mars|Avril|Mai|Juin|Juillet|Août|Septembre|Octobre|Novembre|Décembre)\s+\d{4}|Present|Présent)$/i;

  const yearRangeOrSinglePattern = /^\d{4}(\s*[–-]\s*(\d{4}|Present|Présent))?$/i;

  for (const edu of data.education) {
    if (!yearRangeOrSinglePattern.test(edu.dateRange.trim()) && !monthRangePattern.test(edu.dateRange.trim())) {
      issues.push(`Education date format: "${edu.dateRange}"`);
    }
  }

  for (const exp of data.experience) {
    if (!monthRangePattern.test(exp.dateRange.trim()) && !yearRangeOrSinglePattern.test(exp.dateRange.trim())) {
      issues.push(`Experience date format: "${exp.dateRange}"`);
    }
  }

  for (const proj of data.projects) {
    if (!yearRangeOrSinglePattern.test(proj.dateRange.trim()) && !monthRangePattern.test(proj.dateRange.trim())) {
      issues.push(`Project date format: "${proj.dateRange}"`);
    }
  }

  return {
    allValid: issues.length === 0,
    issues,
  };
}

export interface JobMatchResult {
  matched: string[];
  missing: string[];
  totalTerms: number;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'will', 'have',
  'more', 'than', 'about', 'into', 'such', 'their', 'they', 'them', 'also',
  'been', 'were', 'what', 'when', 'where', 'which', 'while', 'would', 'could',
  'should', 'other', 'some', 'over', 'most', 'very', 'only', 'work', 'team',
  'role', 'year', 'years', 'experience', 'strong', 'good', 'able', 'using',
  'les', 'des', 'une', 'dans', 'pour', 'avec', 'plus', 'sur', 'par', 'aux',
  'qui', 'que', 'est', 'sont', 'nous', 'vous', 'être', 'avoir', 'faire',
  'comme', 'mais', 'tout', 'tous', 'leur', 'leurs', 'cette', 'entre',
]);

const KNOWN_TECH_TERMS = [
  'Cloud', 'AWS', 'Azure', 'GCP', 'DevOps', 'Terraform', 'Ansible', 'Docker',
  'Kubernetes', 'Helm', 'CI/CD', 'Jenkins', 'GitHub Actions', 'GitLab', 'Linux',
  'Ubuntu', 'Bash', 'Shell', 'Python', 'FastAPI', 'Django', 'Java', 'Spring Boot',
  'JavaScript', 'TypeScript', 'React', 'Angular', 'Node.js', 'Express', 'Flutter',
  'Dart', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQL', 'NoSQL', 'REST',
  'GraphQL', 'Prometheus', 'Grafana', 'ELK', 'Nginx', 'DNS', 'DHCP', 'SSH',
  'VPC', 'EC2', 'S3', 'IAM', 'RDS', 'EKS', 'ECS', 'Lambda', 'API Gateway',
  'CloudFormation', 'CloudWatch', 'ArgoCD', 'Git', 'Scrum', 'Agile', 'SaaS',
  'RAG', 'LLM', 'Networking', 'Security', 'Microservices', 'Serverless',
];

export function matchJobDescription(cvText: string, jobText: string): JobMatchResult {
  const normalizedJob = jobText.trim();
  if (!normalizedJob) {
    return { matched: [], missing: [], totalTerms: 0 };
  }

  const matched: string[] = [];
  const missing: string[] = [];
  const seen = new Set<string>();

  // First check known Cloud / DevOps / Engineering vocabulary
  for (const term of KNOWN_TECH_TERMS) {
    const pattern = new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(term)}(?![A-Za-z0-9])`, 'i');
    if (pattern.test(normalizedJob)) {
      const lower = term.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      if (pattern.test(cvText)) {
        matched.push(term);
      } else {
        missing.push(term);
      }
    }
  }

  // Extract additional prominent capitalized/technical tokens from the JD
  const tokens = normalizedJob.match(/\b[A-Za-z][A-Za-z0-9+#./-]{2,}\b/g) || [];
  const freq = new Map<string, { display: string; count: number }>();

  for (const tok of tokens) {
    const clean = tok.replace(/[.,;:]+$/g, '');
    const lower = clean.toLowerCase();
    if (clean.length < 3 || STOP_WORDS.has(lower) || seen.has(lower)) continue;
    const isLikelyTech = /^[A-Z0-9]{2,}$/.test(clean) || /[+#./-]/.test(clean);
    if (!isLikelyTech) continue;
    const prev = freq.get(lower);
    if (prev) {
      prev.count += 1;
    } else {
      freq.set(lower, { display: clean, count: 1 });
    }
  }

  for (const [lower, info] of freq.entries()) {
    if (seen.has(lower)) continue;
    seen.add(lower);
    const pattern = new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(info.display)}(?![A-Za-z0-9])`, 'i');
    if (pattern.test(cvText)) {
      matched.push(info.display);
    } else {
      missing.push(info.display);
    }
  }

  return {
    matched,
    missing,
    totalTerms: matched.length + missing.length,
  };
}

export function buildExportFileBaseName(data: CVData, language: CVSettings['language']): string {
  const safeName = (data.contact.fullName || 'CV')
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join('_')
    .replace(/[^A-Za-z0-9_-]/g, '');
  const suffix = language === 'fr' ? 'FR' : 'EN';
  return `${safeName}_CV_Cloud_DevOps_${suffix}`;
}
