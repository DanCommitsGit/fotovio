import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { validateSettings } from '../../shared/settings';
import { listRecentFolders, withRecentFolder } from './recentFolders';
import { makeTempFolder, writeFileIn } from './testFolders';

let root: string;

beforeEach(async () => {
  root = await makeTempFolder();
});

afterEach(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

describe('withRecentFolder', () => {
  it('puts the folder first and drops its older entry', () => {
    const first = path.join(root, 'First');
    const second = path.join(root, 'Second');
    expect(withRecentFolder([first, second], second)).toEqual([second, first]);
  });

  it('keeps at most five folders', () => {
    const folders = ['1', '2', '3', '4', '5'].map((name) =>
      path.join(root, name),
    );
    const newest = path.join(root, '6');
    expect(withRecentFolder(folders, newest)).toEqual([
      newest,
      ...folders.slice(0, 4),
    ]);
  });
});

describe('validateSettings recentFolders', () => {
  it('keeps unique non-empty strings, at most five', () => {
    expect(
      validateSettings({
        recentFolders: ['a', '', 3, 'a', 'b', 'c', 'd', 'e', 'f'],
      }).recentFolders,
    ).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('falls back to an empty list for anything else', () => {
    expect(validateSettings({ recentFolders: 'a' }).recentFolders).toEqual([]);
  });
});

describe('listRecentFolders', () => {
  it('lists the first four top-level photos by name', async () => {
    const folder = path.join(root, 'Photos');
    for (const name of ['e.jpg', 'b.png', 'a.jpg', 'd.heic', 'c.webp']) {
      await writeFileIn(folder, name);
    }
    await writeFileIn(folder, 'clip.mp4');
    await writeFileIn(folder, 'notes.txt');
    await writeFileIn(folder, 'sub/0.jpg');

    const [recent] = await listRecentFolders([folder]);

    expect(recent.exists).toBe(true);
    expect(recent.previewItems.map((item) => item.name)).toEqual([
      'a.jpg',
      'b.png',
      'c.webp',
      'd.heic',
    ]);
  });

  it('marks a missing folder', async () => {
    const missing = path.join(root, 'Gone');
    expect(await listRecentFolders([missing])).toEqual([
      { path: missing, exists: false, previewItems: [] },
    ]);
  });
});
