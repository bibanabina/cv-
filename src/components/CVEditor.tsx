import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { CVData, CVLanguage, SECTION_LABELS } from '../types/cv';

interface CVEditorProps {
  data: CVData;
  language: CVLanguage;
  onChange: (next: CVData) => void;
}

type SectionKey =
  | 'contact'
  | 'summary'
  | 'education'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'languages';

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const inputCls =
  'w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15 transition-colors';
const labelCls = 'block text-[11px] font-medium text-slate-600 mb-1';

export const CVEditor: React.FC<CVEditorProps> = ({ data, language, onChange }) => {
  const labels = SECTION_LABELS[language];
  const [openSection, setOpenSection] = useState<SectionKey | null>('contact');

  const toggle = (key: SectionKey) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  const sectionItems: { key: SectionKey; order: string; title: string }[] = [
    { key: 'contact', order: '1', title: language === 'fr' ? 'Coordonnées' : 'Contact Information' },
    { key: 'summary', order: '2', title: labels.summary },
    { key: 'education', order: '3', title: labels.education },
    { key: 'experience', order: '4', title: labels.experience },
    { key: 'projects', order: '5', title: labels.projects },
    { key: 'skills', order: '6', title: labels.skills },
    { key: 'languages', order: '7', title: labels.languages },
  ];

  return (
    <div className="divide-y divide-slate-200">
      {sectionItems.map((sec) => {
        const isOpen = openSection === sec.key;
        return (
          <div key={sec.key}>
            <button
              type="button"
              onClick={() => toggle(sec.key)}
              className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="text-[11px] font-mono tabular-nums text-slate-400 w-4 shrink-0">
                  {sec.order}.
                </span>
                <span className="text-[12px] font-semibold tracking-tight text-slate-900 truncate">
                  {sec.title}
                </span>
              </span>
              {isOpen ? (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {isOpen && (
              <div className="px-4 pb-4 pt-1 space-y-3 bg-slate-50/50">
                {sec.key === 'contact' && (
                  <>
                    <div>
                      <label className={labelCls}>Full Name</label>
                      <input
                        className={inputCls}
                        value={data.contact.fullName}
                        onChange={(e) =>
                          onChange({ ...data, contact: { ...data.contact, fullName: e.target.value } })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Target Role Headline</label>
                      <input
                        className={inputCls}
                        value={data.contact.headline}
                        onChange={(e) =>
                          onChange({ ...data, contact: { ...data.contact, headline: e.target.value } })
                        }
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className={labelCls}>Location</label>
                        <input
                          className={inputCls}
                          value={data.contact.location}
                          onChange={(e) =>
                            onChange({ ...data, contact: { ...data.contact, location: e.target.value } })
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Phone</label>
                        <input
                          className={inputCls}
                          value={data.contact.phone}
                          onChange={(e) =>
                            onChange({ ...data, contact: { ...data.contact, phone: e.target.value } })
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Email</label>
                      <input
                        type="email"
                        className={inputCls}
                        value={data.contact.email}
                        onChange={(e) =>
                          onChange({ ...data, contact: { ...data.contact, email: e.target.value } })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>LinkedIn URL</label>
                      <input
                        type="url"
                        className={inputCls}
                        value={data.contact.linkedin}
                        onChange={(e) =>
                          onChange({ ...data, contact: { ...data.contact, linkedin: e.target.value } })
                        }
                      />
                    </div>
                  </>
                )}

                {sec.key === 'summary' && (
                  <div className="space-y-2.5">
                    {data.summary.map((para, idx) => (
                      <div key={`sum-${idx}`} className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-medium text-slate-600">
                            Paragraph {idx + 1}
                          </label>
                          {data.summary.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                onChange({
                                  ...data,
                                  summary: data.summary.filter((_, i) => i !== idx),
                                })
                              }
                              className="text-[11px] text-slate-400 hover:text-red-600 flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remove
                            </button>
                          )}
                        </div>
                        <textarea
                          rows={4}
                          className={inputCls}
                          value={para}
                          onChange={(e) => {
                            const next = [...data.summary];
                            next[idx] = e.target.value;
                            onChange({ ...data, summary: next });
                          }}
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => onChange({ ...data, summary: [...data.summary, ''] })}
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add paragraph
                    </button>
                  </div>
                )}

                {sec.key === 'education' && (
                  <div className="space-y-4">
                    {data.education.map((edu, idx) => (
                      <div
                        key={edu.id}
                        className={`${idx > 0 ? 'pt-3 border-t border-slate-200' : ''} space-y-2`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-slate-700">
                            Entry {idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...data,
                                education: data.education.filter((e) => e.id !== edu.id),
                              })
                            }
                            className="text-[11px] text-slate-400 hover:text-red-600 flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Remove
                          </button>
                        </div>
                        <div>
                          <label className={labelCls}>Institution</label>
                          <input
                            className={inputCls}
                            value={edu.institution}
                            onChange={(e) =>
                              onChange({
                                ...data,
                                education: data.education.map((item) =>
                                  item.id === edu.id ? { ...item, institution: e.target.value } : item
                                ),
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Degree</label>
                          <input
                            className={inputCls}
                            value={edu.degree}
                            onChange={(e) =>
                              onChange({
                                ...data,
                                education: data.education.map((item) =>
                                  item.id === edu.id ? { ...item, degree: e.target.value } : item
                                ),
                              })
                            }
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className={labelCls}>Dates</label>
                            <input
                              className={inputCls}
                              value={edu.dateRange}
                              onChange={(e) =>
                                onChange({
                                  ...data,
                                  education: data.education.map((item) =>
                                    item.id === edu.id ? { ...item, dateRange: e.target.value } : item
                                  ),
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Location</label>
                            <input
                              className={inputCls}
                              value={edu.location}
                              onChange={(e) =>
                                onChange({
                                  ...data,
                                  education: data.education.map((item) =>
                                    item.id === edu.id ? { ...item, location: e.target.value } : item
                                  ),
                                })
                              }
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          education: [
                            ...data.education,
                            { id: uid('edu'), institution: '', degree: '', dateRange: '', location: '' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add education
                    </button>
                  </div>
                )}

                {sec.key === 'experience' && (
                  <div className="space-y-4">
                    {data.experience.map((exp, idx) => (
                      <div
                        key={exp.id}
                        className={`${idx > 0 ? 'pt-3 border-t border-slate-200' : ''} space-y-2`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-slate-700 truncate">
                            {exp.company || `Experience ${idx + 1}`}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...data,
                                experience: data.experience.filter((e) => e.id !== exp.id),
                              })
                            }
                            className="text-[11px] text-slate-400 hover:text-red-600 flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Remove
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className={labelCls}>Role</label>
                            <input
                              className={inputCls}
                              value={exp.role}
                              onChange={(e) =>
                                onChange({
                                  ...data,
                                  experience: data.experience.map((item) =>
                                    item.id === exp.id ? { ...item, role: e.target.value } : item
                                  ),
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Company</label>
                            <input
                              className={inputCls}
                              value={exp.company}
                              onChange={(e) =>
                                onChange({
                                  ...data,
                                  experience: data.experience.map((item) =>
                                    item.id === exp.id ? { ...item, company: e.target.value } : item
                                  ),
                                })
                              }
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className={labelCls}>Dates</label>
                            <input
                              className={inputCls}
                              value={exp.dateRange}
                              onChange={(e) =>
                                onChange({
                                  ...data,
                                  experience: data.experience.map((item) =>
                                    item.id === exp.id ? { ...item, dateRange: e.target.value } : item
                                  ),
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Location</label>
                            <input
                              className={inputCls}
                              value={exp.location}
                              onChange={(e) =>
                                onChange({
                                  ...data,
                                  experience: data.experience.map((item) =>
                                    item.id === exp.id ? { ...item, location: e.target.value } : item
                                  ),
                                })
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>Project Line (optional)</label>
                          <input
                            className={inputCls}
                            value={exp.projectLabel || ''}
                            onChange={(e) =>
                              onChange({
                                ...data,
                                experience: data.experience.map((item) =>
                                  item.id === exp.id ? { ...item, projectLabel: e.target.value } : item
                                ),
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Bullet Points (one per line)</label>
                          <textarea
                            rows={5}
                            className={inputCls}
                            value={exp.bullets.join('\n')}
                            onChange={(e) =>
                              onChange({
                                ...data,
                                experience: data.experience.map((item) =>
                                  item.id === exp.id
                                    ? { ...item, bullets: e.target.value.split('\n') }
                                    : item
                                ),
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Technologies</label>
                          <input
                            className={inputCls}
                            value={exp.technologies}
                            onChange={(e) =>
                              onChange({
                                ...data,
                                experience: data.experience.map((item) =>
                                  item.id === exp.id ? { ...item, technologies: e.target.value } : item
                                ),
                              })
                            }
                          />
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          experience: [
                            ...data.experience,
                            {
                              id: uid('exp'),
                              role: '',
                              company: '',
                              dateRange: '',
                              location: '',
                              bullets: [''],
                              technologies: '',
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add experience
                    </button>
                  </div>
                )}

                {sec.key === 'projects' && (
                  <div className="space-y-4">
                    {data.projects.map((proj, idx) => (
                      <div
                        key={proj.id}
                        className={`${idx > 0 ? 'pt-3 border-t border-slate-200' : ''} space-y-2`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-slate-700 truncate">
                            {proj.name || `Project ${idx + 1}`}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...data,
                                projects: data.projects.filter((p) => p.id !== proj.id),
                              })
                            }
                            className="text-[11px] text-slate-400 hover:text-red-600 flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Remove
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className={labelCls}>Project Name</label>
                            <input
                              className={inputCls}
                              value={proj.name}
                              onChange={(e) =>
                                onChange({
                                  ...data,
                                  projects: data.projects.map((item) =>
                                    item.id === proj.id ? { ...item, name: e.target.value } : item
                                  ),
                                })
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Dates</label>
                            <input
                              className={inputCls}
                              value={proj.dateRange}
                              onChange={(e) =>
                                onChange({
                                  ...data,
                                  projects: data.projects.map((item) =>
                                    item.id === proj.id ? { ...item, dateRange: e.target.value } : item
                                  ),
                                })
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>Subtitle (optional)</label>
                          <input
                            className={inputCls}
                            value={proj.subtitle}
                            onChange={(e) =>
                              onChange({
                                ...data,
                                projects: data.projects.map((item) =>
                                  item.id === proj.id ? { ...item, subtitle: e.target.value } : item
                                ),
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Bullet Points (one per line)</label>
                          <textarea
                            rows={4}
                            className={inputCls}
                            value={proj.bullets.join('\n')}
                            onChange={(e) =>
                              onChange({
                                ...data,
                                projects: data.projects.map((item) =>
                                  item.id === proj.id
                                    ? { ...item, bullets: e.target.value.split('\n') }
                                    : item
                                ),
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Technologies</label>
                          <input
                            className={inputCls}
                            value={proj.technologies}
                            onChange={(e) =>
                              onChange({
                                ...data,
                                projects: data.projects.map((item) =>
                                  item.id === proj.id ? { ...item, technologies: e.target.value } : item
                                ),
                              })
                            }
                          />
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          projects: [
                            ...data.projects,
                            {
                              id: uid('proj'),
                              name: '',
                              subtitle: '',
                              dateRange: '',
                              bullets: [''],
                              technologies: '',
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add project
                    </button>
                  </div>
                )}

                {sec.key === 'skills' && (
                  <div className="space-y-3">
                    {data.skills.map((skill) => (
                      <div key={skill.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            className={`${inputCls} font-semibold`}
                            value={skill.category}
                            placeholder="Category"
                            onChange={(e) =>
                              onChange({
                                ...data,
                                skills: data.skills.map((item) =>
                                  item.id === skill.id ? { ...item, category: e.target.value } : item
                                ),
                              })
                            }
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...data,
                                skills: data.skills.filter((s) => s.id !== skill.id),
                              })
                            }
                            aria-label="Remove category"
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          className={inputCls}
                          value={skill.items}
                          placeholder="Comma-separated skills"
                          onChange={(e) =>
                            onChange({
                              ...data,
                              skills: data.skills.map((item) =>
                                item.id === skill.id ? { ...item, items: e.target.value } : item
                              ),
                            })
                          }
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          skills: [...data.skills, { id: uid('sk'), category: '', items: '' }],
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add skill category
                    </button>
                  </div>
                )}

                {sec.key === 'languages' && (
                  <div className="space-y-2.5">
                    {data.languages.map((lang) => (
                      <div key={lang.id} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
                        <input
                          className={inputCls}
                          value={lang.name}
                          placeholder="Language"
                          onChange={(e) =>
                            onChange({
                              ...data,
                              languages: data.languages.map((item) =>
                                item.id === lang.id ? { ...item, name: e.target.value } : item
                              ),
                            })
                          }
                        />
                        <input
                          className={inputCls}
                          value={lang.level}
                          placeholder="Proficiency"
                          onChange={(e) =>
                            onChange({
                              ...data,
                              languages: data.languages.map((item) =>
                                item.id === lang.id ? { ...item, level: e.target.value } : item
                              ),
                            })
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...data,
                              languages: data.languages.filter((l) => l.id !== lang.id),
                            })
                          }
                          aria-label="Remove language"
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          languages: [...data.languages, { id: uid('lang'), name: '', level: '' }],
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add language
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
