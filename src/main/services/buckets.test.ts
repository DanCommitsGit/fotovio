import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { defaultSettings } from '../../shared/settings';
import { resolveBucketPaths } from './buckets';

describe('resolveBucketPaths', () => {
  it('puts the buckets next to the source folder', () => {
    const source = path.resolve('some', 'Photos');
    const buckets = resolveBucketPaths(source, defaultSettings);
    expect(buckets.source).toBe(source);
    expect(buckets.saved).toBe(
      path.join(path.dirname(source), 'Fotovio Saved'),
    );
    expect(buckets.trash).toBe(
      path.join(path.dirname(source), 'Fotovio Trash'),
    );
  });

  it('puts the buckets inside a filesystem root', () => {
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
