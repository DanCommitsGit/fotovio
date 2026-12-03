import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ensureCached } from './cacheJobs';
import { probeDurationSeconds } from './ffmpegBinary';
import { getHeicPreviewPath } from './heic';
import { writeTestVideo, writeTwoColourJpeg } from './mediaFixtures';
import { makeTempFolder } from './testFolders';
import { getThumbnailPath } from './thumbnails';
import { getPlayablePreviewPath } from './videoEditor';

vi.mock('./heic', async (importOriginal) => {
  const heic = await importOriginal<typeof import('./heic')>();
  return { ...heic, getHeicPreviewPath: vi.fn(heic.getHeicPreviewPath) };
});

afterEach(() => {
  vi.mocked(getHeicPreviewPath).mockReset();
});

describe('thumbnails and previews', () => {
  it('makes thumbnails of more HEIC photos at once than there are job slots', async () => {
    const folder = await makeTempFolder();
    const cacheDir = path.join(folder, 'cache');
    // No HEIC encoder is available here, so each preview is a JPEG made through the same cache job queue.
    vi.mocked(getHeicPreviewPath).mockImplementation(
      (mediaPath, previewCacheDir) =>
        ensureCached(
          previewCacheDir,
          'heic',
          path.basename(mediaPath),
          'jpg',
          (temporaryPath) => writeTwoColourJpeg(temporaryPath, 40, 20),
        ),
    );
    const photos = await Promise.all(
      [1, 2, 3, 4, 5, 6].map(async (number) => {
        const photo = path.join(folder, `${number}.heic`);
        await fs.writeFile(photo, '');
        return photo;
      }),
    );

    const thumbnails = await Promise.all(
      photos.map((photo) => getThumbnailPath(photo, cacheDir, 'small')),
    );
    expect(new Set(thumbnails).size).toBe(photos.length);
  });

  it('makes a photo thumbnail that honours EXIF orientation and reuses the cache', async () => {
    const folder = await makeTempFolder();
    const photo = path.join(folder, 'tall.jpg');
    await writeTwoColourJpeg(photo, 600, 300, 6);
    const cacheDir = path.join(folder, 'cache');

    const first = await getThumbnailPath(photo, cacheDir, 'small');
    const metadata = await sharp(first).metadata();
    expect([metadata.width, metadata.height]).toEqual([80, 160]);

    const modifiedBefore = (await fs.stat(first)).mtimeMs;
    const second = await getThumbnailPath(photo, cacheDir, 'small');
    expect(second).toBe(first);
    expect((await fs.stat(second)).mtimeMs).toBe(modifiedBefore);
  });

  it('shares one job between concurrent requests', async () => {
    const folder = await makeTempFolder();
    const photo = path.join(folder, 'a.jpg');
    await writeTwoColourJpeg(photo, 100, 100);
    const cacheDir = path.join(folder, 'cache');
    const paths = await Promise.all([
      getThumbnailPath(photo, cacheDir, 'medium'),
      getThumbnailPath(photo, cacheDir, 'medium'),
    ]);
    expect(paths[0]).toBe(paths[1]);
  });

  it('makes a video thumbnail and a playable preview', async () => {
    const folder = await makeTempFolder();
    const video = path.join(folder, 'clip.mp4');
    await writeTestVideo(video, 2);
    const cacheDir = path.join(folder, 'cache');

    const thumbnail = await getThumbnailPath(video, cacheDir, 'medium');
    const metadata = await sharp(thumbnail).metadata();
    expect(metadata.width).toBeLessThanOrEqual(256);

    const preview = await getPlayablePreviewPath(video, cacheDir);
    expect(await probeDurationSeconds(preview)).toBeGreaterThan(1.8);
  });

  it('reports an error for a HEIC file that cannot be decoded', async () => {
    const folder = await makeTempFolder();
    const broken = path.join(folder, 'broken.heic');
    await fs.writeFile(broken, 'not a heic file');
    await expect(
      getHeicPreviewPath(broken, path.join(folder, 'cache')),
    ).rejects.toThrow();
  });
});
