import { useEffect } from 'react';
import { Button } from './components/Button';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';
import { BucketGrid } from './features/buckets/BucketGrid';
import { TrashConfirmation } from './features/buckets/TrashConfirmation';
import { Editor } from './features/editor/Editor';
import { useHotkeys } from './features/hotkeys/useHotkeys';
import { ItemBar } from './features/library/ItemBar';
import { LibraryGrid } from './features/library/LibraryGrid';
import { SettingsDialog } from './features/settings/SettingsDialog';
import { LargeView } from './features/viewer/LargeView';
import { applyTheme } from './lib/theme';
import { AppProvider, useActions, useAppState } from './state/AppContext';
import { getSelectedItem } from './state/selectors';

function Screen() {
  const state = useAppState();
  const actions = useActions();
  const { settings } = state;
  const theme = settings?.theme;
  const selectedItem = getSelectedItem(state);
  useHotkeys();

  useEffect(() => {
    if (theme) return applyTheme(theme);
  }, [theme]);

  if (!settings) return null;

  if (!settings.sourceFolder) {
    return (
      <div className="flex h-full items-center justify-center">
        <Button
          variant="primary"
          data-testid="choose-folder-button"
          className="px-5 py-2.5 text-base"
          onClick={() => void actions.chooseSourceFolder()}
        >
          Choose a folder
        </Button>
        {state.errorMessage && (
          <Toast
            message={state.errorMessage}
            onDismiss={actions.dismissError}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <TopBar />
      {state.tab === 'library' ? (
        <>
          <ItemBar />
          {state.largeViewOpen && selectedItem ? (
            <LargeView item={selectedItem} />
          ) : (
            <LibraryGrid />
          )}
        </>
      ) : (
        <BucketGrid bucket={state.tab} />
      )}
      {state.settingsOpen && <SettingsDialog />}
      {state.trashConfirmation && (
        <TrashConfirmation confirmation={state.trashConfirmation} />
      )}
      {state.editing && selectedItem && (
        <Editor
          item={selectedItem}
          onClose={() => actions.setEditing(false)}
          onSaved={(result) => void actions.finishEdit(result)}
        />
      )}
      {state.errorMessage && (
        <Toast message={state.errorMessage} onDismiss={actions.dismissError} />
      )}
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <Screen />
    </AppProvider>
  );
}
