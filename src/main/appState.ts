import path from 'node:path';
import type { BucketPaths } from '../shared/ipc-contract';
import { validateSettings, type Settings } from '../shared/settings';
import {
  assertSeparateBucketFolders,
  resolveBucketPaths,
} from './services/buckets';
import { Journal } from './services/journal';
import { withRecentFolder } from './services/recentFolders';
import { SettingsStore } from './services/settingsStore';

const folderSettingKeys: (keyof Settings)[] = [
  'sourceFolder',
  'savedFolder',
  'trashFolder',
];

/** Settings, bucket folders and the services that depend on the user data folder. */
class AppState {
  private currentSettings: Settings = validateSettings(null);
  private settingsStore!: SettingsStore;
  private readonly settingsListeners: ((settings: Settings) => void)[] = [];
  journal!: Journal;
  cacheDir!: string;

  async initialize(userDataDir: string): Promise<void> {
    this.settingsStore = new SettingsStore(userDataDir);
    this.journal = new Journal(userDataDir);
    this.cacheDir = path.join(userDataDir, 'media-cache');
    const settings = await this.settingsStore.load();
    // Settings saved before recent folders existed still have their open folder.
    if (settings.sourceFolder && settings.recentFolders.length === 0) {
      settings.recentFolders = [settings.sourceFolder];
    }
    this.currentSettings = settings;
  }

  get settings(): Settings {
    return this.currentSettings;
  }

  /** Null until a source folder is chosen. */
  get buckets(): BucketPaths | null {
    const { sourceFolder } = this.currentSettings;
    return sourceFolder
      ? resolveBucketPaths(sourceFolder, this.currentSettings)
      : null;
  }

  requireBuckets(): BucketPaths {
    const buckets = this.buckets;
    if (!buckets) throw new Error('No source folder is chosen');
    return buckets;
  }

  /** Calls back after every settings change. */
  onSettingsChanged(listener: (settings: Settings) => void): void {
    this.settingsListeners.push(listener);
  }

  /**
   * Opening a source folder also moves it to the top of the recent folders.
   * Throws, changing nothing, when a change to a folder would make the folders
   * overlap as `assertSeparateBucketFolders` describes.
   */
  async updateSettings(partial: Partial<Settings>): Promise<Settings> {
    const merged = {
      ...this.currentSettings,
      ...partial,
      hotkeys: { ...this.currentSettings.hotkeys, ...partial.hotkeys },
    };
    if (partial.sourceFolder) {
      merged.recentFolders = withRecentFolder(
        merged.recentFolders,
        partial.sourceFolder,
      );
    }
    const settings = validateSettings(merged);
    const changesFolders = folderSettingKeys.some((key) => key in partial);
    if (changesFolders && settings.sourceFolder) {
      assertSeparateBucketFolders(
        resolveBucketPaths(settings.sourceFolder, settings),
      );
    }
    this.currentSettings = settings;
    await this.settingsStore.save(this.currentSettings);
    for (const listener of this.settingsListeners) {
      listener(this.currentSettings);
    }
    return this.currentSettings;
  }
}

export const appState = new AppState();
