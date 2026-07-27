import { ReadabilityAnalysisResult } from './utils/readability';

export interface ContactInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa?: string;
  highlights?: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role?: string;
  link?: string;
  techStack?: string[];
  description: string[];
}

export interface SkillCategory {
  id: string;
  category: string;
  skills: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  link?: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  content: string[];
}

export type SectionType = 
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'custom';

export interface SectionConfig {
  id: SectionType;
  title: string;
  enabled: boolean;
}

export interface StylingConfig {
  theme: 'modern' | 'executive' | 'minimal' | 'creative' | 'compact' | 'slate';
  fontFamily: 'sans' | 'serif' | 'mono' | 'display' | 'jakarta';
  accentColor: string; // hex or tailwind name
  fontSize: 'xs' | 'sm' | 'md' | 'lg'; // 9pt, 10pt, 11pt, 12pt
  spacingDensity: 'compact' | 'normal' | 'relaxed';
  pageFormat: 'a4' | 'letter';
  showIcons: boolean;
  showDividers: boolean;
  headerLayout: 'centered' | 'left' | 'two-column';
}

export interface ResumeData {
  contact: ContactInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillCategory[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  customSections: CustomSectionItem[];
  sectionOrder: SectionType[];
  sectionConfigs: Record<SectionType, SectionConfig>;
}

export interface ResumeVariant {
  id: string;
  name: string; // e.g., "Master Base Resume", "Stripe - Senior Fullstack", "Meta - Tech Lead"
  targetRole: string;
  targetCompany?: string;
  jobDescription?: string;
  atsScore?: number;
  createdAt: string;
  updatedAt: string;
  resume: ResumeData;
  styling?: StylingConfig;
}

export interface CoverLetterData {
  date: string;
  recipientName: string;
  companyName: string;
  jobTitle: string;
  opening: string;
  bodyParagraphs: string[];
  closing: string;
}

export interface LinkedInOutreachData {
  message: string;
  characterCount: number;
  followUpNote: string;
}

export interface ApplicationKitData {
  coverLetter: CoverLetterData;
  linkedInOutreach: LinkedInOutreachData;
}

export interface PrivacyConfig {
  enablePiiRedaction: boolean;
  autoLockMinutes: number; // 0 for disabled, e.g. 15 for 15 mins
  encryptedStorageEnabled: boolean;
}

export interface EncryptedProfileExport {
  version: string;
  algorithm: 'AES-256-GCM';
  pbkdf2Iterations: number;
  salt: string; // base64
  iv: string; // base64
  ciphertext: string; // base64
  createdAt: string;
}

export interface RedactionResult {
  sanitizedText: string;
  redactionsCount: number;
  redactedFields: string[];
}


export interface KeywordMatch {
  keyword: string;
  found: boolean;
  category: 'hard' | 'soft' | 'tool' | 'domain';
  importance: 'high' | 'medium' | 'low';
}

export interface ATSAnalysisResult {
  matchScore: number; // 0 - 100
  keywordMatches: KeywordMatch[];
  missingHighImpactKeywords: string[];
  formattingScore: number; // 0 - 100
  recommendations: {
    title: string;
    description: string;
    type: 'warning' | 'tip' | 'success';
  }[];
  summaryAnalysis: string;
  tailoredBulletSuggestions: {
    section: string;
    original: string;
    suggested: string;
    addedKeywords: string[];
  }[];
  readability?: ReadabilityAnalysisResult;
}
