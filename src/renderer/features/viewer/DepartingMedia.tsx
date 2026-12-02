import type { MediaItem } from '../../../shared/ipc-contract';
import { mediaUrl } from '../../../shared/media-url';
import type { SortAction } from '../../state/types';

/** A still copy of a kept or trashed item that slides out of the large view. */
export function DepartingMedia({
  item,
  action,
}: {
  item: MediaItem;
  action: SortAction;
}) {
  return (
    <img
      src={mediaUrl(item.kind === 'photo' ? 'original' : 'thumb', item.path)}
      alt=""
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full bg-zinc-50 object-contain motion-reduce:hidden dark:bg-zinc-950 ${
        action === 'keep' ? 'animate-slide-right' : 'animate-slide-left'
      }`}
    />
  );
}
