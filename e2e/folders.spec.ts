import { _electron as electron, expect, test } from '@playwright/test';
import type { ElectronApplication, Page } from '@playwright/test';
import { clickMenuItem } from './fixtures/menu';
import { createWorkspace, imageNames } from './fixtures/workspace';
import type { Workspace } from './fixtures/workspace';

let workspace: Workspace;
let app: ElectronApplication;
let window: Page;

test.beforeEach(async () => {
  workspace = await createWorkspace();
  app = await electron.launch({
    args: ['.'],
    env: { ...process.env, FOTOVIO_USER_DATA_DIR: workspace.userDataDirectory },
  });
  window = await app.firstWindow();
  await expect(window.getByTestId('grid-item')).toHaveCount(imageNames.length);
});

test.afterEach(async () => {
  await app.close();
  await workspace.remove();
});

test('Close folder shows the start screen with the folder as a recent card', async () => {
  await clickMenuItem(app, 'close-folder');

  const card = window.getByTestId('recent-folder');
  await expect(card).toHaveCount(1);
  await expect(card).toHaveAttribute('data-path', workspace.sourceFolder);
  const previews = card.locator('img');
  await expect(previews).toHaveCount(imageNames.length);
  await expect(async () => {
    const widths = await previews.evaluateAll((images) =>
      images.map((image) => (image as HTMLImageElement).naturalWidth),
    );
    expect(widths.every((width) => width > 0)).toBe(true);
  }).toPass();

  await card.click();
  await expect(window.getByTestId('grid-item')).toHaveCount(imageNames.length);
  await expect(window.getByTestId('folder-name')).toHaveText('Photos');
});

test('Clear recent removes the recent cards', async () => {
  await clickMenuItem(app, 'close-folder');
  await expect(window.getByTestId('recent-folder')).toHaveCount(1);

  await clickMenuItem(app, 'clear-recent');

  await expect(window.getByTestId('recent-folder')).toHaveCount(0);
});

test('Settings in the File menu opens the settings dialog', async () => {
  await clickMenuItem(app, 'settings');
  await expect(window.getByRole('dialog', { name: 'Settings' })).toBeVisible();
});
