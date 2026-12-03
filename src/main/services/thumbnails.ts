import sharp from 'sharp';
import { isHeic, mediaKindForPath } from '../../shared/media-types';
import type { ThumbnailSize } from '../../shared/settings';
import { cacheKey, ensureCached } from './cacheJobs';
import { probeDurationSeconds, runFfmpeg } from './ffmpegBinary';
import { getHeicPreviewPath } from './heic';

const boxPixels: Record<ThumbnailSize, number> = {
  small: 160,
  medium: 256,
  large: 384,
};

/** Returns the path of a cached thumbnail, making it when it is missing. */
export async function getThumbnailPath(
  mediaPath: string,
  cacheDir: string,
  size: ThumbnailSize,
): Promise<string> {
  const box = boxPixels[size];
  const key = await cacheKey(mediaPath, `thumb-${size}`);
  // The HEIC preview is made before the thumbnail job starts: a job that waits for another cache job while holding a slot can leave no slot free.
  const photoSource = isHeic(mediaPath)
    ? await getHeicPreviewPath(mediaPath, cacheDir)
    : mediaPath;
  return ensureCached(cacheDir, 'thumbs', key, 'jpg', async (temporaryPath) => {
    if (mediaKindForPath(mediaPath) === 'video') {
      const duration = await probeDurationSeconds(mediaPath);
      await runFfmpeg([
        '-ss',
        String(Math.min(1, duration / 2)),
        '-i',
        mediaPath,
        '-frames:v',
        '1',
        '-vf',
        `scale=${box}:${box}:force_original_aspect_ratio=decrease`,
        '-q:v',
        '4',
        temporaryPath,
      ]);
      return;
    }
    await sharp(photoSource)
      .rotate()
      .resize(box, box, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toFile(temporaryPath);
  });
}
