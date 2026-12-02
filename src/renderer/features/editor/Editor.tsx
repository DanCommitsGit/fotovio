import type { EditResult, MediaItem } from '../../../shared/ipc-contract';

export interface EditorProps {
  item: MediaItem;
  onClose: () => void;
  onSaved: (result: EditResult) => void;
}

export function Editor({ onClose }: EditorProps) {
  return (
    <div className="fixed inset-0 grid place-items-center bg-zinc-950/90">
      <button type="button" onClick={onClose}>
        Close
      </button>
    </div>
  );
}
