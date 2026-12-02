import path from 'node:path';

/** Resolves a path and lowercases it on Windows so it can be compared. */
export function comparablePath(filePath: string): string {
  const resolved = path.resolve(filePath);
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

export function isSamePath(first: string, second: string): boolean {
  return comparablePath(first) === comparablePath(second);
}

/** True when `filePath` is `folder` itself or anywhere below it. */
export function isInsideFolder(filePath: string, folder: string): boolean {
  const relative = path.relative(
    comparablePath(folder),
    comparablePath(filePath),
  );
  return (
    relative === '' ||
    (!relative.startsWith('..') && !path.isAbsolute(relative))
  );
}
