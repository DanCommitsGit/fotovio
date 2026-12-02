import fs from 'node:fs/promises';
import path from 'node:path';
import type { MediaItem } from '../../shared/ipc-contract';
import { extensionOf, mediaKindForPath } from '../../shared/media-types';
import { isSamePath } from '../pathUtils';

export async function scanMedia(
  rootFolder: string,
  skippedFolders: string[],
  includeSubfolders: boolean,
): Promise<MediaItem[]> {
  const items: MediaItem[] = [];

  async function walk(folder: string): Promise<void> {
    let entries;
    try {
      entries = await fs.readdir(folder, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const entryPath = path.join(folder, entry.name);
      if (entry.isDirectory()) {
        const isHidden = entry.name.startsWith('.');
        const isBucket = skippedFolders.some((skipped) =>
          isSamePath(skipped, entryPath),
        );
        if (includeSubfolders && !isHidden && !isBucket) {
          await walk(entryPath);
        }
        continue;
      }
      if (!entry.isFile()) continue;
      const kind = mediaKindForPath(entry.name);
      if (kind === null) continue;
      try {
        const stats = await fs.stat(entryPath);
        items.push({
          path: entryPath,
          relativePath: path.relative(rootFolder, entryPath),
          name: entry.name,
          extension: extensionOf(entry.name),
          kind,
          sizeBytes: stats.size,
          modifiedAtMs: stats.mtimeMs,
        });
      } catch {
        // Unreadable entries are left out.
      }
    }
  }

  await walk(rootFolder);
  return items;
}
