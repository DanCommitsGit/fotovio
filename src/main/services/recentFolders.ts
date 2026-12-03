import fs from 'node:fs/promises';
import path from 'node:path';
import type { MediaItem, RecentFolder } from '../../shared/ipc-contract';
import { extensionOf, mediaKindForPath } from '../../shared/media-types';
import { maxRecentFolders } from '../../shared/settings';
import { isSamePath } from '../pathUtils';

const previewItemCount = 4;

/** Puts `folder` first in the recent folders, without duplicates. */
export function withRecentFolder(
  recentFolders: string[],
  folder: string,
): string[] {
  return [
    folder,
    ...recentFolders.filter((recent) => !isSamePath(recent, folder)),
  ].slice(0, maxRecentFolders);
}

export async function isFolder(folder: string): Promise<boolean> {
  try {
    return (await fs.stat(folder)).isDirectory();
  } catch {
    return false;
  }
}

// shortcut: reads only the folder's top level, so a folder whose photos are all in subfolders shows no previews. Walk subfolders if that turns out to be common.
async function readPreviewItems(folder: string): Promise<MediaItem[]> {
  let names: string[];
  try {
    names = await fs.readdir(folder);
  } catch {
    return [];
  }
  const photoNames = names
    .filter((name) => mediaKindForPath(name) === 'photo')
    .sort((first, second) => first.localeCompare(second));
  const items: MediaItem[] = [];
  for (const name of photoNames) {
    if (items.length === previewItemCount) break;
    const itemPath = path.join(folder, name);
    try {
      const stats = await fs.stat(itemPath);
      if (!stats.isFile()) continue;
      items.push({
        path: itemPath,
        relativePath: name,
        name,
        extension: extensionOf(name),
        kind: 'photo',
        sizeBytes: stats.size,
        modifiedAtMs: stats.mtimeMs,
      });
    } catch {
      // Unreadable entries are left out.
    }
  }
  return items;
}

export async function listRecentFolders(
  recentFolders: string[],
): Promise<RecentFolder[]> {
  return Promise.all(
    recentFolders.map(async (folder) => {
      const exists = await isFolder(folder);
      return {
        path: folder,
        exists,
        previewItems: exists ? await readPreviewItems(folder) : [],
      };
    }),
  );
}
