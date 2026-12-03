import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { validateSettings } from '../shared/settings';
import { appState } from './appState';
import { SettingsStore } from './services/settingsStore';
import { makeTempFolder } from './services/testFolders';

let root: string;

beforeEach(async () => {
  root = await makeTempFolder();
  await appState.initialize(path.join(root, 'userData'));
});

afterEach(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

describe('appState.updateSettings', () => {
  it('refuses a trash folder that contains the source folder and keeps the old settings', async () => {
    const source = path.join(root, 'Photos');
    await appState.updateSettings({ sourceFolder: source });

    await expect(
      appState.updateSettings({ trashFolder: root }),
    ).rejects.toThrow(
      "Saved and Trash must be separate folders that don't contain your photos.",
    );
    expect(appState.settings.trashFolder).toBeNull();
    expect(appState.buckets?.trash).toBe(path.join(source, 'Fotovio Trash'));
  });

  it('allows changes to other settings when saved folders already overlap', async () => {
    const userDataDir = path.join(root, 'userData');
    await new SettingsStore(userDataDir).save(
      validateSettings({
        sourceFolder: path.join(root, 'Photos'),
        trashFolder: root,
      }),
    );
    await appState.initialize(userDataDir);

    const settings = await appState.updateSettings({ mediaFilter: 'photos' });
    expect(settings.mediaFilter).toBe('photos');
  });
});
