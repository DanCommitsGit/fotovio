import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const maxConcurrentJobs = 4;
let runningJobs = 0;
const waitingJobs: (() => void)[] = [];
const jobsByTarget = new Map<string, Promise<string>>();

async function runLimited<T>(job: () => Promise<T>): Promise<T> {
  if (runningJobs >= maxConcurrentJobs) {
    await new Promise<void>((resolve) => waitingJobs.push(resolve));
  }
  runningJobs++;
  try {
    return await job();
  } finally {
    runningJobs--;
    waitingJobs.shift()?.();
  }
}

/** Cache key from the file's path, modification time and size plus a variant label. */
export async function cacheKey(
  mediaPath: string,
  variant: string,
): Promise<string> {
  const stats = await fs.stat(mediaPath);
  return createHash('sha1')
    .update(`${mediaPath}|${variant}|${stats.mtimeMs}|${stats.size}`)
    .digest('hex');
}

/**
 * Returns `<cacheDir>/<folder>/<key>.<extension>`, calling `produce` with a
 * temporary path to make it when missing. At most four jobs run at once and
 * concurrent requests for the same file share one job.
 */
export async function ensureCached(
  cacheDir: string,
  folder: string,
  key: string,
  extension: string,
  produce: (temporaryPath: string) => Promise<void>,
): Promise<string> {
  const target = path.join(cacheDir, folder, `${key}.${extension}`);
  const existing = jobsByTarget.get(target);
  if (existing) return existing;

  const job = (async () => {
    try {
      await fs.access(target);
      return target;
    } catch {
      // Not cached yet.
    }
    return runLimited(async () => {
      await fs.mkdir(path.dirname(target), { recursive: true });
      const temporaryPath = path.join(
        path.dirname(target),
        `${key}.tmp.${extension}`,
      );
      try {
        await produce(temporaryPath);
        await fs.rename(temporaryPath, target);
      } catch (error) {
        await fs.rm(temporaryPath, { force: true });
        throw error;
      }
      return target;
    });
  })().finally(() => jobsByTarget.delete(target));
  jobsByTarget.set(target, job);
  return job;
}
