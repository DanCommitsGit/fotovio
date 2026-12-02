import { useState, type KeyboardEvent } from 'react';
import {
  defaultHotkeys,
  formatKeyEvent,
  hotkeyActions,
  type HotkeyAction,
} from '../../../shared/hotkeys';
import { Button, focusRingClasses } from '../../components/Button';
import {
  findHotkeyConflict,
  formatHotkeyLabel,
  hotkeyLabels,
} from '../../lib/hotkeys';
import { useActions, useSettings } from '../../state/AppContext';

export function HotkeyEditor() {
  const { hotkeys } = useSettings();
  const actions = useActions();
  const [capturing, setCapturing] = useState<HotkeyAction | null>(null);
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);

  function capture(event: KeyboardEvent, action: HotkeyAction) {
    event.preventDefault();
    // Keep the dialog's own Escape handler from closing it.
    event.stopPropagation();
    if (event.key === 'Escape') {
      setCapturing(null);
      return;
    }
    const combo = formatKeyEvent(event);
    if (combo === '') return;
    const conflict = findHotkeyConflict(hotkeys, action, combo);
    if (conflict) {
      setConflictMessage(
        `${formatHotkeyLabel(combo)} is already used by ${hotkeyLabels[conflict]}`,
      );
      return;
    }
    setConflictMessage(null);
    setCapturing(null);
    void actions.updateSettings({ hotkeys: { ...hotkeys, [action]: combo } });
  }

  return (
    <section aria-label="Keys" className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Keys</h3>
        <Button
          onClick={() => {
            setConflictMessage(null);
            setCapturing(null);
            void actions.updateSettings({ hotkeys: { ...defaultHotkeys } });
          }}
        >
          Reset to defaults
        </Button>
      </div>
      {conflictMessage && (
        <p role="status" className="text-sm text-rose-500">
          {conflictMessage}
        </p>
      )}
      {hotkeyActions.map((action) => (
        <button
          key={action}
          type="button"
          className={`flex items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 ${focusRingClasses}`}
          onClick={() => {
            setConflictMessage(null);
            setCapturing(action);
          }}
          onKeyDown={(event) => {
            if (capturing === action) capture(event, action);
          }}
          onBlur={() => {
            if (capturing === action) setCapturing(null);
          }}
        >
          <span>{hotkeyLabels[action]}</span>
          <kbd
            className={`rounded bg-zinc-200 px-2 py-0.5 text-xs dark:bg-zinc-800 ${
              capturing === action ? 'ring-2 ring-sky-500' : ''
            }`}
          >
            {capturing === action
              ? 'Press a key'
              : formatHotkeyLabel(hotkeys[action])}
          </kbd>
        </button>
      ))}
    </section>
  );
}
