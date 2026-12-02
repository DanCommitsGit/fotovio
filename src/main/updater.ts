import { app } from 'electron';
import { updateElectronApp } from 'update-electron-app';
import { appState } from './appState';

/** Checks update.electronjs.org hourly. Only installed Windows builds are updated. */
export function startAutoUpdates(): void {
  if (
    !app.isPackaged ||
    process.platform !== 'win32' ||
    !appState.settings.checkForUpdates
  ) {
    return;
  }
  updateElectronApp({
    repo: 'DanCommitsGit/fotovio',
    updateInterval: '1 hour',
    notifyUser: true,
  });
}
