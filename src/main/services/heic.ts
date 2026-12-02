import fs from 'node:fs/promises';
import decodeHeic from 'heic-decode';
import sharp, { type Sharp } from 'sharp';
import { cacheKey, ensureCached } from './cacheJobs';

/** Decodes a HEIC or HEIF photo into a sharp pipeline over its RGBA pixels. */
export async function openHeic(mediaPath: string): Promise<Sharp> {
  const { width, height, data } = await decodeHeic({
    buffer: await fs.readFile(mediaPath),
  });
  return sharp(Buffer.from(data.buffer, data.byteOffset, data.byteLength), {
    raw: { width, height, channels: 4 },
  });
}

/** Returns the path of a cached JPEG preview of a HEIC or HEIF photo. */
export async function getHeicPreviewPath(
  mediaPath: string,
  cacheDir: string,
): Promise<string> {
  const key = await cacheKey(mediaPath, 'heic');
  return ensureCached(cacheDir, 'heic', key, 'jpg', async (temporaryPath) => {
    const image = await openHeic(mediaPath);
    await image.jpeg({ quality: 90 }).toFile(temporaryPath);
  });
}
