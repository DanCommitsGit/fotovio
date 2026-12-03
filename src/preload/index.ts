import { contextBridge, ipcRenderer } from 'electron';
import { IpcChannel, type FotovioApi } from '../shared/ipc-contract';

const api: FotovioApi = {
  settings: {
    get: () => ipcRenderer.invoke(IpcChannel.settingsGet),
    update: (partial) => ipcRenderer.invoke(IpcChannel.settingsUpdate, partial),
  },
  folders: {
    chooseSourceFolder: () =>
      ipcRenderer.invoke(IpcChannel.foldersChooseSource),
    chooseFolder: () => ipcRenderer.invoke(IpcChannel.foldersChoose),
  },
  library: {
    scan: () => ipcRenderer.invoke(IpcChannel.libraryScan),
    listBucket: (bucket) =>
      ipcRenderer.invoke(IpcChannel.libraryListBucket, bucket),
  },
  sorting: {
    keep: (path) => ipcRenderer.invoke(IpcChannel.sortingKeep, path),
    trash: (path) => ipcRenderer.invoke(IpcChannel.sortingTrash, path),
    undo: () => ipcRenderer.invoke(IpcChannel.sortingUndo),
    canUndo: () => ipcRenderer.invoke(IpcChannel.sortingCanUndo),
    restore: (path) => ipcRenderer.invoke(IpcChannel.sortingRestore, path),
  },
  trash: {
    emptyToSystemTrash: (paths = null) =>
      ipcRenderer.invoke(IpcChannel.trashEmptyToSystemTrash, paths),
  },
  editing: {
    applyImageEdits: (path, edits) =>
      ipcRenderer.invoke(IpcChannel.editingApplyImageEdits, path, edits),
    trimVideo: (path, trim) =>
      ipcRenderer.invoke(IpcChannel.editingTrimVideo, path, trim),
    onTrimProgress: (callback) => {
      const listener = (_event: unknown, fraction: number) =>
        callback(fraction);
      ipcRenderer.on(IpcChannel.editingTrimProgress, listener);
      return () => {
        ipcRenderer.removeListener(IpcChannel.editingTrimProgress, listener);
      };
    },
  },
  media: {
    preparePreview: (path) =>
      ipcRenderer.invoke(IpcChannel.mediaPreparePreview, path),
  },
  shell: {
    revealInFolder: (path) =>
      ipcRenderer.invoke(IpcChannel.shellRevealInFolder, path),
  },
  app: {
    getVersion: () => ipcRenderer.invoke(IpcChannel.appGetVersion),
  },
};

contextBridge.exposeInMainWorld('fotovio', api);
