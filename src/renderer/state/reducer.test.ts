import { describe, expect, it } from 'vitest';
import type { MediaItem } from '../../shared/ipc-contract';
import { initialState, reducer } from './reducer';
import type { AppState } from './types';

function item(name: string): MediaItem {
  return {
    path: `C:\\p\\${name}`,
    relativePath: name,
    name,
    extension: 'jpg',
    kind: 'photo',
    sizeBytes: 1,
    modifiedAtMs: 1,
  };
}

const stateWithItems: AppState = {
  ...initialState,
  items: [item('a.jpg'), item('b.jpg')],
  selectedPath: 'C:\\p\\a.jpg',
};

describe('reducer itemSorted', () => {
  it('removes the item at once without animation', () => {
    const next = reducer(stateWithItems, {
      type: 'itemSorted',
      path: 'C:\\p\\a.jpg',
      action: 'keep',
      nextPath: 'C:\\p\\b.jpg',
      animate: false,
    });
    expect(next.items.map((entry) => entry.name)).toEqual(['b.jpg']);
    expect(next.counts.saved).toBe(1);
    expect(next.selectedPath).toBe('C:\\p\\b.jpg');
  });

  it('keeps the item until it is removed when animating', () => {
    const sorted = reducer(stateWithItems, {
      type: 'itemSorted',
      path: 'C:\\p\\a.jpg',
      action: 'trash',
      nextPath: 'C:\\p\\b.jpg',
      animate: true,
    });
    expect(sorted.items).toHaveLength(2);
    expect(sorted.leaving).toEqual({ 'C:\\p\\a.jpg': 'trash' });
    expect(sorted.counts.trash).toBe(1);
    const removed = reducer(sorted, {
      type: 'itemRemoved',
      path: 'C:\\p\\a.jpg',
    });
    expect(removed.items).toHaveLength(1);
    expect(removed.leaving).toEqual({});
  });

  it('leaves a selection the user moved elsewhere alone', () => {
    const next = reducer(
      { ...stateWithItems, selectedPath: 'C:\\p\\b.jpg' },
      {
        type: 'itemSorted',
        path: 'C:\\p\\a.jpg',
        action: 'keep',
        nextPath: 'C:\\p\\z.jpg',
        animate: false,
      },
    );
    expect(next.selectedPath).toBe('C:\\p\\b.jpg');
  });
});

describe('reducer folderChanged', () => {
  it('clears the previous folder but keeps settings and layout', () => {
    const settings = { theme: 'light' } as AppState['settings'];
    const next = reducer(
      {
        ...stateWithItems,
        settings,
        tab: 'trash',
        largeViewOpen: true,
        editing: true,
        settingsOpen: true,
        columns: 4,
      },
      { type: 'folderChanged' },
    );
    expect(next).toEqual({
      ...initialState,
      settings,
      settingsOpen: true,
      columns: 4,
    });
  });
});
