import { primaryButtonClass, secondaryButtonClass } from './editorStyles';

interface SaveBarProps {
  isSaving: boolean;
  canSave: boolean;
  error: string | null;
  onCancel: () => void;
  onSave: () => void;
}

export function SaveBar({
  isSaving,
  canSave,
  error,
  onCancel,
  onSave,
}: SaveBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-zinc-800 px-4 py-3">
      <p className="text-sm text-zinc-400">
        The original goes to Fotovio Trash.
      </p>
      {error && (
        <p role="alert" className="text-sm text-rose-500">
          {error}
        </p>
      )}
      <div className="ml-auto flex gap-2">
        <button
          type="button"
          className={secondaryButtonClass}
          disabled={isSaving}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          className={primaryButtonClass}
          disabled={isSaving || !canSave}
          onClick={onSave}
        >
          Save
        </button>
      </div>
    </div>
  );
}
