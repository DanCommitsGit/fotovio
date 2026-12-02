import { app, BrowserWindow } from 'electron';
import started from 'electron-squirrel-startup';
import { appState } from './appState';
import { applyContentSecurityPolicy } from './contentSecurityPolicy';
import { registerIpcHandlers } from './ipc';
import { registerMediaProtocol, registerMediaScheme } from './protocol';
import { createMainWindow } from './window';

// Windows installer events create or remove shortcuts, then the app exits.
if (started) {
  app.quit();
}

registerMediaScheme();

app.whenReady().then(async () => {
  await appState.initialize(app.getPath('userData'));
  await appState.journal.reconcile();
  applyContentSecurityPolicy(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  registerMediaProtocol();
  registerIpcHandlers();
  createMainWindow();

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
