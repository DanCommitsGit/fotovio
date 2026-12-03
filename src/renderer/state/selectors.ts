import type {
  BucketEntry,
  BucketName,
  MediaItem,
} from '../../shared/ipc-contract';
import type { MediaFilter, SortOrder } from '../../shared/settings';
import { filterItems, sortItems } from '../lib/library';
import type { AppState } from './types';

function memoizeLast<Item extends MediaItem>() {
  let lastItems: Item[] | null = null;
  let lastFilter: MediaFilter | null = null;
  let lastOrder: SortOrder | null = null;
  let lastResult: Item[] = [];
  return (items: Item[], filter: MediaFilter, order: SortOrder): Item[] => {
    if (items !== lastItems || filter !== lastFilter || order !== lastOrder) {
      lastResult = sortItems(filterItems(items, filter), order);
      lastItems = items;
      lastFilter = filter;
      lastOrder = order;
    }
    return lastResult;
  };
}

const sortedLibrary = memoizeLast<MediaItem>();
const sortedSaved = memoizeLast<BucketEntry>();
const sortedTrash = memoizeLast<BucketEntry>();

/** Library items after the filter and sort order, including ones still animating out. */
export function getVisibleItems(state: AppState): MediaItem[] {
  if (!state.settings) return [];
  return sortedLibrary(
    state.items,
    state.settings.mediaFilter,
    state.settings.sortOrder,
  );
}

/** Library items the user can still move to or select. */
export function getNavigableItems(state: AppState): MediaItem[] {
  const visibleItems = getVisibleItems(state);
  return Object.keys(state.leaving).length === 0
    ? visibleItems
    : visibleItems.filter((item) => !(item.path in state.leaving));
}

/** The selected library path, or the first item when nothing valid is selected. */
export function getSelectedPath(state: AppState): string | null {
  const navigableItems = getNavigableItems(state);
  const isSelectable = navigableItems.some(
    (item) => item.path === state.selectedPath,
  );
  return isSelectable ? state.selectedPath : (navigableItems[0]?.path ?? null);
}

export function getSelectedItem(state: AppState): MediaItem | null {
  const path = getSelectedPath(state);
  return getNavigableItems(state).find((item) => item.path === path) ?? null;
}

export function getBucketList(
  state: AppState,
  bucket: BucketName,
): BucketEntry[] {
  if (!state.settings) return [];
  const sorted = bucket === 'saved' ? sortedSaved : sortedTrash;
  return sorted(state.bucketEntries[bucket], 'all', state.settings.sortOrder);
}

export function getBucketSelectedPath(
  state: AppState,
  bucket: BucketName,
): string | null {
  const entries = getBucketList(state, bucket);
  const isSelectable = entries.some(
    (entry) => entry.path === state.bucketSelectedPath,
  );
  return isSelectable ? state.bucketSelectedPath : (entries[0]?.path ?? null);
}

const noItemsOfKind: Record<MediaFilter, string> = {
  photos: 'No photos',
  videos: 'No videos',
  all: 'No photos or videos',
};

/** What the library grid says instead of tiles, or null when it has tiles to show. */
export function getLibraryEmptyMessage(state: AppState): string | null {
  if (!state.settings || getVisibleItems(state).length > 0) return null;
  if (state.scanning && state.items.length === 0) return 'Loading…';
  if (state.items.length > 0) return noItemsOfKind[state.settings.mediaFilter];
  const hasSortedItems = state.counts.saved + state.counts.trash > 0;
  return hasSortedItems ? 'All sorted' : 'No photos or videos';
}

/** Library items left after the filter, not counting ones animating out. */
export function getRemainingCount(state: AppState): number {
  return getNavigableItems(state).length;
}
