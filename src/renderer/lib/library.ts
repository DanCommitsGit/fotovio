import type { MediaItem } from '../../shared/ipc-contract';
import type { MediaFilter, SortOrder } from '../../shared/settings';

export function filterItems<T extends Pick<MediaItem, 'kind'>>(
  items: T[],
  filter: MediaFilter,
): T[] {
  if (filter === 'all') return items;
  const kind = filter === 'photos' ? 'photo' : 'video';
  return items.filter((item) => item.kind === kind);
}

function compareNames(first: MediaItem, second: MediaItem): number {
  return first.relativePath.localeCompare(second.relativePath, undefined, {
    numeric: true,
    sensitivity: 'base',
  });
}

/** Returns a sorted copy. Ties fall back to the name. */
export function sortItems<T extends MediaItem>(
  items: T[],
  order: SortOrder,
): T[] {
  const byOrder: Record<SortOrder, (first: T, second: T) => number> = {
    name: () => 0,
    newest: (first, second) => second.modifiedAtMs - first.modifiedAtMs,
    oldest: (first, second) => first.modifiedAtMs - second.modifiedAtMs,
    largest: (first, second) => second.sizeBytes - first.sizeBytes,
  };
  return [...items].sort(
    (first, second) =>
      byOrder[order](first, second) || compareNames(first, second),
  );
}

export type MoveDirection = 'forward' | 'backward';

/**
 * The path to select once `path` leaves the list: the neighbour in `direction`,
 * else the one on the other side.
 */
export function pathAfterRemoval(
  paths: string[],
  path: string,
  direction: MoveDirection = 'forward',
): string | null {
  const index = paths.indexOf(path);
  if (index === -1) return paths[0] ?? null;
  const next = paths[index + 1];
  const previous = paths[index - 1];
  return (
    (direction === 'forward' ? (next ?? previous) : (previous ?? next)) ?? null
  );
}

/** The path `offset` places away from `path`, clamped to the list. */
export function pathAtOffset(
  paths: string[],
  path: string | null,
  offset: number,
): string | null {
  if (paths.length === 0) return null;
  const index = path === null ? -1 : paths.indexOf(path);
  if (index === -1) return paths[0];
  return paths[Math.min(Math.max(index + offset, 0), paths.length - 1)];
}
