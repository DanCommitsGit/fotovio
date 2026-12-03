import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { scanMedia } from './mediaScanner';
import { makeTempFolder, writeFileIn } from './testFolders';

let root: string;
let source: string;

beforeEach(async () => {
  root = await makeTempFolder();
  source = path.join(root, 'Photos');
  await writeFileIn(source, 'a.jpg');
  await writeFileIn(source, 'notes.txt');
  await writeFileIn(source, 'sub/b.MP4');
  await writeFileIn(source, '.hidden/c.png');
  await writeFileIn(source, 'Fotovio Saved/d.jpg');
  await writeFileIn(source, 'Fotovio Trash/2024/e.jpg');
});

afterEach(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

function bucketFolders(): string[] {
  return [
    path.join(source, 'Fotovio Saved'),
    path.join(source, 'Fotovio Trash'),
  ];
}

describe('scanMedia', () => {
  it('lists media recursively and skips other files, hidden folders and buckets', async () => {
    const items = await scanMedia(source, bucketFolders(), true);
    const relativePaths = items.map((item) => item.relativePath).sort();
    expect(relativePaths).toEqual(['a.jpg', path.join('sub', 'b.MP4')]);
    const video = items.find((item) => item.name === 'b.MP4');
    expect(video).toMatchObject({
      kind: 'video',
      extension: 'mp4',
      sizeBytes: 1,
    });
  });

  it('stays in the top folder when subfolders are off', async () => {
    const items = await scanMedia(source, bucketFolders(), false);
    expect(items.map((item) => item.name)).toEqual(['a.jpg']);
  });

  it('returns nothing for a missing folder', async () => {
    expect(await scanMedia(path.join(root, 'missing'), [], true)).toEqual([]);
  });
});
