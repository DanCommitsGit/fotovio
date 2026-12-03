import { describe, expect, it } from 'vitest';
import type { MediaItem } from '../../shared/ipc-contract';
import type { SortOrder } from '../../shared/settings';
import {
  filterItems,
  pathAfterRemoval,
  pathAtOffset,
  sortItems,
} from './library';

function item(name: string, overrides: Partial<MediaItem> = {}): MediaItem {
  return {
    path: `C:\\p\\${name}`,
    relativePath: name,
    name,
    extension: name.split('.').pop() ?? '',
    kind: 'photo',
    sizeBytes: 1,
    modifiedAtMs: 1,
    ...overrides,
  };
}

describe('filterItems', () => {
  const items = [item('a.jpg'), item('b.mp4', { kind: 'video' })];
  it('filters by kind', () => {
    expect(filterItems(items, 'all')).toHaveLength(2);
    expect(filterItems(items, 'photos').map((entry) => entry.name)).toEqual([
      'a.jpg',
    ]);
    expect(filterItems(items, 'videos').map((entry) => entry.name)).toEqual([
      'b.mp4',
    ]);
  });
});

describe('sortItems', () => {
  const items = [
    item('img10.jpg', { sizeBytes: 5, modifiedAtMs: 3 }),
    item('img2.jpg', { sizeBytes: 9, modifiedAtMs: 1 }),
    item('img1.jpg', { sizeBytes: 9, modifiedAtMs: 2 }),
  ];
  const names = (order: SortOrder) =>
    sortItems(items, order).map((entry) => entry.name);

  it('sorts names naturally', () => {
    expect(names('name')).toEqual(['img1.jpg', 'img2.jpg', 'img10.jpg']);
  });
  it('sorts by date and size, falling back to the name', () => {
    expect(names('newest')).toEqual(['img10.jpg', 'img1.jpg', 'img2.jpg']);
    expect(names('oldest')).toEqual(['img2.jpg', 'img1.jpg', 'img10.jpg']);
    expect(names('largest')).toEqual(['img1.jpg', 'img2.jpg', 'img10.jpg']);
  });
  it('does not change the input', () => {
    sortItems(items, 'largest');
    expect(items[0].name).toBe('img10.jpg');
  });
});

describe('path navigation', () => {
  const paths = ['a', 'b', 'c'];
  it('picks the next, else the previous, after a removal', () => {
    expect(pathAfterRemoval(paths, 'b')).toBe('c');
    expect(pathAfterRemoval(paths, 'c')).toBe('b');
    expect(pathAfterRemoval(['a'], 'a')).toBeNull();
  });
  it('picks the previous, else the next, after a removal going backward', () => {
    expect(pathAfterRemoval(paths, 'b', 'backward')).toBe('a');
    expect(pathAfterRemoval(paths, 'a', 'backward')).toBe('b');
    expect(pathAfterRemoval(['a'], 'a', 'backward')).toBeNull();
  });
  it('clamps offsets to the list', () => {
    expect(pathAtOffset(paths, 'b', 1)).toBe('c');
    expect(pathAtOffset(paths, 'c', 5)).toBe('c');
    expect(pathAtOffset(paths, 'a', -1)).toBe('a');
    expect(pathAtOffset(paths, null, 1)).toBe('a');
    expect(pathAtOffset([], 'a', 1)).toBeNull();
  });
});
