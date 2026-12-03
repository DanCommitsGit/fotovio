import type { RecentFolder } from '../../../shared/ipc-contract';
import { focusRingClasses } from '../../components/Button';
import { Thumbnail } from '../../components/Thumbnail';
import { baseName } from '../../lib/format';

const previewSlotCount = 4;

export function RecentFolderCard({
  folder,
  onOpen,
}: {
  folder: RecentFolder;
  onOpen: () => void;
}) {
  const emptySlotCount = previewSlotCount - folder.previewItems.length;
  return (
    <button
      type="button"
      data-testid="recent-folder"
      data-path={folder.path}
      disabled={!folder.exists}
      title={folder.path}
      className={`flex flex-col gap-2 rounded-lg border border-zinc-200 p-2 text-left hover:bg-zinc-100 disabled:opacity-40 disabled:hover:bg-transparent dark:border-zinc-800 dark:hover:bg-zinc-900 ${focusRingClasses}`}
      onClick={onOpen}
    >
      <div className="grid aspect-square grid-cols-2 gap-1 overflow-hidden rounded-md">
        {folder.previewItems.map((item) => (
          <div key={item.path} className="relative">
            <Thumbnail item={item} />
          </div>
        ))}
        {Array.from({ length: emptySlotCount }, (_, slotIndex) => (
          <div key={slotIndex} className="bg-zinc-200 dark:bg-zinc-900" />
        ))}
      </div>
      <div className="min-w-0 px-1">
        <div className="truncate text-sm font-medium">
          {baseName(folder.path)}
        </div>
        <div className="truncate text-xs text-zinc-500">
          {folder.exists ? folder.path : 'Not found'}
        </div>
      </div>
    </button>
  );
}
