import path from 'node:path';
import type {
  BucketEntry,
  BucketPaths,
  MoveRecord,
} from '../../shared/ipc-contract';
import { isInsideFolder } from '../pathUtils';
import { copyFile, moveFile } from './fileMover';
import type { Journal } from './journal';
import { scanMedia } from './mediaScanner';

/** Where a file goes inside a bucket: it keeps its path relative to the source. */
export function bucketDestination(
  filePath: string,
  buckets: BucketPaths,
  bucketFolder: string,
): string {
  const relative = path.relative(buckets.source, filePath);
  const isOutsideSource =
    relative.startsWith('..') || path.isAbsolute(relative);
  return path.join(
    bucketFolder,
    isOutsideSource ? path.basename(filePath) : relative,
  );
}

export function keepFile(
  journal: Journal,
  buckets: BucketPaths,
  filePath: string,
): Promise<MoveRecord> {
  return journal.record(
    'keep',
    filePath,
    bucketDestination(filePath, buckets, buckets.saved),
    (target) => moveFile(filePath, target),
  );
}

export function trashFile(
  journal: Journal,
  buckets: BucketPaths,
  filePath: string,
): Promise<MoveRecord> {
  return journal.record(
    'trash',
    filePath,
    bucketDestination(filePath, buckets, buckets.trash),
    (target) => moveFile(filePath, target),
  );
}

/** Moves a bucket file back to where it came from, or to the source folder's top level. */
export async function restoreFile(
  journal: Journal,
  buckets: BucketPaths,
  filePath: string,
): Promise<MoveRecord> {
  const origin =
    (await journal.latestOriginFor(filePath)) ??
    path.join(buckets.source, path.basename(filePath));
  return journal.record('restore', filePath, origin, (target) =>
    moveFile(filePath, target),
  );
}

export async function listBucketEntries(
  journal: Journal,
  bucketFolder: string,
): Promise<BucketEntry[]> {
  const items = await scanMedia(bucketFolder, [], true);
  return Promise.all(
    items.map(async (item) => {
      const move = await journal.latestMoveInto(item.path);
      return {
        ...item,
        originalPath: move?.fromPath ?? null,
        movedAtMs: move?.atMs ?? null,
      };
    }),
  );
}

/** True when a path may be moved by the sorter: inside the source folder. */
export function isInSourceFolder(
  buckets: BucketPaths,
  filePath: string,
): boolean {
  return (
    isInsideFolder(filePath, buckets.source) &&
    !isInsideFolder(filePath, buckets.saved) &&
    !isInsideFolder(filePath, buckets.trash)
  );
}

/**
 * Copies a file into the trash bucket before an edit overwrites it, or moves
 * it there when the edit replaces it with a file of another name.
 */
export async function backupToTrash(
  journal: Journal,
  buckets: BucketPaths,
  filePath: string,
  mode: 'copy' | 'move' = 'copy',
): Promise<string> {
  const moveRecord = await journal.record(
    'edit-backup',
    filePath,
    bucketDestination(filePath, buckets, buckets.trash),
    (target) =>
      mode === 'move' ? moveFile(filePath, target) : copyFile(filePath, target),
  );
  return moveRecord.toPath;
}
