import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

/** Creates an empty temporary folder for a test. */
export function makeTempFolder(): Promise<string> {
  return fs.mkdtemp(path.join(os.tmpdir(), 'fotovio-test-'));
}

export async function writeFileIn(
  folder: string,
  relativePath: string,
  contents = 'x',
): Promise<string> {
  const filePath = path.join(folder, relativePath);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, contents);
  return filePath;
}

export async function pathExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}
