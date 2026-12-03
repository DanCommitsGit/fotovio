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
import { SettingsSection } from './SettingsSection';

export function HotkeyEditor() {
  const { hotkeys } = useSettings();
  const actions = useActions();
  const [capturing, setCapturing] = useState<HotkeyAction | null>(null);
  const [conflict, setConflict] = useState<{
    action: HotkeyAction;
    message: string;
  } | null>(null);

  /** Binds `combo` to `action` unless another action already uses it. */
  function assign(action: HotkeyAction, combo: string): boolean {
    const conflictingAction = findHotkeyConflict(hotkeys, action, combo);
    if (conflictingAction) {
      setConflict({
        action,
        message: `${formatHotkeyLabel(combo)} is already used by ${hotkeyLabels[conflictingAction]}`,
      });
      return false;
    }
    setConflict(null);
    void actions.updateSettings({ hotkeys: { ...hotkeys, [action]: combo } });
    return true;
  }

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
    if (assign(action, combo)) setCapturing(null);
  }

  return (
    <SettingsSection
      title="Keys"
      action={
        <Button
          onClick={() => {
            setConflict(null);
            setCapturing(null);
            void actions.updateSettings({ hotkeys: { ...defaultHotkeys } });
          }}
        >
          Reset to defaults
        </Button>
      }
    >
      {hotkeyActions.map((action) => (
        <div key={action} className="flex flex-col">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={`flex flex-1 items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 ${focusRingClasses}`}
              onClick={() => {
                setConflict(null);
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
            {hotkeys[action] !== defaultHotkeys[action] && (
              <Button
                aria-label={`Reset ${hotkeyLabels[action]}`}
                onClick={() => {
                  setCapturing(null);
                  assign(action, defaultHotkeys[action]);
                }}
              >
                Reset
              </Button>
            )}
          </div>
          {conflict?.action === action && (
            <p role="status" className="px-2 pb-1 text-sm text-rose-500">
              {conflict.message}
            </p>
          )}
        </div>
      ))}
    </SettingsSection>
  );
}
