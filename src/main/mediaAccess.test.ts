import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { isServablePath } from './mediaAccess';

const root = path.resolve('fotovio-access-test');
const buckets = {
  source: path.join(root, 'Photos'),
  saved: path.join(root, 'Photos', 'Fotovio Saved'),
  trash: path.join(root, 'Elsewhere', 'Trash'),
};
const recentFolder = path.join(root, 'Old');
const recentPhoto = path.join(recentFolder, 'a.jpg');

describe('isServablePath', () => {
  it('serves every route inside the source and bucket folders', () => {
    for (const route of ['original', 'thumb', 'preview'] as const) {
      expect(
        isServablePath(path.join(buckets.source, 'a.jpg'), route, buckets, []),
      ).toBe(true);
      expect(
        isServablePath(path.join(buckets.trash, 'a.jpg'), route, buckets, []),
      ).toBe(true);
    }
  });

  it('serves only thumbnails inside a recent folder', () => {
    expect(isServablePath(recentPhoto, 'thumb', buckets, [recentFolder])).toBe(
      true,
    );
    expect(
      isServablePath(recentPhoto, 'original', buckets, [recentFolder]),
    ).toBe(false);
    expect(
      isServablePath(recentPhoto, 'preview', buckets, [recentFolder]),
    ).toBe(false);
  });

  it('serves recent-folder thumbnails when no folder is open', () => {
    expect(isServablePath(recentPhoto, 'thumb', null, [recentFolder])).toBe(
      true,
    );
    expect(isServablePath(recentPhoto, 'original', null, [recentFolder])).toBe(
      false,
    );
  });

  it('refuses paths outside every folder', () => {
    const outside = path.join(root, 'Other', 'a.jpg');
    expect(isServablePath(outside, 'thumb', buckets, [recentFolder])).toBe(
      false,
    );
  });
});
