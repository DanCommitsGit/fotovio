import type { BucketPaths } from '../shared/ipc-contract';
import type { MediaRoute } from '../shared/media-url';
import { isInsideFolder } from './pathUtils';

/**
 * True when the media protocol may serve `filePath` on `route`: anything inside
 * the source folder or a bucket folder, and thumbnails inside a recent folder.
 */
export function isServablePath(
  filePath: string,
  route: MediaRoute,
  buckets: BucketPaths | null,
  recentFolders: string[],
): boolean {
  const managedFolders = buckets
    ? [buckets.source, buckets.saved, buckets.trash]
    : [];
  const servableFolders =
    route === 'thumb' ? [...managedFolders, ...recentFolders] : managedFolders;
  return servableFolders.some((folder) => isInsideFolder(filePath, folder));
}
