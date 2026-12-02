import path from 'node:path';
import type { BucketPaths } from '../../shared/ipc-contract';
import type { Settings } from '../../shared/settings';

export const defaultSavedFolderName = 'Fotovio Saved';
export const defaultTrashFolderName = 'Fotovio Trash';

export function resolveBucketPaths(
  sourceFolder: string,
  settings: Pick<Settings, 'savedFolder' | 'trashFolder'>,
): BucketPaths {
  const source = path.resolve(sourceFolder);
  const parent = path.dirname(source);
  // A drive or filesystem root has no sibling location.
  const bucketParent = parent === source ? source : parent;
  return {
    source,
    saved: settings.savedFolder
      ? path.resolve(settings.savedFolder)
      : path.join(bucketParent, defaultSavedFolderName),
    trash: settings.trashFolder
      ? path.resolve(settings.trashFolder)
      : path.join(bucketParent, defaultTrashFolderName),
  };
}
