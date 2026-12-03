import { defaultHotkeys, hotkeyActions, type HotkeyAction } from './hotkeys';

export type MediaFilter = 'all' | 'photos' | 'videos';
export type SortOrder = 'name' | 'newest' | 'oldest' | 'largest';
export type Theme = 'dark' | 'light' | 'system';
export type ThumbnailSize = 'small' | 'medium' | 'large';
export type SelectionAfterSort = 'next' | 'sameDirection';

export const maxRecentFolders = 5;

export interface Settings {
  sourceFolder: string | null;
  /** Source folders opened before, most recent first. */
  recentFolders: string[];
  /** null means the default folder inside the source folder. */
  savedFolder: string | null;
  /** null means the default folder inside the source folder. */
  trashFolder: string | null;
  includeSubfolders: boolean;
  mediaFilter: MediaFilter;
  sortOrder: SortOrder;
  theme: Theme;
  animations: boolean;
  autoplayVideos: boolean;
  muteVideos: boolean;
  thumbnailSize: ThumbnailSize;
  /** Which item is selected once the selected one is kept or trashed. */
  selectionAfterSort: SelectionAfterSort;
  confirmEmptyTrash: boolean;
  checkForUpdates: boolean;
  hotkeys: Record<HotkeyAction, string>;
}

export const defaultSettings: Settings = {
  sourceFolder: null,
  recentFolders: [],
  savedFolder: null,
  trashFolder: null,
  includeSubfolders: true,
  mediaFilter: 'all',
  sortOrder: 'name',
  theme: 'dark',
  animations: true,
  autoplayVideos: true,
  muteVideos: false,
  thumbnailSize: 'medium',
  selectionAfterSort: 'next',
  confirmEmptyTrash: true,
  checkForUpdates: true,
  hotkeys: defaultHotkeys,
};

const nullableStringKeys = [
  'sourceFolder',
  'savedFolder',
  'trashFolder',
] as const;
const booleanKeys = [
  'includeSubfolders',
  'animations',
  'autoplayVideos',
  'muteVideos',
  'confirmEmptyTrash',
  'checkForUpdates',
] as const;
const enumOptions = {
  mediaFilter: ['all', 'photos', 'videos'],
  sortOrder: ['name', 'newest', 'oldest', 'largest'],
  theme: ['dark', 'light', 'system'],
  thumbnailSize: ['small', 'medium', 'large'],
  selectionAfterSort: ['next', 'sameDirection'],
} as const;

/** Merges untrusted input over the defaults, dropping every invalid field. */
export function validateSettings(input: unknown): Settings {
  const settings: Settings = {
    ...defaultSettings,
    hotkeys: { ...defaultHotkeys },
  };
  if (typeof input !== 'object' || input === null) {
    return settings;
  }
  const record = input as Record<string, unknown>;
  const target = settings as unknown as Record<string, unknown>;

  for (const key of nullableStringKeys) {
    const value = record[key];
    if (value === null || (typeof value === 'string' && value !== '')) {
      target[key] = value;
    }
  }
  for (const key of booleanKeys) {
    if (typeof record[key] === 'boolean') target[key] = record[key];
  }
  for (const [key, options] of Object.entries(enumOptions)) {
    const value = record[key];
    if (
      typeof value === 'string' &&
      (options as readonly string[]).includes(value)
    ) {
      target[key] = value;
    }
  }
  if (Array.isArray(record.recentFolders)) {
    settings.recentFolders = [
      ...new Set(
        record.recentFolders.filter(
          (folder): folder is string =>
            typeof folder === 'string' && folder !== '',
        ),
      ),
    ].slice(0, maxRecentFolders);
  }
  if (typeof record.hotkeys === 'object' && record.hotkeys !== null) {
    const hotkeys = record.hotkeys as Record<string, unknown>;
    for (const action of hotkeyActions) {
      const value = hotkeys[action];
      if (typeof value === 'string' && value !== '') {
        settings.hotkeys[action] = value;
      }
    }
  }
  return settings;
}
