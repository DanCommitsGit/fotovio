import type {
  BucketEntry,
  BucketName,
  BucketPaths,
  MediaItem,
} from '../../shared/ipc-contract';
import type { Settings } from '../../shared/settings';

export type Tab = 'library' | BucketName;

export type SortAction = 'keep' | 'trash';

/** Files waiting for the user to confirm sending them to the system trash. `paths` is null for every file in the app trash. */
export interface TrashConfirmation {
  paths: string[] | null;
  count: number;
}

export interface AppState {
  settings: Settings | null;
  buckets: BucketPaths | null;
  /** True while the source folder is being scanned. */
  scanning: boolean;
  /** Every scanned item, before the filter and sort order are applied. */
  items: MediaItem[];
  bucketEntries: Record<BucketName, BucketEntry[]>;
  counts: Record<BucketName, number>;
  tab: Tab;
  largeViewOpen: boolean;
  editing: boolean;
  settingsOpen: boolean;
  trashConfirmation: TrashConfirmation | null;
  selectedPath: string | null;
  bucketSelectedPath: string | null;
  /** Items that were just kept or trashed and are still fading or sliding out. */
  leaving: Record<string, SortAction>;
  /** Number of tiles in a grid row. */
  columns: number;
  errorMessage: string | null;
  /** Whether the main process has a keep or trash to undo. */
  canUndo: boolean;
}

export type Action =
  | { type: 'settingsLoaded'; settings: Settings }
  | {
      type: 'scanned';
      buckets: BucketPaths;
      items: MediaItem[];
      saved: BucketEntry[];
      trash: BucketEntry[];
    }
  | { type: 'scanningChanged'; scanning: boolean }
  | { type: 'bucketLoaded'; bucket: BucketName; entries: BucketEntry[] }
  | { type: 'tabChanged'; tab: Tab }
  | { type: 'selected'; path: string | null }
  | { type: 'bucketSelected'; path: string | null }
  | { type: 'largeViewChanged'; open: boolean }
  | { type: 'editingChanged'; editing: boolean }
  | { type: 'settingsOpenChanged'; open: boolean }
  | { type: 'trashConfirmationChanged'; confirmation: TrashConfirmation | null }
  | {
      type: 'itemSorted';
      path: string;
      action: SortAction;
      nextPath: string | null;
      animate: boolean;
    }
  | { type: 'itemRemoved'; path: string }
  | { type: 'bucketEntryRemoved'; bucket: BucketName; path: string }
  | { type: 'columnsChanged'; columns: number }
  | { type: 'errorChanged'; message: string | null }
  | { type: 'canUndoChanged'; canUndo: boolean }
  | { type: 'folderChanged' };
