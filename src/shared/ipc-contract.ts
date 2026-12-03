import type { MediaKind } from './media-types';
import type { Settings } from './settings';

export type { MediaKind };

export interface MediaItem {
  path: string;
  /** Path relative to the source folder. */
  relativePath: string;
  name: string;
  /** Lowercase, without the dot. */
  extension: string;
  kind: MediaKind;
  sizeBytes: number;
  modifiedAtMs: number;
}

export interface BucketPaths {
  source: string;
  saved: string;
  trash: string;
}

export interface LibraryScan {
  buckets: BucketPaths;
  items: MediaItem[];
}

export interface RecentFolder {
  path: string;
  exists: boolean;
  /** The first few photos directly inside the folder, by name. */
  previewItems: MediaItem[];
}

export interface BucketEntry extends MediaItem {
  /** Where the file was before it was moved into the bucket, if known. */
  originalPath: string | null;
  movedAtMs: number | null;
}

export type JournalOperation =
  | 'keep'
  | 'trash'
  | 'restore'
  | 'undo'
  | 'edit-backup'
  | 'system-trash';

export interface MoveRecord {
  journalId: string;
  operation: JournalOperation;
  fromPath: string;
  toPath: string;
}

export interface ImageEdits {
  rotateDegrees: 0 | 90 | 180 | 270;
  flipHorizontal: boolean;
  flipVertical: boolean;
  /** In pixels of the upright original. */
  crop: { left: number; top: number; width: number; height: number } | null;
  /** 1 leaves the image unchanged. */
  brightness: number;
  /** 1 leaves the image unchanged. */
  contrast: number;
  /** 1 leaves the image unchanged. */
  saturation: number;
}

export interface VideoTrim {
  startSeconds: number;
  endSeconds: number;
}

export interface EditResult {
  newPath: string;
  backupPath: string;
}

export interface EmptyTrashResult {
  movedCount: number;
  failedPaths: string[];
}

export type BucketName = 'saved' | 'trash';

/** `downloading`: a newer version was found and is downloading in the background. */
export type UpdateCheckResult = 'upToDate' | 'downloading';

export const IpcChannel = {
  settingsGet: 'settings:get',
  settingsUpdate: 'settings:update',
  foldersChooseSource: 'folders:choose-source',
  foldersChoose: 'folders:choose',
  foldersListRecent: 'folders:list-recent',
  libraryScan: 'library:scan',
  libraryListBucket: 'library:list-bucket',
  sortingKeep: 'sorting:keep',
  sortingTrash: 'sorting:trash',
  sortingUndo: 'sorting:undo',
  sortingCanUndo: 'sorting:can-undo',
  sortingRestore: 'sorting:restore',
  trashEmptyToSystemTrash: 'trash:empty-to-system-trash',
  editingApplyImageEdits: 'editing:apply-image-edits',
  editingTrimVideo: 'editing:trim-video',
  editingTrimProgress: 'editing:trim-progress',
  mediaPreparePreview: 'media:prepare-preview',
  shellRevealInFolder: 'shell:reveal-in-folder',
  appGetVersion: 'app:get-version',
  appCanCheckForUpdates: 'app:can-check-for-updates',
  appCheckForUpdates: 'app:check-for-updates',
  menuCommand: 'menu:command',
} as const;

/** A File menu item the renderer carries out. */
export type MenuCommand =
  | { type: 'openFolder' }
  | { type: 'openRecentFolder'; path: string }
  | { type: 'closeFolder' }
  | { type: 'clearRecentFolders' }
  | { type: 'openSettings' };

export interface FotovioApi {
  settings: {
    get(): Promise<Settings>;
    update(partial: Partial<Settings>): Promise<Settings>;
  };
  folders: {
    /** Opens a folder dialog and saves the choice as the source folder. */
    chooseSourceFolder(): Promise<string | null>;
    chooseFolder(): Promise<string | null>;
    listRecent(): Promise<RecentFolder[]>;
  };
  library: {
    scan(): Promise<LibraryScan>;
    listBucket(bucket: BucketName): Promise<BucketEntry[]>;
  };
  sorting: {
    keep(path: string): Promise<MoveRecord>;
    trash(path: string): Promise<MoveRecord>;
    undo(): Promise<MoveRecord | null>;
    /** True while a keep or trash can be undone. */
    canUndo(): Promise<boolean>;
    /** Moves a bucket file back to where it came from, or to the source folder root. */
    restore(path: string): Promise<MoveRecord>;
  };
  trash: {
    /** Sends the given app-trash files to the system trash, or all of them when null. */
    emptyToSystemTrash(paths?: string[] | null): Promise<EmptyTrashResult>;
  };
  editing: {
    applyImageEdits(path: string, edits: ImageEdits): Promise<EditResult>;
    trimVideo(path: string, trim: VideoTrim): Promise<EditResult>;
    /** Calls back with a fraction from 0 to 1. Returns a function that stops listening. */
    onTrimProgress(callback: (fraction: number) => void): () => void;
  };
  media: {
    /** Returns a `fotovio-media` URL of an H.264 preview of the video. */
    preparePreview(path: string): Promise<string>;
  };
  shell: {
    revealInFolder(path: string): Promise<void>;
  };
  app: {
    getVersion(): Promise<string>;
    /** False in development builds and on platforms that cannot be updated. */
    canCheckForUpdates(): Promise<boolean>;
    checkForUpdates(): Promise<UpdateCheckResult>;
  };
  menu: {
    /** Calls back when a File menu item is chosen. Returns a function that stops listening. */
    onCommand(callback: (command: MenuCommand) => void): () => void;
  };
}
