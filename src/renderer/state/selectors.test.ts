import { describe, expect, it } from 'vitest';
import type { MediaItem } from '../../shared/ipc-contract';
import { defaultSettings } from '../../shared/settings';
import { initialState } from './reducer';
import { getLibraryEmptyMessage } from './selectors';
import type { AppState } from './types';

const photo: MediaItem = {
  path: 'C:\\p\\a.jpg',
  relativePath: 'a.jpg',
  name: 'a.jpg',
  extension: 'jpg',
  kind: 'photo',
  sizeBytes: 1,
  modifiedAtMs: 1,
};

const loadedState: AppState = { ...initialState, settings: defaultSettings };

describe('getLibraryEmptyMessage', () => {
  it('is null when there are tiles to show', () => {
    expect(getLibraryEmptyMessage({ ...loadedState, items: [photo] })).toBe(
      null,
    );
  });

  it('says Loading… during the first scan of a folder', () => {
    expect(getLibraryEmptyMessage({ ...loadedState, scanning: true })).toBe(
      'Loading…',
    );
  });

  it('names the filtered kind when the filter hides every item', () => {
    const videosOnly = {
      ...loadedState,
      settings: { ...defaultSettings, mediaFilter: 'videos' as const },
      items: [photo],
    };
    expect(getLibraryEmptyMessage(videosOnly)).toBe('No videos');
  });

  it('says All sorted once every item is in Saved or Trash', () => {
    const sortedState = { ...loadedState, counts: { saved: 2, trash: 1 } };
    expect(getLibraryEmptyMessage(sortedState)).toBe('All sorted');
  });

  it('says No photos or videos for a folder without media', () => {
    expect(getLibraryEmptyMessage(loadedState)).toBe('No photos or videos');
  });
});
