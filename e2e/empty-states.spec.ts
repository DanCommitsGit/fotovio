import { _electron as electron, expect, test } from '@playwright/test';
import type { ElectronApplication, Page } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createWorkspace, imageNames } from './fixtures/workspace';
import type { Workspace } from './fixtures/workspace';

let workspace: Workspace;
let app: ElectronApplication;
let window: Page;

async function launch(): Promise<void> {
  app = await electron.launch({
    args: ['.'],
    env: { ...process.env, FOTOVIO_USER_DATA_DIR: workspace.userDataDirectory },
  });
  window = await app.firstWindow();
}

test.beforeEach(async () => {
  workspace = await createWorkspace();
});

test.afterEach(async () => {
  await app.close();
  await workspace.remove();
});

test('the library says All sorted once every image is kept', async () => {
  await launch();
  await expect(window.getByTestId('grid-item')).toHaveCount(imageNames.length);
  for (let remaining = imageNames.length - 1; remaining >= 0; remaining--) {
    await window.keyboard.press('Enter');
    await expect(window.getByTestId('count-remaining')).toHaveText(
      String(remaining),
    );
  }

  await expect(window.getByTestId('grid-message')).toHaveText('All sorted');
  await window.getByTestId('tab-trash').click();
  await expect(window.getByTestId('grid-message')).toHaveText('Trash is empty');
});

test('Remove takes a missing folder off the start screen', async () => {
  const missingFolder = path.join(workspace.rootDirectory, 'Gone');
  await fs.writeFile(
    path.join(workspace.userDataDirectory, 'settings.json'),
    JSON.stringify({
      sourceFolder: null,
      recentFolders: [missingFolder, workspace.sourceFolder],
    }),
  );
  await launch();

  const cards = window.getByTestId('recent-folder');
  await expect(cards).toHaveCount(2);
  const missingCard = cards.filter({ hasText: 'Not found' });
  await missingCard.getByRole('button', { name: 'Remove' }).click();

  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveAttribute('data-path', workspace.sourceFolder);
});
