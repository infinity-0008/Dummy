import { normalizeDate } from '../pipeline/dates.js';
import { classify } from '../pipeline/classify.js';

export function extract(text) {
  const category = classify(text);
  const dates = [...text.matchAll(/\b(?:\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})\b/g)]
    .map((m) => normalizeDate(m[0]))
    .filter(Boolean);
  return {
    category,
    metadata: {
      dates: [...new Set(dates)],
      rollNumbers: [...new Set(text.match(/\b\d{2}[A-Z]{2,6}\d{3,5}\b/g) || [])],
      amounts: text.match(/(?:INR|Rs\.?|â‚¹)\s*[\d,]+(?:\.\d{2})?/g) || [],
      referenceNumbers: [
        ...text.matchAll(/(?:ref(?:erence)?\.?\s*(?:no\.?)?)[\s:]+([A-Z0-9/.-]+)/gi),
      ].map((m) => m[1]),
      names: [...text.matchAll(/(?:name|student name|faculty name)\s*:\s*([^\n]+)/gi)].map((m) =>
        m[1].trim(),
      ),
    },
  };
}
