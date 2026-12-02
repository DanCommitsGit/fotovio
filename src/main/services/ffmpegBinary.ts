import { spawn } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';

/** Path of the ffmpeg executable, inside `app.asar.unpacked` when packaged. */
export function getFfmpegPath(): string {
  if (!ffmpegPath) throw new Error('ffmpeg is not available on this platform');
  return ffmpegPath.replace('app.asar', 'app.asar.unpacked');
}

const stderrTailLength = 2000;

interface FfmpegExit {
  code: number | null;
  stderr: string;
}

function spawnFfmpeg(
  args: string[],
  onStdoutLine?: (line: string) => void,
): Promise<FfmpegExit> {
  return new Promise((resolve, reject) => {
    const child = spawn(getFfmpegPath(), args, {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stderr = '';
    let stdoutBuffer = '';
    child.stderr.on('data', (chunk: Buffer) => {
      stderr = (stderr + chunk.toString()).slice(-stderrTailLength * 4);
    });
    child.stdout.on('data', (chunk: Buffer) => {
      stdoutBuffer += chunk.toString();
      const lines = stdoutBuffer.split(/\r?\n/);
      stdoutBuffer = lines.pop() ?? '';
      lines.forEach((line) => onStdoutLine?.(line));
    });
    child.on('error', reject);
    child.on('close', (code) => resolve({ code, stderr }));
  });
}

/**
 * Runs ffmpeg and rejects with the end of its error output on a non-zero exit.
 * `onProgress` receives the encoded time in seconds.
 */
export async function runFfmpeg(
  args: string[],
  onProgress?: (encodedSeconds: number) => void,
): Promise<void> {
  const progressArgs = onProgress ? ['-progress', 'pipe:1', '-nostats'] : [];
  const { code, stderr } = await spawnFfmpeg(
    ['-hide_banner', '-y', ...progressArgs, ...args],
    (line) => {
      const match = /^out_time_us=(\d+)/.exec(line);
      if (match) onProgress?.(Number(match[1]) / 1_000_000);
    },
  );
  if (code !== 0) {
    throw new Error(
      `ffmpeg failed (${code}): ${stderr.slice(-stderrTailLength)}`,
    );
  }
}

/** Duration in seconds, read from the banner ffmpeg prints for an input. */
export async function probeDurationSeconds(mediaPath: string): Promise<number> {
  // ffmpeg exits non-zero when no output is given; the banner is still printed.
  const { stderr } = await spawnFfmpeg(['-hide_banner', '-i', mediaPath]);
  const match = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderr);
  if (!match) throw new Error('Could not read the video duration');
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
}
