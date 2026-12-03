import { preprocess } from '../pipeline/preprocess.js';
import { createWorker } from 'tesseract.js';

let worker;
async function getWorker() {
  if (!process.env.TESSDATA_PATH) throw new Error('Configure TESSDATA_PATH in server/.env');
  worker ||= await createWorker('eng', 1, {
    langPath: process.env.TESSDATA_PATH,
    gzip: true,
    cachePath: process.env.TESSDATA_PATH,
  });
  return worker;
}
export async function localImage(buffer) {
  const image = await preprocess(buffer);
  const result = await (await getWorker()).recognize(image);
  return { text: result.data.text, confidence: result.data.confidence };
}
export async function closeOcr() {
  if (worker) await worker.terminate();
}
