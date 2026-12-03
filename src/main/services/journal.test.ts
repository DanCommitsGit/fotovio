import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { moveFile } from './fileMover';
import { Journal } from './journal';
import { makeTempFolder, pathExists, writeFileIn } from './testFolders';

let root: string;
let userData: string;
let journal: Journal;

beforeEach(async () => {
  root = await makeTempFolder();
  userData = path.join(root, 'userData');
  journal = new Journal(userData);
});

afterEach(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

async function keep(fromPath: string, toPath: string) {
  return journal.record('keep', fromPath, toPath, (target) =>
    moveFile(fromPath, target),
  );
}

describe('Journal', () => {
  it('writes pending then done and keeps the final path', async () => {
    const from = await writeFileIn(root, 'src/a.jpg');
    await writeFileIn(root, 'saved/a.jpg');
    const moveRecord = await keep(from, path.join(root, 'saved', 'a.jpg'));
    expect(moveRecord.toPath).toBe(path.join(root, 'saved', 'a (1).jpg'));

    const lines = (
      await fs.readFile(path.join(userData, 'journal.jsonl'), 'utf8')
    )
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line));
    expect(lines.map((line) => line.status)).toEqual(['pending', 'done']);
    expect(lines[1].toPath).toBe(moveRecord.toPath);
  });

  it('logs a failure and rethrows', async () => {
    const missing = path.join(root, 'nope.jpg');
    await expect(
      keep(missing, path.join(root, 'saved', 'nope.jpg')),
    ).rejects.toThrow();
    const entries = await journal.readEntries();
    expect(entries.map((entry) => entry.status)).toEqual(['failed']);
  });

  it('finds where a bucket file came from', async () => {
    const from = await writeFileIn(root, 'src/a.jpg');
    const moveRecord = await keep(from, path.join(root, 'saved', 'a.jpg'));
    expect(await journal.latestOriginFor(moveRecord.toPath)).toBe(from);
    expect(
      await journal.latestOriginFor(path.join(root, 'other.jpg')),
    ).toBeNull();
  });

  it('finds where several bucket files came from, preferring the latest move', async () => {
    const first = await writeFileIn(root, 'src/a.jpg');
    const second = await writeFileIn(root, 'src/b.jpg');
    const firstKept = await keep(first, path.join(root, 'saved', 'a.jpg'));
    const secondKept = await keep(second, path.join(root, 'saved', 'b.jpg'));
    await journal.record('restore', firstKept.toPath, first, (target) =>
      moveFile(firstKept.toPath, target),
    );
    const replacement = await writeFileIn(root, 'src/sub/a.jpg');
    await keep(replacement, firstKept.toPath);

    const moves = await journal.latestMovesInto([
      secondKept.toPath,
      path.join(root, 'other.jpg'),
      firstKept.toPath,
    ]);
    expect(moves.map((move) => move?.fromPath ?? null)).toEqual([
      second,
      null,
      replacement,
    ]);
  });

  it('undoes the latest moves in reverse order', async () => {
    const first = await writeFileIn(root, 'src/a.jpg');
    const second = await writeFileIn(root, 'src/b.jpg');
    await keep(first, path.join(root, 'saved', 'a.jpg'));
    await keep(second, path.join(root, 'saved', 'b.jpg'));

    const undone = await journal.undo();
    expect(undone?.operation).toBe('undo');
    expect(await pathExists(second)).toBe(true);
    expect(await pathExists(first)).toBe(false);

    await journal.undo();
    expect(await pathExists(first)).toBe(true);
    expect(await journal.undo()).toBeNull();
  });

  it('reports whether there is a move to undo', async () => {
    expect(journal.canUndo()).toBe(false);
    const from = await writeFileIn(root, 'src/a.jpg');
    await keep(from, path.join(root, 'saved', 'a.jpg'));
    expect(journal.canUndo()).toBe(true);
    await journal.undo();
    expect(journal.canUndo()).toBe(false);
  });

  it('cannot undo a file that was restored or sent to the system trash', async () => {
    const restoredFrom = await writeFileIn(root, 'src/a.jpg');
    const keptTo = path.join(root, 'saved', 'a.jpg');
    await keep(restoredFrom, keptTo);
    await journal.record('restore', keptTo, restoredFrom, (target) =>
      moveFile(keptTo, target),
    );
    expect(journal.canUndo()).toBe(false);

    const trashedFrom = await writeFileIn(root, 'src/b.jpg');
    const trashedTo = path.join(root, 'trash', 'b.jpg');
    await journal.record('trash', trashedFrom, trashedTo, (target) =>
      moveFile(trashedFrom, target),
    );
    await journal.record(
      'system-trash',
      trashedTo,
      trashedTo,
      async (target) => {
        await fs.rm(target);
        return target;
      },
    );
    expect(journal.canUndo()).toBe(false);
  });

  it('skips past a move whose file was moved away outside Fotovio', async () => {
    const older = await writeFileIn(root, 'src/a.jpg');
    const newer = await writeFileIn(root, 'src/b.jpg');
    await keep(older, path.join(root, 'saved', 'a.jpg'));
    const newerKept = await keep(newer, path.join(root, 'saved', 'b.jpg'));
    await fs.rename(newerKept.toPath, path.join(root, 'elsewhere.jpg'));

    await expect(journal.undo()).rejects.toThrow(
      'That file is no longer in Saved or Trash.',
    );
    await journal.undo();
    expect(await pathExists(older)).toBe(true);
    expect(journal.canUndo()).toBe(false);
  });

  it('keeps a move that failed while its file is still in place', async () => {
    const from = await writeFileIn(root, 'src/a.jpg');
    const kept = await keep(from, path.join(root, 'saved', 'a.jpg'));
    // A file where the source folder should be makes the move back fail.
    await fs.rm(path.join(root, 'src'), { recursive: true });
    await writeFileIn(root, 'src');

    await expect(journal.undo()).rejects.toThrow();
    expect(await pathExists(kept.toPath)).toBe(true);
    expect(journal.canUndo()).toBe(true);
  });

  it('undo does not overwrite a file that took the original path', async () => {
    const from = await writeFileIn(root, 'src/a.jpg', 'old');
    await keep(from, path.join(root, 'saved', 'a.jpg'));
    await writeFileIn(root, 'src/a.jpg', 'newcomer');
    const undone = await journal.undo();
    expect(undone?.toPath).toBe(path.join(root, 'src', 'a (1).jpg'));
    expect(await fs.readFile(from, 'utf8')).toBe('newcomer');
  });

  it('reconciles dangling pending entries from the disk', async () => {
    await fs.mkdir(userData, { recursive: true });
    const movedFrom = path.join(root, 'src', 'moved.jpg');
    const movedTo = await writeFileIn(root, 'saved/moved.jpg');
    const stayedFrom = await writeFileIn(root, 'src/stayed.jpg');
    const pendingEntries = [
      { id: 'moved', fromPath: movedFrom, toPath: movedTo },
      {
        id: 'stayed',
        fromPath: stayedFrom,
        toPath: path.join(root, 'saved', 'stayed.jpg'),
      },
    ].map((entry) => ({
      ...entry,
      operation: 'keep',
      status: 'pending',
      atMs: 1,
    }));
    await fs.writeFile(
      path.join(userData, 'journal.jsonl'),
      pendingEntries.map((entry) => JSON.stringify(entry)).join('\n') + '\n',
    );

    await journal.reconcile();
    const statuses = Object.fromEntries(
      (await journal.readEntries()).map((entry) => [entry.id, entry.status]),
    );
    expect(statuses).toEqual({ moved: 'done', stayed: 'failed' });
  });
});
