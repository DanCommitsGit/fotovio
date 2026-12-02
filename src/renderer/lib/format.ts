const units = ['B', 'KB', 'MB', 'GB', 'TB'];

/** Formats a byte count such as 1536 as "1.5 KB". */
export function formatBytes(bytes: number): string {
  let value = Math.max(bytes, 0);
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex++;
  }
  const digits = unitIndex === 0 || value >= 10 ? 0 : 1;
  return `${value.toFixed(digits)} ${units[unitIndex]}`;
}

/** The last segment of a Windows or POSIX path. */
export function baseName(filePath: string): string {
  const segments = filePath.split(/[\\/]/).filter((segment) => segment !== '');
  return segments[segments.length - 1] ?? filePath;
}

/** The message of an error thrown by an IPC call, without Electron's wrapper text. */
export function errorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message
    .replace(/^Error invoking remote method '[^']*': /, '')
    .replace(/^Error: /, '');
}
