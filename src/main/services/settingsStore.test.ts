import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { defaultSettings, validateSettings } from '../../shared/settings';
import { SettingsStore } from './settingsStore';
import { makeTempFolder } from './testFolders';

let root: string;

beforeEach(async () => {
  root = await makeTempFolder();
});

afterEach(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

describe('SettingsStore', () => {
  it('returns defaults when nothing is saved', async () => {
    expect(await new SettingsStore(root).load()).toEqual(defaultSettings);
  });

  it('round-trips settings', async () => {
    const store = new SettingsStore(path.join(root, 'nested'));
    const settings = {
      ...defaultSettings,
      theme: 'light' as const,
      sourceFolder: 'C:\\Photos',
    };
    await store.save(settings);
    expect(await store.load()).toEqual(settings);
    await expect(
      fs.access(path.join(root, 'nested', 'settings.json.tmp')),
    ).rejects.toThrow();
  });

  it('falls back to defaults for a corrupt file', async () => {
    await fs.writeFile(path.join(root, 'settings.json'), '{not json');
    expect(await new SettingsStore(root).load()).toEqual(defaultSettings);
  });
});

describe('validateSettings', () => {
  it('drops invalid fields and keeps valid ones', () => {
    const settings = validateSettings({
      theme: 'purple',
      sortOrder: 'newest',
      animations: 'yes',
      muteVideos: true,
      sourceFolder: 42,
      hotkeys: { keep: 'k', trash: 5, bogus: 'x' },
    });
    expect(settings.theme).toBe('dark');
    expect(settings.sortOrder).toBe('newest');
    expect(settings.animations).toBe(true);
    expect(settings.muteVideos).toBe(true);
    expect(settings.sourceFolder).toBeNull();
    expect(settings.hotkeys.keep).toBe('k');
    expect(settings.hotkeys.trash).toBe('Delete');
    expect(settings.hotkeys).not.toHaveProperty('bogus');
  });

  it('keeps a valid selectionAfterSort and drops an invalid one', () => {
    expect(
      validateSettings({ selectionAfterSort: 'sameDirection' })
        .selectionAfterSort,
    ).toBe('sameDirection');
    expect(
      validateSettings({ selectionAfterSort: 'last' }).selectionAfterSort,
    ).toBe('next');
  });

  it('plays videos with sound by default', () => {
    expect(validateSettings({}).muteVideos).toBe(false);
  });

  it('does not share the default hotkeys object', () => {
    validateSettings(null).hotkeys.keep = 'changed';
    expect(defaultSettings.hotkeys.keep).toBe('Enter');
  });
});
