import { useState } from 'react';
import type { MediaItem } from '../../shared/ipc-contract';
import { mediaUrl } from '../../shared/media-url';

/** A square-cropped thumbnail. Render it with `key={item.path}` so a failed load does not carry over to another item. */
export function Thumbnail({ item }: { item: MediaItem }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="absolute inset-0 bg-zinc-200 dark:bg-zinc-900">
      {failed ? (
        <div
          role="img"
          aria-label={item.name}
          className="grid h-full w-full place-items-center text-xs text-zinc-500 uppercase"
        >
          {item.extension}
        </div>
      ) : (
        <img
          src={mediaUrl('thumb', item.path)}
          alt={item.name}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
      {item.kind === 'video' && (
        <span
          aria-hidden="true"
          className="absolute bottom-1.5 left-1.5 grid h-6 w-6 place-items-center rounded-full bg-zinc-950/70 text-white"
        >
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="currentColor">
            <path d="M4 2.5v11l9-5.5z" />
          </svg>
        </span>
      )}
    </div>
  );
}
