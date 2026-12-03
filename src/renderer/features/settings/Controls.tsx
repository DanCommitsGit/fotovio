import { focusRingClasses } from '../../components/Button';
import { SegmentedControl } from '../../components/SegmentedControl';
import { SettingRow } from './SettingRow';

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Checkbox({ label, checked, onChange }: CheckboxProps) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      checked={checked}
      className={`h-5 w-5 accent-sky-500 ${focusRingClasses}`}
      onChange={(event) => onChange(event.target.checked)}
    />
  );
}

export function ToggleRow(props: CheckboxProps) {
  return (
    <SettingRow label={props.label}>
      <Checkbox {...props} />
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

export function SegmentedRow<Value extends string>({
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
      <SegmentedControl
        label={label}
        value={value}
        options={options}
        onChange={onChange}
      />
    </SettingRow>
  );
}
