import { ResumeData } from '../types';

/**
 * Dynamically formats PDF export file name matching Requirement 3:
 * [First_Name]_[Last_Name]_[Target_Role]_Resume.pdf
 * Example: Alex_Morgan_Senior_Full_Stack_Engineer_Resume.pdf
 */
export function getResumePdfFilename(resume: ResumeData): string {
  const rawFullName = (resume?.contact?.fullName || '').trim();
  const rawTitle = (resume?.contact?.jobTitle || '').trim();

  // Clean name into words
  const nameWords = rawFullName
    ? rawFullName
        .split(/\s+/)
        .map((w) => w.replace(/[^a-zA-Z0-9]/g, ''))
        .filter(Boolean)
    : [];

  const firstName = nameWords[0] || 'Candidate';
  const lastName = nameWords.slice(1).join('_') || '';

  // Clean target role into words
  const titleWords = rawTitle
    ? rawTitle
        .split(/[\s\-/\\_,]+/)
        .map((w) => w.replace(/[^a-zA-Z0-9]/g, ''))
        .filter(Boolean)
    : [];

  const targetRole = titleWords.join('_');

  const parts = [firstName, lastName, targetRole].filter(Boolean);
  const baseName = parts.join('_');

  return `${baseName}_Resume.pdf`;
}
