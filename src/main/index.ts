import { app, BrowserWindow } from 'electron';
import started from 'electron-squirrel-startup';
import { appState } from './appState';
import { applyContentSecurityPolicy } from './contentSecurityPolicy';
import { registerIpcHandlers } from './ipc';
import { updateApplicationMenu } from './menu';
import { registerMediaProtocol, registerMediaScheme } from './protocol';
import { startAutoUpdates } from './updater';
import { createMainWindow } from './window';

// Windows installer events create or remove shortcuts, then the app exits.
if (started) {
  app.quit();
}

registerMediaScheme();

if (process.env.FOTOVIO_USER_DATA_DIR) {
  app.setPath('userData', process.env.FOTOVIO_USER_DATA_DIR);
}

app.whenReady().then(async () => {
  await appState.initialize(app.getPath('userData'));
  await appState.journal.reconcile();
  applyContentSecurityPolicy(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  registerMediaProtocol();
  registerIpcHandlers();
  await updateApplicationMenu(appState.settings);
  appState.onSettingsChanged(
    (settings) => void updateApplicationMenu(settings),
  );
  createMainWindow();
  startAutoUpdates();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
