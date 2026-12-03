import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { defaultSettings } from '../../shared/settings';
import { assertSeparateBucketFolders, resolveBucketPaths } from './buckets';

describe('resolveBucketPaths', () => {
  it('puts the buckets inside the source folder', () => {
    const source = path.resolve('some', 'Photos');
    const buckets = resolveBucketPaths(source, defaultSettings);
    expect(buckets.source).toBe(source);
    expect(buckets.saved).toBe(path.join(source, 'Fotovio Saved'));
    expect(buckets.trash).toBe(path.join(source, 'Fotovio Trash'));
  });

  it('puts the buckets inside a drive root', () => {
    const root = path.parse(process.cwd()).root;
    const buckets = resolveBucketPaths(root, defaultSettings);
    expect(buckets.saved).toBe(path.join(root, 'Fotovio Saved'));
    expect(buckets.trash).toBe(path.join(root, 'Fotovio Trash'));
  });

  it('prefers folders from settings', () => {
    const saved = path.resolve('elsewhere', 'keepers');
    const buckets = resolveBucketPaths(path.resolve('Photos'), {
      savedFolder: saved,
      trashFolder: null,
    });
    expect(buckets.saved).toBe(saved);
    expect(buckets.trash.endsWith('Fotovio Trash')).toBe(true);
  });
});

describe('assertSeparateBucketFolders', () => {
  const source = path.resolve('Pictures', 'Photos');

  it('accepts the default folders and folders elsewhere', () => {
    expect(() =>
      assertSeparateBucketFolders(resolveBucketPaths(source, defaultSettings)),
    ).not.toThrow();
    expect(() =>
      assertSeparateBucketFolders({
        source,
        saved: path.resolve('elsewhere', 'keepers'),
        trash: path.resolve('elsewhere', 'rejects'),
      }),
    ).not.toThrow();
  });

  it.each([
    ['the source folder as trash', { trash: source }],
    ['a folder above the source as saved', { saved: path.dirname(source) }],
    [
      'one folder for both',
      { saved: path.resolve('x'), trash: path.resolve('x') },
    ],
    [
      'trash inside saved',
      { saved: path.resolve('x'), trash: path.resolve('x', 'trash') },
    ],
  ])('refuses %s', (_description, folders) => {
    const buckets = {
      ...resolveBucketPaths(source, defaultSettings),
      ...folders,
    };
    expect(() => assertSeparateBucketFolders(buckets)).toThrow(
      "Saved and Trash must be separate folders that don't contain your photos.",
    );
  });
});
