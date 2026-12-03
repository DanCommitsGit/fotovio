import { _electron as electron, expect, test } from '@playwright/test';
import type { ElectronApplication, Page } from '@playwright/test';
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
