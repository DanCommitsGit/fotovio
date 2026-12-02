import { useEffect, useRef } from 'react';
import type { MediaItem } from '../../../shared/ipc-contract';
import { Thumbnail } from '../../components/Thumbnail';

const neighboursShown = 12;

export function Filmstrip({
  items,
  selectedPath,
  onSelect,
}: {
  items: MediaItem[];
  selectedPath: string;
  onSelect: (path: string) => void;
}) {
  const selectedIndex = items.findIndex((item) => item.path === selectedPath);
  const firstShown = Math.max(selectedIndex - neighboursShown, 0);
  const shownItems = items.slice(
    firstShown,
    selectedIndex + neighboursShown + 1,
  );
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [selectedPath]);

  return (
    <div
      className="flex h-20 shrink-0 gap-1 overflow-x-auto border-t border-zinc-200 p-1.5 dark:border-zinc-800"
      aria-label="Neighbouring items"
    >
      {shownItems.map((item) => {
        const selected = item.path === selectedPath;
        return (
          <button
            key={item.path}
            ref={selected ? selectedRef : undefined}
            type="button"
            data-hotkeys="allow"
            title={item.name}
            aria-current={selected ? 'true' : undefined}
            className={`relative aspect-square h-full shrink-0 overflow-hidden rounded focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none ${
              selected ? 'ring-2 ring-sky-500' : 'opacity-70 hover:opacity-100'
            }`}
            onClick={() => onSelect(item.path)}
          >
            <Thumbnail key={item.path} item={item} />
          </button>
        );
      })}
    </div>
  );
}
