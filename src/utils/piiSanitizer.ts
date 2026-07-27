import { ResumeData, RedactionResult } from '../types';

// Regex patterns for sensitive identity markers
const PHONE_REGEX = /(\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g;
const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const SSN_REGEX = /\b\d{3}-\d{2}-\d{4}\b/g;
const STREET_ADDRESS_REGEX = /\b\d{1,5}\s+[A-Za-z0-9\s.,#]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Court|Ct|Way|Suite|Ste|Apt)\b/gi;
const FINANCIAL_COMP_REGEX = /\$\d{1,3}(?:,\d{3})*(?:\.\d{2})?\s*(?:per year|\/yr|\/year|k|K|base|bonus|salary)\b/gi;

/**
 * Sanitizes raw text string by replacing PII identity markers with tokenized placeholders.
 */
export function sanitizePiiText(text: string): RedactionResult {
  if (!text) return { sanitizedText: '', redactionsCount: 0, redactedFields: [] };

  let count = 0;
  const redactedFieldsSet = new Set<string>();

  let sanitized = text;

  // 1. SSN / Gov ID
  sanitized = sanitized.replace(SSN_REGEX, () => {
    count++;
    redactedFieldsSet.add('Government ID / SSN');
    return '[REDACTED_GOV_ID]';
  });

  // 2. Email
  sanitized = sanitized.replace(EMAIL_REGEX, () => {
    count++;
    redactedFieldsSet.add('Email Address');
    return '[REDACTED_EMAIL]';
  });

  // 3. Phone Number
  sanitized = sanitized.replace(PHONE_REGEX, () => {
    count++;
    redactedFieldsSet.add('Phone Number');
    return '[REDACTED_PHONE]';
  });

  // 4. Street Address
  sanitized = sanitized.replace(STREET_ADDRESS_REGEX, () => {
    count++;
    redactedFieldsSet.add('Physical Address');
    return '[REDACTED_ADDRESS]';
  });

  // 5. Compensation / Salary
  sanitized = sanitized.replace(FINANCIAL_COMP_REGEX, () => {
    count++;
    redactedFieldsSet.add('Financial Compensation');
    return '[REDACTED_COMPENSATION]';
  });

  return {
    sanitizedText: sanitized,
    redactionsCount: count,
    redactedFields: Array.from(redactedFieldsSet),
  };
}

/**
 * Creates a redacted clone of ResumeData for sending over AI wire requests.
 */
export function sanitizeResumeForAi(resume: ResumeData): ResumeData {
  const cloned: ResumeData = JSON.parse(JSON.stringify(resume));

  // Redact personal contact markers
  if (cloned.contact) {
    if (cloned.contact.fullName) {
      cloned.contact.fullName = '[CANDIDATE_NAME]';
    }
    if (cloned.contact.email) {
      cloned.contact.email = '[REDACTED_EMAIL]';
    }
    if (cloned.contact.phone) {
      cloned.contact.phone = '[REDACTED_PHONE]';
    }
    if (cloned.contact.location) {
      cloned.contact.location = cloned.contact.location.replace(STREET_ADDRESS_REGEX, '[REDACTED_ADDRESS]');
    }
  }

  // Redact summary text
  if (cloned.summary) {
    cloned.summary = sanitizePiiText(cloned.summary).sanitizedText;
  }

  // Redact bullets in experience
  if (cloned.experience) {
    cloned.experience = cloned.experience.map((exp) => ({
      ...exp,
      bullets: exp.bullets.map((b) => sanitizePiiText(b).sanitizedText),
    }));
  }

  return cloned;
}
