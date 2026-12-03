import type { HotkeyAction } from '../../shared/hotkeys';
import { focusRingClasses } from './Button';
import { releaseFocusAfterMouseClick } from './releaseFocusAfterMouseClick';
import { useHotkeyTooltip } from './useHotkeyTooltip';

interface SegmentedOption<Value extends string> {
  value: Value;
  label: string;
  /** The hotkey action that selects this option. Shows its key in a tooltip on hover. */
  hotkeyAction?: HotkeyAction;
}

interface SegmentedControlProps<Value extends string> {
  label: string;
  options: SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
}

function Segment({
  label,
  hotkeyAction,
  selected,
  onSelect,
}: {
  label: string;
  hotkeyAction?: HotkeyAction;
  selected: boolean;
  onSelect: () => void;
}) {
  const { buttonProps, tooltip } = useHotkeyTooltip(hotkeyAction);
  return (
    <button
      {...buttonProps}
      type="button"
      aria-pressed={selected}
      className={`rounded px-3 py-1 text-sm ${focusRingClasses} ${
        selected
          ? 'bg-white font-medium shadow-none dark:bg-zinc-600'
          : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
      }`}
      onClick={(event) => {
        releaseFocusAfterMouseClick(event);
        onSelect();
      }}
    >
      {label}
      {tooltip}
    </button>
  );
}

export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex rounded-md bg-zinc-200 p-0.5 dark:bg-zinc-800"
    >
      {options.map((option) => (
        <Segment
          key={option.value}
          label={option.label}
          hotkeyAction={option.hotkeyAction}
          selected={option.value === value}
          onSelect={() => onChange(option.value)}
        />
      ))}
    </div>
  );
}
