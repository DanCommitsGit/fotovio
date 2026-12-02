import type { ThumbnailSize } from '../../shared/settings';

/** Returns the path of a cached thumbnail, making it when it is missing. */
export async function getThumbnailPath(
  mediaPath: string,
  cacheDir: string,
  size: ThumbnailSize,
): Promise<string> {
  void mediaPath;
  void cacheDir;
  void size;
  throw new Error('Not implemented');
}
