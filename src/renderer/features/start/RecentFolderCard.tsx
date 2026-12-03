import type { RecentFolder } from '../../../shared/ipc-contract';
import { Button, focusRingClasses } from '../../components/Button';
import { Thumbnail } from '../../components/Thumbnail';
import { baseName } from '../../lib/format';

const previewSlotCount = 4;

export function RecentFolderCard({
  folder,
  onOpen,
  onRemove,
}: {
  folder: RecentFolder;
  onOpen: () => void;
  onRemove: () => void;
}) {
  const emptySlotCount = previewSlotCount - folder.previewItems.length;
  return (
    <div
      data-testid="recent-folder"
      data-path={folder.path}
      className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-2 dark:border-zinc-800"
    >
      <button
        type="button"
        disabled={!folder.exists}
        title={folder.path}
        className={`flex flex-col gap-2 rounded-md text-left hover:bg-zinc-100 disabled:opacity-40 disabled:hover:bg-transparent dark:hover:bg-zinc-900 ${focusRingClasses}`}
        onClick={onOpen}
      >
        <div className="grid aspect-square w-full grid-cols-2 gap-1 overflow-hidden rounded-md">
          {folder.previewItems.map((item) => (
            <div key={item.path} className="relative">
              <Thumbnail item={item} />
            </div>
          ))}
          {Array.from({ length: emptySlotCount }, (_, slotIndex) => (
            <div key={slotIndex} className="bg-zinc-200 dark:bg-zinc-900" />
          ))}
        </div>
        <div className="w-full min-w-0 px-1">
          <div className="truncate text-sm font-medium">
            {baseName(folder.path)}
          </div>
          <div className="truncate text-xs text-zinc-500">
            {folder.exists ? folder.path : 'Not found'}
          </div>
        </div>
      </button>
      {!folder.exists && <Button onClick={onRemove}>Remove</Button>}
    </div>
  );
}
