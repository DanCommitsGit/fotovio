import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { copyFile, moveFile, uniqueDestinationPath } from './fileMover';
import { makeTempFolder, pathExists, writeFileIn } from './testFolders';

let root: string;

beforeEach(async () => {
  root = await makeTempFolder();
});

afterEach(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

describe('moveFile', () => {
  it('moves a file and creates missing folders', async () => {
    const from = await writeFileIn(root, 'a.jpg', 'one');
    const to = path.join(root, 'deep', 'er', 'a.jpg');
    expect(await moveFile(from, to)).toBe(to);
    expect(await pathExists(from)).toBe(false);
    expect(await fs.readFile(to, 'utf8')).toBe('one');
  });

  it('never overwrites an existing file', async () => {
    const existing = await writeFileIn(root, 'out/a.jpg', 'old');
    const from = await writeFileIn(root, 'a.jpg', 'new');
    const finalPath = await moveFile(from, existing);
    expect(finalPath).toBe(path.join(root, 'out', 'a (1).jpg'));
    expect(await fs.readFile(existing, 'utf8')).toBe('old');
    expect(await fs.readFile(finalPath, 'utf8')).toBe('new');
  });

  it('counts up past taken names', async () => {
    const target = await writeFileIn(root, 'out/a.jpg');
    await writeFileIn(root, 'out/a (1).jpg');
    expect(await uniqueDestinationPath(target)).toBe(
      path.join(root, 'out', 'a (2).jpg'),
    );
  });
});

describe('copyFile', () => {
  it('keeps the original and avoids collisions', async () => {
    const from = await writeFileIn(root, 'a.jpg', 'data');
    const existing = await writeFileIn(root, 'backup/a.jpg', 'old');
    const copied = await copyFile(from, existing);
    expect(copied).toBe(path.join(root, 'backup', 'a (1).jpg'));
    expect(await pathExists(from)).toBe(true);
    expect(await fs.readFile(existing, 'utf8')).toBe('old');
  });
});
