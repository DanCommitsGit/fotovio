import { describe, expect, it } from 'vitest';
import { parseRangeHeader } from './http-range';

describe('parseRangeHeader', () => {
  it('parses closed, open and suffix ranges', () => {
    expect(parseRangeHeader('bytes=10-19', 100)).toEqual({
      start: 10,
      end: 19,
    });
    expect(parseRangeHeader('bytes=90-', 100)).toEqual({ start: 90, end: 99 });
    expect(parseRangeHeader('bytes=-10', 100)).toEqual({ start: 90, end: 99 });
    expect(parseRangeHeader('bytes=0-500', 100)).toEqual({ start: 0, end: 99 });
  });

  it('rejects malformed and unsatisfiable ranges', () => {
    expect(parseRangeHeader('bytes=-', 100)).toBeNull();
    expect(parseRangeHeader('bytes=100-', 100)).toBeNull();
    expect(parseRangeHeader('bytes=20-10', 100)).toBeNull();
    expect(parseRangeHeader('items=0-1', 100)).toBeNull();
    expect(parseRangeHeader('bytes=0-1,5-6', 100)).toBeNull();
  });
});
