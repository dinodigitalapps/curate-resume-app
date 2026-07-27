import { ResumeData } from '../types';

export interface ReadabilityInsight {
  id: string;
  category: 'length' | 'verbs' | 'vocabulary' | 'scannability';
  title: string;
  description: string;
  status: 'optimal' | 'warning' | 'alert';
}

export interface ReadabilityAnalysisResult {
  scannabilityScore: number; // 0 - 100
  gradeLevel: string; // e.g., "Grade 9 (Optimal)"
  avgWordsPerBullet: number;
  totalBullets: number;
  bulletsLengthBreakdown: {
    optimal: number; // 12-20 words
    tooLong: number; // >22 words
    tooBrief: number; // <8 words
  };
  powerVerbCount: number;
  powerVerbPercentage: number;
  weakPhrasesFound: string[];
  complexWordPercentage: number;
  insights: ReadabilityInsight[];
}

const POWER_VERBS = new Set([
  'architected', 'spearheaded', 'engineered', 'drove', 'orchestrated',
  'optimized', 'automated', 'accelerated', 'revamped', 'pioneered',
  'expanded', 'mentored', 'directed', 'built', 'developed', 'implemented',
  'designed', 'scaled', 'transformed', 'streamlined', 'slashed', 'generated',
  'leveraged', 'championed', 'crafted', 'executed', 'maximized', 'negotiated',
  'modernized', 'led', 'managed', 'created', 'established', 'curated',
  'boosted', 'overhauled', 'launched', 'piloted', 'secured', 'structured',
  'integrated', 'formulated', 'headed', 'authored', 'consolidated', 'reduced'
]);

const WEAK_PHRASES = [
  'responsible for',
  'helped with',
  'worked on',
  'duties included',
  'assisted in',
  'involved in',
  'participated in',
  'handled',
  'tasked with',
  'served as',
  'part of team',
  'in charge of'
];

function countSyllables(word: string): number {
  word = word.toLowerCase().trim();
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}

export function analyzeReadability(resume: ResumeData): ReadabilityAnalysisResult {
  // Collect all bullets from experience, projects, summary, custom
  const allBullets: string[] = [];
  
  if (resume.summary.trim()) {
    allBullets.push(resume.summary.trim());
  }

  resume.experience.forEach((exp) => {
    exp.bullets.forEach((b) => {
      if (b.trim()) allBullets.push(b.trim());
    });
  });

  resume.projects.forEach((proj) => {
    proj.description.forEach((d) => {
      if (d.trim()) allBullets.push(d.trim());
    });
  });

  resume.customSections.forEach((cs) => {
    cs.content.forEach((c) => {
      if (c.trim()) allBullets.push(c.trim());
    });
  });

  const totalBullets = allBullets.length;

  if (totalBullets === 0) {
    return {
      scannabilityScore: 70,
      gradeLevel: 'Grade 9 (Standard)',
      avgWordsPerBullet: 0,
      totalBullets: 0,
      bulletsLengthBreakdown: { optimal: 0, tooLong: 0, tooBrief: 0 },
      powerVerbCount: 0,
      powerVerbPercentage: 0,
      weakPhrasesFound: [],
      complexWordPercentage: 0,
      insights: [
        {
          id: 'no-bullets',
          category: 'scannability',
          title: 'No bullets detected',
          description: 'Add work experience bullets to run detailed readability analysis.',
          status: 'warning',
        },
      ],
    };
  }

  let totalWords = 0;
  let totalSyllables = 0;
  let complexWordsCount = 0;
  let powerVerbCount = 0;
  let optimalBullets = 0;
  let tooLongBullets = 0;
  let tooBriefBullets = 0;
  const weakPhrasesFound: string[] = [];

  allBullets.forEach((bullet) => {
    const words = bullet.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    totalWords += wordCount;

    // Bullet length check
    if (wordCount >= 11 && wordCount <= 22) {
      optimalBullets++;
    } else if (wordCount > 22) {
      tooLongBullets++;
    } else if (wordCount < 8) {
      tooBriefBullets++;
    }

    // Check first word for power verb
    if (words.length > 0) {
      const firstWordClean = words[0].toLowerCase().replace(/[^a-z]/g, '');
      if (POWER_VERBS.has(firstWordClean)) {
        powerVerbCount++;
      }
    }

    // Check weak phrases
    const lowerBullet = bullet.toLowerCase();
    WEAK_PHRASES.forEach((phrase) => {
      if (lowerBullet.includes(phrase) && !weakPhrasesFound.includes(phrase)) {
        weakPhrasesFound.push(phrase);
      }
    });

    // Syllables and complexity
    words.forEach((w) => {
      const cleanWord = w.toLowerCase().replace(/[^a-z]/g, '');
      if (cleanWord.length > 0) {
        const syl = countSyllables(cleanWord);
        totalSyllables += syl;
        if (syl >= 3 && cleanWord.length > 8) {
          complexWordsCount++;
        }
      }
    });
  });

  const avgWordsPerBullet = Math.round((totalWords / totalBullets) * 10) / 10;
  const powerVerbPercentage = Math.round((powerVerbCount / totalBullets) * 100);
  const complexWordPercentage = Math.round((complexWordsCount / Math.max(1, totalWords)) * 100);

  // Flesch-Kincaid Grade Level calculation
  // FKGL = 0.39 * (totalWords / totalSentences) + 11.8 * (totalSyllables / totalWords) - 15.59
  const avgSyllablesPerWord = totalWords > 0 ? totalSyllables / totalWords : 1.5;
  const fkGrade = Math.max(1, Math.round((0.39 * avgWordsPerBullet + 11.8 * avgSyllablesPerWord - 15.59) * 10) / 10);

  let gradeLevelStr = `Grade ${Math.round(fkGrade)}`;
  if (fkGrade <= 10) {
    gradeLevelStr += ' (Optimal for Recruiters)';
  } else if (fkGrade <= 13) {
    gradeLevelStr += ' (Slightly Wordy)';
  } else {
    gradeLevelStr += ' (High Complexity)';
  }

  // Calculate composite scannability score
  let scannabilityScore = 100;

  // Deduct for non-optimal length bullets
  const nonOptimalRatio = (tooLongBullets + tooBriefBullets) / totalBullets;
  scannabilityScore -= Math.round(nonOptimalRatio * 30);

  // Deduct for lack of power verbs
  if (powerVerbPercentage < 50) {
    scannabilityScore -= Math.round((50 - powerVerbPercentage) * 0.4);
  }

  // Deduct for weak phrases
  scannabilityScore -= weakPhrasesFound.length * 5;

  // Deduct if complexity is too high
  if (complexWordPercentage > 25) {
    scannabilityScore -= 10;
  }

  scannabilityScore = Math.max(20, Math.min(100, Math.round(scannabilityScore)));

  // Generate actionable insights
  const insights: ReadabilityInsight[] = [];

  // 1. Length Insight
  if (tooLongBullets > 0) {
    insights.push({
      id: 'length-long',
      category: 'length',
      title: `${tooLongBullets} bullet${tooLongBullets > 1 ? 's are' : ' is'} over 22 words`,
      description: `Long bullets are frequently skipped by recruiters during a 6-second scan. Trim to 12–20 words per bullet.`,
      status: 'warning',
    });
  } else {
    insights.push({
      id: 'length-optimal',
      category: 'length',
      title: 'Bullet Lengths are Scannable',
      description: `Average bullet length is ${avgWordsPerBullet} words, ideal for recruiter skim-reading.`,
      status: 'optimal',
    });
  }

  // 2. Action Verbs Insight
  if (powerVerbPercentage >= 70) {
    insights.push({
      id: 'verbs-high',
      category: 'verbs',
      title: 'Strong Action Verb Impact',
      description: `${powerVerbPercentage}% of bullets start with active power verbs like "orchestrated" or "architected".`,
      status: 'optimal',
    });
  } else {
    insights.push({
      id: 'verbs-low',
      category: 'verbs',
      title: 'Boost Action Verb Power',
      description: `Only ${powerVerbPercentage}% of bullets begin with high-impact power verbs. Start every bullet with a strong action verb.`,
      status: 'warning',
    });
  }

  // 3. Weak Passive Phrases
  if (weakPhrasesFound.length > 0) {
    insights.push({
      id: 'weak-phrases',
      category: 'verbs',
      title: `Passive Lead Phrases Detected (${weakPhrasesFound.join(', ')})`,
      description: `Replace passive phrases like "${weakPhrasesFound[0]}" with direct accomplishment verbs.`,
      status: 'alert',
    });
  }

  // 4. Vocabulary Density
  if (complexWordPercentage <= 20) {
    insights.push({
      id: 'vocab-good',
      category: 'vocabulary',
      title: 'Crisp & Accessible Vocabulary',
      description: `Vocabulary is professional without bloated technical jargon. Reading level matches ${gradeLevelStr}.`,
      status: 'optimal',
    });
  } else {
    insights.push({
      id: 'vocab-complex',
      category: 'vocabulary',
      title: 'High Jargon & Word Complexity',
      description: `${complexWordPercentage}% of words are multi-syllabic jargon. Simplify phrasing for better skim-reading.`,
      status: 'warning',
    });
  }

  return {
    scannabilityScore,
    gradeLevel: gradeLevelStr,
    avgWordsPerBullet,
    totalBullets,
    bulletsLengthBreakdown: {
      optimal: optimalBullets,
      tooLong: tooLongBullets,
      tooBrief: tooBriefBullets,
    },
    powerVerbCount,
    powerVerbPercentage,
    weakPhrasesFound,
    complexWordPercentage,
    insights,
  };
}
