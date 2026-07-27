import { ResumeData, StylingConfig } from '../types';

export const DEFAULT_STYLING: StylingConfig = {
  theme: 'executive',
  fontFamily: 'serif',
  accentColor: '#3B82F6', // Artistic Flair Blue
  fontSize: 'sm',
  spacingDensity: 'compact',
  pageFormat: 'a4',
  showIcons: true,
  showDividers: true,
  headerLayout: 'centered',
};

export const EMPTY_RESUME: ResumeData = {
  contact: {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    website: '',
  },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  customSections: [],
  sectionOrder: ['summary', 'experience', 'skills', 'projects', 'education', 'certifications'],
  sectionConfigs: {
    summary: { id: 'summary', title: 'Professional Summary', enabled: true },
    experience: { id: 'experience', title: 'Work Experience', enabled: true },
    skills: { id: 'skills', title: 'Technical Skills', enabled: true },
    projects: { id: 'projects', title: 'Key Projects', enabled: true },
    education: { id: 'education', title: 'Education', enabled: true },
    certifications: { id: 'certifications', title: 'Certifications', enabled: true },
    custom: { id: 'custom', title: 'Additional Achievements', enabled: false },
  },
};

export const SAMPLE_SOFTWARE_ENGINEER: ResumeData = {
  contact: {
    fullName: 'Alex Morgan',
    jobTitle: 'Senior Full Stack Engineer',
    email: 'alex.morgan@email.com',
    phone: '(555) 234-5678',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/alexmorgan-dev',
    github: 'github.com/alexmorgan',
    website: 'alexmorgan.dev',
  },
  summary:
    'Results-driven Senior Full Stack Engineer with 6+ years of experience designing and scaling distributed web applications, cloud infrastructure, and real-time microservices. Proven track record of boosting platform throughput by 45% and leading cross-functional teams to deliver enterprise SaaS products.',
  experience: [
    {
      id: 'exp-1',
      company: 'Apex Cloud Systems',
      position: 'Senior Software Engineer',
      location: 'San Francisco, CA',
      startDate: '2022 - Present',
      endDate: 'Present',
      current: true,
      bullets: [
        'Architected high-throughput REST & GraphQL APIs in Node.js and TypeScript, handling 12M+ daily requests with 99.99% uptime.',
        'Spearheaded migration of legacy monolithic backend to Docker & Kubernetes on GCP, reducing infra costs by $180K annually.',
        'Mentored a team of 6 junior and mid-level engineers, enforcing CI/CD pipelines, automated testing, and strict code review standards.',
        'Optimized PostgreSQL query performance and Redis caching strategy, lowering p99 API latency from 450ms to 65ms.',
      ],
    },
    {
      id: 'exp-2',
      company: 'Veloce SaaS Labs',
      position: 'Full Stack Engineer',
      location: 'Austin, TX',
      startDate: '2019 - 2022',
      endDate: '2022',
      current: false,
      bullets: [
        'Built interactive React & Tailwind dashboard with real-time WebSocket telemetry used by 85,000+ active enterprise users.',
        'Engineered automated billing and subscription integration using Stripe API, increasing checkout conversion rates by 18%.',
        'Implemented end-to-end unit and integration testing suite with Jest and Cypress, achieving 92% code coverage.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      institution: 'University of California, Berkeley',
      degree: 'Bachelor of Science',
      fieldOfStudy: 'Computer Science',
      location: 'Berkeley, CA',
      startDate: '2015',
      endDate: '2019',
      gpa: '3.8/4.0',
      highlights: ['Dean’s Honors List', 'President of Computer Science Society'],
    },
  ],
  skills: [
    {
      id: 'sk-1',
      category: 'Languages & Core',
      skills: ['TypeScript', 'JavaScript (ES6+)', 'Python', 'Go', 'SQL', 'HTML5/CSS3'],
    },
    {
      id: 'sk-2',
      category: 'Frameworks & Libraries',
      skills: ['React.js', 'Next.js', 'Node.js', 'Express', 'Tailwind CSS', 'Redux Toolkit'],
    },
    {
      id: 'sk-3',
      category: 'DevOps & Cloud',
      skills: ['Docker', 'Kubernetes', 'GCP / AWS', 'PostgreSQL', 'Redis', 'CI/CD (GitHub Actions)'],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'OmniStream Analytics',
      role: 'Creator & Maintainer',
      link: 'github.com/alexmorgan/omnistream',
      techStack: ['React', 'TypeScript', 'Node.js', 'WebSockets', 'Tailwind'],
      description: [
        'Open-source dashboard monitoring server health metrics with real-time data streaming; over 1.2k GitHub stars.',
      ],
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Certified Solutions Architect – Associate',
      issuer: 'Amazon Web Services',
      date: '2023',
    },
  ],
  customSections: [],
  sectionOrder: ['summary', 'experience', 'skills', 'projects', 'education', 'certifications'],
  sectionConfigs: {
    summary: { id: 'summary', title: 'Professional Summary', enabled: true },
    experience: { id: 'experience', title: 'Work Experience', enabled: true },
    skills: { id: 'skills', title: 'Technical Skills', enabled: true },
    projects: { id: 'projects', title: 'Key Projects', enabled: true },
    education: { id: 'education', title: 'Education', enabled: true },
    certifications: { id: 'certifications', title: 'Certifications', enabled: true },
    custom: { id: 'custom', title: 'Additional Achievements', enabled: false },
  },
};

export const SAMPLE_PRODUCT_MANAGER: ResumeData = {
  contact: {
    fullName: 'Sarah Jenkins',
    jobTitle: 'Senior Product Manager',
    email: 'sarah.jenkins@email.com',
    phone: '(555) 890-1234',
    location: 'New York, NY',
    linkedin: 'linkedin.com/in/sarahjenkins-pm',
    github: '',
    website: 'sarahjenkins.co',
  },
  summary:
    'Strategic Product Manager with 7+ years leading B2B SaaS product roadmaps from ideation to launch. Adept at customer discovery, data analytics, agile execution, and cross-functional leadership driving 35%+ ARR growth.',
  experience: [
    {
      id: 'exp-1',
      company: 'ScaleWorks Inc.',
      position: 'Senior Product Manager',
      location: 'New York, NY',
      startDate: '2021',
      endDate: 'Present',
      current: true,
      bullets: [
        'Owned core onboarding funnel product roadmap, improving user retention by 28% and driving $4.2M net-new ARR.',
        'Led team of 12 engineers and designers through 2-week agile sprints, prioritizing customer feedback and feature backlog.',
        'Ran multivariate A/B experiments using Amplitude and Mixpanel, identifying conversion bottlenecks.',
      ],
    },
    {
      id: 'exp-2',
      company: 'Innovate Digital',
      position: 'Product Manager',
      location: 'Boston, MA',
      startDate: '2018',
      endDate: '2021',
      current: false,
      bullets: [
        'Launched mobile app feature suite adoption from 0 to 250,000 MAUs within first 6 months of rollout.',
        'Conduct 50+ user interviews annually to refine product requirements documents (PRDs) and wireframe key workflows.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      institution: 'Columbia Business School',
      degree: 'MBA',
      fieldOfStudy: 'Product & Technology Management',
      location: 'New York, NY',
      startDate: '2016',
      endDate: '2018',
    },
  ],
  skills: [
    {
      id: 'sk-1',
      category: 'Product & Strategy',
      skills: ['Product Roadmap', 'Agile / Scrum', 'User Research', 'A/B Testing', 'PRD Authoring', 'OKRs'],
    },
    {
      id: 'sk-2',
      category: 'Analytics & Tools',
      skills: ['SQL', 'Mixpanel', 'Amplitude', 'Jira', 'Figma', 'Google Analytics'],
    },
  ],
  projects: [],
  certifications: [
    {
      id: 'cert-1',
      name: 'Certified Scrum Product Owner (CSPO)',
      issuer: 'Scrum Alliance',
      date: '2020',
    },
  ],
  customSections: [],
  sectionOrder: ['summary', 'experience', 'skills', 'education', 'certifications'],
  sectionConfigs: {
    summary: { id: 'summary', title: 'Executive Summary', enabled: true },
    experience: { id: 'experience', title: 'Professional Experience', enabled: true },
    skills: { id: 'skills', title: 'Core Competencies', enabled: true },
    projects: { id: 'projects', title: 'Key Projects', enabled: false },
    education: { id: 'education', title: 'Education', enabled: true },
    certifications: { id: 'certifications', title: 'Certifications', enabled: true },
    custom: { id: 'custom', title: 'Honors', enabled: false },
  },
};

export const SAMPLE_JOB_DESCRIPTION = `Senior Full Stack Engineer - AI & Cloud Platform

Role Overview:
We are looking for a Senior Full Stack Engineer to build scalable cloud SaaS products. You will design high-performance microservices, optimize database queries, and craft responsive user interfaces.

Key Responsibilities:
- Develop enterprise web apps using React, TypeScript, Node.js, and PostgreSQL.
- Architect cloud infrastructure on GCP or AWS using Docker and Kubernetes containers.
- Write clean, unit-tested code with CI/CD automation via GitHub Actions.
- Optimize REST / GraphQL API endpoints for sub-100ms response times and high availability.
- Collaborate with product managers and UX designers in an Agile / Scrum environment.
- Integrate AI features using LLMs (Gemini API / OpenAI) and vector databases.

Requirements:
- 5+ years of software engineering experience with Node.js, TypeScript, and React.
- Strong proficiency with PostgreSQL, Redis caching, microservices architecture, and Docker.
- Experience with AWS/GCP cloud services, Kubernetes, GraphQL, and automated CI/CD.
- Proven track record of metric-driven performance tuning and system scalability.
- Passion for clean code, unit testing (Jest/Cypress), and mentoring team members.`;
