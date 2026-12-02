import { describe, expect, it } from 'vitest';
import { baseName, errorMessage, formatBytes } from './format';

describe('formatBytes', () => {
  it('scales to the largest fitting unit', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1023)).toBe('1023 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(15 * 1024 * 1024)).toBe('15 MB');
    expect(formatBytes(5 * 1024 ** 3)).toBe('5.0 GB');
  });
});

describe('baseName', () => {
  it('handles both separators and trailing separators', () => {
    expect(baseName('C:\\Users\\me\\Photos')).toBe('Photos');
    expect(baseName('/home/me/Photos/')).toBe('Photos');
    expect(baseName('C:\\')).toBe('C:');
  });
});

describe('errorMessage', () => {
  it('strips the IPC wrapper', () => {
    const error = new Error(
      "Error invoking remote method 'sorting:keep': Error: Disk full",
    );
    expect(errorMessage(error)).toBe('Disk full');
    expect(errorMessage('plain')).toBe('plain');
  });
});
