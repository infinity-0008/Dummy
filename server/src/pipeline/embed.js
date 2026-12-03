import path from 'node:path';
import { fileURLToPath } from 'node:url';
let model;
export async function embed(text) {
  if (!model) {
    const { pipeline, env } = await import('@huggingface/transformers');
    env.cacheDir = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      '../../assets/models',
    );
    env.allowRemoteModels = process.env.ALLOW_MODEL_DOWNLOAD === 'true';
    model = pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8' });
  }
  try {
    const result = await (await model)(text, { pooling: 'mean', normalize: true });
    return Array.from(result.data);
  } catch (error) {
    model = undefined;
    throw Object.assign(
      new Error('Semantic model unavailable. Run npm run model:download in server, then retry.'),
      { status: 503 },
    );
  }
}
export function cosine(a, b) {
  return a.reduce((sum, value, i) => sum + value * (b[i] || 0), 0);
}
