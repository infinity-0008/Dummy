import { normalizeDate } from '../pipeline/dates.js';
import { classify, classifyWithEmbeddings } from '../pipeline/classify.js';

function parseMetadata(text) {
  const dates = [...text.matchAll(/\b(?:\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})\b/g)]
    .map((m) => normalizeDate(m[0]))
    .filter(Boolean);
  return {
    dates: [...new Set(dates)],
    rollNumbers: [...new Set(text.match(/\b\d{2}[A-Z]{2,6}\d{3,5}\b/g) || [])],
    amounts: text.match(/(?:INR|Rs\.?|\u20B9)\s*[\d,]+(?:\.\d{2})?/g) || [],
    referenceNumbers: [
      ...text.matchAll(/(?:ref(?:erence)?\.?\s*(?:no\.?)?)[\s:]+([A-Z0-9/.-]+)/gi),
    ].map((m) => m[1]),
    names: [...text.matchAll(/(?:name|student name|faculty name)\s*:\s*([^\n]+)/gi)].map((m) =>
      m[1].trim(),
    ),
  };
}

export function redactSensitive(text) {
  if (!text) return text;
  return text
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, 'XXXX XXXX XXXX')
    .replace(/\b(?:\+91[\s-]?)?[6-9]\d{9}\b/g, 'XXXXXXXXXX');
}

export function extract(text) {
  return {
    category: classify(text),
    metadata: parseMetadata(text),
  };
}

export async function extractAsync(text) {
  const result = await classifyWithEmbeddings(text);
  return {
    category: result.category,
    classificationConfidence: result.confidence,
    classificationMethod: result.method,
    metadata: parseMetadata(text),
  };
}
