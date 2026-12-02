import { Button } from '../../components/Button';
import { SettingRow } from './SettingRow';

export function FolderRow({
  label,
  path,
  onChoose,
  onReset,
}: {
  label: string;
  path: string | null;
  onChoose: () => void;
  /** Omit for a folder that has no default. */
  onReset?: () => void;
}) {
  return (
    <SettingRow label={label}>
      <span
        className="max-w-56 truncate text-xs text-zinc-500"
        title={path ?? undefined}
      >
        {path}
      </span>
      <Button onClick={onChoose}>Choose</Button>
      {onReset && <Button onClick={onReset}>Reset</Button>}
    </SettingRow>
  );
}
