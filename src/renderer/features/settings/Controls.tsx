import { focusRingClasses } from '../../components/Button';
import { SettingRow } from './SettingRow';

export function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <SettingRow label={label}>
      <input
        type="checkbox"
        aria-label={label}
        checked={checked}
        className={`h-4 w-4 accent-sky-500 ${focusRingClasses}`}
        onChange={(event) => onChange(event.target.checked)}
      />
    </SettingRow>
  );
}

export function SelectRow<Value extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: Value;
  options: { value: Value; label: string }[];
  onChange: (value: Value) => void;
}) {
  return (
    <SettingRow label={label}>
      <select
        aria-label={label}
        value={value}
        className={`rounded-md bg-zinc-200 px-2 py-1 text-sm dark:bg-zinc-800 ${focusRingClasses}`}
        onChange={(event) => onChange(event.target.value as Value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </SettingRow>
  );
}
