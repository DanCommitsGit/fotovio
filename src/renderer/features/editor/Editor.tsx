import { useEffect, useRef, useState } from 'react';
import type { EditResult, MediaItem } from '../../../shared/ipc-contract';
import { isTrimmableVideo } from '../../../shared/media-types';
import { secondaryButtonClass } from './editorStyles';
import { ImageEditor } from './ImageEditor';
import { VideoTrimmer } from './VideoTrimmer';

export interface EditorProps {
  item: MediaItem;
  onClose: () => void;
  onSaved: (result: EditResult) => void;
}

export function Editor({ item, onClose, onSaved }: EditorProps) {
  const [isSaving, setIsSaving] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => overlayRef.current?.focus(), []);

  const isUntrimmable = item.kind === 'video' && !isTrimmableVideo(item.path);
  const cancel = () => {
    if (!isSaving) onClose();
  };

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Edit ${item.name}`}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col bg-zinc-950 text-zinc-100 outline-none"
      onKeyDown={(event) => {
        // Keep the library's single-key shortcuts from firing while editing.
        event.stopPropagation();
        if (event.key === 'Escape') cancel();
      }}
    >
      {isUntrimmable ? (
        <div className="grid flex-1 place-items-center">
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm text-zinc-300">
              Trimming isn't available for this format
            </p>
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      ) : item.kind === 'video' ? (
        <VideoTrimmer
          item={item}
          onCancel={cancel}
          onSaved={onSaved}
          onSavingChange={setIsSaving}
        />
      ) : (
        <ImageEditor
          item={item}
          onCancel={cancel}
          onSaved={onSaved}
          onSavingChange={setIsSaving}
        />
      )}
    </div>
  );
}
