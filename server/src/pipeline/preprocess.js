import sharp from 'sharp';

export async function preprocess(buffer) {
  return sharp(buffer)
    .rotate()
    .flatten({ background: '#fff' })
    .grayscale()
    .normalize()
    .png()
    .toBuffer();
}
