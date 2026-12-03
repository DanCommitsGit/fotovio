import path from 'node:path';
import type { BucketPaths } from '../../shared/ipc-contract';
import type { Settings } from '../../shared/settings';
import { isInsideFolder } from '../pathUtils';

export const defaultSavedFolderName = 'Fotovio Saved';
export const defaultTrashFolderName = 'Fotovio Trash';

export function resolveBucketPaths(
  sourceFolder: string,
  settings: Pick<Settings, 'savedFolder' | 'trashFolder'>,
): BucketPaths {
  const source = path.resolve(sourceFolder);
  return {
    source,
    saved: settings.savedFolder
      ? path.resolve(settings.savedFolder)
      : path.join(source, defaultSavedFolderName),
    trash: settings.trashFolder
      ? path.resolve(settings.trashFolder)
      : path.join(source, defaultTrashFolderName),
  };
}

/**
 * Throws unless the saved and trash folders are separate and neither one is
 * the source folder or a folder that contains it.
 */
export function assertSeparateBucketFolders(buckets: BucketPaths): void {
  const { source, saved, trash } = buckets;
  const isOverlapping =
    isInsideFolder(source, saved) ||
    isInsideFolder(source, trash) ||
    isInsideFolder(saved, trash) ||
    isInsideFolder(trash, saved);
  if (isOverlapping) {
    throw new Error(
      "Saved and Trash must be separate folders that don't contain your photos.",
    );
  }
}
