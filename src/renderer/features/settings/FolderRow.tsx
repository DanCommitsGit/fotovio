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
    <div className="flex flex-col pb-1">
      <SettingRow label={label}>
        <Button onClick={onChoose}>Choose</Button>
        {onReset && <Button onClick={onReset}>Reset</Button>}
      </SettingRow>
      {path && (
        <span className="truncate text-xs text-zinc-500" title={path}>
          {path}
        </span>
      )}
    </div>
  );
}
