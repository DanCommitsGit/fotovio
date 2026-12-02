import type { EditResult, VideoTrim } from '../../shared/ipc-contract';

/**
 * Re-encodes the video between the trim points over the original after
 * `backup` has copied the original into the app trash. `onProgress` receives a
 * fraction from 0 to 1.
 */
export async function trimVideo(
  mediaPath: string,
  trim: VideoTrim,
  backup: (filePath: string) => Promise<string>,
  onProgress: (fraction: number) => void,
): Promise<EditResult> {
  void mediaPath;
  void trim;
  void backup;
  void onProgress;
  throw new Error('Not implemented');
}

/** Returns the path of a cached H.264 copy of a video Chromium cannot play. */
export async function getPlayablePreviewPath(
  mediaPath: string,
  cacheDir: string,
): Promise<string> {
  void mediaPath;
  void cacheDir;
  throw new Error('Not implemented');
}
