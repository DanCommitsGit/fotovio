import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import ffmpegPath from 'ffmpeg-static';
import { createWorkspace } from './workspace';
import type { Workspace } from './workspace';

const execFileAsync = promisify(execFile);

export const videoName = 'd.mp4';

/** Writes an H.264 test-pattern video that Chromium plays without conversion. */
export async function writeVideo(
  filePath: string,
  seconds: number,
): Promise<void> {
  if (!ffmpegPath) throw new Error('ffmpeg is not available on this platform');
  await execFileAsync(ffmpegPath, [
    '-f',
    'lavfi',
    '-i',
    `testsrc=duration=${seconds}:size=320x240:rate=25`,
    '-f',
    'lavfi',
    '-i',
    `sine=frequency=440:duration=${seconds}`,
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-shortest',
    filePath,
  ]);
}

/** The usual workspace plus one 30-second video, sorted after the images. */
export async function createVideoWorkspace(): Promise<Workspace> {
  const workspace = await createWorkspace();
  await writeVideo(path.join(workspace.sourceFolder, videoName), 30);
  return workspace;
}
