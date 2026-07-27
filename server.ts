import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser with 20MB limit for Base64 PDF/image uploads
  app.use(express.json({ limit: '20mb' }));

  // Initialize Gemini AI client safely on server
  const getAi = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is missing from environment variables.');
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // 1. Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // 2. Parse Resume (from uploaded PDF/DOCX/Text file or pasted text)
  app.post('/api/parse-resume', async (req, res) => {
    try {
      const { fileData, mimeType, rawText } = req.body;
      const ai = getAi();

      const parts: any[] = [];

      if (fileData && mimeType) {
        parts.push({
          inlineData: {
            data: fileData, // base64 string
            mimeType: mimeType,
          },
        });
        parts.push({
          text: 'Parse this resume document completely into structured JSON. Extract all work experience, education, skills, contact info, summary, projects, and certifications.',
        });
      } else if (rawText) {
        parts.push({
          text: `Parse this resume text into structured JSON:\n\n${rawText}`,
        });
      } else {
        return res.status(400).json({ error: 'Please provide either rawText or fileData/mimeType.' });
      }

      const prompt = `You are an expert ATS (Applicant Tracking System) parser and resume architect.
Extract all details from the provided resume input and output a strict structured JSON matching this schema.
Ensure all experience bullets are clean, concise action statements. Group skills into logical categories (e.g. Core Languages, Frameworks, Cloud & DevOps, Soft Skills).`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: { parts: [...parts, { text: prompt }] },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              contact: {
                type: Type.OBJECT,
                properties: {
                  fullName: { type: Type.STRING },
                  jobTitle: { type: Type.STRING },
                  email: { type: Type.STRING },
                  phone: { type: Type.STRING },
                  location: { type: Type.STRING },
                  linkedin: { type: Type.STRING },
                  github: { type: Type.STRING },
                  website: { type: Type.STRING },
                },
                required: ['fullName', 'jobTitle', 'email'],
              },
              summary: { type: Type.STRING },
              experience: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    company: { type: Type.STRING },
                    position: { type: Type.STRING },
                    location: { type: Type.STRING },
                    startDate: { type: Type.STRING },
                    endDate: { type: Type.STRING },
                    current: { type: Type.BOOLEAN },
                    bullets: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: ['company', 'position', 'bullets'],
                },
              },
              education: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    institution: { type: Type.STRING },
                    degree: { type: Type.STRING },
                    fieldOfStudy: { type: Type.STRING },
                    location: { type: Type.STRING },
                    startDate: { type: Type.STRING },
                    endDate: { type: Type.STRING },
                    gpa: { type: Type.STRING },
                    highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['institution', 'degree'],
                },
              },
              skills: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    category: { type: Type.STRING },
                    skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['category', 'skills'],
                },
              },
              projects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    role: { type: Type.STRING },
                    link: { type: Type.STRING },
                    techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
                    description: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['name', 'description'],
                },
              },
              certifications: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    issuer: { type: Type.STRING },
                    date: { type: Type.STRING },
                    link: { type: Type.STRING },
                  },
                  required: ['name'],
                },
              },
            },
            required: ['contact', 'summary', 'experience', 'education', 'skills'],
          },
        },
      });

      const parsedData = JSON.parse(response.text || '{}');

      // Ensure IDs on arrays
      if (parsedData.experience) {
        parsedData.experience = parsedData.experience.map((exp: any, idx: number) => ({
          ...exp,
          id: exp.id || `exp-${idx}-${Date.now()}`,
          current: exp.current ?? (exp.endDate?.toLowerCase().includes('present') || false),
        }));
      }
      if (parsedData.education) {
        parsedData.education = parsedData.education.map((edu: any, idx: number) => ({
          ...edu,
          id: edu.id || `edu-${idx}-${Date.now()}`,
        }));
      }
      if (parsedData.skills) {
        parsedData.skills = parsedData.skills.map((sk: any, idx: number) => ({
          ...sk,
          id: sk.id || `sk-${idx}-${Date.now()}`,
        }));
      }
      if (parsedData.projects) {
        parsedData.projects = parsedData.projects.map((p: any, idx: number) => ({
          ...p,
          id: p.id || `proj-${idx}-${Date.now()}`,
        }));
      }
      if (parsedData.certifications) {
        parsedData.certifications = parsedData.certifications.map((c: any, idx: number) => ({
          ...c,
          id: c.id || `cert-${idx}-${Date.now()}`,
        }));
      }

      res.json({ success: true, data: parsedData });
    } catch (err: any) {
      console.error('Error parsing resume:', err);
      res.status(500).json({ error: err.message || 'Failed to parse resume.' });
    }
  });

  // 3. Analyze ATS Compatibility & Job Description Keywords
  app.post('/api/analyze-ats', async (req, res) => {
    try {
      const { resume, jobDescription } = req.body;
      if (!resume || !jobDescription) {
        return res.status(400).json({ error: 'Missing resume data or job description.' });
      }

      const ai = getAi();

      const prompt = `You are a top-tier recruiter and ATS optimization algorithm.
Analyze the following candidate's resume against the target Job Description.

Target Job Description:
"""
${jobDescription}
"""

Candidate Resume JSON:
"""
${JSON.stringify(resume, null, 2)}
"""

Perform a thorough analysis:
1. Determine an exact ATS Keyword Match Score (0 to 100%).
2. List key technical skills, soft skills, tools, and domain keywords from the JD, marking whether they are found or missing in the resume.
3. Identify top missing high-impact keywords that should be added.
4. Rate 1-page formatting score (0-100%) and formatting recommendations (e.g. action verbs, contact info, standard headings).
5. Provide 2-4 tailored bullet point rewrite suggestions where adding a missing keyword naturally boosts impact.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              matchScore: { type: Type.INTEGER },
              formattingScore: { type: Type.INTEGER },
              summaryAnalysis: { type: Type.STRING },
              missingHighImpactKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              keywordMatches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    keyword: { type: Type.STRING },
                    found: { type: Type.BOOLEAN },
                    category: { type: Type.STRING }, // 'hard' | 'soft' | 'tool' | 'domain'
                    importance: { type: Type.STRING }, // 'high' | 'medium' | 'low'
                  },
                  required: ['keyword', 'found', 'category', 'importance'],
                },
              },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    type: { type: Type.STRING }, // 'warning' | 'tip' | 'success'
                  },
                  required: ['title', 'description', 'type'],
                },
              },
              tailoredBulletSuggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    section: { type: Type.STRING },
                    original: { type: Type.STRING },
                    suggested: { type: Type.STRING },
                    addedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['section', 'original', 'suggested', 'addedKeywords'],
                },
              },
            },
            required: [
              'matchScore',
              'formattingScore',
              'summaryAnalysis',
              'missingHighImpactKeywords',
              'keywordMatches',
              'recommendations',
              'tailoredBulletSuggestions',
            ],
          },
        },
      });

      const analysis = JSON.parse(response.text || '{}');
      res.json({ success: true, analysis });
    } catch (err: any) {
      console.error('Error analyzing ATS:', err);
      res.status(500).json({ error: err.message || 'Failed to analyze ATS compatibility.' });
    }
  });

  // 4. Optimize specific bullet or section
  app.post('/api/optimize-bullet', async (req, res) => {
    try {
      const { bullet, jobDescription, goal } = req.body;
      const ai = getAi();

      const prompt = `Goal: ${goal || 'keywords'}
Original Resume Bullet: "${bullet}"
Job Description context: "${jobDescription || 'N/A'}"

Provide 3 high-impact, 1-line action-driven alternative versions of this resume bullet point:
1. Version 1: Focus on strong action verbs & quantifiable metrics (e.g. percentages, dollars, scale).
2. Version 2: Seamlessly incorporates key technical terms and industry keywords.
3. Version 3: Punchy, concise, single-line ultra-dense high impact format.

Keep each suggestion truthful and realistic to the original bullet content.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              variations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    text: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ['label', 'text', 'explanation'],
                },
              },
            },
            required: ['variations'],
          },
        },
      });

      const result = JSON.parse(response.text || '{}');
      res.json({ success: true, variations: result.variations || [] });
    } catch (err: any) {
      console.error('Error optimizing bullet:', err);
      res.status(500).json({ error: err.message || 'Failed to optimize bullet.' });
    }
  });

  // 5. Auto-optimize entire resume with missing keywords
  app.post('/api/auto-optimize-resume', async (req, res) => {
    try {
      const { resume, jobDescription, missingKeywords } = req.body;
      const ai = getAi();

      const prompt = `You are a professional resume writer specializing in ATS optimization.
Take this candidate's resume and job description. Intelligently update the summary and work experience bullets to include these missing keywords: ${JSON.stringify(
        missingKeywords || []
      )} where relevant, and add missing technical skills into the skills categories.

Keep the resume concise so it fits onto a single 1-page document! Do not invent fake companies or fake degrees. Maintain truthful metrics.

Current Resume:
${JSON.stringify(resume, null, 2)}

Target Job Description:
${jobDescription || ''}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              experience: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    company: { type: Type.STRING },
                    position: { type: Type.STRING },
                    location: { type: Type.STRING },
                    startDate: { type: Type.STRING },
                    endDate: { type: Type.STRING },
                    current: { type: Type.BOOLEAN },
                    bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['company', 'position', 'bullets'],
                },
              },
              skills: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    category: { type: Type.STRING },
                    skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['category', 'skills'],
                },
              },
            },
            required: ['summary', 'experience', 'skills'],
          },
        },
      });

      const updated = JSON.parse(response.text || '{}');

      // Merge back into resume
      const optimizedResume = {
        ...resume,
        summary: updated.summary || resume.summary,
        experience: (updated.experience || resume.experience).map((e: any, idx: number) => ({
          ...e,
          id: e.id || resume.experience[idx]?.id || `exp-${idx}`,
        })),
        skills: (updated.skills || resume.skills).map((s: any, idx: number) => ({
          ...s,
          id: s.id || resume.skills[idx]?.id || `sk-${idx}`,
        })),
      };

      res.json({ success: true, optimizedResume });
    } catch (err: any) {
      console.error('Error auto-optimizing resume:', err);
      res.status(500).json({ error: err.message || 'Failed to auto-optimize resume.' });
    }
  });

  // 6. Target Role One-Click Transformation
  app.post('/api/transform-for-role', async (req, res) => {
    try {
      const { resume, targetRole, seniorityLevel, industryFocus, customNotes } = req.body;
      if (!targetRole || typeof targetRole !== 'string' || !targetRole.trim()) {
        return res.status(400).json({ error: 'Please specify a target role or job title.' });
      }

      const ai = getAi();

      const prompt = `You are an elite executive resume architect and recruiter specializing in ATS alignment.
The user wants to transform and optimize their entire resume specifically for the target job role: "${targetRole.trim()}".
Target Seniority Level: ${seniorityLevel || 'Matching experience level'}.
Industry Focus: ${industryFocus || 'General Industry Benchmark'}.
Additional User Notes: ${customNotes || 'None'}.

Candidate's Current Resume JSON:
${JSON.stringify(resume || {}, null, 2)}

Strict Guidelines:
1. If the current candidate contact name is empty, assign a clean placeholder full name or keep existing contact details.
2. If the resume has little to no content (clean slate), generate a full, realistic, highly impactful 1-page resume for "${targetRole.trim()}".
3. If the resume already has work history, keep the existing company names and realistic employment dates, but transform and elevate position titles, summary, work experience bullets, skills, and projects to align 100% with "${targetRole.trim()}".
4. Headline & Summary: Write a punchy 3-line professional summary highlighting relevant accomplishments, key technologies/methodologies, and business outcomes for "${targetRole.trim()}".
5. Work Experience Bullets: Make every bullet action-oriented with strong active verbs, quantifiable metrics (% impact, scale, team size, revenue/cost savings), and key industry keywords for "${targetRole.trim()}".
6. Technical & Core Skills: Group into 3-4 logical, modern categories containing top tools, frameworks, and methodologies required for "${targetRole.trim()}".
7. Keep content dense, professional, and fitting tightly on a single 1-page document structure.
8. Provide a list of 3-4 concise "keyChanges" bullet strings highlighting what was transformed.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transformedResume: {
                type: Type.OBJECT,
                properties: {
                  contact: {
                    type: Type.OBJECT,
                    properties: {
                      fullName: { type: Type.STRING },
                      jobTitle: { type: Type.STRING },
                      email: { type: Type.STRING },
                      phone: { type: Type.STRING },
                      location: { type: Type.STRING },
                      linkedin: { type: Type.STRING },
                      github: { type: Type.STRING },
                      website: { type: Type.STRING },
                    },
                    required: ['fullName', 'jobTitle'],
                  },
                  summary: { type: Type.STRING },
                  experience: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        company: { type: Type.STRING },
                        position: { type: Type.STRING },
                        location: { type: Type.STRING },
                        startDate: { type: Type.STRING },
                        endDate: { type: Type.STRING },
                        current: { type: Type.BOOLEAN },
                        bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                      required: ['company', 'position', 'bullets'],
                    },
                  },
                  education: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        institution: { type: Type.STRING },
                        degree: { type: Type.STRING },
                        fieldOfStudy: { type: Type.STRING },
                        location: { type: Type.STRING },
                        startDate: { type: Type.STRING },
                        endDate: { type: Type.STRING },
                        gpa: { type: Type.STRING },
                        highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                      required: ['institution', 'degree'],
                    },
                  },
                  skills: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        category: { type: Type.STRING },
                        skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                      required: ['category', 'skills'],
                    },
                  },
                  projects: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        name: { type: Type.STRING },
                        role: { type: Type.STRING },
                        link: { type: Type.STRING },
                        techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
                        description: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                      required: ['name', 'description'],
                    },
                  },
                  certifications: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        name: { type: Type.STRING },
                        issuer: { type: Type.STRING },
                        date: { type: Type.STRING },
                        link: { type: Type.STRING },
                      },
                      required: ['name'],
                    },
                  },
                },
                required: ['contact', 'summary', 'experience', 'education', 'skills'],
              },
              keyChanges: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['transformedResume', 'keyChanges'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      const transformed = parsed.transformedResume;
      const keyChanges = parsed.keyChanges || [];

      if (transformed.experience) {
        transformed.experience = transformed.experience.map((e: any, idx: number) => ({
          ...e,
          id: e.id || `exp-role-${idx}-${Date.now()}`,
          current: e.current ?? (e.endDate?.toLowerCase().includes('present') || false),
        }));
      }
      if (transformed.education) {
        transformed.education = transformed.education.map((e: any, idx: number) => ({
          ...e,
          id: e.id || `edu-role-${idx}-${Date.now()}`,
        }));
      }
      if (transformed.skills) {
        transformed.skills = transformed.skills.map((s: any, idx: number) => ({
          ...s,
          id: s.id || `sk-role-${idx}-${Date.now()}`,
        }));
      }
      if (transformed.projects) {
        transformed.projects = transformed.projects.map((p: any, idx: number) => ({
          ...p,
          id: p.id || `proj-role-${idx}-${Date.now()}`,
        }));
      }
      if (transformed.certifications) {
        transformed.certifications = transformed.certifications.map((c: any, idx: number) => ({
          ...c,
          id: c.id || `cert-role-${idx}-${Date.now()}`,
        }));
      }

      const finalResume = {
        ...resume,
        ...transformed,
        contact: {
          ...resume.contact,
          ...transformed.contact,
        },
        sectionOrder: resume.sectionOrder || ['summary', 'experience', 'skills', 'projects', 'education', 'certifications'],
        sectionConfigs: resume.sectionConfigs || {
          summary: { id: 'summary', title: 'Professional Summary', enabled: true },
          experience: { id: 'experience', title: 'Work Experience', enabled: true },
          skills: { id: 'skills', title: 'Technical Skills', enabled: true },
          projects: { id: 'projects', title: 'Key Projects', enabled: true },
          education: { id: 'education', title: 'Education', enabled: true },
          certifications: { id: 'certifications', title: 'Certifications', enabled: true },
          custom: { id: 'custom', title: 'Additional Achievements', enabled: false },
        },
      };

      res.json({ success: true, transformedResume: finalResume, keyChanges });
    } catch (err: any) {
      console.error('Error transforming resume for target role:', err);
      res.status(500).json({ error: err.message || 'Failed to transform resume for target role.' });
    }
  });

  // 7. Voice Command Resume Modifier
  app.post('/api/voice-command-resume', async (req, res) => {
    try {
      const { voiceCommand, audioBase64, mimeType, resume } = req.body;
      if (!voiceCommand && !audioBase64) {
        return res.status(400).json({ error: 'Please provide a voice command or audio input.' });
      }

      const ai = getAi();

      let contents: any[] = [];
      const promptText = `You are an expert AI resume editor. The user gave a spoken voice command to modify their resume.

Current Resume JSON:
${JSON.stringify(resume || {}, null, 2)}

User Voice Request: ${voiceCommand ? `"${voiceCommand}"` : 'Analyze the attached audio clip for instructions.'}

Strict Instructions:
1. Interpret the user's intent from their voice command (e.g. "Add Python, Kubernetes, and Terraform to my skills", "Change my current job title to Senior Engineering Manager", "Add a job at Stripe from 2022 to present", "Update my location to San Francisco, CA", "Rewrite my summary to emphasize AI leadership").
2. Update the resume JSON to apply the requested edits precisely.
3. Preserve existing resume content unless the voice command explicitly asks to replace, delete, or update specific items.
4. Return the full updated resume JSON in 'updatedResume', and provide a brief 1-2 sentence human description of the edits made in 'explanation'.`;

      if (audioBase64 && mimeType) {
        contents = [
          {
            inlineData: {
              data: audioBase64,
              mimeType: mimeType || 'audio/webm',
            },
          },
          promptText,
        ];
      } else {
        contents = [promptText];
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              explanation: { type: Type.STRING },
              updatedResume: {
                type: Type.OBJECT,
                properties: {
                  contact: {
                    type: Type.OBJECT,
                    properties: {
                      fullName: { type: Type.STRING },
                      jobTitle: { type: Type.STRING },
                      email: { type: Type.STRING },
                      phone: { type: Type.STRING },
                      location: { type: Type.STRING },
                      linkedin: { type: Type.STRING },
                      github: { type: Type.STRING },
                      website: { type: Type.STRING },
                    },
                  },
                  summary: { type: Type.STRING },
                  experience: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        company: { type: Type.STRING },
                        position: { type: Type.STRING },
                        location: { type: Type.STRING },
                        startDate: { type: Type.STRING },
                        endDate: { type: Type.STRING },
                        current: { type: Type.BOOLEAN },
                        bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                    },
                  },
                  education: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        institution: { type: Type.STRING },
                        degree: { type: Type.STRING },
                        fieldOfStudy: { type: Type.STRING },
                        location: { type: Type.STRING },
                        startDate: { type: Type.STRING },
                        endDate: { type: Type.STRING },
                        gpa: { type: Type.STRING },
                        highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                    },
                  },
                  skills: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        category: { type: Type.STRING },
                        skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                    },
                  },
                  projects: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        name: { type: Type.STRING },
                        role: { type: Type.STRING },
                        link: { type: Type.STRING },
                        techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
                        description: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                    },
                  },
                  certifications: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        name: { type: Type.STRING },
                        issuer: { type: Type.STRING },
                        date: { type: Type.STRING },
                        link: { type: Type.STRING },
                      },
                    },
                  },
                },
                required: ['contact'],
              },
            },
            required: ['updatedResume', 'explanation'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      const explanation = parsed.explanation || 'Voice command applied successfully.';
      const updated = parsed.updatedResume || {};

      // Ensure proper structure and fallback default fields
      const finalResume = {
        ...resume,
        ...updated,
        contact: {
          fullName: '',
          jobTitle: '',
          email: '',
          phone: '',
          location: '',
          linkedin: '',
          github: '',
          website: '',
          ...(resume?.contact || {}),
          ...(updated?.contact || {}),
        },
        summary: updated.summary ?? resume.summary ?? '',
        experience: (updated.experience || resume.experience || []).map((e: any, idx: number) => ({
          ...e,
          id: e.id || (resume.experience && resume.experience[idx]?.id) || `exp-v-${idx}-${Date.now()}`,
          company: e.company ?? '',
          position: e.position ?? '',
          bullets: e.bullets || [],
        })),
        education: (updated.education || resume.education || []).map((e: any, idx: number) => ({
          ...e,
          id: e.id || (resume.education && resume.education[idx]?.id) || `edu-v-${idx}-${Date.now()}`,
          institution: e.institution ?? '',
          degree: e.degree ?? '',
        })),
        skills: (updated.skills || resume.skills || []).map((s: any, idx: number) => ({
          ...s,
          id: s.id || (resume.skills && resume.skills[idx]?.id) || `sk-v-${idx}-${Date.now()}`,
          category: s.category ?? '',
          skills: s.skills || [],
        })),
        projects: (updated.projects || resume.projects || []).map((p: any, idx: number) => ({
          ...p,
          id: p.id || (resume.projects && resume.projects[idx]?.id) || `proj-v-${idx}-${Date.now()}`,
          name: p.name ?? '',
          description: p.description || [],
        })),
        certifications: (updated.certifications || resume.certifications || []).map((c: any, idx: number) => ({
          ...c,
          id: c.id || (resume.certifications && resume.certifications[idx]?.id) || `cert-v-${idx}-${Date.now()}`,
          name: c.name ?? '',
        })),
        sectionOrder: resume.sectionOrder || ['summary', 'experience', 'skills', 'projects', 'education', 'certifications'],
        sectionConfigs: resume.sectionConfigs || {
          summary: { id: 'summary', title: 'Professional Summary', enabled: true },
          experience: { id: 'experience', title: 'Work Experience', enabled: true },
          skills: { id: 'skills', title: 'Technical Skills', enabled: true },
          projects: { id: 'projects', title: 'Key Projects', enabled: true },
          education: { id: 'education', title: 'Education', enabled: true },
          certifications: { id: 'certifications', title: 'Certifications', enabled: true },
          custom: { id: 'custom', title: 'Additional Achievements', enabled: false },
        },
      };

      res.json({ success: true, updatedResume: finalResume, explanation });
    } catch (err: any) {
      console.error('Error processing voice command:', err);
      res.status(500).json({ error: err.message || 'Failed to process voice command.' });
    }
  });

  // 8. AI Resume Flaw Diagnostic & Auto-Fixer
  app.post('/api/analyze-and-fix-flaws', async (req, res) => {
    try {
      const { resume } = req.body;
      if (!resume) {
        return res.status(400).json({ error: 'Resume data is required.' });
      }

      const ai = getAi();

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          `You are an elite executive hiring consultant and expert resume reviewer. Analyze the following candidate resume for critical flaws, weak phrasing, lack of quantified business metrics (e.g., %, $, time saved), passive language, missing contact info, vague summaries, or unorganized skills.

Candidate Resume JSON:
${JSON.stringify(resume, null, 2)}

Your Tasks:
1. Identify 3 to 7 specific flaws or weaknesses reducing their chances of getting hired.
2. Calculate a Current Resume Quality Score (0-100) and an Improved Projected Score (0-100).
3. Generate a fully upgraded and fixed version of the resume JSON ('fixedResume') that fixes every detected flaw:
   - Upgrade bullet points with strong XYZ-format action verbs (e.g., "Achieved X as measured by Y by doing Z").
   - Inject realistic metrics and business impact where missing.
   - Make the professional summary high-impact and compelling.
   - Ensure skill categories are clean, modern, and searchable.
4. For each flaw identified, provide the title, category ('critical', 'warning', or 'optimization'), affected section, description, original snippet, and suggested fix snippet.`,
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              currentScore: { type: Type.INTEGER },
              projectedScore: { type: Type.INTEGER },
              overallAssessment: { type: Type.STRING },
              flaws: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    category: { type: Type.STRING }, // 'critical' | 'warning' | 'optimization'
                    section: { type: Type.STRING },
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    originalSnippet: { type: Type.STRING },
                    suggestedFix: { type: Type.STRING },
                  },
                  required: ['id', 'category', 'section', 'title', 'description', 'originalSnippet', 'suggestedFix'],
                },
              },
              fixedResume: {
                type: Type.OBJECT,
                properties: {
                  contact: {
                    type: Type.OBJECT,
                    properties: {
                      fullName: { type: Type.STRING },
                      jobTitle: { type: Type.STRING },
                      email: { type: Type.STRING },
                      phone: { type: Type.STRING },
                      location: { type: Type.STRING },
                      linkedin: { type: Type.STRING },
                      github: { type: Type.STRING },
                      website: { type: Type.STRING },
                    },
                  },
                  summary: { type: Type.STRING },
                  experience: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        company: { type: Type.STRING },
                        position: { type: Type.STRING },
                        location: { type: Type.STRING },
                        startDate: { type: Type.STRING },
                        endDate: { type: Type.STRING },
                        current: { type: Type.BOOLEAN },
                        bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                    },
                  },
                  education: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        institution: { type: Type.STRING },
                        degree: { type: Type.STRING },
                        fieldOfStudy: { type: Type.STRING },
                        location: { type: Type.STRING },
                        startDate: { type: Type.STRING },
                        endDate: { type: Type.STRING },
                        gpa: { type: Type.STRING },
                        highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                    },
                  },
                  skills: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        category: { type: Type.STRING },
                        skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                    },
                  },
                  projects: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        name: { type: Type.STRING },
                        role: { type: Type.STRING },
                        link: { type: Type.STRING },
                        techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
                        description: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                    },
                  },
                  certifications: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        name: { type: Type.STRING },
                        issuer: { type: Type.STRING },
                        date: { type: Type.STRING },
                        link: { type: Type.STRING },
                      },
                    },
                  },
                },
                required: ['contact', 'summary', 'experience', 'skills'],
              },
            },
            required: ['currentScore', 'projectedScore', 'overallAssessment', 'flaws', 'fixedResume'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      const fixed = parsed.fixedResume || {};

      const finalFixedResume = {
        ...resume,
        ...fixed,
        contact: {
          fullName: '',
          jobTitle: '',
          email: '',
          phone: '',
          location: '',
          linkedin: '',
          github: '',
          website: '',
          ...(resume?.contact || {}),
          ...(fixed?.contact || {}),
        },
        summary: fixed.summary ?? resume.summary ?? '',
        experience: (fixed.experience || resume.experience || []).map((e: any, idx: number) => ({
          ...e,
          id: e.id || (resume.experience && resume.experience[idx]?.id) || `exp-fix-${idx}-${Date.now()}`,
          company: e.company ?? '',
          position: e.position ?? '',
          bullets: e.bullets || [],
        })),
        education: (fixed.education || resume.education || []).map((e: any, idx: number) => ({
          ...e,
          id: e.id || (resume.education && resume.education[idx]?.id) || `edu-fix-${idx}-${Date.now()}`,
          institution: e.institution ?? '',
          degree: e.degree ?? '',
        })),
        skills: (fixed.skills || resume.skills || []).map((s: any, idx: number) => ({
          ...s,
          id: s.id || (resume.skills && resume.skills[idx]?.id) || `sk-fix-${idx}-${Date.now()}`,
          category: s.category ?? '',
          skills: s.skills || [],
        })),
        projects: (fixed.projects || resume.projects || []).map((p: any, idx: number) => ({
          ...p,
          id: p.id || (resume.projects && resume.projects[idx]?.id) || `proj-fix-${idx}-${Date.now()}`,
          name: p.name ?? '',
          description: p.description || [],
        })),
        certifications: (fixed.certifications || resume.certifications || []).map((c: any, idx: number) => ({
          ...c,
          id: c.id || (resume.certifications && resume.certifications[idx]?.id) || `cert-fix-${idx}-${Date.now()}`,
          name: c.name ?? '',
        })),
        sectionOrder: resume.sectionOrder || ['summary', 'experience', 'skills', 'projects', 'education', 'certifications'],
        sectionConfigs: resume.sectionConfigs || {
          summary: { id: 'summary', title: 'Professional Summary', enabled: true },
          experience: { id: 'experience', title: 'Work Experience', enabled: true },
          skills: { id: 'skills', title: 'Technical Skills', enabled: true },
          projects: { id: 'projects', title: 'Key Projects', enabled: true },
          education: { id: 'education', title: 'Education', enabled: true },
          certifications: { id: 'certifications', title: 'Certifications', enabled: true },
          custom: { id: 'custom', title: 'Additional Achievements', enabled: false },
        },
      };

      res.json({
        success: true,
        currentScore: parsed.currentScore || 68,
        projectedScore: parsed.projectedScore || 94,
        overallAssessment: parsed.overallAssessment || 'Found several opportunities to strengthen impact, metrics, and phrasing.',
        flaws: parsed.flaws || [],
        fixedResume: finalFixedResume,
      });
    } catch (err: any) {
      console.error('Error analyzing and fixing resume flaws:', err);
      res.status(500).json({ error: err.message || 'Failed to analyze resume flaws.' });
    }
  });

  // 9. Smart Trim (Condenses wordy phrases to fit 1-page budget without losing core metrics)
  app.post('/api/smart-trim', async (req, res) => {
    try {
      const { resume } = req.body;
      if (!resume) {
        return res.status(400).json({ error: 'Resume data is required.' });
      }

      const ai = getAi();

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          `You are an expert resume editor specializing in 1-page document budgeting and word trim optimization.
Analyze the following candidate resume JSON and condense wordy, repetitive, or overly long sentences across the professional summary, work experience bullets, and project descriptions.

Goal: Trim approximately 10-20% of word length while preserving 100% of all metrics, numbers, technical skills, and key business outcomes.

Resume JSON:
${JSON.stringify(resume, null, 2)}

Instructions:
1. Make bullet points punchy and dense.
2. Shorten the summary to a tight 2-3 line statement.
3. Remove redundant filler words (e.g. "responsible for", "assisted with", "in order to").
4. Return the condensed JSON in 'trimmedResume' and estimate 'linesSaved' (number from 1 to 5).`,
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              linesSaved: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
              trimmedResume: {
                type: Type.OBJECT,
                properties: {
                  summary: { type: Type.STRING },
                  experience: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        company: { type: Type.STRING },
                        position: { type: Type.STRING },
                        bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                    },
                  },
                  projects: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        name: { type: Type.STRING },
                        description: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                    },
                  },
                },
              },
            },
            required: ['linesSaved', 'explanation', 'trimmedResume'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      const trimmed = parsed.trimmedResume || {};

      const finalTrimmed = {
        ...resume,
        summary: trimmed.summary ?? resume.summary,
        experience: resume.experience.map((exp: any, idx: number) => {
          const match = trimmed.experience?.[idx];
          return {
            ...exp,
            bullets: match?.bullets || exp.bullets,
          };
        }),
        projects: resume.projects.map((proj: any, idx: number) => {
          const match = trimmed.projects?.[idx];
          return {
            ...proj,
            description: match?.description || proj.description,
          };
        }),
      };

      res.json({
        success: true,
        linesSaved: parsed.linesSaved || 2,
        explanation: parsed.explanation || 'Trimmed wordy phrases while preserving all key metrics.',
        trimmedResume: finalTrimmed,
      });
    } catch (err: any) {
      console.error('Error smart trimming resume:', err);
      res.status(500).json({ error: err.message || 'Failed to smart trim resume.' });
    }
  });

  // 10. Granular Inline AI Bullet Rewrite (Verb Booster, Quantifier Injector, STAR Format)
  app.post('/api/action-rewrite', async (req, res) => {
    try {
      const { bullet, mode, contextRole } = req.body;
      if (!bullet) {
        return res.status(400).json({ error: 'Bullet point text is required.' });
      }

      const ai = getAi();

      let modeInstructions = '';
      if (mode === 'verb_booster') {
        modeInstructions = `Replace weak or passive verbs (e.g., "worked on", "helped", "handled") with powerful, high-executive action verbs (e.g., "orchestrated", "engineered", "championed", "overhauled").`;
      } else if (mode === 'quantifier') {
        modeInstructions = `Inject realistic, high-impact business metrics (% reduction in latency, $ revenue/cost savings, user scale, team size) into the bullet point while keeping it authentic.`;
      } else if (mode === 'star') {
        modeInstructions = `Rewrite the bullet point into a strict, highly compelling STAR (Situation, Task, Action, Result) format sentence: "Achieved [Result] as measured by [Metric] by executing [Action]."`
      } else {
        modeInstructions = `Optimize the bullet point for maximum recruiter engagement, clarity, and ATS readability.`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          `You are an expert executive resume writer. Rewrite the following resume bullet point.
Original Bullet: "${bullet}"
Context Role: "${contextRole || 'Professional'}"
Instruction: ${modeInstructions}

Provide the rewritten version along with a 1-sentence explanation of why it is stronger.`,
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              rewritten: { type: Type.STRING },
              explanation: { type: Type.STRING },
              addedMetrics: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvedVerbs: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['rewritten', 'explanation'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({
        success: true,
        original: bullet,
        rewritten: parsed.rewritten || bullet,
        explanation: parsed.explanation || 'Enhanced bullet point for maximum impact.',
        addedMetrics: parsed.addedMetrics || [],
        improvedVerbs: parsed.improvedVerbs || [],
      });
    } catch (err: any) {
      console.error('Error rewriting bullet point:', err);
      res.status(500).json({ error: err.message || 'Failed to rewrite bullet point.' });
    }
  });

  // 11. Full Job Description (JD) Deep-Match Engine
  app.post('/api/parse-jd-deep-match', async (req, res) => {
    try {
      const { jobDescription, resume } = req.body;
      if (!jobDescription) {
        return res.status(400).json({ error: 'Job description text is required.' });
      }

      const ai = getAi();

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          `You are an enterprise ATS Deep-Match Parser and Sourcing Recruiter Intelligence Engine.
Analyze this raw Job Description and compare it against the Candidate Resume JSON.

Target Job Description:
"""
${jobDescription}
"""

Candidate Resume JSON:
"""
${JSON.stringify(resume, null, 2)}
"""

Tasks:
1. Extract Job Title, Company, Required Seniority, and Core Mission.
2. Extract required Hard Skills, Soft Skills, Tools & Technologies, and Key Metric expectations from the JD.
3. Compare against the candidate resume and calculate a Keyword Match Score (0-100%).
4. List missing hard skills, missing tools, and missing soft skills.
5. Extract Recruiter Boolean Search Queries: Construct 2-3 realistic Boolean query strings likely executed by a sourcing recruiter (e.g. '("Software Engineer" OR "Developer") AND ("React" OR "Vue") AND "TypeScript"'). Test if the candidate's resume matches each query or flag exact synonym/acronym mismatches (e.g. resume has 'Amazon Web Services' but missing exact acronym 'AWS').
6. Detect Hard Gate / Knockout Requirements: Extract mandatory qualification criteria from the JD (e.g., clearance, years of experience, mandatory degree, or required certifications). Verify if these exact phrases exist in the candidate's resume layer.
7. Provide a 1-click 'keywordInjectionPlan': structured skill suggestions to automatically insert into resume skills and experience.`,
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              jobTitle: { type: Type.STRING },
              companyName: { type: Type.STRING },
              seniority: { type: Type.STRING },
              matchScore: { type: Type.INTEGER },
              summary: { type: Type.STRING },
              hardSkillsFound: { type: Type.ARRAY, items: { type: Type.STRING } },
              hardSkillsMissing: { type: Type.ARRAY, items: { type: Type.STRING } },
              toolsFound: { type: Type.ARRAY, items: { type: Type.STRING } },
              toolsMissing: { type: Type.ARRAY, items: { type: Type.STRING } },
              softSkillsMissing: { type: Type.ARRAY, items: { type: Type.STRING } },
              booleanSearchQueries: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    query: { type: Type.STRING },
                    purpose: { type: Type.STRING },
                    matchedInResume: { type: Type.BOOLEAN },
                    mismatchDetails: { type: Type.STRING },
                  },
                  required: ['query', 'purpose', 'matchedInResume'],
                },
              },
              knockoutRequirements: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    requirement: { type: Type.STRING },
                    category: { type: Type.STRING }, // 'experience' | 'clearance' | 'education' | 'certification'
                    status: { type: Type.STRING }, // 'satisfied' | 'missing' | 'partial'
                    detail: { type: Type.STRING },
                  },
                  required: ['requirement', 'category', 'status', 'detail'],
                },
              },
              keywordInjectionPlan: {
                type: Type.OBJECT,
                properties: {
                  newSkillCategory: { type: Type.STRING },
                  skillsToInject: { type: Type.ARRAY, items: { type: Type.STRING } },
                  suggestedSummaryAddition: { type: Type.STRING },
                },
              },
            },
            required: [
              'jobTitle',
              'matchScore',
              'summary',
              'hardSkillsFound',
              'hardSkillsMissing',
              'toolsFound',
              'toolsMissing',
            ],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({
        success: true,
        matchResult: parsed,
      });
    } catch (err: any) {
      console.error('Error deep matching JD:', err);
      res.status(500).json({ error: err.message || 'Failed to analyze job description deep match.' });
    }
  });

  // 12. Metric Interrogator (Quantification Engine)
  app.post('/api/metric-interrogator', async (req, res) => {
    try {
      const { bullet, answers, contextRole } = req.body;
      if (!bullet) {
        return res.status(400).json({ error: 'Bullet text is required.' });
      }

      const ai = getAi();

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          `You are an elite executive resume writer and quantitative bullet architect.
Original Weak or Unquantified Bullet: "${bullet}"
Candidate Role Context: "${contextRole || 'Professional'}"
User Answers to Metric Interrogation:
- Scale / Affected Users or Systems: ${answers?.scale || 'Not provided'}
- Impact / % Latency or Cost Savings / Revenue Growth: ${answers?.impact || 'Not provided'}
- Team or Dataset Size / Scope: ${answers?.teamSize || 'Not provided'}
- Additional Context: ${answers?.additionalContext || 'Not provided'}

Task:
Synthesize the original bullet and user answers into 2 punchy, metric-dense, STAR-formatted (Situation, Task, Action, Result) bullet points.
Ensure every bullet uses high-impact active verbs, clear metrics, and concise executive phrasing.`,
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              synthesizedBullet: { type: Type.STRING },
              alternativeBullet: { type: Type.STRING },
              explanation: { type: Type.STRING },
              metricsInjected: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['synthesizedBullet', 'alternativeBullet', 'explanation'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({
        success: true,
        synthesizedBullet: parsed.synthesizedBullet || bullet,
        alternativeBullet: parsed.alternativeBullet || bullet,
        explanation: parsed.explanation || 'Quantified bullet with concrete metrics.',
        metricsInjected: parsed.metricsInjected || [],
      });
    } catch (err: any) {
      console.error('Error in metric interrogator:', err);
      res.status(500).json({ error: err.message || 'Failed to process metric interrogation.' });
    }
  });

  // 13. Application Kit Generator (Tailored Resume, Matching ATS Cover Letter & Cold Outreach Message)
  app.post('/api/generate-application-kit', async (req, res) => {
    try {
      const { resume, jobDescription, companyName, hiringManagerName } = req.body;
      if (!resume) {
        return res.status(400).json({ error: 'Resume data is required.' });
      }

      const ai = getAi();

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          `You are a high-converting Career Placement Coach and Executive Recruiter.
Generate a complete, high-converting Application Kit for this candidate applying for a specific position.

Candidate Resume JSON:
${JSON.stringify(resume, null, 2)}

Target Job Description:
"""
${jobDescription || 'Targeting general position matching candidate background.'}
"""

Target Company: ${companyName || 'Target Company'}
Hiring Manager Name: ${hiringManagerName || 'Hiring Manager'}

Tasks:
1. Generate an ATS-Tailored Cover Letter:
   - Match the candidate's tone, title, and key achievements.
   - Include date, recipient name, company name, target job title, opening hook, 2-3 body paragraphs emphasizing top metrics/technologies from the resume that match the job description, and a CTA closing.
2. Generate a LinkedIn / Cold Outreach Connection Message:
   - Concise (<300 characters for LinkedIn connection note limit).
   - High impact, mentions target company/role, 1 standout metric, and polite request to chat.
   - Include a follow-up email note template.`,
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              coverLetter: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  recipientName: { type: Type.STRING },
                  companyName: { type: Type.STRING },
                  jobTitle: { type: Type.STRING },
                  opening: { type: Type.STRING },
                  bodyParagraphs: { type: Type.ARRAY, items: { type: Type.STRING } },
                  closing: { type: Type.STRING },
                },
                required: ['date', 'recipientName', 'companyName', 'jobTitle', 'opening', 'bodyParagraphs', 'closing'],
              },
              linkedInOutreach: {
                type: Type.OBJECT,
                properties: {
                  message: { type: Type.STRING },
                  characterCount: { type: Type.INTEGER },
                  followUpNote: { type: Type.STRING },
                },
                required: ['message', 'characterCount', 'followUpNote'],
              },
            },
            required: ['coverLetter', 'linkedInOutreach'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({
        success: true,
        kit: parsed,
      });
    } catch (err: any) {
      console.error('Error generating application kit:', err);
      res.status(500).json({ error: err.message || 'Failed to generate application kit.' });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
