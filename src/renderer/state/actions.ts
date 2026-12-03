import type { HotkeyAction } from '../../shared/hotkeys';
import type {
  BucketName,
  EditResult,
  MenuCommand,
} from '../../shared/ipc-contract';
import type { Settings } from '../../shared/settings';
import { errorMessage } from '../lib/format';
import {
  pathAfterRemoval,
  pathAtOffset,
  type MoveDirection,
} from '../lib/library';
import { animationsEnabled } from '../lib/motion';
import { toggleCurrentVideoPlayback } from '../features/viewer/videoPlayback';
import {
  getBucketList,
  getBucketSelectedPath,
  getNavigableItems,
  getSelectedItem,
  getSelectedPath,
} from './selectors';
import type { Action, AppState, SortAction, Tab } from './types';

const gridFadeMs = 150;
const viewerSlideMs = 200;

/** Settings that change which files the scan returns. */
const scanSettingKeys: (keyof Settings)[] = [
  'sourceFolder',
  'savedFolder',
  'trashFolder',
  'includeSubfolders',
];

/**
 * Everything the UI can do. Each action reads the latest state through
 * `getState` so it can be called from event handlers and after awaits.
 */
export function createActions(
  getState: () => AppState,
  dispatch: (action: Action) => void,
) {
  const api = window.fotovio;
  const pathsBeingSorted = new Set<string>();
  /** The way the last previous, next, row up or row down key moved the selection. */
  let lastMoveDirection: MoveDirection = 'forward';

  function reportError(error: unknown) {
    dispatch({ type: 'errorChanged', message: errorMessage(error) });
  }

  async function refreshCanUndo() {
    try {
      dispatch({
        type: 'canUndoChanged',
        canUndo: await api.sorting.canUndo(),
      });
    } catch (error) {
      reportError(error);
    }
  }

  async function refresh() {
    dispatch({ type: 'scanningChanged', scanning: true });
    try {
      const [scan, saved, trash] = await Promise.all([
        api.library.scan(),
        api.library.listBucket('saved'),
        api.library.listBucket('trash'),
      ]);
      dispatch({
        type: 'scanned',
        buckets: scan.buckets,
        items: scan.items,
        saved,
        trash,
      });
      await refreshCanUndo();
    } catch (error) {
      reportError(error);
    } finally {
      dispatch({ type: 'scanningChanged', scanning: false });
    }
  }

  async function loadSettings() {
    try {
      const settings = await api.settings.get();
      dispatch({ type: 'settingsLoaded', settings });
      if (settings.sourceFolder) await refresh();
    } catch (error) {
      reportError(error);
    }
  }

  async function updateSettings(partial: Partial<Settings>) {
    try {
      if ('sourceFolder' in partial) dispatch({ type: 'folderChanged' });
      const settings = await api.settings.update(partial);
      dispatch({ type: 'settingsLoaded', settings });
      const changesScan = scanSettingKeys.some((key) => key in partial);
      if (changesScan && settings.sourceFolder) await refresh();
    } catch (error) {
      reportError(error);
    }
  }

  async function chooseSourceFolder() {
    try {
      const folder = await api.folders.chooseSourceFolder();
      if (folder) {
        dispatch({ type: 'folderChanged' });
        await loadSettings();
      }
    } catch (error) {
      reportError(error);
    }
  }

  function runMenuCommand(command: MenuCommand) {
    switch (command.type) {
      case 'openFolder':
        return void chooseSourceFolder();
      case 'openRecentFolder':
        return void updateSettings({ sourceFolder: command.path });
      case 'closeFolder':
        return void updateSettings({ sourceFolder: null });
      case 'clearRecentFolders':
        return void updateSettings({ recentFolders: [] });
      case 'openSettings':
        return dispatch({ type: 'settingsOpenChanged', open: true });
    }
  }

  function removeRecentFolder(path: string) {
    const recentFolders = getState().settings?.recentFolders ?? [];
    return updateSettings({
      recentFolders: recentFolders.filter((folder) => folder !== path),
    });
  }

  async function chooseBucketFolder(bucket: BucketName) {
    try {
      const folder = await api.folders.chooseFolder();
      if (folder) {
        await updateSettings(
          bucket === 'saved'
            ? { savedFolder: folder }
            : { trashFolder: folder },
        );
      }
    } catch (error) {
      reportError(error);
    }
  }

  async function loadBucket(bucket: BucketName) {
    try {
      const entries = await api.library.listBucket(bucket);
      dispatch({ type: 'bucketLoaded', bucket, entries });
    } catch (error) {
      reportError(error);
    }
  }

  function setTab(tab: Tab) {
    dispatch({ type: 'tabChanged', tab });
    if (tab !== 'library') void loadBucket(tab);
  }

  async function sortSelected(sortAction: SortAction) {
    const state = getState();
    if (state.tab !== 'library' || !state.settings) return;
    const path = getSelectedPath(state);
    if (!path || pathsBeingSorted.has(path)) return;
    const nextPath = pathAfterRemoval(
      getNavigableItems(state).map((item) => item.path),
      path,
      state.settings.selectionAfterSort === 'sameDirection'
        ? lastMoveDirection
        : 'forward',
    );
    pathsBeingSorted.add(path);
    try {
      if (sortAction === 'keep') await api.sorting.keep(path);
      else await api.sorting.trash(path);
      const animate = animationsEnabled(state.settings.animations);
      dispatch({
        type: 'itemSorted',
        path,
        action: sortAction,
        nextPath,
        animate,
      });
      if (animate) {
        const durationMs = state.largeViewOpen ? viewerSlideMs : gridFadeMs;
        setTimeout(() => dispatch({ type: 'itemRemoved', path }), durationMs);
      }
      await refreshCanUndo();
    } catch (error) {
      reportError(error);
    } finally {
      pathsBeingSorted.delete(path);
    }
  }

  async function undo() {
    try {
      const record = await api.sorting.undo();
      if (!record) {
        await refreshCanUndo();
        return;
      }
      await refresh();
      // The undo record's toPath is where the file is now.
      dispatch({ type: 'selected', path: record.toPath });
    } catch (error) {
      reportError(error);
      await refreshCanUndo();
    }
  }

  async function restore(bucket: BucketName, path: string) {
    try {
      await api.sorting.restore(path);
      dispatch({ type: 'bucketEntryRemoved', bucket, path });
      await refresh();
    } catch (error) {
      reportError(error);
    }
  }

  async function moveToSystemTrash(paths: string[] | null) {
    dispatch({ type: 'trashConfirmationChanged', confirmation: null });
    try {
      const result = await api.trash.emptyToSystemTrash(paths);
      await refresh();
      if (result.failedPaths.length > 0) {
        dispatch({
          type: 'errorChanged',
          message: `${result.failedPaths.length} could not be moved`,
        });
      }
    } catch (error) {
      reportError(error);
    }
  }

  /** Moves files to the system trash, asking first when the setting says so. */
  async function requestSystemTrash(paths: string[] | null) {
    const state = getState();
    const count = paths ? paths.length : state.bucketEntries.trash.length;
    if (count === 0) return;
    if (state.settings?.confirmEmptyTrash) {
      dispatch({
        type: 'trashConfirmationChanged',
        confirmation: { paths, count },
      });
    } else {
      await moveToSystemTrash(paths);
    }
  }

  async function revealInFolder(path: string) {
    try {
      await api.shell.revealInFolder(path);
    } catch (error) {
      reportError(error);
    }
  }

  async function finishEdit(result: EditResult) {
    dispatch({ type: 'editingChanged', editing: false });
    await refresh();
    dispatch({ type: 'selected', path: result.newPath });
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (error) {
      reportError(error);
    }
  }

  function moveSelection(action: 'previous' | 'next' | 'rowUp' | 'rowDown') {
    const state = getState();
    const isRowMove = action === 'rowUp' || action === 'rowDown';
    if (isRowMove && state.largeViewOpen) return;
    const step = isRowMove ? state.columns : 1;
    const isBackward = action === 'previous' || action === 'rowUp';
    lastMoveDirection = isBackward ? 'backward' : 'forward';
    const offset = isBackward ? -step : step;
    if (state.tab === 'library') {
      const paths = getNavigableItems(state).map((item) => item.path);
      const path = pathAtOffset(paths, getSelectedPath(state), offset);
      if (path) dispatch({ type: 'selected', path });
    } else {
      const paths = getBucketList(state, state.tab).map((entry) => entry.path);
      const path = pathAtOffset(
        paths,
        getBucketSelectedPath(state, state.tab),
        offset,
      );
      if (path) dispatch({ type: 'bucketSelected', path });
    }
  }

  function runHotkey(action: HotkeyAction) {
    const state = getState();
    switch (action) {
      case 'previous':
      case 'next':
      case 'rowUp':
      case 'rowDown':
        return moveSelection(action);
      case 'keep':
        return void sortSelected('keep');
      case 'trash':
        return void sortSelected('trash');
      case 'undo':
        return void undo();
      case 'openLarge':
        if (state.largeViewOpen) return toggleCurrentVideoPlayback();
        if (state.tab === 'library' && getSelectedItem(state)) {
          dispatch({ type: 'largeViewChanged', open: true });
        }
        return;
      case 'back':
        return dispatch({ type: 'largeViewChanged', open: false });
      case 'edit':
        if (state.tab === 'library' && getSelectedItem(state)) {
          dispatch({ type: 'editingChanged', editing: true });
        }
        return;
      case 'fullscreen':
        return void toggleFullscreen();
      case 'showPhotos':
        return void updateSettings({ mediaFilter: 'photos' });
      case 'showVideos':
        return void updateSettings({ mediaFilter: 'videos' });
      case 'showAll':
        return void updateSettings({ mediaFilter: 'all' });
    }
  }

  return {
    loadSettings,
    updateSettings,
    chooseSourceFolder,
    runMenuCommand,
    removeRecentFolder,
    chooseBucketFolder,
    setTab,
    sortSelected,
    undo,
    restore,
    moveToSystemTrash,
    requestSystemTrash,
    revealInFolder,
    finishEdit,
    runHotkey,
    select: (path: string) => dispatch({ type: 'selected', path }),
    selectBucketEntry: (path: string) =>
      dispatch({ type: 'bucketSelected', path }),
    openLargeView: (path: string) => {
      dispatch({ type: 'selected', path });
      dispatch({ type: 'largeViewChanged', open: true });
    },
    closeLargeView: () => dispatch({ type: 'largeViewChanged', open: false }),
    setEditing: (editing: boolean) =>
      dispatch({ type: 'editingChanged', editing }),
    setSettingsOpen: (open: boolean) =>
      dispatch({ type: 'settingsOpenChanged', open }),
    cancelTrashConfirmation: () =>
      dispatch({ type: 'trashConfirmationChanged', confirmation: null }),
    setColumns: (columns: number) =>
      dispatch({ type: 'columnsChanged', columns }),
    showError: (message: string) => dispatch({ type: 'errorChanged', message }),
    dismissError: () => dispatch({ type: 'errorChanged', message: null }),
  };
}

export type Actions = ReturnType<typeof createActions>;
