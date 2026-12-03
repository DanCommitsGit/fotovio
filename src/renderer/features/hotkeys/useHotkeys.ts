import { useEffect } from 'react';
import { actionForKeyEvent, type HotkeyAction } from '../../../shared/hotkeys';
import { isCurrentVideo } from '../viewer/videoPlayback';
import { useActions, useAppState } from '../../state/AppContext';

/** Actions that must not fire again while the key is held down. */
const singleShotActions: HotkeyAction[] = [
  'keep',
  'trash',
  'undo',
  'openLarge',
  'edit',
  'fullscreen',
];

function isIgnoredTarget(event: KeyboardEvent): boolean {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return false;
  if (target.closest('input, textarea, select, [contenteditable="true"]')) {
    return true;
  }
  // Enter and Space press a focused button, unless it is a grid tile or filmstrip item.
  const pressesButton = event.key === 'Enter' || event.key === ' ';
  return (
    pressesButton &&
    target.closest('button, a, summary') !== null &&
    target.closest('[data-hotkeys="allow"]') === null
  );
}

/** One keydown handler that maps keys to the actions in settings. */
export function useHotkeys() {
  const state = useAppState();
  const actions = useActions();
  const { settings, settingsOpen, editing, trashConfirmation } = state;
  const hotkeys = settings?.hotkeys;
  const blocked = settingsOpen || editing || trashConfirmation !== null;

  useEffect(() => {
    if (!hotkeys || blocked) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isIgnoredTarget(event)) return;
      const action = actionForKeyEvent(event, hotkeys);
      if (!action) return;
      if (event.repeat && singleShotActions.includes(action)) {
        event.preventDefault();
        return;
      }
      // A focused video already plays and pauses on Space.
      if (action === 'openLarge' && isCurrentVideo(event.target)) return;
      event.preventDefault();
      actions.runHotkey(action);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [actions, hotkeys, blocked]);
}
