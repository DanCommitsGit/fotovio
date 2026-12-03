import { useEffect } from 'react';
import { Toast } from './components/Toast';
import { FolderScreen } from './features/folder/FolderScreen';
import { useHotkeys } from './features/hotkeys/useHotkeys';
import { SettingsDialog } from './features/settings/SettingsDialog';
import { StartScreen } from './features/start/StartScreen';
import { applyTheme } from './lib/theme';
import { AppProvider, useActions, useAppState } from './state/AppContext';

function Screen() {
  const state = useAppState();
  const actions = useActions();
  const { settings } = state;
  const theme = settings?.theme;
  useHotkeys();

  useEffect(() => {
    if (theme) return applyTheme(theme);
  }, [theme]);

  if (!settings) return null;

  return (
    <div className="flex h-full flex-col">
      {settings.sourceFolder ? <FolderScreen /> : <StartScreen />}
      {state.settingsOpen && <SettingsDialog />}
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
