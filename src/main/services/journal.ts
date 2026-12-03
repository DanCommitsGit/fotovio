import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import path from 'node:path';
import type { JournalOperation, MoveRecord } from '../../shared/ipc-contract';
import { comparablePath } from '../pathUtils';
import { moveFile } from './fileMover';

export type JournalStatus = 'pending' | 'done' | 'failed';

export interface JournalEntry {
  id: string;
  operation: JournalOperation;
  fromPath: string;
  toPath: string;
  status: JournalStatus;
  atMs: number;
}

const originOperations: JournalOperation[] = ['keep', 'trash', 'edit-backup'];
const undoableOperations: JournalOperation[] = ['keep', 'trash'];

/**
 * Append-only log of every file move, one JSON object per line. An id appears
 * first as `pending` and later as `done` or `failed`; the last line for an id
 * is its current state.
 */
export class Journal {
  private readonly filePath: string;
  private readonly undoStack: MoveRecord[] = [];
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(userDataDir: string) {
    this.filePath = path.join(userDataDir, 'journal.jsonl');
  }

  private append(entry: JournalEntry): Promise<void> {
    const line = `${JSON.stringify(entry)}\n`;
    const write = this.writeQueue.then(async () => {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      await fs.appendFile(this.filePath, line);
    });
    this.writeQueue = write.catch(() => undefined);
    return write;
  }

  /** The current state of every entry, in the order each id first appeared. */
  async readEntries(): Promise<JournalEntry[]> {
    let text: string;
    try {
      text = await fs.readFile(this.filePath, 'utf8');
    } catch {
      return [];
    }
    const entriesById = new Map<string, JournalEntry>();
    for (const line of text.split('\n')) {
      if (line.trim() === '') continue;
      try {
        const entry = JSON.parse(line) as JournalEntry;
        entriesById.set(entry.id, entry);
      } catch {
        // A line cut short by a crash is ignored.
      }
    }
    return [...entriesById.values()];
  }

  /**
   * Logs `pending`, runs `perform` with the intended destination, then logs
   * `done` with the path it actually used. A failure is logged and rethrown.
   */
  async record(
    operation: JournalOperation,
    fromPath: string,
    toPath: string,
    perform: (intendedToPath: string) => Promise<string>,
  ): Promise<MoveRecord> {
    const id = crypto.randomUUID();
    await this.append({
      id,
      operation,
      fromPath,
      toPath,
      status: 'pending',
      atMs: Date.now(),
    });
    let finalToPath: string;
    try {
      finalToPath = await perform(toPath);
    } catch (error) {
      await this.append({
        id,
        operation,
        fromPath,
        toPath,
        status: 'failed',
        atMs: Date.now(),
      });
      throw error;
    }
    await this.append({
      id,
      operation,
      fromPath,
      toPath: finalToPath,
      status: 'done',
      atMs: Date.now(),
    });
    const moveRecord: MoveRecord = {
      journalId: id,
      operation,
      fromPath,
      toPath: finalToPath,
    };
    if (undoableOperations.includes(operation)) {
      this.undoStack.push(moveRecord);
    }
    if (operation === 'restore' || operation === 'system-trash') {
      this.forgetUndoableMovesInto(fromPath);
    }
    return moveRecord;
  }

  /** Closes entries left `pending` by a crash, based on what is on disk. */
  async reconcile(): Promise<void> {
    const entries = await this.readEntries();
    for (const entry of entries) {
      if (entry.status !== 'pending') continue;
      const isDone = await this.completedOnDisk(entry);
      await this.append({
        ...entry,
        status: isDone ? 'done' : 'failed',
        atMs: Date.now(),
      });
    }
  }

  private async completedOnDisk(entry: JournalEntry): Promise<boolean> {
    const toExists = await fileExists(entry.toPath);
    if (entry.operation === 'edit-backup') return toExists;
    if (entry.operation === 'system-trash') return !toExists;
    return toExists && !(await fileExists(entry.fromPath));
  }

  /**
   * For each path, the most recent completed move that put a file there, or
   * null. Reads the journal once for all of them.
   */
  async latestMovesInto(filePaths: string[]): Promise<(JournalEntry | null)[]> {
    const latestByPath = new Map<string, JournalEntry>();
    for (const entry of await this.readEntries()) {
      if (
        entry.status === 'done' &&
        originOperations.includes(entry.operation)
      ) {
        latestByPath.set(comparablePath(entry.toPath), entry);
      }
    }
    return filePaths.map(
      (filePath) => latestByPath.get(comparablePath(filePath)) ?? null,
    );
  }

  /** The most recent completed move that put a file at `filePath`. */
  async latestMoveInto(filePath: string): Promise<JournalEntry | null> {
    const [move] = await this.latestMovesInto([filePath]);
    return move;
  }

  async latestOriginFor(filePath: string): Promise<string | null> {
    return (await this.latestMoveInto(filePath))?.fromPath ?? null;
  }

  /** True while a keep or trash of this session can still be undone. */
  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  /** Drops undo records for a file that left `filePath`, since there is nothing there to move back. */
  private forgetUndoableMovesInto(filePath: string): void {
    const gone = comparablePath(filePath);
    for (let position = this.undoStack.length - 1; position >= 0; position--) {
      if (comparablePath(this.undoStack[position].toPath) === gone) {
        this.undoStack.splice(position, 1);
      }
    }
  }

  /**
   * Moves the most recent keep or trash of this session back. When that fails,
   * the move stays undoable only if its file is still where it was moved to.
   */
  async undo(): Promise<MoveRecord | null> {
    const last = this.undoStack.pop();
    if (!last) return null;
    try {
      return await this.record('undo', last.toPath, last.fromPath, (target) =>
        moveFile(last.toPath, target),
      );
    } catch (error) {
      if (await fileExists(last.toPath)) {
        this.undoStack.push(last);
        throw error;
      }
      throw new Error('That file is no longer in Saved or Trash.', {
        cause: error,
      });
    }
  }
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}
