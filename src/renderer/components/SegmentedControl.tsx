import { focusRingClasses } from './Button';
import { releaseFocusAfterMouseClick } from './releaseFocusAfterMouseClick';

interface SegmentedControlProps<Value extends string> {
  label: string;
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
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
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          className={`rounded px-3 py-1 text-sm ${focusRingClasses} ${
            option.value === value
              ? 'bg-white font-medium shadow-none dark:bg-zinc-600'
              : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
          }`}
          onClick={(event) => {
            releaseFocusAfterMouseClick(event);
            onChange(option.value);
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
