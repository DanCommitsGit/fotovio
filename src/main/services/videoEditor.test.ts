import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { probeDurationSeconds } from './ffmpegBinary';
import { writeTestVideo } from './mediaFixtures';
import { makeTempFolder } from './testFolders';
import { trimVideo } from './videoEditor';

async function setUp() {
  const folder = await makeTempFolder();
  const video = path.join(folder, 'clip.mp4');
  await writeTestVideo(video, 2);
  const backup = async (filePath: string) => {
    const backupPath = path.join(folder, 'backup.mp4');
    await fs.copyFile(filePath, backupPath);
    return backupPath;
  };
  return { folder, video, backup };
}

describe('trimVideo', () => {
  it('cuts to the requested length, keeps a backup and reports progress', async () => {
    const { video, backup } = await setUp();
    const fractions: number[] = [];
    const result = await trimVideo(
      video,
      { startSeconds: 0.5, endSeconds: 1.5 },
      backup,
      (fraction) => fractions.push(fraction),
    );
    expect(Math.abs((await probeDurationSeconds(video)) - 1)).toBeLessThan(0.1);
    await fs.access(result.backupPath);
    expect(result.newPath).toBe(video);
    expect(fractions.at(-1)).toBe(1);
  });

  it('rejects an invalid range without touching the video', async () => {
    const { video, backup } = await setUp();
    const before = await fs.stat(video);
    await expect(
      trimVideo(video, { startSeconds: 1, endSeconds: 9 }, backup, () => {}),
    ).rejects.toThrow();
    await expect(
      trimVideo(video, { startSeconds: 1, endSeconds: 1 }, backup, () => {}),
    ).rejects.toThrow();
    expect((await fs.stat(video)).size).toBe(before.size);
  });

  it('rejects formats that cannot be trimmed', async () => {
    const { folder, backup } = await setUp();
    const webm = path.join(folder, 'clip.webm');
    await fs.writeFile(webm, 'x');
    await expect(
      trimVideo(webm, { startSeconds: 0, endSeconds: 1 }, backup, () => {}),
    ).rejects.toThrow();
  });
});
