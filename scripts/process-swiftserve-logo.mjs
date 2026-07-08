import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const projectRoot = process.cwd();
const inputPath = path.resolve(projectRoot, '..', '..', 'Swiftserve logo.png');
const outputPaths = [
  path.resolve(projectRoot, '..', 'Swiftserve-logo.webp'),
  path.resolve(projectRoot, 'public', 'Swiftserve-logo.webp'),
  path.resolve(projectRoot, 'dist', 'Swiftserve-logo.webp'),
];

function lightenBackgroundToWhite(data) {
  const out = Buffer.from(data);
  for (let i = 0; i < out.length; i += 4) {
    const r = out[i];
    const g = out[i + 1];
    const b = out[i + 2];
    // Convert near-cream background pixels to pure white.
    if (r > 215 && g > 208 && b > 198) {
      out[i] = 255;
      out[i + 1] = 255;
      out[i + 2] = 255;
    }
  }
  return out;
}

const { data, info } = await sharp(inputPath)
  .rotate()
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const whitened = lightenBackgroundToWhite(data);

const outputBuffer = await sharp(whitened, { raw: info })
  .removeAlpha()
  .trim({ threshold: 8 })
  .resize({ height: 112, fit: 'inside', withoutEnlargement: true })
  .webp({ quality: 92 })
  .toBuffer();

for (const outputPath of outputPaths) {
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, outputBuffer);
}

console.log('Processed logo written to:');
for (const outputPath of outputPaths) {
  console.log(outputPath);
}
