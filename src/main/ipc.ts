import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron';
import {
  IpcChannel,
  type BucketName,
  type ImageEdits,
  type VideoTrim,
} from '../shared/ipc-contract';
import { mediaUrl } from '../shared/media-url';
import type { Settings } from '../shared/settings';
import { appState } from './appState';
import { isInsideFolder } from './pathUtils';
import { applyImageEdits } from './services/imageEditor';
import { scanMedia } from './services/mediaScanner';
import {
  backupToTrash,
  isInSourceFolder,
  keepFile,
  listBucketEntries,
  restoreFile,
  trashFile,
} from './services/sorter';
import { listRecentFolders } from './services/recentFolders';
import { emptyToSystemTrash } from './services/systemTrash';
import { getPlayablePreviewPath, trimVideo } from './services/videoEditor';
import { canCheckForUpdates, checkForUpdatesNow } from './updater';

function assertString(value: unknown): asserts value is string {
  if (typeof value !== 'string' || value === '') {
    throw new Error('Expected a file path');
  }
}

/** Throws unless the path is in the source folder or a bucket folder. */
function assertManagedPath(filePath: unknown): asserts filePath is string {
  assertString(filePath);
  const buckets = appState.requireBuckets();
  const isManaged = [buckets.source, buckets.saved, buckets.trash].some(
    (folder) => isInsideFolder(filePath, folder),
  );
  if (!isManaged) throw new Error('Path is outside the Fotovio folders');
}

async function chooseFolder(): Promise<string | null> {
  const parent = BrowserWindow.getFocusedWindow();
  const options = { properties: ['openDirectory' as const] };
  const result = parent
    ? await dialog.showOpenDialog(parent, options)
    : await dialog.showOpenDialog(options);
  return result.canceled ? null : (result.filePaths[0] ?? null);
}

export function registerIpcHandlers(): void {
  ipcMain.handle(IpcChannel.settingsGet, () => appState.settings);
  ipcMain.handle(
    IpcChannel.settingsUpdate,
    (_event, partial: Partial<Settings>) => appState.updateSettings(partial),
  );

  ipcMain.handle(IpcChannel.foldersChooseSource, async () => {
    const folder = await chooseFolder();
    if (folder) await appState.updateSettings({ sourceFolder: folder });
    return folder;
  });
  ipcMain.handle(IpcChannel.foldersChoose, chooseFolder);
  ipcMain.handle(IpcChannel.foldersListRecent, () =>
    listRecentFolders(appState.settings.recentFolders),
  );

  ipcMain.handle(IpcChannel.libraryScan, async () => {
    const buckets = appState.requireBuckets();
    const items = await scanMedia(
      buckets.source,
      [buckets.saved, buckets.trash],
      appState.settings.includeSubfolders,
    );
    return { buckets, items };
  });
  ipcMain.handle(IpcChannel.libraryListBucket, (_event, bucket: BucketName) => {
    const buckets = appState.requireBuckets();
    if (bucket !== 'saved' && bucket !== 'trash') {
      throw new Error('Unknown bucket');
    }
    return listBucketEntries(appState.journal, buckets[bucket]);
  });

  const sortableFile = (filePath: unknown): string => {
    assertString(filePath);
    if (!isInSourceFolder(appState.requireBuckets(), filePath)) {
      throw new Error('File is not in the source folder');
    }
    return filePath;
  };
  ipcMain.handle(IpcChannel.sortingKeep, (_event, filePath: unknown) =>
    keepFile(
      appState.journal,
      appState.requireBuckets(),
      sortableFile(filePath),
    ),
  );
  ipcMain.handle(IpcChannel.sortingTrash, (_event, filePath: unknown) =>
    trashFile(
      appState.journal,
      appState.requireBuckets(),
      sortableFile(filePath),
    ),
  );
  ipcMain.handle(IpcChannel.sortingUndo, () => appState.journal.undo());
  ipcMain.handle(IpcChannel.sortingCanUndo, () => appState.journal.canUndo());
  ipcMain.handle(IpcChannel.sortingRestore, (_event, filePath: unknown) => {
    assertString(filePath);
    const buckets = appState.requireBuckets();
    const isInBucket = [buckets.saved, buckets.trash].some((folder) =>
      isInsideFolder(filePath, folder),
    );
    if (!isInBucket) throw new Error('File is not in a bucket folder');
    return restoreFile(appState.journal, buckets, filePath);
  });

  ipcMain.handle(
    IpcChannel.trashEmptyToSystemTrash,
    (_event, paths: string[] | null) =>
      emptyToSystemTrash(
        appState.journal,
        appState.requireBuckets().trash,
        (filePath) => shell.trashItem(filePath),
        Array.isArray(paths)
          ? paths.filter((item) => typeof item === 'string')
          : null,
      ),
  );

  const backupBeforeEdit = (filePath: string, mode?: 'copy' | 'move') =>
    backupToTrash(appState.journal, appState.requireBuckets(), filePath, mode);
  ipcMain.handle(
    IpcChannel.editingApplyImageEdits,
    (_event, filePath: unknown, edits: ImageEdits) => {
      assertManagedPath(filePath);
      return applyImageEdits(filePath, edits, backupBeforeEdit);
    },
  );
  ipcMain.handle(
    IpcChannel.editingTrimVideo,
    (event, filePath: unknown, trim: VideoTrim) => {
      assertManagedPath(filePath);
      return trimVideo(filePath, trim, backupBeforeEdit, (fraction) =>
        event.sender.send(IpcChannel.editingTrimProgress, fraction),
      );
    },
  );

  ipcMain.handle(
    IpcChannel.mediaPreparePreview,
    async (_event, filePath: unknown) => {
      assertManagedPath(filePath);
      await getPlayablePreviewPath(filePath, appState.cacheDir);
      return mediaUrl('preview', filePath);
    },
  );

  ipcMain.handle(
    IpcChannel.shellRevealInFolder,
    (_event, filePath: unknown) => {
      assertManagedPath(filePath);
      shell.showItemInFolder(filePath);
    },
  );
  ipcMain.handle(IpcChannel.appGetVersion, () => app.getVersion());
  ipcMain.handle(IpcChannel.appCanCheckForUpdates, () => canCheckForUpdates());
  ipcMain.handle(IpcChannel.appCheckForUpdates, () => checkForUpdatesNow());
}
