import { app, autoUpdater } from 'electron';
import { makeUserNotifier, updateElectronApp } from 'update-electron-app';
import type { UpdateCheckResult } from '../shared/ipc-contract';
import { appState } from './appState';

const repository = 'DanCommitsGit/fotovio';

/** True when the update feed has been set, by automatic checks or by a manual check. */
let feedIsSet = false;

/** Only installed Windows builds can be updated. */
export function canCheckForUpdates(): boolean {
  return app.isPackaged && process.platform === 'win32';
}

/** Checks update.electronjs.org hourly when the "Check for updates" setting is on. */
export function startAutoUpdates(): void {
  if (!canCheckForUpdates() || !appState.settings.checkForUpdates) return;
  updateElectronApp({
    repo: repository,
    updateInterval: '1 hour',
    notifyUser: true,
  });
  feedIsSet = true;
}

/** Sets the same feed and restart prompt as `updateElectronApp`, without its hourly checks. */
function setFeedForManualChecks(): void {
  autoUpdater.setFeedURL({
    url: `https://update.electronjs.org/${repository}/${process.platform}-${process.arch}/${app.getVersion()}`,
  });
  const notifyUser = makeUserNotifier();
  autoUpdater.on(
    'update-downloaded',
    (event, releaseNotes, releaseName, releaseDate, updateURL) =>
      notifyUser({ event, releaseNotes, releaseName, releaseDate, updateURL }),
  );
  feedIsSet = true;
}

/** Resolves once the update server answers. A found update keeps downloading in the background. */
export function checkForUpdatesNow(): Promise<UpdateCheckResult> {
  if (!canCheckForUpdates()) {
    return Promise.reject(
      new Error('Updates are only available in the installed app'),
    );
  }
  if (!feedIsSet) setFeedForManualChecks();

  return new Promise((resolve, reject) => {
    const stopListening = () => {
      autoUpdater.off('update-available', onAvailable);
      autoUpdater.off('update-not-available', onNotAvailable);
      autoUpdater.off('error', onError);
    };
    const onAvailable = () => {
      stopListening();
      resolve('downloading');
    };
    const onNotAvailable = () => {
      stopListening();
      resolve('upToDate');
    };
    const onError = (error: Error) => {
      stopListening();
      reject(error);
    };
    autoUpdater.on('update-available', onAvailable);
    autoUpdater.on('update-not-available', onNotAvailable);
    autoUpdater.on('error', onError);
    autoUpdater.checkForUpdates();
  });
}
