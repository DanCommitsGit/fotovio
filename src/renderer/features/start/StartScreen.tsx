import { FolderOpen } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { RecentFolder } from '../../../shared/ipc-contract';
import { focusRingClasses } from '../../components/Button';
import { errorMessage } from '../../lib/format';
import { useActions, useSettings } from '../../state/AppContext';
import { RecentFolderCard } from './RecentFolderCard';

export function StartScreen() {
  const { recentFolders } = useSettings();
  const actions = useActions();
  const [folders, setFolders] = useState<RecentFolder[]>([]);

  useEffect(() => {
    let isCurrent = true;
    window.fotovio.folders.listRecent().then(
      (listed) => {
        if (isCurrent) setFolders(listed);
      },
      (error: unknown) => actions.showError(errorMessage(error)),
    );
    return () => {
      isCurrent = false;
    };
  }, [recentFolders, actions]);

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto p-8">
      <div className="w-full max-w-3xl">
        <h1 className="mb-4 text-lg font-medium">Open a folder</h1>
        <div className="grid grid-cols-3 gap-3">
          {folders.map((folder) => (
            <RecentFolderCard
              key={folder.path}
              folder={folder}
              onOpen={() =>
                void actions.updateSettings({ sourceFolder: folder.path })
              }
              onRemove={() => void actions.removeRecentFolder(folder.path)}
            />
          ))}
          <button
            type="button"
            data-testid="choose-folder-button"
            className={`flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-300 text-sm text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900 ${focusRingClasses}`}
            onClick={() => void actions.chooseSourceFolder()}
          >
            <FolderOpen size={16} />
            Open folder…
          </button>
        </div>
      </div>
    </div>
  );
}
