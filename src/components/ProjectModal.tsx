import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { CVLanguage, CVProjectItem } from '../types/cv';

interface ProjectModalProps {
  project: CVProjectItem | null;
  language: CVLanguage;
  onClose: () => void;
}

interface ArchLayer {
  layer: string;
  items: string;
}

function getArchitectureLayers(project: CVProjectItem, language: CVLanguage): ArchLayer[] {
  const name = project.name.toLowerCase();
  if (name.includes('liveflow')) {
    return [
      {
        layer: language === 'fr' ? 'Clients Web & Mobile' : 'Client Interfaces',
        items: 'Flutter · Dart · Responsive Web & Mobile',
      },
      {
        layer: language === 'fr' ? 'Couche API & Isolation' : 'API & Multi-Tenancy',
        items: 'Python · Django REST Framework · Tenant Isolation',
      },
      {
        layer: language === 'fr' ? 'Données & Cache' : 'Data & Cache',
        items: 'PostgreSQL · Redis · 559 Backend + 40 Flutter Tests',
      },
      {
        layer: language === 'fr' ? 'Cloud & Automatisation' : 'Cloud & Automation',
        items: 'AWS · Docker · Terraform · GitHub Actions',
      },
    ];
  }
  if (name.includes('skymanage')) {
    return [
      {
        layer: language === 'fr' ? 'Frontend' : 'Frontend',
        items: 'React.js · Netlify Hosting · Firebase Authentication',
      },
      {
        layer: language === 'fr' ? 'API & Serverless' : 'API & Serverless',
        items: 'Node.js · Express.js · AWS Lambda · Amazon API Gateway',
      },
      {
        layer: language === 'fr' ? 'Stockage & Base' : 'Storage & Database',
        items: 'Amazon S3 · MongoDB Atlas',
      },
      {
        layer: 'DevOps',
        items: 'Docker · CI/CD Pipeline',
      },
    ];
  }
  if (name.includes('medinova')) {
    return [
      {
        layer: language === 'fr' ? 'Interface' : 'Frontend',
        items: 'Angular · Multi-role dashboards',
      },
      {
        layer: language === 'fr' ? 'Services Backend' : 'Backend Services',
        items: 'Spring Boot · REST API · Swagger Documentation',
      },
      {
        layer: language === 'fr' ? 'Données & Modélisation' : 'Data & Modeling',
        items: 'MySQL · XAMPP · StarUML',
      },
    ];
  }
  return [
    {
      layer: language === 'fr' ? 'API Métier' : 'Business API',
      items: 'Node.js · Express.js · RESTful APIs',
    },
    {
      layer: language === 'fr' ? 'Persistance' : 'Persistence',
      items: 'MongoDB · Product & Order Data',
    },
  ];
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, language, onClose }) => {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  const layers = getArchitectureLayers(project, language);
  const techList = project.technologies
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto workspace-scroll rounded-xl border border-slate-700 bg-[#0d1320] text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-800 bg-[#0d1320] px-6 py-4">
          <div className="min-w-0">
            <div className="text-[12px] font-mono tabular-nums text-blue-400 mb-1">
              {project.dateRange}
            </div>
            <h3
              id="project-modal-title"
              className="text-[20px] font-bold tracking-tight text-white"
            >
              {project.name}
            </h3>
            {project.subtitle && (
              <p className="text-[13.5px] text-slate-400 mt-0.5">{project.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="p-2 rounded-md border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Architecture Layer Breakdown */}
          <div>
            <h4 className="text-[12px] font-semibold text-slate-300 mb-3">
              {language === 'fr' ? 'Architecture système' : 'System Architecture'}
            </h4>
            <div className="divide-y divide-slate-800 rounded-lg border border-slate-800 bg-[#090e19]">
              {layers.map((layer, idx) => (
                <div
                  key={layer.layer}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                >
                  <span className="flex items-center gap-2.5 text-[12.5px] font-medium text-slate-200">
                    <span className="font-mono tabular-nums text-[11px] text-blue-400">
                      0{idx + 1}.
                    </span>
                    {layer.layer}
                  </span>
                  <span className="text-[12px] font-mono text-slate-400 sm:text-right">
                    {layer.items}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Exact CV Contributions */}
          <div>
            <h4 className="text-[12px] font-semibold text-slate-300 mb-3">
              {language === 'fr' ? 'Réalisations clés' : 'Key Contributions'}
            </h4>
            <ul className="space-y-2 text-[14px] leading-relaxed text-slate-300">
              {project.bullets.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="text-blue-400 mt-0.5 shrink-0" aria-hidden="true">
                    •
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Stack */}
          <div className="pt-4 border-t border-slate-800">
            <h4 className="text-[12px] font-semibold text-slate-300 mb-2">
              {language === 'fr' ? 'Technologies' : 'Technologies'}
            </h4>
            <p className="text-[13px] font-mono text-slate-400 leading-relaxed">
              {techList.join(' · ')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
