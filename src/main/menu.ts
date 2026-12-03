import { BrowserWindow, Menu, type MenuItemConstructorOptions } from 'electron';
import { IpcChannel, type MenuCommand } from '../shared/ipc-contract';
import type { Settings } from '../shared/settings';
import { isFolder } from './services/recentFolders';

function sendCommand(command: MenuCommand): void {
  BrowserWindow.getAllWindows()[0]?.webContents.send(
    IpcChannel.menuCommand,
    command,
  );
}

/** Windows menus read a single `&` as a keyboard shortcut marker. */
function escapeMenuLabel(label: string): string {
  return label.replaceAll('&', '&&');
}

async function recentFolderItems(
  recentFolders: string[],
): Promise<MenuItemConstructorOptions[]> {
  return Promise.all(
    recentFolders.map(async (folder, index) => {
      const exists = await isFolder(folder);
      return {
        id: `open-recent-${index}`,
        label: escapeMenuLabel(exists ? folder : `${folder} (Not found)`),
        enabled: exists,
        click: () => sendCommand({ type: 'openRecentFolder', path: folder }),
      };
    }),
  );
}

/** Replaces the application menu with the File menu for these settings. */
export async function updateApplicationMenu(settings: Settings): Promise<void> {
  const recentItems = await recentFolderItems(settings.recentFolders);
  const template: MenuItemConstructorOptions[] = [
    {
      label: '&File',
      submenu: [
        {
          id: 'open-folder',
          label: 'Open folder…',
          accelerator: 'CommandOrControl+O',
          click: () => sendCommand({ type: 'openFolder' }),
        },
        {
          id: 'open-recent',
          label: 'Open recent',
          enabled: recentItems.length > 0,
          submenu: [
            ...recentItems,
            { type: 'separator' },
            {
              id: 'clear-recent',
              label: 'Clear recent',
              click: () => sendCommand({ type: 'clearRecentFolders' }),
            },
          ],
        },
        {
          id: 'close-folder',
          label: 'Close folder',
          accelerator: 'CommandOrControl+W',
          enabled: settings.sourceFolder !== null,
          click: () => sendCommand({ type: 'closeFolder' }),
        },
        { type: 'separator' },
        {
          id: 'settings',
          label: 'Settings…',
          accelerator: 'CommandOrControl+,',
          click: () => sendCommand({ type: 'openSettings' }),
        },
        { type: 'separator' },
        { id: 'exit', label: 'Exit', role: 'quit' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}
