import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Journal } from './journal';
import { emptyToSystemTrash } from './systemTrash';
import { makeTempFolder, writeFileIn } from './testFolders';

let root: string;
let trashFolder: string;
let journal: Journal;
let trashed: string[];

const fakeTrashItem = async (filePath: string) => {
  trashed.push(filePath);
};

beforeEach(async () => {
  root = await makeTempFolder();
  trashFolder = path.join(root, 'Fotovio Trash');
  journal = new Journal(path.join(root, 'userData'));
  trashed = [];
});

afterEach(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

describe('emptyToSystemTrash', () => {
  it('trashes every media file in the folder and journals each one', async () => {
    const first = await writeFileIn(trashFolder, 'a.jpg');
    const second = await writeFileIn(trashFolder, 'sub/b.mp4');
    await writeFileIn(trashFolder, 'readme.txt');
    const result = await emptyToSystemTrash(
      journal,
      trashFolder,
      fakeTrashItem,
      null,
    );
    expect(result).toEqual({ movedCount: 2, failedPaths: [] });
    expect(trashed.sort()).toEqual([first, second].sort());
    const entries = await journal.readEntries();
    expect(entries.map((entry) => [entry.operation, entry.status])).toEqual([
      ['system-trash', 'done'],
      ['system-trash', 'done'],
    ]);
  });

  it('refuses files outside the trash folder', async () => {
    const outside = await writeFileIn(root, 'precious.jpg');
    const inside = await writeFileIn(trashFolder, 'a.jpg');
    const result = await emptyToSystemTrash(
      journal,
      trashFolder,
      fakeTrashItem,
      [outside, inside],
    );
    expect(result).toEqual({ movedCount: 1, failedPaths: [outside] });
    expect(trashed).toEqual([inside]);
  });

  it('reports files the system could not trash', async () => {
    const stuck = await writeFileIn(trashFolder, 'a.jpg');
    const result = await emptyToSystemTrash(
      journal,
      trashFolder,
      async () => {
        throw new Error('locked');
      },
      null,
    );
    expect(result).toEqual({ movedCount: 0, failedPaths: [stuck] });
  });
});
