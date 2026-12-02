import { memo, useEffect, useRef } from 'react';
import type { MediaItem } from '../../../shared/ipc-contract';
import { Thumbnail } from '../../components/Thumbnail';
import type { SortAction } from '../../state/types';

interface LibraryTileProps {
  item: MediaItem;
  selected: boolean;
  leaving: SortAction | undefined;
  onSelect: (path: string) => void;
  onOpen: (path: string) => void;
}

export const LibraryTile = memo(function LibraryTile({
  item,
  selected,
  leaving,
  onSelect,
  onOpen,
}: LibraryTileProps) {
  const tileRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (selected) tileRef.current?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  return (
    <button
      ref={tileRef}
      type="button"
      data-testid="grid-item"
      data-path={item.path}
      data-hotkeys="allow"
      aria-current={selected ? 'true' : undefined}
      title={item.name}
      className={`relative aspect-square overflow-hidden rounded-md [contain-intrinsic-size:auto_180px] [content-visibility:auto] focus-visible:outline-none ${
        selected ? 'ring-2 ring-sky-500' : ''
      } focus-visible:ring-2 focus-visible:ring-sky-500 ${
        leaving ? 'opacity-0 transition-opacity duration-150' : ''
      }`}
      onClick={() => onSelect(item.path)}
      onDoubleClick={() => onOpen(item.path)}
    >
      <Thumbnail key={item.path} item={item} />
    </button>
  );
});
