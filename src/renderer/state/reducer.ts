import type { Action, AppState } from './types';

export const initialState: AppState = {
  settings: null,
  buckets: null,
  scanning: false,
  items: [],
  bucketEntries: { saved: [], trash: [] },
  counts: { saved: 0, trash: 0 },
  tab: 'library',
  largeViewOpen: false,
  editing: false,
  settingsOpen: false,
  trashConfirmation: null,
  selectedPath: null,
  bucketSelectedPath: null,
  leaving: {},
  columns: 1,
  errorMessage: null,
  canUndo: false,
};

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'settingsLoaded':
      return { ...state, settings: action.settings };
    case 'scanned':
      return {
        ...state,
        buckets: action.buckets,
        items: action.items,
        bucketEntries: { saved: action.saved, trash: action.trash },
        counts: { saved: action.saved.length, trash: action.trash.length },
        leaving: {},
      };
    case 'scanningChanged':
      return { ...state, scanning: action.scanning };
    case 'bucketLoaded':
      return {
        ...state,
        bucketEntries: {
          ...state.bucketEntries,
          [action.bucket]: action.entries,
        },
        counts: { ...state.counts, [action.bucket]: action.entries.length },
      };
    case 'tabChanged':
      return {
        ...state,
        tab: action.tab,
        largeViewOpen: false,
        bucketSelectedPath: null,
      };
    case 'selected':
      return { ...state, selectedPath: action.path };
    case 'bucketSelected':
      return { ...state, bucketSelectedPath: action.path };
    case 'largeViewChanged':
      return { ...state, largeViewOpen: action.open };
    case 'editingChanged':
      return { ...state, editing: action.editing };
    case 'settingsOpenChanged':
      return { ...state, settingsOpen: action.open };
    case 'trashConfirmationChanged':
      return { ...state, trashConfirmation: action.confirmation };
    case 'itemSorted': {
      const bucket = action.action === 'keep' ? 'saved' : 'trash';
      const selectionStaysPut =
        state.selectedPath !== null && state.selectedPath !== action.path;
      return {
        ...state,
        counts: { ...state.counts, [bucket]: state.counts[bucket] + 1 },
        selectedPath: selectionStaysPut ? state.selectedPath : action.nextPath,
        items: action.animate
          ? state.items
          : state.items.filter((item) => item.path !== action.path),
        leaving: action.animate
          ? { ...state.leaving, [action.path]: action.action }
          : state.leaving,
      };
    }
    case 'itemRemoved': {
      const { [action.path]: _removed, ...leaving } = state.leaving;
      return {
        ...state,
        items: state.items.filter((item) => item.path !== action.path),
        leaving,
      };
    }
    case 'bucketEntryRemoved':
      return {
        ...state,
        bucketEntries: {
          ...state.bucketEntries,
          [action.bucket]: state.bucketEntries[action.bucket].filter(
            (entry) => entry.path !== action.path,
          ),
        },
        counts: {
          ...state.counts,
          [action.bucket]: Math.max(state.counts[action.bucket] - 1, 0),
        },
        bucketSelectedPath:
          state.bucketSelectedPath === action.path
            ? null
            : state.bucketSelectedPath,
      };
    case 'columnsChanged':
      return { ...state, columns: action.columns };
    case 'errorChanged':
      return { ...state, errorMessage: action.message };
    case 'canUndoChanged':
      return { ...state, canUndo: action.canUndo };
    case 'folderChanged':
      return {
        ...initialState,
        settings: state.settings,
        settingsOpen: state.settingsOpen,
        columns: state.columns,
      };
  }
}
