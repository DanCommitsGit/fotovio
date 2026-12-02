import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { probeDurationSeconds } from './ffmpegBinary';
import { getHeicPreviewPath } from './heic';
import { writeTestVideo, writeTwoColourJpeg } from './mediaFixtures';
import { makeTempFolder } from './testFolders';
import { getThumbnailPath } from './thumbnails';
import { getPlayablePreviewPath } from './videoEditor';

describe('thumbnails and previews', () => {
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
