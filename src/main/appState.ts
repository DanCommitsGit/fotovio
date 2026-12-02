import path from 'node:path';
import type { BucketPaths } from '../shared/ipc-contract';
import { validateSettings, type Settings } from '../shared/settings';
import { resolveBucketPaths } from './services/buckets';
import { Journal } from './services/journal';
import { SettingsStore } from './services/settingsStore';

/** Settings, bucket folders and the services that depend on the user data folder. */
class AppState {
  private currentSettings: Settings = validateSettings(null);
  private settingsStore!: SettingsStore;
  journal!: Journal;
  cacheDir!: string;

  async initialize(userDataDir: string): Promise<void> {
    this.settingsStore = new SettingsStore(userDataDir);
    this.journal = new Journal(userDataDir);
    this.cacheDir = path.join(userDataDir, 'media-cache');
    this.currentSettings = await this.settingsStore.load();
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

  async updateSettings(partial: Partial<Settings>): Promise<Settings> {
    const merged = {
      ...this.currentSettings,
      ...partial,
      hotkeys: { ...this.currentSettings.hotkeys, ...partial.hotkeys },
    };
    this.currentSettings = validateSettings(merged);
    await this.settingsStore.save(this.currentSettings);
    return this.currentSettings;
  }
}

export const appState = new AppState();
