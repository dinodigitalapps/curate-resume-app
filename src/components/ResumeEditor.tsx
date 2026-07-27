import React, { useState } from 'react';
import {
  User,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderKanban,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Award,
  Wand2,
  Calculator,
  Layers
} from 'lucide-react';
import { ResumeData, ExperienceItem, EducationItem, SkillCategory, ProjectItem } from '../types';
import { AiCommandBar } from './AiCommandBar';
import { DraggableSectionList } from './DraggableSectionList';

interface ResumeEditorProps {
  resume: ResumeData;
  onUpdateResume: (data: ResumeData) => void;
  onOpenJdMatch?: () => void;
  onOpenFlawFixer?: () => void;
  onOpenRoleTransform?: () => void;
  onTriggerSmartTrim?: () => void;
  onOpenCommandPalette?: () => void;
  onTriggerInlineRewrite?: (bullet: string, onAccept: (newBullet: string) => void) => void;
  onOpenMetricInterrogator?: (bullet: string, onAccept: (newBullet: string) => void) => void;
  isTrimming?: boolean;
}

export const ResumeEditor: React.FC<ResumeEditorProps> = ({
  resume,
  onUpdateResume,
  onOpenJdMatch,
  onOpenFlawFixer,
  onOpenRoleTransform,
  onTriggerSmartTrim,
  onOpenCommandPalette,
  onTriggerInlineRewrite,
  onOpenMetricInterrogator,
  isTrimming = false,
}) => {
  const [openSection, setOpenSection] = useState<string>('contact');

  // Helper updaters
  const handleContactChange = (field: keyof typeof resume.contact, value: string) => {
    onUpdateResume({
      ...resume,
      contact: {
        ...resume.contact,
        [field]: value,
      },
    });
  };

  // Experience handlers
  const handleAddExperience = () => {
    const newExp: ExperienceItem = {
      id: `exp-${Date.now()}`,
      company: 'New Company',
      position: 'Role / Position',
      location: 'City, State',
      startDate: '2023',
      endDate: 'Present',
      current: true,
      bullets: ['Led cross-functional team initiatives resulting in 25% performance improvement.'],
    };
    onUpdateResume({
      ...resume,
      experience: [newExp, ...resume.experience],
    });
  };

  const handleUpdateExperience = (idx: number, updated: ExperienceItem) => {
    const newExp = [...resume.experience];
    newExp[idx] = updated;
    onUpdateResume({ ...resume, experience: newExp });
  };

  const handleDeleteExperience = (idx: number) => {
    const newExp = resume.experience.filter((_, i) => i !== idx);
    onUpdateResume({ ...resume, experience: newExp });
  };

  // Education handlers
  const handleAddEducation = () => {
    const newEdu: EducationItem = {
      id: `edu-${Date.now()}`,
      institution: 'University Name',
      degree: 'Bachelor of Science',
      fieldOfStudy: 'Major Name',
      location: 'City, State',
      startDate: '2019',
      endDate: '2023',
    };
    onUpdateResume({
      ...resume,
      education: [...resume.education, newEdu],
    });
  };

  // Skills handlers
  const handleAddSkillCategory = () => {
    const newCat: SkillCategory = {
      id: `sk-${Date.now()}`,
      category: 'New Category',
      skills: ['Skill 1', 'Skill 2'],
    };
    onUpdateResume({
      ...resume,
      skills: [...resume.skills, newCat],
    });
  };

  // Projects handlers
  const handleAddProject = () => {
    const newProj: ProjectItem = {
      id: `proj-${Date.now()}`,
      name: 'Project Name',
      role: 'Lead Architect',
      link: 'github.com/user/project',
      techStack: ['React', 'TypeScript'],
      description: ['Built scalable web application with modern web stack.'],
    };
    onUpdateResume({
      ...resume,
      projects: [...resume.projects, newProj],
    });
  };

  const toggleAccordion = (name: string) => {
    setOpenSection(openSection === name ? '' : name);
  };

  return (
    <div className="space-y-3.5">
      {/* High-Density AI Command Bar */}
      <AiCommandBar
        onOpenJdMatch={onOpenJdMatch || (() => {})}
        onOpenFlawFixer={onOpenFlawFixer || (() => {})}
        onOpenRoleTransform={onOpenRoleTransform || (() => {})}
        onTriggerSmartTrim={onTriggerSmartTrim || (() => {})}
        onOpenCommandPalette={onOpenCommandPalette || (() => {})}
        isTrimming={isTrimming}
      />

      {/* Drag & Drop Section Reordering & Visibility Tool */}
      <div className="bg-white rounded-xl border border-[#E5E5E1] p-4 shadow-xs">
        <DraggableSectionList
          sectionOrder={resume.sectionOrder}
          sectionConfigs={resume.sectionConfigs}
          onReorder={(newOrder) => onUpdateResume({ ...resume, sectionOrder: newOrder })}
          onToggleSection={(section) =>
            onUpdateResume({
              ...resume,
              sectionConfigs: {
                ...resume.sectionConfigs,
                [section]: {
                  ...resume.sectionConfigs[section],
                  enabled: !resume.sectionConfigs[section]?.enabled,
                },
              },
            })
          }
        />
      </div>

      {/* Contact Info Accordion */}
      <div className="bg-white rounded-xl border border-[#E5E5E1] shadow-xs overflow-hidden">
        <button
          onClick={() => toggleAccordion('contact')}
          className="w-full p-3.5 flex items-center justify-between font-bold text-[#1A1A1A] hover:bg-[#F9F9F8] transition text-xs"
        >
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" />
            <span>Contact Information & Title</span>
          </div>
          {openSection === 'contact' ? (
            <ChevronUp className="w-4 h-4 text-[#888888]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#888888]" />
          )}
        </button>

        {openSection === 'contact' && (
          <div className="p-3.5 pt-0 border-t border-[#E5E5E1] grid grid-cols-1 md:grid-cols-2 gap-2.5 mt-2">
            <div>
              <label className="text-[10px] font-bold text-[#666666] uppercase">Full Name</label>
              <input
                type="text"
                value={resume.contact.fullName ?? ''}
                onChange={(e) => handleContactChange('fullName', e.target.value)}
                className="w-full p-2 text-xs bg-[#F9F9F8] text-[#1A1A1A] border border-[#E5E5E1] rounded-lg focus:border-[#1A1A1A] focus:outline-hidden"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#666666] uppercase">Target Job Title</label>
              <input
                type="text"
                value={resume.contact.jobTitle ?? ''}
                onChange={(e) => handleContactChange('jobTitle', e.target.value)}
                className="w-full p-2 text-xs bg-[#F9F9F8] text-[#1A1A1A] border border-[#E5E5E1] rounded-lg focus:border-[#1A1A1A] focus:outline-hidden"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#666666] uppercase">Email</label>
              <input
                type="email"
                value={resume.contact.email ?? ''}
                onChange={(e) => handleContactChange('email', e.target.value)}
                className="w-full p-2 text-xs bg-[#F9F9F8] text-[#1A1A1A] border border-[#E5E5E1] rounded-lg focus:border-[#1A1A1A] focus:outline-hidden"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#666666] uppercase">Phone</label>
              <input
                type="text"
                value={resume.contact.phone ?? ''}
                onChange={(e) => handleContactChange('phone', e.target.value)}
                className="w-full p-2 text-xs bg-[#F9F9F8] text-[#1A1A1A] border border-[#E5E5E1] rounded-lg focus:border-[#1A1A1A] focus:outline-hidden"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#666666] uppercase">Location</label>
              <input
                type="text"
                value={resume.contact.location ?? ''}
                onChange={(e) => handleContactChange('location', e.target.value)}
                className="w-full p-2 text-xs bg-[#F9F9F8] text-[#1A1A1A] border border-[#E5E5E1] rounded-lg focus:border-[#1A1A1A] focus:outline-hidden"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#666666] uppercase">LinkedIn Profile</label>
              <input
                type="text"
                value={resume.contact.linkedin ?? ''}
                onChange={(e) => handleContactChange('linkedin', e.target.value)}
                className="w-full p-2 text-xs bg-[#F9F9F8] text-[#1A1A1A] border border-[#E5E5E1] rounded-lg focus:border-[#1A1A1A] focus:outline-hidden"
              />
            </div>
          </div>
        )}
      </div>

      {/* Summary Accordion */}
      <div className="bg-white rounded-xl border border-[#E5E5E1] shadow-xs overflow-hidden">
        <button
          onClick={() => toggleAccordion('summary')}
          className="w-full p-3.5 flex items-center justify-between font-bold text-[#1A1A1A] hover:bg-[#F9F9F8] transition text-xs"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Professional Summary</span>
          </div>
          {openSection === 'summary' ? (
            <ChevronUp className="w-4 h-4 text-[#888888]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#888888]" />
          )}
        </button>

        {openSection === 'summary' && (
          <div className="p-3.5 pt-0 border-t border-[#E5E5E1] mt-2 space-y-2">
            <textarea
              value={resume.summary ?? ''}
              onChange={(e) => onUpdateResume({ ...resume, summary: e.target.value })}
              rows={3}
              placeholder="Write a compelling 2-3 sentence summary highlighting your core expertise, key achievements, and value proposition..."
              className="w-full p-2.5 text-xs bg-[#F9F9F8] text-[#1A1A1A] border border-[#E5E5E1] rounded-xl focus:border-[#1A1A1A] focus:outline-hidden"
            />
          </div>
        )}
      </div>

      {/* Work Experience Accordion */}
      <div className="bg-white rounded-xl border border-[#E5E5E1] shadow-xs overflow-hidden">
        <button
          onClick={() => toggleAccordion('experience')}
          className="w-full p-3.5 flex items-center justify-between font-bold text-[#1A1A1A] hover:bg-[#F9F9F8] transition text-xs"
        >
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-blue-600" />
            <span>Work Experience ({resume.experience.length})</span>
          </div>
          {openSection === 'experience' ? (
            <ChevronUp className="w-4 h-4 text-[#888888]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#888888]" />
          )}
        </button>

        {openSection === 'experience' && (
          <div className="p-3.5 pt-0 border-t border-[#E5E5E1] space-y-3 mt-2">
            <div className="flex justify-end">
              <button
                onClick={handleAddExperience}
                className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Position</span>
              </button>
            </div>

            {resume.experience.map((exp, expIdx) => (
              <div
                key={exp.id}
                className="p-3 rounded-xl border border-[#E5E5E1] bg-[#F9F9F8] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#1A1A1A]">
                    Position #{expIdx + 1}
                  </span>
                  <button
                    onClick={() => handleDeleteExperience(expIdx)}
                    className="text-rose-500 hover:text-rose-700 p-1 rounded-md hover:bg-rose-50 transition"
                    title="Remove position"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Company Name"
                    value={exp.company ?? ''}
                    onChange={(e) =>
                      handleUpdateExperience(expIdx, { ...exp, company: e.target.value })
                    }
                    className="p-2 text-xs bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg focus:border-[#1A1A1A]"
                  />
                  <input
                    type="text"
                    placeholder="Position / Title"
                    value={exp.position ?? ''}
                    onChange={(e) =>
                      handleUpdateExperience(expIdx, { ...exp, position: e.target.value })
                    }
                    className="p-2 text-xs bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg focus:border-[#1A1A1A]"
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={exp.location ?? ''}
                    onChange={(e) =>
                      handleUpdateExperience(expIdx, { ...exp, location: e.target.value })
                    }
                    className="p-2 text-xs bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg focus:border-[#1A1A1A]"
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      placeholder="Start (2021)"
                      value={exp.startDate ?? ''}
                      onChange={(e) =>
                        handleUpdateExperience(expIdx, { ...exp, startDate: e.target.value })
                      }
                      className="p-2 text-xs bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg focus:border-[#1A1A1A]"
                    />
                    <input
                      type="text"
                      placeholder="End (Present)"
                      value={exp.endDate ?? ''}
                      onChange={(e) =>
                        handleUpdateExperience(expIdx, { ...exp, endDate: e.target.value })
                      }
                      className="p-2 text-xs bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg focus:border-[#1A1A1A]"
                    />
                  </div>
                </div>

                {/* Bullet points with 1-click AI rewrite action button */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-[#666666] uppercase">
                      Accomplishments / Bullet Points
                    </label>
                    <button
                      onClick={() => {
                        const newBullets = [...(exp.bullets || []), 'Led cross-functional team initiatives resulting in 25% performance improvement.'];
                        handleUpdateExperience(expIdx, { ...exp, bullets: newBullets });
                      }}
                      className="text-[10px] text-blue-600 font-bold hover:underline"
                    >
                      + Add Bullet
                    </button>
                  </div>

                  {(exp.bullets || []).map((bullet, bIdx) => (
                    <div key={bIdx} className="flex items-center gap-1.5">
                      <span className="text-[#888888] font-bold text-xs">•</span>
                      <input
                        type="text"
                        value={bullet ?? ''}
                        onChange={(e) => {
                          const updatedBullets = [...exp.bullets];
                          updatedBullets[bIdx] = e.target.value;
                          handleUpdateExperience(expIdx, { ...exp, bullets: updatedBullets });
                        }}
                        className="w-full p-1.5 text-xs bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg focus:border-[#1A1A1A]"
                      />

                      {/* Inline AI Rewrite Trigger */}
                      {onTriggerInlineRewrite && (
                        <button
                          onClick={() => {
                            onTriggerInlineRewrite(bullet, (newBullet) => {
                              const updatedBullets = [...exp.bullets];
                              updatedBullets[bIdx] = newBullet;
                              handleUpdateExperience(expIdx, { ...exp, bullets: updatedBullets });
                            });
                          }}
                          className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg border border-indigo-200 shrink-0 transition"
                          title="1-Click AI Bullet Rewrite (Verb Booster, STAR)"
                        >
                          <Wand2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Metric Interrogator Trigger */}
                      {onOpenMetricInterrogator && (
                        <button
                          onClick={() => {
                            onOpenMetricInterrogator(bullet, (newBullet) => {
                              const updatedBullets = [...exp.bullets];
                              updatedBullets[bIdx] = newBullet;
                              handleUpdateExperience(expIdx, { ...exp, bullets: updatedBullets });
                            });
                          }}
                          className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg border border-amber-200 shrink-0 transition"
                          title="Quantify with Metric Interrogator (Scale, Impact, Team Size)"
                        >
                          <Calculator className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        onClick={() => {
                          const updatedBullets = exp.bullets.filter((_, i) => i !== bIdx);
                          handleUpdateExperience(expIdx, { ...exp, bullets: updatedBullets });
                        }}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Technical Skills Accordion */}
      <div className="bg-white rounded-xl border border-[#E5E5E1] shadow-xs overflow-hidden">
        <button
          onClick={() => toggleAccordion('skills')}
          className="w-full p-3.5 flex items-center justify-between font-bold text-[#1A1A1A] hover:bg-[#F9F9F8] transition text-xs"
        >
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-emerald-600" />
            <span>Skills & Technologies ({resume.skills.length})</span>
          </div>
          {openSection === 'skills' ? (
            <ChevronUp className="w-4 h-4 text-[#888888]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#888888]" />
          )}
        </button>

        {openSection === 'skills' && (
          <div className="p-3.5 pt-0 border-t border-[#E5E5E1] space-y-3 mt-2">
            <div className="flex justify-end">
              <button
                onClick={handleAddSkillCategory}
                className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Category</span>
              </button>
            </div>

            {resume.skills.map((cat, catIdx) => (
              <div key={cat.id} className="p-3 rounded-xl border border-[#E5E5E1] bg-[#F9F9F8] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={cat.category}
                    onChange={(e) => {
                      const updated = [...resume.skills];
                      updated[catIdx].category = e.target.value;
                      onUpdateResume({ ...resume, skills: updated });
                    }}
                    placeholder="Category (e.g. Languages, Cloud)"
                    className="p-1.5 text-xs font-bold bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg w-full"
                  />
                  <button
                    onClick={() => {
                      const updated = resume.skills.filter((_, i) => i !== catIdx);
                      onUpdateResume({ ...resume, skills: updated });
                    }}
                    className="text-rose-500 hover:text-rose-700 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <input
                  type="text"
                  value={cat.skills.join(', ')}
                  onChange={(e) => {
                    const updated = [...resume.skills];
                    updated[catIdx].skills = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
                    onUpdateResume({ ...resume, skills: updated });
                  }}
                  placeholder="Comma-separated skills (e.g. TypeScript, React, Node.js, AWS)"
                  className="w-full p-2 text-xs bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Projects Accordion */}
      <div className="bg-white rounded-xl border border-[#E5E5E1] shadow-xs overflow-hidden">
        <button
          onClick={() => toggleAccordion('projects')}
          className="w-full p-3.5 flex items-center justify-between font-bold text-[#1A1A1A] hover:bg-[#F9F9F8] transition text-xs"
        >
          <div className="flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-purple-600" />
            <span>Projects & Portfolio ({resume.projects.length})</span>
          </div>
          {openSection === 'projects' ? (
            <ChevronUp className="w-4 h-4 text-[#888888]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#888888]" />
          )}
        </button>

        {openSection === 'projects' && (
          <div className="p-3.5 pt-0 border-t border-[#E5E5E1] space-y-3 mt-2">
            <div className="flex justify-end">
              <button
                onClick={handleAddProject}
                className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            {resume.projects.map((proj, projIdx) => (
              <div key={proj.id} className="p-3 rounded-xl border border-[#E5E5E1] bg-[#F9F9F8] space-y-2">
                <div className="flex items-center justify-between">
                  <input
                    type="text"
                    value={proj.name}
                    onChange={(e) => {
                      const updated = [...resume.projects];
                      updated[projIdx].name = e.target.value;
                      onUpdateResume({ ...resume, projects: updated });
                    }}
                    placeholder="Project Name"
                    className="p-1.5 text-xs font-bold bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg w-full"
                  />
                  <button
                    onClick={() => {
                      const updated = resume.projects.filter((_, i) => i !== projIdx);
                      onUpdateResume({ ...resume, projects: updated });
                    }}
                    className="text-rose-500 hover:text-rose-700 p-1 ml-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <input
                  type="text"
                  value={proj.link || ''}
                  onChange={(e) => {
                    const updated = [...resume.projects];
                    updated[projIdx].link = e.target.value;
                    onUpdateResume({ ...resume, projects: updated });
                  }}
                  placeholder="Project Link (github.com/org/repo)"
                  className="w-full p-2 text-xs bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg"
                />

                <textarea
                  value={proj.description.join('\n')}
                  onChange={(e) => {
                    const updated = [...resume.projects];
                    updated[projIdx].description = e.target.value.split('\n');
                    onUpdateResume({ ...resume, projects: updated });
                  }}
                  rows={2}
                  placeholder="Project details & achievements (one point per line)"
                  className="w-full p-2 text-xs bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Education Accordion */}
      <div className="bg-white rounded-xl border border-[#E5E5E1] shadow-xs overflow-hidden">
        <button
          onClick={() => toggleAccordion('education')}
          className="w-full p-3.5 flex items-center justify-between font-bold text-[#1A1A1A] hover:bg-[#F9F9F8] transition text-xs"
        >
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-amber-600" />
            <span>Education ({resume.education.length})</span>
          </div>
          {openSection === 'education' ? (
            <ChevronUp className="w-4 h-4 text-[#888888]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#888888]" />
          )}
        </button>

        {openSection === 'education' && (
          <div className="p-3.5 pt-0 border-t border-[#E5E5E1] space-y-3 mt-2">
            <div className="flex justify-end">
              <button
                onClick={handleAddEducation}
                className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Education</span>
              </button>
            </div>

            {resume.education.map((edu, eduIdx) => (
              <div key={edu.id} className="p-3 rounded-xl border border-[#E5E5E1] bg-[#F9F9F8] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#1A1A1A]">Institution #{eduIdx + 1}</span>
                  <button
                    onClick={() => {
                      const updated = resume.education.filter((_, i) => i !== eduIdx);
                      onUpdateResume({ ...resume, education: updated });
                    }}
                    className="text-rose-500 hover:text-rose-700 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => {
                      const updated = [...resume.education];
                      updated[eduIdx].degree = e.target.value;
                      onUpdateResume({ ...resume, education: updated });
                    }}
                    placeholder="Degree (e.g. B.S.)"
                    className="p-1.5 text-xs bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg"
                  />
                  <input
                    type="text"
                    value={edu.fieldOfStudy}
                    onChange={(e) => {
                      const updated = [...resume.education];
                      updated[eduIdx].fieldOfStudy = e.target.value;
                      onUpdateResume({ ...resume, education: updated });
                    }}
                    placeholder="Major / Field"
                    className="p-1.5 text-xs bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg"
                  />
                  <input
                    type="text"
                    value={edu.institution}
                    onChange={(e) => {
                      const updated = [...resume.education];
                      updated[eduIdx].institution = e.target.value;
                      onUpdateResume({ ...resume, education: updated });
                    }}
                    placeholder="University"
                    className="p-1.5 text-xs bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg"
                  />
                  <input
                    type="text"
                    value={edu.endDate}
                    onChange={(e) => {
                      const updated = [...resume.education];
                      updated[eduIdx].endDate = e.target.value;
                      onUpdateResume({ ...resume, education: updated });
                    }}
                    placeholder="Graduation Date"
                    className="p-1.5 text-xs bg-white text-[#1A1A1A] border border-[#E5E5E1] rounded-lg"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
