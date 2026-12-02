import fs from 'node:fs/promises';
import { constants } from 'node:fs';
import path from 'node:path';

async function exists(filePath: string): Promise<boolean> {
  try {
    await fs.lstat(filePath);
    return true;
  } catch {
    return false;
  }
}

/** Returns `targetPath`, or 'name (1).ext', 'name (2).ext'... when it is taken. */
export async function uniqueDestinationPath(
  targetPath: string,
): Promise<string> {
  if (!(await exists(targetPath))) return targetPath;
  const { dir, name, ext } = path.parse(targetPath);
  for (let counter = 1; ; counter++) {
    const candidate = path.join(dir, `${name} (${counter})${ext}`);
    if (!(await exists(candidate))) return candidate;
  }
}

/**
 * Copies without overwriting. The exclusive flag makes the final write atomic;
 * the name check before it only picks a likely free name.
 */
export async function copyFile(
  fromPath: string,
  toPath: string,
): Promise<string> {
  await fs.mkdir(path.dirname(toPath), { recursive: true });
  for (;;) {
    const destination = await uniqueDestinationPath(toPath);
    try {
      await fs.copyFile(fromPath, destination, constants.COPYFILE_EXCL);
      return destination;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    }
  }
}

/**
 * Moves a file without overwriting anything and returns its final path.
 * shortcut: the same-drive rename checks for a free name first and then renames,
 * so a file created in between could be replaced; upgrade if two writers share
 * a bucket folder.
 */
export async function moveFile(
  fromPath: string,
  toPath: string,
): Promise<string> {
  await fs.mkdir(path.dirname(toPath), { recursive: true });
  const destination = await uniqueDestinationPath(toPath);
  try {
    await fs.rename(fromPath, destination);
    return destination;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EXDEV') throw error;
  }
  const copiedPath = await copyFile(fromPath, destination);
  const [originalStats, copyStats] = await Promise.all([
    fs.stat(fromPath),
    fs.stat(copiedPath),
  ]);
  if (originalStats.size !== copyStats.size) {
    await fs.unlink(copiedPath);
    throw new Error(`Copy of ${fromPath} is incomplete`);
  }
  await fs.unlink(fromPath);
  return copiedPath;
}
