import { ArchiveArrowUp } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { BucketEntry } from '../../../shared/ipc-contract';
import { Button } from '../../components/Button';
import { Thumbnail } from '../../components/Thumbnail';

interface BucketTileProps {
  entry: BucketEntry;
  selected: boolean;
  onSelect: (path: string) => void;
  onRestore: (path: string) => void;
  onShowInFolder: (path: string) => void;
}

export function BucketTile({
  entry,
  selected,
  onSelect,
  onRestore,
  onShowInFolder,
}: BucketTileProps) {
  const tileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selected) tileRef.current?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  return (
    <div
      ref={tileRef}
      data-testid="bucket-item"
      data-path={entry.path}
      className={`group relative aspect-square overflow-hidden rounded-md [contain-intrinsic-size:auto_180px] [content-visibility:auto] ${
        selected ? 'ring-2 ring-sky-500' : ''
      }`}
    >
      <button
        type="button"
        data-hotkeys="allow"
        aria-label={entry.name}
        aria-current={selected ? 'true' : undefined}
        className="absolute inset-0 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none focus-visible:ring-inset"
        onClick={() => onSelect(entry.path)}
      >
        <Thumbnail key={entry.path} item={entry} />
      </button>
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-zinc-950/80 p-1.5 text-white opacity-0 group-focus-within:opacity-100 group-hover:opacity-100">
        {entry.originalPath && (
          <p className="truncate text-xs" title={entry.originalPath}>
            {entry.originalPath}
          </p>
        )}
        <div className="flex gap-1">
          <Button
            className="flex-1 px-2 py-1 text-xs"
            icon={ArchiveArrowUp}
            onClick={() => onRestore(entry.path)}
          >
            Restore
          </Button>
          <Button
            className="flex-1 px-2 py-1 text-xs"
            onClick={() => onShowInFolder(entry.path)}
          >
            Show in folder
          </Button>
        </div>
      </div>
    </div>
  );
}
