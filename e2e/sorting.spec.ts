import { _electron as electron, expect, test } from '@playwright/test';
import type { ElectronApplication, Page } from '@playwright/test';
import path from 'node:path';
import { createWorkspace, fileExists, imageNames } from './fixtures/workspace';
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

function sourcePath(name: string): string {
  return path.join(workspace.sourceFolder, name);
}

async function selectFirstItem(): Promise<void> {
  const firstItem = window.getByTestId('grid-item').first();
  await expect(firstItem).toHaveAttribute('data-path', sourcePath('a.png'));
  await firstItem.click();
}

test('the grid shows every image in the source folder', async () => {
  const paths = await window
    .getByTestId('grid-item')
    .evaluateAll((items) =>
      items.map((item) => item.getAttribute('data-path')),
    );
  expect(paths.sort()).toEqual(imageNames.map(sourcePath).sort());
  await expect(window.getByTestId('count-remaining')).toContainText(
    String(imageNames.length),
  );
});

test('Enter moves the selected image to the saved folder', async () => {
  await selectFirstItem();
  await window.keyboard.press('Enter');

  await expect(window.getByTestId('count-saved')).toContainText('1');
  expect(await fileExists(path.join(workspace.savedFolder, 'a.png'))).toBe(
    true,
  );
  expect(await fileExists(sourcePath('a.png'))).toBe(false);
});

test('Delete moves the selected image to the trash folder', async () => {
  await selectFirstItem();
  await window.keyboard.press('Delete');

  await expect(window.getByTestId('count-trash')).toContainText('1');
  expect(await fileExists(path.join(workspace.trashFolder, 'a.png'))).toBe(
    true,
  );
  expect(await fileExists(sourcePath('a.png'))).toBe(false);
});

test('Ctrl+Z puts the image back where it was', async () => {
  await selectFirstItem();
  await window.keyboard.press('Enter');
  await expect(window.getByTestId('count-saved')).toContainText('1');

  await window.keyboard.press('Control+z');

  await expect(window.getByTestId('count-saved')).toContainText('0');
  expect(await fileExists(sourcePath('a.png'))).toBe(true);
  expect(await fileExists(path.join(workspace.savedFolder, 'a.png'))).toBe(
    false,
  );
});

test('Space opens the large view and Escape closes it', async () => {
  await selectFirstItem();
  await window.keyboard.press('Space');
  await expect(window.getByTestId('large-view')).toBeVisible();

  await window.keyboard.press('Escape');
  await expect(window.getByTestId('large-view')).toBeHidden();
});
