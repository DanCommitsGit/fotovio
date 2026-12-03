import { _electron as electron, expect, test } from '@playwright/test';
import type { ElectronApplication, Locator, Page } from '@playwright/test';
import { clickMenuItem } from './fixtures/menu';
import { createWorkspace, imageNames } from './fixtures/workspace';
import type { Workspace } from './fixtures/workspace';

let workspace: Workspace;
let app: ElectronApplication;
let window: Page;
let keys: Locator;

test.beforeEach(async () => {
  workspace = await createWorkspace();
  app = await electron.launch({
    args: ['.'],
    env: { ...process.env, FOTOVIO_USER_DATA_DIR: workspace.userDataDirectory },
  });
  window = await app.firstWindow();
  await expect(window.getByTestId('grid-item')).toHaveCount(imageNames.length);
  await clickMenuItem(app, 'settings');
  keys = window.getByRole('region', { name: 'Keys' });
});

test.afterEach(async () => {
  await app.close();
  await workspace.remove();
});

test('Reset next to a changed key restores its default', async () => {
  await keys.getByRole('button', { name: /^Keep/ }).click();
  await window.keyboard.press('k');
  await expect(keys.getByRole('button', { name: /^Keep/ })).toHaveText('KeepK');

  await keys.getByRole('button', { name: 'Reset Keep' }).click();
  await expect(keys.getByRole('button', { name: /^Keep/ })).toHaveText(
    'KeepEnter',
  );
  await expect(keys.getByRole('button', { name: 'Reset Keep' })).toHaveCount(0);
});

test('a key already in use shows a message under the key being changed', async () => {
  await keys.getByRole('button', { name: /^Keep/ }).click();
  await window.keyboard.press('Delete');
  await expect(keys.getByRole('status')).toHaveText(
    'Delete is already used by Trash',
  );
});

test('Check now is greyed out in a development build and the checkbox notes a restart', async () => {
  const other = window.getByRole('region', { name: 'Other' });
  await expect(other.getByRole('button', { name: 'Check now' })).toBeDisabled();

  await other.getByRole('checkbox', { name: 'Check for updates' }).click();
  await expect(other.getByRole('status')).toHaveText(
    'Takes effect after restart',
  );
});
