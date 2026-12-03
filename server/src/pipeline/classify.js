import { keywords } from '../rules/categoryKeywords.js';

export function classify(text) {
  let category = 'other-student';
  const lower = text.toLowerCase();
  for (const [key, words] of Object.entries(keywords))
    if (words.some((w) => lower.includes(w))) {
      category = key;
      break;
    }
  return category;
}
