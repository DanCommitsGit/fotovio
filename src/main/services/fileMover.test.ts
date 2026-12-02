import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { copyFile, moveFile, uniqueDestinationPath } from './fileMover';
import { makeTempFolder, pathExists, writeFileIn } from './testFolders';

let root: string;

beforeEach(async () => {
  root = await makeTempFolder();
});

afterEach(async () => {
  vi.restoreAllMocks();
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

describe('moveFile across drives', () => {
  beforeEach(() => {
    vi.spyOn(fs, 'rename').mockRejectedValue(
      Object.assign(new Error('cross-device link'), { code: 'EXDEV' }),
    );
  });

  it('copies the bytes and removes the original', async () => {
    const bytes = Buffer.from([0, 1, 2, 253, 254, 255]);
    const from = path.join(root, 'a.bin');
    await fs.writeFile(from, bytes);
    const to = path.join(root, 'out', 'a.bin');
    expect(await moveFile(from, to)).toBe(to);
    expect(await fs.readFile(to)).toEqual(bytes);
    expect(await pathExists(from)).toBe(false);
  });

  it('keeps the original and leaves no partial copy when the copy is short', async () => {
    const from = await writeFileIn(root, 'a.jpg', 'complete contents');
    const to = path.join(root, 'out', 'a.jpg');
    vi.spyOn(fs, 'copyFile').mockImplementation(
      async (_source, destination) => {
        await fs.writeFile(destination, 'compl', { flag: 'wx' });
      },
    );
    await expect(moveFile(from, to)).rejects.toThrow('incomplete');
    expect(await fs.readFile(from, 'utf8')).toBe('complete contents');
    expect(await pathExists(to)).toBe(false);
  });

  it('never overwrites an existing file', async () => {
    const existing = await writeFileIn(root, 'out/a.jpg', 'old');
    const from = await writeFileIn(root, 'a.jpg', 'new');
    const finalPath = await moveFile(from, existing);
    expect(finalPath).toBe(path.join(root, 'out', 'a (1).jpg'));
    expect(await fs.readFile(existing, 'utf8')).toBe('old');
    expect(await fs.readFile(finalPath, 'utf8')).toBe('new');
    expect(await pathExists(from)).toBe(false);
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
