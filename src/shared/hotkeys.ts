export type HotkeyAction =
  | 'previous'
  | 'next'
  | 'rowUp'
  | 'rowDown'
  | 'keep'
  | 'trash'
  | 'undo'
  | 'openLarge'
  | 'back'
  | 'edit'
  | 'fullscreen'
  | 'showPhotos'
  | 'showVideos'
  | 'showAll';

export const defaultHotkeys: Record<HotkeyAction, string> = {
  previous: 'ArrowLeft',
  next: 'ArrowRight',
  rowUp: 'ArrowUp',
  rowDown: 'ArrowDown',
  keep: 'Enter',
  trash: 'Delete',
  undo: 'Ctrl+z',
  openLarge: ' ',
  back: 'Escape',
  edit: 'e',
  fullscreen: 'f',
  showPhotos: '1',
  showVideos: '2',
  showAll: '3',
};

export const hotkeyActions = Object.keys(defaultHotkeys) as HotkeyAction[];

export interface KeyEventLike {
  key: string;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  metaKey: boolean;
}

const modifierKeys = ['Control', 'Shift', 'Alt', 'Meta'];

/**
 * Formats a key event as the string stored in settings, such as 'Ctrl+z' or
 * 'Shift+ArrowLeft'. Single letters are lowercased. Shift is omitted for
 * printable characters because it is already part of `key`.
 * Returns '' for a bare modifier key.
 */
export function formatKeyEvent(event: KeyEventLike): string {
  if (modifierKeys.includes(event.key)) {
    return '';
  }
  const isPrintable = event.key.length === 1;
  const parts: string[] = [];
  if (event.ctrlKey) parts.push('Ctrl');
  if (event.altKey) parts.push('Alt');
  if (event.metaKey) parts.push('Meta');
  if (event.shiftKey && (!isPrintable || event.key === ' ')) {
    parts.push('Shift');
  }
  parts.push(isPrintable ? event.key.toLowerCase() : event.key);
  return parts.join('+');
}

/** Finds the action bound to a key event, or null. */
export function actionForKeyEvent(
  event: KeyEventLike,
  hotkeys: Record<HotkeyAction, string>,
): HotkeyAction | null {
  const formatted = formatKeyEvent(event);
  if (formatted === '') return null;
  return hotkeyActions.find((action) => hotkeys[action] === formatted) ?? null;
}
