import type { HotkeyAction } from '../../shared/hotkeys';

export const hotkeyLabels: Record<HotkeyAction, string> = {
  previous: 'Previous',
  next: 'Next',
  rowUp: 'Row up',
  rowDown: 'Row down',
  keep: 'Keep',
  trash: 'Trash',
  undo: 'Undo',
  openLarge: 'Open',
  back: 'Back',
  edit: 'Edit',
  fullscreen: 'Fullscreen',
  showPhotos: 'Photos',
  showVideos: 'Videos',
  showAll: 'All',
};

const keyNames: Record<string, string> = {
  ' ': 'Space',
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
  ArrowDown: '↓',
};

/** Shows a stored combo such as 'Ctrl+z' as 'Ctrl+Z'. */
export function formatHotkeyLabel(combo: string): string {
  // The key itself may be '+', as in 'Ctrl++'.
  const separator =
    combo.length > 1 ? combo.lastIndexOf('+', combo.length - 2) : -1;
  const modifiers = combo.slice(0, separator + 1);
  const key = combo.slice(separator + 1);
  return (
    modifiers + (keyNames[key] ?? (key.length === 1 ? key.toUpperCase() : key))
  );
}

/** The other action already bound to `combo`, or null. */
export function findHotkeyConflict(
  hotkeys: Record<HotkeyAction, string>,
  action: HotkeyAction,
  combo: string,
): HotkeyAction | null {
  const entries = Object.entries(hotkeys) as [HotkeyAction, string][];
  const conflict = entries.find(
    ([otherAction, otherCombo]) =>
      otherAction !== action && otherCombo === combo,
  );
  return conflict ? conflict[0] : null;
}
