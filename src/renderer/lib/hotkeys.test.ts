import { describe, expect, it } from 'vitest';
import { defaultHotkeys } from '../../shared/hotkeys';
import { findHotkeyConflict, formatHotkeyLabel } from './hotkeys';

describe('formatHotkeyLabel', () => {
  it('names special keys and capitalises letters', () => {
    expect(formatHotkeyLabel(' ')).toBe('Space');
    expect(formatHotkeyLabel('ArrowLeft')).toBe('←');
    expect(formatHotkeyLabel('Ctrl+z')).toBe('Ctrl+Z');
    expect(formatHotkeyLabel('Shift+ArrowUp')).toBe('Shift+↑');
    expect(formatHotkeyLabel('Ctrl++')).toBe('Ctrl++');
    expect(formatHotkeyLabel('+')).toBe('+');
    expect(formatHotkeyLabel('Enter')).toBe('Enter');
  });
});

describe('findHotkeyConflict', () => {
  it('finds another action with the same combo', () => {
    expect(findHotkeyConflict(defaultHotkeys, 'trash', 'Enter')).toBe('keep');
  });
  it('ignores the action itself and unused combos', () => {
    expect(findHotkeyConflict(defaultHotkeys, 'keep', 'Enter')).toBeNull();
    expect(findHotkeyConflict(defaultHotkeys, 'keep', 'k')).toBeNull();
  });
});
