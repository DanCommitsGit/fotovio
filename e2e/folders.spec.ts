import { _electron as electron, expect, test } from '@playwright/test';
import type { ElectronApplication, Page } from '@playwright/test';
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

/** Menu accelerators are handled by the OS, so tests click the menu item itself. */
async function clickMenuItem(id: string): Promise<void> {
  await app.evaluate(({ Menu }, itemId) => {
    const item = Menu.getApplicationMenu()?.getMenuItemById(itemId);
    if (!item) throw new Error(`No menu item ${itemId}`);
    item.click();
  }, id);
}

test('Close folder shows the start screen with the folder as a recent card', async () => {
  await clickMenuItem('close-folder');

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
  await clickMenuItem('close-folder');
  await expect(window.getByTestId('recent-folder')).toHaveCount(1);

  await clickMenuItem('clear-recent');

  await expect(window.getByTestId('recent-folder')).toHaveCount(0);
});

test('Settings in the File menu opens the settings dialog', async () => {
  await clickMenuItem('settings');
  await expect(window.getByRole('dialog', { name: 'Settings' })).toBeVisible();
});
