import fs from 'node:fs/promises';
import path from 'node:path';
import type { EditResult, VideoTrim } from '../../shared/ipc-contract';
import { isTrimmableVideo } from '../../shared/media-types';
import { cacheKey, ensureCached } from './cacheJobs';
import { probeDurationSeconds, runFfmpeg } from './ffmpegBinary';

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
  if (!isTrimmableVideo(mediaPath)) {
    throw new Error("Trimming isn't available for this format");
  }
  const duration = await probeDurationSeconds(mediaPath);
  const { startSeconds, endSeconds } = trim;
  const isValid =
    Number.isFinite(startSeconds) &&
    Number.isFinite(endSeconds) &&
    startSeconds >= 0 &&
    startSeconds < endSeconds &&
    endSeconds <= duration + 0.05;
  if (!isValid) throw new Error('The trim range is outside the video');

  const backupPath = await backup(mediaPath);
  const { dir, name, ext } = path.parse(mediaPath);
  const temporaryPath = path.join(dir, `${name}.fotovio-trim${ext}`);
  const length = endSeconds - startSeconds;
  try {
    // Output-side -ss and -t cut frame-accurately because the video is re-encoded.
    await runFfmpeg(
      [
        '-i',
        mediaPath,
        '-ss',
        String(startSeconds),
        '-t',
        String(length),
        '-c:v',
        'libx264',
        '-crf',
        '18',
        '-preset',
        'medium',
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-map_metadata',
        '0',
        '-movflags',
        '+faststart',
        temporaryPath,
      ],
      (encodedSeconds) => onProgress(Math.min(1, encodedSeconds / length)),
    );
    await fs.rename(temporaryPath, mediaPath);
  } catch (error) {
    await fs.rm(temporaryPath, { force: true });
    throw error;
  }
  onProgress(1);
  return { newPath: mediaPath, backupPath };
}

/** Returns the path of a cached H.264 copy of a video Chromium cannot play. */
export async function getPlayablePreviewPath(
  mediaPath: string,
  cacheDir: string,
): Promise<string> {
  const key = await cacheKey(mediaPath, 'preview');
  return ensureCached(cacheDir, 'previews', key, 'mp4', (temporaryPath) =>
    runFfmpeg([
      '-i',
      mediaPath,
      '-vf',
      "scale='min(1920,iw)':-2",
      '-c:v',
      'libx264',
      '-crf',
      '23',
      '-preset',
      'veryfast',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-movflags',
      '+faststart',
      temporaryPath,
    ]),
  );
}
