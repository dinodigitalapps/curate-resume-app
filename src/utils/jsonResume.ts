import { ResumeData, SkillCategory, ExperienceItem, EducationItem, ProjectItem, CertificationItem } from '../types';

export interface JsonResumeSchema {
  $schema?: string;
  basics?: {
    name?: string;
    label?: string;
    email?: string;
    phone?: string;
    url?: string;
    summary?: string;
    location?: {
      city?: string;
      region?: string;
      countryCode?: string;
    };
    profiles?: Array<{
      network?: string;
      username?: string;
      url?: string;
    }>;
  };
  work?: Array<{
    name?: string;
    position?: string;
    url?: string;
    startDate?: string;
    endDate?: string;
    summary?: string;
    highlights?: string[];
  }>;
  education?: Array<{
    institution?: string;
    area?: string;
    studyType?: string;
    startDate?: string;
    endDate?: string;
    score?: string;
    courses?: string[];
  }>;
  skills?: Array<{
    name?: string;
    level?: string;
    keywords?: string[];
  }>;
  projects?: Array<{
    name?: string;
    description?: string;
    highlights?: string[];
    keywords?: string[];
    url?: string;
  }>;
  certificates?: Array<{
    name?: string;
    date?: string;
    issuer?: string;
    url?: string;
  }>;
}

export function exportToJsonResume(resume: ResumeData): JsonResumeSchema {
  const { contact } = resume;

  const profiles: Array<{ network: string; url: string }> = [];
  if (contact.linkedin) profiles.push({ network: 'LinkedIn', url: contact.linkedin });
  if (contact.github) profiles.push({ network: 'GitHub', url: contact.github });

  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: contact.fullName,
      label: contact.jobTitle,
      email: contact.email,
      phone: contact.phone,
      url: contact.website,
      summary: resume.summary,
      location: {
        city: contact.location,
      },
      profiles,
    },
    work: resume.experience.map((exp) => ({
      name: exp.company,
      position: exp.position,
      startDate: exp.startDate,
      endDate: exp.endDate,
      highlights: exp.bullets,
    })),
    education: resume.education.map((edu) => ({
      institution: edu.institution,
      studyType: edu.degree,
      area: edu.fieldOfStudy,
      startDate: edu.startDate,
      endDate: edu.endDate,
      score: edu.gpa,
    })),
    skills: resume.skills.map((s) => ({
      name: s.category,
      keywords: s.skills,
    })),
    projects: resume.projects.map((p) => ({
      name: p.name,
      url: p.link,
      highlights: p.description,
      keywords: p.techStack,
    })),
    certificates: resume.certifications.map((c) => ({
      name: c.name,
      issuer: c.issuer,
      date: c.date,
      url: c.link,
    })),
  };
}

export function importFromJsonResume(jsonObj: any, defaultResume: ResumeData): ResumeData {
  const basics = jsonObj.basics || {};
  const work = jsonObj.work || jsonObj.experience || [];
  const education = jsonObj.education || [];
  const skills = jsonObj.skills || [];
  const projects = jsonObj.projects || [];
  const certificates = jsonObj.certificates || jsonObj.certifications || [];

  const contact = {
    fullName: basics.name || defaultResume.contact.fullName,
    jobTitle: basics.label || defaultResume.contact.jobTitle,
    email: basics.email || defaultResume.contact.email,
    phone: basics.phone || defaultResume.contact.phone,
    location: typeof basics.location === 'object' ? (basics.location.city || basics.location.address || '') : (basics.location || ''),
    linkedin: basics.profiles?.find((p: any) => p.network?.toLowerCase().includes('linkedin'))?.url || defaultResume.contact.linkedin,
    github: basics.profiles?.find((p: any) => p.network?.toLowerCase().includes('github'))?.url || defaultResume.contact.github,
    website: basics.url || defaultResume.contact.website,
  };

  const formattedExp: ExperienceItem[] = work.map((w: any, idx: number) => ({
    id: `exp-import-${idx}-${Date.now()}`,
    company: w.name || w.company || '',
    position: w.position || w.role || '',
    location: w.location || '',
    startDate: w.startDate || '',
    endDate: w.endDate || 'Present',
    current: !w.endDate || w.endDate.toLowerCase().includes('present'),
    bullets: Array.isArray(w.highlights) ? w.highlights : (w.summary ? [w.summary] : []),
  }));

  const formattedEdu: EducationItem[] = education.map((e: any, idx: number) => ({
    id: `edu-import-${idx}-${Date.now()}`,
    institution: e.institution || '',
    degree: e.studyType || e.degree || '',
    fieldOfStudy: e.area || e.fieldOfStudy || '',
    location: e.location || '',
    startDate: e.startDate || '',
    endDate: e.endDate || '',
    gpa: e.score || e.gpa || '',
  }));

  const formattedSkills: SkillCategory[] = skills.map((s: any, idx: number) => ({
    id: `sk-import-${idx}-${Date.now()}`,
    category: s.name || s.category || 'Skills',
    skills: Array.isArray(s.keywords) ? s.keywords : (Array.isArray(s.skills) ? s.skills : []),
  }));

  const formattedProjects: ProjectItem[] = projects.map((p: any, idx: number) => ({
    id: `proj-import-${idx}-${Date.now()}`,
    name: p.name || '',
    role: p.role || '',
    link: p.url || p.link || '',
    techStack: p.keywords || p.techStack || [],
    description: Array.isArray(p.highlights) ? p.highlights : (p.description ? [p.description] : []),
  }));

  const formattedCerts: CertificationItem[] = certificates.map((c: any, idx: number) => ({
    id: `cert-import-${idx}-${Date.now()}`,
    name: c.name || '',
    issuer: c.issuer || '',
    date: c.date || '',
    link: c.url || c.link || '',
  }));

  return {
    ...defaultResume,
    contact,
    summary: basics.summary || defaultResume.summary,
    experience: formattedExp.length ? formattedExp : defaultResume.experience,
    education: formattedEdu.length ? formattedEdu : defaultResume.education,
    skills: formattedSkills.length ? formattedSkills : defaultResume.skills,
    projects: formattedProjects.length ? formattedProjects : defaultResume.projects,
    certifications: formattedCerts.length ? formattedCerts : defaultResume.certifications,
  };
}
